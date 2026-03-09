import { useState, useEffect, useCallback } from 'react';
import type { Stream } from '../types';

interface UseStreamReturn {
  stream:   Stream | null;
  loading:  boolean;
  error:    string | null;
  refetch:  () => void;
}

export function useStream(
  streamId: bigint | null,
  fetchFn: (id: bigint) => Promise<Stream | null>,
): UseStreamReturn {
  const [stream,  setStream]  = useState<Stream | null>(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!streamId) return;
    setLoading(true);
    setError(null);
    try {
      const s = await fetchFn(streamId);
      setStream(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [streamId, fetchFn]);

  useEffect(() => { void fetch(); }, [fetch]);

  return { stream, loading, error, refetch: fetch };
}
