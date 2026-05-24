import type { WalletConnector, WalletInfo } from './types';
import { SoroProtocolError } from '../errors';

declare global {
  interface Window {
    freighter?: {
      isConnected():             Promise<{ isConnected: boolean }>;
      getAddress():              Promise<{ address: string }>;
      getNetwork():              Promise<{ network: string; networkPassphrase: string }>;
      signTransaction(xdr: string, opts?: object): Promise<{ signedTxXdr: string }>;
    };
  }
}

export class FreighterConnector implements WalletConnector {
  isInstalled(): boolean {
    return typeof window !== 'undefined' && !!window.freighter;
  }

  async connect(): Promise<WalletInfo> {
    if (!this.isInstalled()) {
      throw SoroProtocolError.validation('wallet', 'Freighter extension not installed');
    }
    const { isConnected } = await window.freighter!.isConnected();
    if (!isConnected) {
      throw SoroProtocolError.validation('wallet', 'Freighter is not connected');
    }
    const { address } = await window.freighter!.getAddress();
    const { network } = await window.freighter!.getNetwork();
    return { address, network, isConnected: true };
  }

  async disconnect(): Promise<void> {
    // Freighter does not expose a disconnect API — clearing local state is sufficient
  }

  async getAddress(): Promise<string> {
    if (!this.isInstalled()) {
      throw SoroProtocolError.validation('wallet', 'Freighter extension not installed');
    }
    const { address } = await window.freighter!.getAddress();
    return address;
  }

  async signTx(xdr: string): Promise<string> {
    const { networkPassphrase } = await window.freighter!.getNetwork();
    const { signedTxXdr } = await window.freighter!.signTransaction(xdr, {
      networkPassphrase,
    });
    return signedTxXdr;
  }
}
