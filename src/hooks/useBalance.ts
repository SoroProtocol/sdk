import { useState, useEffect, useRef } from 'react';

interface UseBalanceReturn {
  balance:    bigint;
  lastUpdate: number;
}

/**
 * Polls the real-time stream balance every `intervalMs` milliseconds.
 * Uses the contract's `balance_of` view function — no wallet required.
 */
export function useStreamBalance(
  streamId: bigint | null,
  fetchBalance: (id: bigint) => Promise<bigint>,
  intervalMs = 5000,
): UseBalanceReturn {
  const [balance,    setBalance]    = useState(0n);
  const [lastUpdate, setLastUpdate] = useState(Date.now());
  const timerRef       = useRef<ReturnType<typeof setInterval> | null>(null);
  const fetchBalanceRef = useRef(fetchBalance);
  fetchBalanceRef.current = fetchBalance;

  useEffect(() => {
    if (!streamId) return;

    const poll = async () => {
      try {
        const b = await fetchBalanceRef.current(streamId);
        setBalance(b);
        setLastUpdate(Date.now());
      } catch { /* swallow poll errors */ }
    };

    void poll();
    timerRef.current = setInterval(poll, intervalMs);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [streamId, intervalMs]); // fetchBalance excluded via ref to avoid infinite restarts

  return { balance, lastUpdate };
}
