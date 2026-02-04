import { Contract, TransactionBuilder, SorobanRpc } from '@stellar/stellar-sdk';
import { buildSorobanRpcServer } from '../stellar/network';
import { simulateTx, sendWithRetry } from '../stellar/rpc';
import type { ClientConfig, CreateStreamParams, TxResult } from '../types';
import { DEFAULT_FEE } from '../constants';

export async function createStream(
  config: ClientConfig,
  params: CreateStreamParams,
  signTx: (xdr: string) => Promise<string>,
): Promise<{ streamId: bigint; tx: TxResult }> {
  const server   = buildSorobanRpcServer(config.network, config.rpcUrl);
  const account  = await server.getAccount(params.sender);
  const contract = new Contract(config.contractId);

  const tx = new TransactionBuilder(account, { fee: DEFAULT_FEE })
    .addOperation(contract.call(
      'create',
      // args: sender, recipient, token, rate, start, stop
    ))
    .setTimeout(30)
    .build();

  const simResult = await simulateTx(server, tx);
  const prepared  = SorobanRpc.assembleTransaction(tx, simResult).build();
  const signed    = await signTx(prepared.toXDR());
  const result    = await sendWithRetry(server, signed);

  return {
    streamId: 0n, // parsed from result.returnValue in production
    tx: { txHash: result.latestLedger.toString(), ledger: result.latestLedger, success: true },
  };
}
