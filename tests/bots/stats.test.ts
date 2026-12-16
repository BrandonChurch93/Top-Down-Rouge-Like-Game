// The statistics of the riders' table. No number of the game is here: the lists are counts made by the test.
import { describe, expect, it } from 'vitest';
import { Z95, inside, median, medianInterval, rateInterval, reaches, readLr93 } from '../../bots/stats';
import { PACK_MS } from './limits';

const list = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

describe('the middle of a list', () => {
  it('is the middle value of an odd list and the mean of the two middle values of an even one', () => {
    const odd = list(5);
    const even = list(6);
    expect(median(odd)).toBe(odd[2]);
    expect(median(even)).toBe((even[2]! + even[3]!) / 2);
    expect(median([])).toBeNull();
    expect(median([...odd].reverse())).toBe(odd[2]);
    // The reverse above keeps the middle value in the middle place; this list does not, so only an ordering finds it.
    expect(median([...odd.slice(3), ...odd.slice(0, 3)])).toBe(odd[2]);
  }, PACK_MS);
});

describe('the 95% interval of a rate (Wilson)', () => {
  it('holds the rate, stays inside 0 to 1 and narrows as the seed count grows', () => {
    const few = rateInterval(10, 20)!;
    const many = rateInterval(150, 300)!;
    expect(few.lo).toBeLessThan(10 / 20);
    expect(few.hi).toBeGreaterThan(10 / 20);
    expect(many.hi - many.lo).toBeLessThan(few.hi - few.lo);
    const all = rateInterval(20, 20)!;
    expect(all.hi).toBe(1);
    expect(all.lo).toBeLessThan(1);
    expect(all.lo).toBeGreaterThan(0);
    const none = rateInterval(0, 20)!;
    expect(none.lo).toBe(0);
    expect(none.hi).toBeGreaterThan(0);
    expect(rateInterval(0, 0)).toBeNull();
  }, PACK_MS);

  it('at a half is near the normal reading, half a width of Z95 * sqrt(1 / (4 n))', () => {
    const n = 600;
    const i = rateInterval(n / 2, n)!;
    const normal = Z95 * Math.sqrt(1 / (4 * n));
    expect(Math.abs((i.hi - i.lo) / 2 - normal)).toBeLessThan(normal / 100);
  }, PACK_MS);

  it('with all seeds a hit, its low edge is n / (n + Z95 squared)', () => {
    const n = 300;
    expect(rateInterval(n, n)!.lo).toBeCloseTo(n / (n + Z95 * Z95), 12);
  }, PACK_MS);
});

describe('the 95% interval of a median (order statistics)', () => {
  it('holds the median, lies inside the range and narrows in rank as the count grows', () => {
    for (const n of [1, 2, 5, 20, 300]) {
      const values = list(n);
      const i = medianInterval(values)!;
      const m = median(values)!;
      expect(i.lo).toBeLessThanOrEqual(m);
      expect(i.hi).toBeGreaterThanOrEqual(m);
      expect(i.lo).toBeGreaterThanOrEqual(values[0]!);
      expect(i.hi).toBeLessThanOrEqual(values[n - 1]!);
    }
    const wide = medianInterval(list(20))!;
    const narrow = medianInterval(list(300))!;
    expect((narrow.hi - narrow.lo) / 300).toBeLessThan((wide.hi - wide.lo) / 20);
    expect(medianInterval([])).toBeNull();
    // The same values in another order give the same interval: the ranks are read off the ordered list.
    const inOrder = list(20);
    expect(medianInterval([...inOrder.slice(7), ...inOrder.slice(0, 7)])).toEqual(medianInterval(inOrder));
  }, PACK_MS);

  it('the ranks left out on each side are within one of n / 2 - Z95 * sqrt(n) / 2', () => {
    const n = 300;
    const i = medianInterval(list(n))!;
    const out = n / 2 - (Z95 * Math.sqrt(n)) / 2;
    expect(Math.abs(i.lo - out)).toBeLessThanOrEqual(1);
    expect(Math.abs(n - i.hi - out)).toBeLessThanOrEqual(2);
  }, PACK_MS);
});

describe('the three words of LR93', () => {
  const band = { lo: 2, hi: 4, loOpen: false, hiOpen: false };
  it('met inside the band, its edges counted in', () => {
    expect(readLr93(band.lo, null, band)).toBe('met');
    expect(readLr93(band.hi, null, band)).toBe('met');
    expect(readLr93((band.lo + band.hi) / 2, null, band)).toBe('met');
  }, PACK_MS);
  it('at the edge when outside but the interval reaches the band', () => {
    expect(readLr93(band.hi + 1, { lo: band.hi, hi: band.hi + 2 }, band)).toBe('at the edge');
    expect(readLr93(band.lo - 1, { lo: band.lo - 2, hi: band.lo }, band)).toBe('at the edge');
  }, PACK_MS);
  it('not met when the whole interval is outside, or when there is no interval', () => {
    expect(readLr93(band.hi + 2, { lo: band.hi + 1, hi: band.hi + 3 }, band)).toBe('not met');
    expect(readLr93(band.hi + 1, null, band)).toBe('not met');
  }, PACK_MS);
  it('an open edge ("under") is itself outside', () => {
    const under = { lo: null, hi: band.hi, loOpen: false, hiOpen: true };
    expect(inside(band.hi, under)).toBe(false);
    expect(inside(band.hi - 1, under)).toBe(true);
    expect(reaches({ lo: band.hi, hi: band.hi + 1 }, under)).toBe(false);
    expect(reaches({ lo: band.hi - 1, hi: band.hi + 1 }, under)).toBe(true);
  }, PACK_MS);
});
