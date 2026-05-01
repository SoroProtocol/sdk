import { nativeToScVal, scValToNative, xdr } from '@stellar/stellar-sdk';
import { invokeContract } from '../stellar/invoke';
import type { ClientConfig, TxResult } from '../types';
import { assertStellarAddress } from '../utils/validate';

export interface CancelResult {
  toRecipient: bigint;
  toSender:    bigint;
  tx:          TxResult;
}

export async function cancelStream(
  config:   ClientConfig,
  streamId: bigint,
  sender:   string,
  signTx:   (xdr: string) => Promise<string>,
): Promise<CancelResult> {
  assertStellarAddress(sender, 'sender');

  const { result, tx } = await invokeContract({
    network:    config.network,
    rpcUrl:     config.rpcUrl,
    contractId: config.contractId,
    method:     'cancel',
    args: [
      nativeToScVal(streamId, { type: 'u64' }),
    ],
    caller: sender,
    signTx,
  });

  // Contract returns a tuple (i128, i128) — (to_recipient, to_sender)
  const returnVal = scValToNative(result.returnValue) as [bigint, bigint];
  return {
    toRecipient: returnVal[0],
    toSender:    returnVal[1],
    tx,
  };
}
