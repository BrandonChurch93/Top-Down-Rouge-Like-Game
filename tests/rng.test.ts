import { describe, expect, it } from 'vitest';
import { Random, Stream, hashUnit } from '../src/core/rng';

const SEED = 20261202;
const take = (s: Stream, n: number) => Array.from({ length: n }, () => s.uint32());

describe('the seeded generator', () => {
  it('repeats: the same seed and name give the same numbers', () => {
    expect(take(new Random(SEED).stream('spawn'), 50)).toEqual(take(new Random(SEED).stream('spawn'), 50));
  });
  it('another seed or another name gives other numbers', () => {
    const a = take(new Random(SEED).stream('spawn'), 20);
    expect(take(new Random(SEED + 1).stream('spawn'), 20)).not.toEqual(a);
    expect(take(new Random(SEED).stream('cards'), 20)).not.toEqual(a);
  });
  it('a draw added to one named stream moves no other', () => {
    const quiet = new Random(SEED);
    const expected = take(quiet.stream('cards'), 30);
    const busy = new Random(SEED);
    const got: number[] = [];
    for (let i = 0; i < 30; i++) {
      // Other systems draw between every draw of `cards`, and one more each time.
      for (let k = 0; k <= i; k++) busy.stream('spawn').next();
      busy.stream('embers').next();
      got.push(busy.stream('cards').uint32());
    }
    expect(got).toEqual(expected);
  });
  it('keeps a stream between calls and counts its draws', () => {
    const r = new Random(SEED);
    const first = r.stream('a').uint32();
    const second = r.stream('a').uint32();
    expect([first, second]).toEqual(take(r.fresh('a'), 2));
    expect(r.report()).toEqual({ a: 2 });
  });
  it('gives numbers in [0, 1) that are spread', () => {
    const s = new Random(SEED).stream('spread');
    let sum = 0;
    for (let i = 0; i < 20000; i++) {
      const v = s.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
      sum += v;
    }
    expect(sum / 20000).toBeGreaterThan(0.48);
    expect(sum / 20000).toBeLessThan(0.52);
  });
  it('refuses a seed that is not a whole number', () => {
    expect(() => new Random(1.5)).toThrow(/whole number/);
  });
  it('hashUnit is a pure function of its whole numbers', () => {
    expect(hashUnit(1, 2, 3)).toBe(hashUnit(1, 2, 3));
    expect(hashUnit(1, 2, 3)).not.toBe(hashUnit(1, 3, 2));
    expect(hashUnit(7, 0)).toBeLessThan(1);
  });
});
