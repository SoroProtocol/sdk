import { Address, nativeToScVal, scValToNative } from '@stellar/stellar-sdk';
import { invokeContract } from '../stellar/invoke';
import type { ClientConfig, CreateStreamParams, TxResult } from '../types';
import { assertStellarAddress, assertPositive, assertValidTimeRange } from '../utils/validate';

export interface CreateStreamResult {
  streamId: bigint;
  tx:       TxResult;
}

export async function createStream(
  config: ClientConfig,
  params: CreateStreamParams,
  signTx: (xdr: string) => Promise<string>,
): Promise<CreateStreamResult> {
  assertStellarAddress(params.sender,    'sender');
  assertStellarAddress(params.recipient, 'recipient');
  assertStellarAddress(params.token,     'token');
  assertPositive(params.ratePerSecond,   'ratePerSecond');
  assertValidTimeRange(params.startTime, params.stopTime);

  const { result, tx } = await invokeContract({
    network:    config.network,
    rpcUrl:     config.rpcUrl,
    contractId: config.contractId,
    method:     'create',
    args: [
      Address.fromString(params.sender).toScVal(),
      Address.fromString(params.recipient).toScVal(),
      Address.fromString(params.token).toScVal(),
      nativeToScVal(params.ratePerSecond, { type: 'i128' }),
      nativeToScVal(BigInt(params.startTime), { type: 'u64' }),
      nativeToScVal(BigInt(params.stopTime),  { type: 'u64' }),
    ],
    caller: params.sender,
    signTx,
  });

  const streamId = scValToNative(result.returnValue) as bigint;
  return { streamId, tx };
}
