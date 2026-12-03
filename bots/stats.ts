// The statistics of the riders' table: the middle of a list, the 95% interval of a rate and of a median at a
// seed count, and the reading in the three words of LR93 (game-plan/LEAD-RULINGS.md, LR93: met, at the edge,
// not met). Nothing here is a number of the game: Z95 is the two-sided 95% point of the normal curve.

/** The two-sided 95% point of the standard normal curve: a constant of statistics. */
export const Z95 = 1.959963984540054;

export interface Interval {
  lo: number;
  hi: number;
}

/** The median as the plan's model takes it (Python's statistics.median): the mean of the two middle values of an even list. */
export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 === 1 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}

/** The 95% interval of a rate of `hits` in `n` (Wilson's score interval): it stays inside 0 to 1 and holds near 0 and 1. */
export function rateInterval(hits: number, n: number): Interval | null {
  if (n <= 0) return null;
  const p = hits / n;
  const z2 = Z95 * Z95;
  const centre = (p + z2 / (2 * n)) / (1 + z2 / n);
  const half = (Z95 * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / (1 + z2 / n);
  return { lo: Math.max(0, centre - half), hi: Math.min(1, centre + half) };
}

/**
 * The 95% interval of a median of n values, by order statistics (no shape of the spread is assumed): the
 * values at the ranks n/2 -+ Z95 * sqrt(n) / 2, widened to whole ranks. With few values it is the whole range.
 */
export function medianInterval(values: readonly number[]): Interval | null {
  const n = values.length;
  if (n === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const half = (Z95 * Math.sqrt(n)) / 2;
  const lo = Math.max(1, Math.floor(n / 2 - half));
  const hi = Math.min(n, Math.ceil(n / 2 + half) + 1);
  return { lo: s[lo - 1]!, hi: s[hi - 1]! };
}

/** A band of the plan: its two edges (null when open on that side) and whether an edge itself is outside ("under 90%"). */
export interface Edges {
  lo: number | null;
  hi: number | null;
  loOpen: boolean;
  hiOpen: boolean;
}

export function inside(value: number, band: Edges): boolean {
  if (band.lo !== null && (band.loOpen ? value <= band.lo : value < band.lo)) return false;
  if (band.hi !== null && (band.hiOpen ? value >= band.hi : value > band.hi)) return false;
  return true;
}

/** True when the interval and the band share a point. */
export function reaches(interval: Interval, band: Edges): boolean {
  if (band.lo !== null && (band.loOpen ? interval.hi <= band.lo : interval.hi < band.lo)) return false;
  if (band.hi !== null && (band.hiOpen ? interval.lo >= band.hi : interval.lo > band.hi)) return false;
  return true;
}

/** The three words of LR93. */
export type Lr93 = 'met' | 'at the edge' | 'not met';

/**
 * LR93: met when the reading is inside its band; at the edge when the reading is outside but its 95% interval
 * reaches the band; not met when the whole interval is outside. A reading with no interval (the model prints
 * no spread) is not met as it reads when outside.
 */
export function readLr93(value: number, interval: Interval | null, band: Edges): Lr93 {
  if (inside(value, band)) return 'met';
  if (interval && reaches(interval, band)) return 'at the edge';
  return 'not met';
}
