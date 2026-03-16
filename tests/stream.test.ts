import { stroopsToXlm, xlmToStroops, formatRate, truncateAddress } from '../src/utils/format';
import { isStellarAddress, isContractId, assertValidTimeRange } from '../src/utils/validate';
import { SoroProtocolError } from '../src/errors';

describe('format utilities', () => {
  it('converts stroops to XLM', () => {
    expect(stroopsToXlm(10_000_000n)).toBe('1.0');
    expect(stroopsToXlm(50_000_000n)).toBe('5.0');
    expect(stroopsToXlm(1_500_000n)).toBe('0.15');
  });

  it('converts XLM to stroops', () => {
    expect(xlmToStroops('1.0')).toBe(10_000_000n);
    expect(xlmToStroops('0.5')).toBe(5_000_000n);
  });

  it('formats rate as XLM/day', () => {
    // 1 XLM per day = 10_000_000 / 86400 ≈ 115 stroops/sec
    const rate = 10_000_000n / 86_400n;
    expect(formatRate(rate)).toContain('XLM/day');
  });

  it('truncates address for display', () => {
    const addr = 'GABC123456789012345678901234567890123456789012345678XYZ';
    const truncated = truncateAddress(addr, 4);
    expect(truncated).toContain('...');
    expect(truncated.length).toBeLessThan(addr.length);
  });
});

describe('validation utilities', () => {
  it('validates Stellar addresses', () => {
    expect(isStellarAddress('GABC1234567890123456789012345678901234567890123456789012')).toBe(true);
    expect(isStellarAddress('invalid')).toBe(false);
    expect(isStellarAddress('')).toBe(false);
  });

  it('validates contract IDs', () => {
    expect(isContractId('CABC1234567890123456789012345678901234567890123456789012')).toBe(true);
    expect(isContractId('GABC1234567890123456789012345678901234567890123456789012')).toBe(false);
  });

  it('throws on invalid time range', () => {
    expect(() => assertValidTimeRange(1000, 500)).toThrow('stop_time');
    expect(() => assertValidTimeRange(1000, 1000)).toThrow('stop_time');
    expect(() => assertValidTimeRange(500, 1000)).not.toThrow();
  });
});

describe('SoroProtocolError', () => {
  it('creates typed errors', () => {
    const err = SoroProtocolError.rpc('connection failed');
    expect(err.code).toBe('RPC_ERROR');
    expect(err.name).toBe('SoroProtocolError');
    expect(err.message).toContain('connection failed');
  });

  it('creates validation errors', () => {
    const err = SoroProtocolError.validation('amount', 'must be positive');
    expect(err.code).toBe('VALIDATION_ERROR');
  });
});
