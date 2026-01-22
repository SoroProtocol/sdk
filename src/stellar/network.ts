import { Networks, SorobanRpc } from '@stellar/stellar-sdk';
import { NETWORK_PASSPHRASES, RPC_URLS } from '../constants';
import type { Network } from '../types';

export function getNetworkPassphrase(network: Network): string {
  return NETWORK_PASSPHRASES[network];
}

export function getRpcUrl(network: Network, override?: string): string {
  return override ?? RPC_URLS[network];
}

export function buildSorobanRpcServer(network: Network, rpcUrl?: string): SorobanRpc.Server {
  return new SorobanRpc.Server(getRpcUrl(network, rpcUrl));
}
