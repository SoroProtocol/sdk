import { buildSorobanRpcServer }  from './stellar/network';
import { FreighterConnector }     from './wallet/freighter';
import { createStream }           from './stream/create';
import { cancelStream }           from './stream/cancel';
import { withdrawStream }         from './stream/withdraw';
import { getStreamBalance, getStream } from './stream/balance';
import { batchCreateStreams }     from './stream/batch';
import { createVesting }          from './vesting/create';
import { claimVesting }           from './vesting/claim';
import type {
  ClientConfig, Network,
  CreateStreamParams, CreateVestingParams, Stream,
} from './types';
import { DEFAULT_NETWORK } from './constants';
import { SoroProtocolError } from './errors';

export class SoroProtocolClient {
  private readonly config: Required<Pick<ClientConfig, 'network' | 'contractId'>>
    & Partial<Pick<ClientConfig, 'rpcUrl' | 'horizonUrl'>>;

  readonly wallet: FreighterConnector;

  constructor(config: ClientConfig) {
    if (!config.contractId) throw SoroProtocolError.validation('contractId', 'required');
    this.config = {
      network:    config.network ?? DEFAULT_NETWORK,
      contractId: config.contractId,
      rpcUrl:     config.rpcUrl,
      horizonUrl: config.horizonUrl,
    };
    this.wallet = new FreighterConnector();
  }

  // ── Streams ────────────────────────────────────────────────────────────────

  async createStream(params: Omit<CreateStreamParams, 'sender'> & { sender?: string }) {
    const sender = params.sender ?? (await this.wallet.getAddress());
    return createStream(this.config, { ...params, sender }, xdr => this.wallet.signTx(xdr));
  }

  async cancelStream(streamId: bigint, sender?: string) {
    const s = sender ?? (await this.wallet.getAddress());
    return cancelStream(this.config, streamId, s, xdr => this.wallet.signTx(xdr));
  }

  async withdrawStream(streamId: bigint, recipient?: string) {
    const r = recipient ?? (await this.wallet.getAddress());
    return withdrawStream(this.config, streamId, r, xdr => this.wallet.signTx(xdr));
  }

  async getStreamBalance(streamId: bigint): Promise<bigint> {
    return getStreamBalance(this.config, streamId);
  }

  async getStream(streamId: bigint): Promise<Record<string, unknown>> {
    return getStream(this.config, streamId);
  }

  async batchCreateStreams(
    streams: Omit<CreateStreamParams, 'sender'>[],
    sender?: string,
  ) {
    const s = sender ?? (await this.wallet.getAddress());
    return batchCreateStreams(
      this.config,
      streams,
      s,
      xdr => this.wallet.signTx(xdr),
    );
  }

  // ── Vesting ────────────────────────────────────────────────────────────────

  async createVesting(params: CreateVestingParams) {
    return createVesting(this.config, params, xdr => this.wallet.signTx(xdr));
  }

  async claimVesting(scheduleId: bigint, beneficiary?: string) {
    const b = beneficiary ?? (await this.wallet.getAddress());
    return claimVesting(this.config, scheduleId, b, xdr => this.wallet.signTx(xdr));
  }

  // ── Utilities ──────────────────────────────────────────────────────────────

  getNetwork(): Network { return this.config.network; }

  getRpcServer() {
    return buildSorobanRpcServer(this.config.network, this.config.rpcUrl);
  }
}
