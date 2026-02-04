import { Contract, SorobanRpc, scValToNative } from '@stellar/stellar-sdk';
import { buildSorobanRpcServer } from '../stellar/network';
import type { ClientConfig } from '../types';
import { DEFAULT_FEE } from '../constants';

export async function getStreamBalance(
  config: ClientConfig,
  streamId: bigint,
): Promise<bigint> {
  const server   = buildSorobanRpcServer(config.network, config.rpcUrl);
  const contract = new Contract(config.contractId);

  // Use simulateTransaction to read balance_of without submitting
  const dummyAccount = await server.getAccount(contract.address());
  const tx = new (await import('@stellar/stellar-sdk')).TransactionBuilder(dummyAccount, { fee: DEFAULT_FEE })
    .addOperation(contract.call('balance_of', /* streamId scVal */))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (!SorobanRpc.Api.isSimulationSuccess(sim) || !sim.result) {
    return 0n;
  }
  return BigInt(scValToNative(sim.result.retval));
}
