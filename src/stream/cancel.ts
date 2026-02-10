import { Contract, TransactionBuilder, SorobanRpc } from '@stellar/stellar-sdk';
import { buildSorobanRpcServer } from '../stellar/network';
import { simulateTx, sendWithRetry } from '../stellar/rpc';
import type { ClientConfig, TxResult } from '../types';
import { DEFAULT_FEE } from '../constants';

export interface CancelResult {
  toRecipient: bigint;
  toSender:    bigint;
  tx:          TxResult;
}

export async function cancelStream(
  config: ClientConfig,
  streamId: bigint,
  sender: string,
  signTx: (xdr: string) => Promise<string>,
): Promise<CancelResult> {
  const server   = buildSorobanRpcServer(config.network, config.rpcUrl);
  const account  = await server.getAccount(sender);
  const contract = new Contract(config.contractId);

  const tx = new TransactionBuilder(account, { fee: DEFAULT_FEE })
    .addOperation(contract.call('cancel', /* streamId */))
    .setTimeout(30)
    .build();

  const sim      = await simulateTx(server, tx);
  const prepared = SorobanRpc.assembleTransaction(tx, sim).build();
  const signed   = await signTx(prepared.toXDR());
  const result   = await sendWithRetry(server, signed);

  return {
    toRecipient: 0n,
    toSender:    0n,
    tx: { txHash: result.latestLedger.toString(), ledger: result.latestLedger, success: true },
  };
}
