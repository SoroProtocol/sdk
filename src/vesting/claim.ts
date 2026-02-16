import { Contract, TransactionBuilder, SorobanRpc } from '@stellar/stellar-sdk';
import { buildSorobanRpcServer } from '../stellar/network';
import { simulateTx, sendWithRetry } from '../stellar/rpc';
import type { ClientConfig, TxResult } from '../types';
import { DEFAULT_FEE } from '../constants';

export async function claimVesting(
  config: ClientConfig,
  scheduleId: bigint,
  beneficiary: string,
  signTx: (xdr: string) => Promise<string>,
): Promise<{ claimed: bigint; tx: TxResult }> {
  const server   = buildSorobanRpcServer(config.network, config.rpcUrl);
  const account  = await server.getAccount(beneficiary);
  const contract = new Contract(config.contractId);

  const tx = new TransactionBuilder(account, { fee: DEFAULT_FEE })
    .addOperation(contract.call('claim', /* scheduleId */))
    .setTimeout(30)
    .build();

  const sim      = await simulateTx(server, tx);
  const prepared = SorobanRpc.assembleTransaction(tx, sim).build();
  const signed   = await signTx(prepared.toXDR());
  const result   = await sendWithRetry(server, signed);

  return {
    claimed: 0n,
    tx: { txHash: result.latestLedger.toString(), ledger: result.latestLedger, success: true },
  };
}
