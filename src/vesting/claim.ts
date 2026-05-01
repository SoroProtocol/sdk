import { nativeToScVal, scValToNative } from '@stellar/stellar-sdk';
import { invokeContract } from '../stellar/invoke';
import type { ClientConfig, TxResult } from '../types';
import { assertStellarAddress } from '../utils/validate';

export interface ClaimVestingResult {
  claimed: bigint;
  tx:      TxResult;
}

export async function claimVesting(
  config:      ClientConfig,
  scheduleId:  bigint,
  beneficiary: string,
  signTx:      (xdr: string) => Promise<string>,
): Promise<ClaimVestingResult> {
  assertStellarAddress(beneficiary, 'beneficiary');

  const { result, tx } = await invokeContract({
    network:    config.network,
    rpcUrl:     config.rpcUrl,
    contractId: config.contractId,
    method:     'claim',
    args: [
      nativeToScVal(scheduleId, { type: 'u64' }),
    ],
    caller: beneficiary,
    signTx,
  });

  const claimed = scValToNative(result.returnValue) as bigint;
  return { claimed, tx };
}
