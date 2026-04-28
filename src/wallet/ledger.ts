import type { WalletConnector, WalletInfo } from './types';
import { SoroProtocolError } from '../errors';

/**
 * Ledger hardware wallet connector.
 * Requires @ledgerhq/hw-transport-webusb and @ledgerhq/hw-app-str.
 */
export class LedgerConnector implements WalletConnector {
  isInstalled(): boolean {
    return typeof navigator !== 'undefined' && 'usb' in navigator;
  }

  async connect(): Promise<WalletInfo> {
    if (!this.isInstalled()) {
      throw SoroProtocolError.validation('wallet', 'WebUSB not available in this browser');
    }
    // Full implementation uses @ledgerhq/hw-transport-webusb
    throw new Error('Ledger support is in development — see #22 for progress');
  }

  async disconnect(): Promise<void> {}

  async getAddress(): Promise<string> {
    throw new Error('Not implemented');
  }

  async signTx(_xdr: string): Promise<string> {
    throw new Error('Not implemented');
  }
}
