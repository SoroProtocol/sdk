import { Address, nativeToScVal, scValToNative } from '@stellar/stellar-sdk';
import { invokeContract } from '../stellar/invoke';
import type { ClientConfig, CreateVestingParams, TxResult } from '../types';
import { assertStellarAddress, assertPositive } from '../utils/validate';

export interface CreateVestingResult {
  scheduleId: bigint;
  tx:         TxResult;
}

export async function createVesting(
  config: ClientConfig,
  params: CreateVestingParams,
  signTx: (xdr: string) => Promise<string>,
): Promise<CreateVestingResult> {
  assertStellarAddress(params.funder,      'funder');
  assertStellarAddress(params.beneficiary, 'beneficiary');
  assertStellarAddress(params.token,       'token');
  assertPositive(params.totalAmount,       'totalAmount');

  if (params.cliffTime < params.startTime)
    throw new Error('cliffTime must be >= startTime');
  if (params.endTime <= params.cliffTime)
    throw new Error('endTime must be after cliffTime');

  const { result, tx } = await invokeContract({
    network:    config.network,
    rpcUrl:     config.rpcUrl,
    contractId: config.contractId,
    method:     'create',
    args: [
      Address.fromString(params.funder).toScVal(),
      Address.fromString(params.beneficiary).toScVal(),
      Address.fromString(params.token).toScVal(),
      nativeToScVal(params.totalAmount, { type: 'i128' }),
      nativeToScVal(BigInt(params.startTime), { type: 'u64' }),
      nativeToScVal(BigInt(params.cliffTime), { type: 'u64' }),
      nativeToScVal(BigInt(params.endTime),   { type: 'u64' }),
    ],
    caller: params.funder,
    signTx,
  });

  const scheduleId = scValToNative(result.returnValue) as bigint;
  return { scheduleId, tx };
}
