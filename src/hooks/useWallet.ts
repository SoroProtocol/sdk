import { useState, useCallback } from 'react';
import { FreighterConnector } from '../wallet/freighter';
import type { WalletInfo } from '../wallet/types';

const connector = new FreighterConnector();

interface UseWalletReturn {
  wallet:     WalletInfo | null;
  connecting: boolean;
  error:      string | null;
  connect:    () => Promise<void>;
  disconnect: () => Promise<void>;
}

export function useWallet(): UseWalletReturn {
  const [wallet,     setWallet]     = useState<WalletInfo | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  const connect = useCallback(async () => {
    setConnecting(true);
    setError(null);
    try {
      const info = await connector.connect();
      setWallet(info);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to connect wallet');
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    await connector.disconnect();
    setWallet(null);
  }, []);

  return { wallet, connecting, error, connect, disconnect };
}
