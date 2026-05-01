import {
  Contract,
  SorobanRpc,
  TransactionBuilder,
  Networks,
  nativeToScVal,
  scValToNative,
  Address,
  BASE_FEE,
  xdr,
} from '@stellar/stellar-sdk';
import { buildSorobanRpcServer, getNetworkPassphrase } from './network';
import { SoroProtocolError } from '../errors';
import type { Network, TxResult } from '../types';

const POLL_INTERVAL_MS = 2_000;
const POLL_TIMEOUT_MS  = 60_000;

/** Build → simulate → assemble → sign → send → poll for a Soroban contract call. */
export async function invokeContract(opts: {
  network:     Network;
  rpcUrl?:     string;
  contractId:  string;
  method:      string;
  args:        xdr.ScVal[];
  caller:      string;
  signTx:      (xdr: string) => Promise<string>;
}): Promise<{ result: SorobanRpc.Api.GetSuccessfulTransactionResponse; tx: TxResult }> {
  const server      = buildSorobanRpcServer(opts.network, opts.rpcUrl);
  const passphrase  = getNetworkPassphrase(opts.network);
  const account     = await server.getAccount(opts.caller);
  const contract    = new Contract(opts.contractId);

  // Build unsigned tx
  const builtTx = new TransactionBuilder(account, {
    fee:              BASE_FEE,
    networkPassphrase: passphrase,
  })
    .addOperation(contract.call(opts.method, ...opts.args))
    .setTimeout(30)
    .build();

  // Simulate to get resource footprint
  const sim = await server.simulateTransaction(builtTx);
  if (!SorobanRpc.Api.isSimulationSuccess(sim)) {
    throw SoroProtocolError.rpc(
      `Simulation failed for ${opts.method}: ${(sim as SorobanRpc.Api.SimulateTransactionErrorResponse).error}`,
    );
  }

  // Assemble (injects soroban resource data into the tx)
  const assembled = SorobanRpc.assembleTransaction(builtTx, sim).build();

  // Sign
  const signedXdr = await opts.signTx(assembled.toXDR());
  const signedTx  = TransactionBuilder.fromXDR(signedXdr, passphrase);

  // Submit
  const send = await server.sendTransaction(signedTx);
  if (send.status === 'ERROR') {
    throw SoroProtocolError.rpc(`Transaction submission failed: ${send.errorResult?.toString()}`);
  }

  // Poll until confirmed
  const startMs = Date.now();
  while (Date.now() - startMs < POLL_TIMEOUT_MS) {
    await sleep(POLL_INTERVAL_MS);
    const check = await server.getTransaction(send.hash);

    if (check.status === SorobanRpc.Api.GetTransactionStatus.SUCCESS) {
      return {
        result: check as SorobanRpc.Api.GetSuccessfulTransactionResponse,
        tx: {
          txHash:  send.hash,
          ledger:  check.ledger,
          success: true,
        },
      };
    }

    if (check.status === SorobanRpc.Api.GetTransactionStatus.FAILED) {
      throw SoroProtocolError.rpc(`Transaction failed: ${check.resultXdr}`);
    }
  }

  throw SoroProtocolError.rpc(`Transaction polling timed out after ${POLL_TIMEOUT_MS}ms`);
}

/** Read a view function via simulateTransaction — no submission needed. */
export async function readContract(opts: {
  network:    Network;
  rpcUrl?:    string;
  contractId: string;
  method:     string;
  args:       xdr.ScVal[];
  caller:     string;
}): Promise<xdr.ScVal> {
  const server     = buildSorobanRpcServer(opts.network, opts.rpcUrl);
  const passphrase = getNetworkPassphrase(opts.network);
  const account    = await server.getAccount(opts.caller);
  const contract   = new Contract(opts.contractId);

  const tx = new TransactionBuilder(account, {
    fee:              BASE_FEE,
    networkPassphrase: passphrase,
  })
    .addOperation(contract.call(opts.method, ...opts.args))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (!SorobanRpc.Api.isSimulationSuccess(sim) || !sim.result) {
    throw SoroProtocolError.rpc(`View call failed for ${opts.method}`);
  }
  return sim.result.retval;
}

function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }
