import { SorobanRpc, TransactionBuilder } from '@stellar/stellar-sdk';
import { SoroProtocolError } from '../errors';

const DEFAULT_RETRIES      = 3;
const RETRY_BASE_DELAY_MS  = 1_000;
const POLL_INTERVAL_MS     = 2_000;
const POLL_TIMEOUT_MS      = 60_000;

export async function simulateTx(
  server: SorobanRpc.Server,
  tx:     ReturnType<TransactionBuilder['build']>,
): Promise<SorobanRpc.Api.SimulateTransactionSuccessResponse> {
  const result = await server.simulateTransaction(tx);
  if (!SorobanRpc.Api.isSimulationSuccess(result)) {
    const err = (result as SorobanRpc.Api.SimulateTransactionErrorResponse).error;
    throw SoroProtocolError.rpc(`Simulation error: ${err}`);
  }
  return result;
}

export async function pollTransaction(
  server: SorobanRpc.Server,
  hash:   string,
): Promise<SorobanRpc.Api.GetTransactionResponse> {
  const deadline = Date.now() + POLL_TIMEOUT_MS;
  while (Date.now() < deadline) {
    await sleep(POLL_INTERVAL_MS);
    const res = await server.getTransaction(hash);
    if (res.status !== SorobanRpc.Api.GetTransactionStatus.NOT_FOUND) {
      return res;
    }
  }
  throw SoroProtocolError.rpc(`Transaction ${hash} not confirmed after ${POLL_TIMEOUT_MS}ms`);
}

export async function withRetry<T>(
  fn:      () => Promise<T>,
  retries: number = DEFAULT_RETRIES,
): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt < retries - 1) {
        await sleep(RETRY_BASE_DELAY_MS * Math.pow(2, attempt));
      }
    }
  }
  throw SoroProtocolError.rpc(`Failed after ${retries} retries`, lastErr);
}

export async function getAccountOrThrow(
  server:  SorobanRpc.Server,
  address: string,
) {
  try {
    return await server.getAccount(address);
  } catch {
    throw SoroProtocolError.rpc(`Account not found or not funded: ${address}`);
  }
}

function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }
