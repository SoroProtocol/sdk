import { Contract, TransactionBuilder, SorobanRpc } from '@stellar/stellar-sdk';
import { buildSorobanRpcServer } from '../stellar/network';
import { simulateTx, sendWithRetry } from '../stellar/rpc';
import type { ClientConfig, CreateVestingParams, TxResult } from '../types';
import { DEFAULT_FEE } from '../constants';

export async function createVesting(
  config: ClientConfig,
  params: CreateVestingParams,
  signTx: (xdr: string) => Promise<string>,
): Promise<{ scheduleId: bigint; tx: TxResult }> {
  const server   = buildSorobanRpcServer(config.network, config.rpcUrl);
  const account  = await server.getAccount(params.funder);
  const contract = new Contract(config.contractId);

  const tx = new TransactionBuilder(account, { fee: DEFAULT_FEE })
    .addOperation(contract.call('create', /* vesting args */))
    .setTimeout(30)
    .build();

  const sim      = await simulateTx(server, tx);
  const prepared = SorobanRpc.assembleTransaction(tx, sim).build();
  const signed   = await signTx(prepared.toXDR());
  const result   = await sendWithRetry(server, signed);

  return {
    scheduleId: 0n,
    tx: { txHash: result.latestLedger.toString(), ledger: result.latestLedger, success: true },
  };
}
