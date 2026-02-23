import { buildSorobanRpcServer } from './stellar/network';
import { FreighterConnector } from './wallet/freighter';
import { createStream }   from './stream/create';
import { cancelStream }   from './stream/cancel';
import { withdrawStream } from './stream/withdraw';
import { getStreamBalance } from './stream/balance';
import { createVesting }  from './vesting/create';
import { claimVesting }   from './vesting/claim';
import type {
  ClientConfig, Network,
  CreateStreamParams, CreateVestingParams, TxResult,
} from './types';
import { DEFAULT_NETWORK } from './constants';

export class SoroProtocolClient {
  private readonly config: ClientConfig;
  readonly wallet: FreighterConnector;

  constructor(config: Partial<ClientConfig> & { contractId: string }) {
    this.config = {
      network:    config.network ?? DEFAULT_NETWORK,
      contractId: config.contractId,
      rpcUrl:     config.rpcUrl,
      horizonUrl: config.horizonUrl,
    };
    this.wallet = new FreighterConnector();
  }

  // ── Streams ────────────────────────────────────────────────────────────

  async createStream(params: CreateStreamParams) {
    const sign = (xdr: string) => this.wallet.signTx(xdr);
    return createStream(this.config, params, sign);
  }

  async cancelStream(streamId: bigint, sender: string) {
    const sign = (xdr: string) => this.wallet.signTx(xdr);
    return cancelStream(this.config, streamId, sender, sign);
  }

  async withdrawStream(streamId: bigint, recipient: string) {
    const sign = (xdr: string) => this.wallet.signTx(xdr);
    return withdrawStream(this.config, streamId, recipient, sign);
  }

  async getStreamBalance(streamId: bigint): Promise<bigint> {
    return getStreamBalance(this.config, streamId);
  }

  // ── Vesting ────────────────────────────────────────────────────────────

  async createVesting(params: CreateVestingParams) {
    const sign = (xdr: string) => this.wallet.signTx(xdr);
    return createVesting(this.config, params, sign);
  }

  async claimVesting(scheduleId: bigint, beneficiary: string) {
    const sign = (xdr: string) => this.wallet.signTx(xdr);
    return claimVesting(this.config, scheduleId, beneficiary, sign);
  }
}
