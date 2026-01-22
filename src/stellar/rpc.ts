import { SorobanRpc } from '@stellar/stellar-sdk';
import { SoroProtocolError } from '../errors';

const MAX_RETRIES  = 3;
const RETRY_DELAY  = 1000; // ms

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function simulateTx(
  server: SorobanRpc.Server,
  tx: any,
): Promise<SorobanRpc.Api.SimulateTransactionResponse> {
  const result = await server.simulateTransaction(tx);
  if (SorobanRpc.Api.isSimulationError(result)) {
    throw SoroProtocolError.rpc(`Simulation failed: ${result.error}`);
  }
  return result;
}

export async function sendWithRetry(
  server: SorobanRpc.Server,
  tx: any,
  retries = MAX_RETRIES,
): Promise<SorobanRpc.Api.GetTransactionResponse> {
  let lastErr: unknown;
  for (let i = 0; i < retries; i++) {
    try {
      const send   = await server.sendTransaction(tx);
      const result = await pollForCompletion(server, send.hash);
      return result;
    } catch (err) {
      lastErr = err;
      if (i < retries - 1) await sleep(RETRY_DELAY * (i + 1));
    }
  }
  throw SoroProtocolError.rpc('Transaction failed after retries', lastErr);
}

async function pollForCompletion(
  server: SorobanRpc.Server,
  hash: string,
): Promise<SorobanRpc.Api.GetTransactionResponse> {
  for (let i = 0; i < 30; i++) {
    const result = await server.getTransaction(hash);
    if (result.status !== SorobanRpc.Api.GetTransactionStatus.NOT_FOUND) {
      return result;
    }
    await sleep(500);
  }
  throw SoroProtocolError.rpc('Transaction polling timed out');
}
