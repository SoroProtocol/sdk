import { STROOPS_PER_XLM } from '../constants';

/** Convert stroops (bigint) to a human-readable XLM string. */
export function stroopsToXlm(stroops: bigint): string {
  const whole   = stroops / STROOPS_PER_XLM;
  const decimal = stroops % STROOPS_PER_XLM;
  return `${whole}.${decimal.toString().padStart(7, '0').replace(/0+$/, '') || '0'}`;
}

/** Convert XLM string to stroops bigint. */
export function xlmToStroops(xlm: string): bigint {
  const [whole, dec = ''] = xlm.split('.');
  const padded = dec.padEnd(7, '0').slice(0, 7);
  return BigInt(whole) * STROOPS_PER_XLM + BigInt(padded);
}

/** Format a unix timestamp as a human-readable date string. */
export function formatDate(ts: number): string {
  return new Date(ts * 1000).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

/** Format a stream rate as "X XLM/day". */
export function formatRate(ratePerSecond: bigint): string {
  const perDay = ratePerSecond * 86_400n;
  return `${stroopsToXlm(perDay)} XLM/day`;
}

/** Truncate a Stellar address for display: GABC...XYZ */
export function truncateAddress(addr: string, chars = 4): string {
  if (addr.length <= chars * 2 + 3) return addr;
  return `${addr.slice(0, chars)}...${addr.slice(-chars)}`;
}
