import type { Network } from './types';

export const RPC_URLS: Record<Network, string> = {
  MAINNET:  'https://soroban-rpc.mainnet.stellar.gateway.fm',
  TESTNET:  'https://soroban-testnet.stellar.org',
  FUTURENET: 'https://rpc-futurenet.stellar.org',
};

export const HORIZON_URLS: Record<Network, string> = {
  MAINNET:   'https://horizon.stellar.org',
  TESTNET:   'https://horizon-testnet.stellar.org',
  FUTURENET: 'https://horizon-futurenet.stellar.org',
};

export const NETWORK_PASSPHRASES: Record<Network, string> = {
  MAINNET:   'Public Global Stellar Network ; September 2015',
  TESTNET:   'Test SDF Network ; September 2015',
  FUTURENET: 'Test SDF Future Network ; October 2022',
};

export const DEFAULT_NETWORK: Network = 'TESTNET';
export const DEFAULT_FEE    = '100';
export const STROOPS_PER_XLM = 10_000_000n;
export const SDK_VERSION     = '0.1.0';
