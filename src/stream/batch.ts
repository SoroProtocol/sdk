import type { ClientConfig, CreateStreamParams, TxResult } from '../types';
import { createStream } from './create';

export interface BatchStreamResult {
  streamIds: bigint[];
  txs:       TxResult[];
  failed:    Array<{ index: number; error: string }>;
}

/**
 * Create multiple streams in sequence. Each stream is a separate transaction.
 * For atomic batch creation, use the on-chain Distributor contract instead.
 */
export async function batchCreateStreams(
  config:    ClientConfig,
  streams:   Omit<CreateStreamParams, 'sender'>[],
  sender:    string,
  signTx:    (xdr: string) => Promise<string>,
): Promise<BatchStreamResult> {
  const streamIds: bigint[]   = [];
  const txs:       TxResult[] = [];
  const failed: BatchStreamResult['failed'] = [];

  for (let i = 0; i < streams.length; i++) {
    try {
      const { streamId, tx } = await createStream(
        config, { ...streams[i], sender }, signTx,
      );
      streamIds.push(streamId);
      txs.push(tx);
    } catch (err) {
      failed.push({ index: i, error: err instanceof Error ? err.message : 'unknown' });
    }
  }

  return { streamIds, txs, failed };
}
