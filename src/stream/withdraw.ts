import { nativeToScVal } from '@stellar/stellar-sdk';
import { invokeContract } from '../stellar/invoke';
import type { ClientConfig, TxResult } from '../types';
import { assertStellarAddress } from '../utils/validate';

export async function withdrawStream(
  config:    ClientConfig,
  streamId:  bigint,
  recipient: string,
  signTx:    (xdr: string) => Promise<string>,
): Promise<TxResult> {
  assertStellarAddress(recipient, 'recipient');

  const { tx } = await invokeContract({
    network:    config.network,
    rpcUrl:     config.rpcUrl,
    contractId: config.contractId,
    method:     'withdraw',
    args: [
      nativeToScVal(streamId, { type: 'u64' }),
    ],
    caller: recipient,
    signTx,
  });

  return tx;
}
