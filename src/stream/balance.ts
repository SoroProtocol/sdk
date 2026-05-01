import { nativeToScVal, scValToNative } from '@stellar/stellar-sdk';
import { readContract } from '../stellar/invoke';
import { buildSorobanRpcServer } from '../stellar/network';
import type { ClientConfig } from '../types';

/**
 * Returns the real-time withdrawable balance of a stream.
 * Uses simulateTransaction — no wallet or fee needed.
 */
export async function getStreamBalance(
  config:   ClientConfig,
  streamId: bigint,
): Promise<bigint> {
  // We need any funded account to build the simulation tx.
  // Use a well-known testnet faucet address as a no-auth caller.
  const server   = buildSorobanRpcServer(config.network, config.rpcUrl);
  const accounts = await server.getAccounts({ limit: 1 }).catch(() => null);
  // Fall back to a known testnet account if getAccounts not available
  const caller   = accounts?.records?.[0]?.account_id
    ?? 'GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN';

  const retval = await readContract({
    network:    config.network,
    rpcUrl:     config.rpcUrl,
    contractId: config.contractId,
    method:     'balance_of',
    args:       [nativeToScVal(streamId, { type: 'u64' })],
    caller,
  });

  return scValToNative(retval) as bigint;
}

/**
 * Fetch full stream struct from the contract.
 */
export async function getStream(
  config:   ClientConfig,
  streamId: bigint,
): Promise<Record<string, unknown>> {
  const server   = buildSorobanRpcServer(config.network, config.rpcUrl);
  const caller   = 'GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN';

  const retval = await readContract({
    network:    config.network,
    rpcUrl:     config.rpcUrl,
    contractId: config.contractId,
    method:     'get_stream',
    args:       [nativeToScVal(streamId, { type: 'u64' })],
    caller,
  });

  return scValToNative(retval) as Record<string, unknown>;
}
