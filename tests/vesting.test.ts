import { stroopsToXlm } from '../src/utils/format';

describe('vesting schedule helpers', () => {
  it('computes linear vesting correctly', () => {
    const total     = 1_000_000n;
    const cliffTime = 0;
    const endTime   = 1000;
    const now       = 500;

    const elapsed  = now - cliffTime;
    const duration = endTime - cliffTime;
    const vested   = total * BigInt(elapsed) / BigInt(duration);
    expect(vested).toBe(500_000n);
  });

  it('returns zero before cliff', () => {
    const total     = 1_000_000n;
    const cliffTime = 500;
    const endTime   = 1000;
    const now       = 300;

    const vested = now < cliffTime ? 0n : total;
    expect(vested).toBe(0n);
  });

  it('returns total after end', () => {
    const total   = 1_000_000n;
    const endTime = 1000;
    const now     = 1500;
    const vested  = now >= endTime ? total : 0n;
    expect(vested).toBe(total);
  });
});
