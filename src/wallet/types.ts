export interface WalletInfo {
  address:  string;
  network:  string;
  isConnected: boolean;
}

export interface WalletConnector {
  connect():    Promise<WalletInfo>;
  disconnect(): Promise<void>;
  getAddress(): Promise<string>;
  signTx(xdr: string): Promise<string>;
  isInstalled(): boolean;
}
