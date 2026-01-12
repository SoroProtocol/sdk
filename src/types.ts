export type Network = 'MAINNET' | 'TESTNET' | 'FUTURENET';

export interface ClientConfig {
  network:     Network;
  contractId:  string;
  rpcUrl?:     string;
  horizonUrl?: string;
}

export interface Stream {
  id:             bigint;
  sender:         string;
  recipient:      string;
  token:          string;
  ratePerSecond:  bigint;
  startTime:      number;
  stopTime:       number;
  withdrawn:      bigint;
  cancelled:      boolean;
}

export interface CreateStreamParams {
  sender:        string;
  recipient:     string;
  token:         string;
  ratePerSecond: bigint;
  startTime:     number;
  stopTime:      number;
}

export interface VestingSchedule {
  id:          bigint;
  beneficiary: string;
  token:       string;
  totalAmount: bigint;
  startTime:   number;
  cliffTime:   number;
  endTime:     number;
  claimed:     bigint;
  revoked:     boolean;
}

export interface CreateVestingParams {
  funder:      string;
  beneficiary: string;
  token:       string;
  totalAmount: bigint;
  startTime:   number;
  cliffTime:   number;
  endTime:     number;
}

export interface TxResult {
  txHash:   string;
  ledger:   number;
  success:  boolean;
}
