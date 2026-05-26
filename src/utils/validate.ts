import { SoroProtocolError } from '../errors';

const STELLAR_ADDRESS_RE = /^G[A-Z2-7]{55}$/;
const CONTRACT_ID_RE     = /^C[A-Z2-7]{55}$/;

export function isStellarAddress(addr: string): boolean {
  return STELLAR_ADDRESS_RE.test(addr);
}

export function isContractId(id: string): boolean {
  return CONTRACT_ID_RE.test(id);
}

export function assertStellarAddress(addr: string, field = 'address'): void {
  if (!isStellarAddress(addr)) {
    throw SoroProtocolError.validation(field, `invalid Stellar address: ${addr}`);
  }
}

export function assertPositive(value: bigint, field = 'value'): void {
  if (value <= 0n) {
    throw SoroProtocolError.validation(field, `must be positive, got ${value}`);
  }
}

export function assertValidTimeRange(start: number, stop: number): void {
  if (stop <= start) {
    throw SoroProtocolError.validation('stop_time', `stop_time (${stop}) must be after start_time (${start})`);
  }
}

const U64_MAX = 2n ** 64n - 1n;

export function assertU64Range(value: bigint, field = 'id'): void {
  if (value < 0n || value > U64_MAX) {
    throw SoroProtocolError.validation(field, `value ${value} is out of u64 range [0, ${U64_MAX}]`);
  }
}
