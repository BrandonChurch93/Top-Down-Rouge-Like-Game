// The rules' own mathematics (src/core/math.ts): the exact special values, the accuracy against the
// engine's Math in ulps on 200,000 seeded arguments a function, monotone grids, and the frozen bits of
// tests/core/math-bits.json, the anchor a browser is held against (tools/mathcheck.mjs).
//
// To write the frozen bits anew (only when the module is changed on purpose):
//   MATH_BITS_WRITE=1 npx vitest run tests/core/math.test.ts
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as M from '../../src/core/math';
import { Random } from '../../src/core/rng';
import type { Stream } from '../../src/core/rng';

const BITS_FILE = join(import.meta.dirname, 'math-bits.json');
const SEED = 20261202;
const COUNT = 200000;
const BITS_COUNT = 2000;

const f64 = new Float64Array(1);
const u64 = new BigUint64Array(f64.buffer);
/** The sixteen hex digits of a double. */
function hex(x: number): string {
  f64[0] = x;
  return u64[0].toString(16).padStart(16, '0');
}
/** The place of a double in the line of all doubles: neighbours differ by one. */
function ordinal(x: number): bigint {
  f64[0] = x;
  const b = u64[0];
  return b >> 63n ? -(b & 0x7fffffffffffffffn) : b;
}
/** The distance of two doubles in ulps. NaN against NaN is 0; NaN against a number is Infinity. */
function ulps(a: number, b: number): number {
  if (a !== a || b !== b) return a !== a && b !== b ? 0 : Infinity;
  const d = ordinal(a) - ordinal(b);
  return Number(d < 0n ? -d : d);
}

/** m * 2^e by exact steps: no function of the engine's Math makes an argument. */
function ldexp(m: number, e: number): number {
  let x = m;
  for (let i = 0; i < e; i++) x *= 2;
  for (let i = 0; i > e; i--) x *= 0.5;
  return x;
}
/** A positive number whose exponent is uniform between two whole powers of two. */
function logUniform(s: Stream, eMin: number, eMax: number): number {
  return ldexp(1 + s.next(), eMin + s.int(eMax - eMin));
}
function signed(s: Stream, x: number): number {
  return s.next() < 0.5 ? -x : x;
}

type Gen = (s: Stream, i: number) => [number, number];
type Case = { name: string; arity: 1 | 2; mine: (a: number, b: number) => number; theirs: (a: number, b: number) => number; gen: Gen };

const MEDIUM = 1048576 * (M.PI / 2);
const angle: Gen = (s, i) => {
  const c = i % 5;
  if (c === 0) return [s.range(-M.PI / 4, M.PI / 4), 0];
  if (c === 1) return [s.range(-M.TAU, M.TAU), 0];
  if (c === 2) return [s.range(-1e5, 1e5), 0];
  if (c === 3) return [signed(s, s.range(1e5, MEDIUM)), 0];
  return [s.int(200000) * (M.PI / 2) + s.range(-1e-6, 1e-6), 0]; // close to a quarter turn
};
const farAngle: Gen = (s) => [signed(s, logUniform(s, 21, 52)), 0];
const unit: Gen = (s, i) => (i % 3 === 0 ? [signed(s, 1 - logUniform(s, -50, -1)), 0] : [s.range(-1, 1), 0]);
const powGen: Gen = (s, i) => {
  const c = i % 6;
  if (c === 0) return [logUniform(s, -20, 20), s.range(-30, 30)];
  if (c === 1) return [s.range(0, 2), s.range(-5, 5)];
  if (c === 2) return [1 + s.range(-1e-3, 1e-3), s.range(-1e4, 1e4)];
  if (c === 3) {
    const x = logUniform(s, -1074, 1024); // every positive finite number, the result kept finite
    const l = Math.abs(M.log(x));
    return [x, s.range(-1, 1) * (l > 1 ? 700 / l : 700)];
  }
  if (c === 4) return [s.range(0.1, 10), s.int(9) - 4]; // small whole exponents, powInt's among them
  return [s.range(0.5, 2), s.int(201) - 100]; // larger whole exponents
};

const CASES: Case[] = [
  { name: 'sin', arity: 1, mine: (a) => M.sin(a), theirs: (a) => Math.sin(a), gen: angle },
  { name: 'cos', arity: 1, mine: (a) => M.cos(a), theirs: (a) => Math.cos(a), gen: angle },
  { name: 'tan', arity: 1, mine: (a) => M.tan(a), theirs: (a) => Math.tan(a), gen: angle },
  { name: 'atan', arity: 1, mine: (a) => M.atan(a), theirs: (a) => Math.atan(a), gen: (s, i) => (i % 2 ? [s.range(-10, 10), 0] : [signed(s, logUniform(s, -40, 70)), 0]) },
  { name: 'atan2', arity: 2, mine: (a, b) => M.atan2(a, b), theirs: (a, b) => Math.atan2(a, b), gen: (s, i) => (i % 2 ? [s.range(-1, 1), s.range(-1, 1)] : [signed(s, logUniform(s, -300, 300)), signed(s, logUniform(s, -300, 300))]) },
  { name: 'asin', arity: 1, mine: (a) => M.asin(a), theirs: (a) => Math.asin(a), gen: unit },
  { name: 'acos', arity: 1, mine: (a) => M.acos(a), theirs: (a) => Math.acos(a), gen: unit },
  { name: 'exp', arity: 1, mine: (a) => M.exp(a), theirs: (a) => Math.exp(a), gen: (s, i) => (i % 3 === 0 ? [s.range(-1, 1), 0] : i % 3 === 1 ? [s.range(-700, 700), 0] : [signed(s, logUniform(s, -30, 9)), 0]) },
  { name: 'log', arity: 1, mine: (a) => M.log(a), theirs: (a) => Math.log(a), gen: (s, i) => (i % 3 === 0 ? [logUniform(s, -1074, 1024), 0] : i % 3 === 1 ? [1 + s.range(-0.3, 0.42), 0] : [s.range(0, 100), 0]) },
  { name: 'pow', arity: 2, mine: (a, b) => M.pow(a, b), theirs: (a, b) => Math.pow(a, b), gen: powGen },
  { name: 'hypot', arity: 2, mine: (a, b) => M.hypot(a, b), theirs: (a, b) => Math.sqrt(a * a + b * b), gen: (s, i) => (i % 2 ? [s.range(-1e4, 1e4), s.range(-1e4, 1e4)] : [signed(s, logUniform(s, -200, 200)), signed(s, logUniform(s, -200, 200))]) },
  { name: 'cbrt', arity: 1, mine: (a) => M.cbrt(a), theirs: (a) => Math.cbrt(a), gen: (s, i) => (i % 2 ? [s.range(-1e3, 1e3), 0] : [signed(s, logUniform(s, -1074, 1024)), 0]) },
];
const FAR: Case[] = [
  { name: 'sin, far', arity: 1, mine: (a) => M.sin(a), theirs: (a) => Math.sin(a), gen: farAngle },
  { name: 'cos, far', arity: 1, mine: (a) => M.cos(a), theirs: (a) => Math.cos(a), gen: farAngle },
  { name: 'tan, far', arity: 1, mine: (a) => M.tan(a), theirs: (a) => Math.tan(a), gen: farAngle },
];

function worst(c: Case, stream: string, count: number): { max: number; at: [number, number]; over1: number } {
  const s = new Random(SEED).fresh(stream);
  let max = 0;
  let at: [number, number] = [0, 0];
  let over1 = 0;
  for (let i = 0; i < count; i++) {
    const [a, b] = c.gen(s, i);
    const d = ulps(c.mine(a, b), c.theirs(a, b));
    if (d > 1) over1++;
    if (d > max) { max = d; at = [a, b]; }
  }
  return { max, at, over1 };
}

describe('core/math: the exact special values', () => {
  it('sin(0) = 0 with its sign', () => {
    expect(Object.is(M.sin(0), 0)).toBe(true);
    expect(Object.is(M.sin(-0), -0)).toBe(true);
  });
  it('cos(0) = 1', () => { expect(M.cos(0)).toBe(1); expect(M.cos(-0)).toBe(1); });
  it('tan(0) = 0 with its sign', () => { expect(Object.is(M.tan(0), 0)).toBe(true); expect(Object.is(M.tan(-0), -0)).toBe(true); });
  it('atan2(0, 1) = 0', () => { expect(Object.is(M.atan2(0, 1), 0)).toBe(true); });
  it('atan2(-0, 1) = -0', () => { expect(Object.is(M.atan2(-0, 1), -0)).toBe(true); });
  it('atan2(1, 0) = PI / 2', () => { expect(M.atan2(1, 0)).toBe(M.PI / 2); expect(M.atan2(-1, 0)).toBe(-M.PI / 2); });
  it('atan2(0, -1) = PI', () => { expect(M.atan2(0, -1)).toBe(M.PI); });
  it('atan2(-0, -1) = -PI', () => { expect(M.atan2(-0, -1)).toBe(-M.PI); });
  it('atan2(0, 0) = 0', () => { expect(Object.is(M.atan2(0, 0), 0)).toBe(true); });
  it('atan2 of the zeros as Math gives them', () => {
    for (const y of [0, -0]) for (const x of [0, -0]) expect(Object.is(M.atan2(y, x), Math.atan2(y, x))).toBe(true);
  });
  it('atan(1) = PI / 4, atan(-1) = -PI / 4', () => { expect(M.atan(1)).toBe(M.PI / 4); expect(M.atan(-1)).toBe(-M.PI / 4); });
  it('asin(1) = PI / 2, asin(0) = 0, acos(1) = 0, acos(-1) = PI, acos(0) = PI / 2', () => {
    expect(M.asin(1)).toBe(M.PI / 2);
    expect(M.asin(-1)).toBe(-M.PI / 2);
    expect(Object.is(M.asin(0), 0)).toBe(true);
    expect(Object.is(M.asin(-0), -0)).toBe(true);
    expect(Object.is(M.acos(1), 0)).toBe(true);
    expect(M.acos(-1)).toBe(M.PI);
    expect(M.acos(0)).toBe(M.PI / 2);
  });
  it('exp(0) = 1', () => { expect(M.exp(0)).toBe(1); expect(M.exp(-0)).toBe(1); });
  it('log(1) = 0', () => { expect(Object.is(M.log(1), 0)).toBe(true); });
  it('log of every whole power of two is within 1 ulp of Math', () => {
    let max = 0;
    for (let e = -1074; e <= 1023; e++) max = Math.max(max, ulps(M.log(ldexp(1, e)), Math.log(ldexp(1, e))));
    expect(max).toBeLessThanOrEqual(1);
  });
  it('pow(x, 0) = 1', () => { for (const x of [0, -0, 1, -3.5, 1e300, Infinity, -Infinity, NaN]) { expect(M.pow(x, 0)).toBe(1); expect(M.pow(x, -0)).toBe(1); } });
  it('pow(x, 1) = x', () => { for (const x of [0, -0, 0.1, -3.5, 1e300, 5e-324, Infinity, -Infinity]) expect(Object.is(M.pow(x, 1), x)).toBe(true); });
  it('pow(x, 2) = x * x', () => { for (const x of [0, -0, 0.1, -3.5, 1.1, 1e200, 1e-200, 5e-324, Infinity, -Infinity]) expect(Object.is(M.pow(x, 2), x * x)).toBe(true); });
  it('pow(4, 0.5) = 2', () => { expect(M.pow(4, 0.5)).toBe(2); });
  it('pow of whole numbers to whole powers is whole', () => {
    expect(M.pow(2, 10)).toBe(1024);
    expect(M.pow(2, -1)).toBe(0.5);
    expect(M.pow(10, 3)).toBe(1000);
    expect(M.pow(-2, 3)).toBe(-8);
    expect(M.pow(2, 52)).toBe(4503599627370496);
    expect(M.pow(2, -1074)).toBe(5e-324);
    expect(M.pow(2, 1023)).toBe(ldexp(1, 1023));
  });
  it('powInt multiplies in one fixed order', () => {
    const x = 1.1;
    expect(M.powInt(x, 0)).toBe(1);
    expect(M.powInt(x, 1)).toBe(x);
    expect(M.powInt(x, 2)).toBe(x * x);
    expect(M.powInt(x, 3)).toBe(x * (x * x));
    expect(M.powInt(x, 4)).toBe((x * x) * (x * x));
    expect(M.powInt(x, 5)).toBe(x * ((x * x) * (x * x)));
    expect(M.powInt(x, -2)).toBe(1 / (x * x));
    expect(M.powInt(2, 10)).toBe(1024);
    expect(M.powInt(x, NaN)).toBeNaN();
  });
  it('hypot(3, 4) = 5', () => { expect(M.hypot(3, 4)).toBe(5); expect(M.hypot(-3, 4)).toBe(5); expect(M.hypot(0, 0)).toBe(0); });
  it('hypot is Math.sqrt(x * x + y * y) to the bit, and keeps the far ends', () => {
    expect(M.hypot(1.1, 2.3)).toBe(Math.sqrt(1.1 * 1.1 + 2.3 * 2.3));
    expect(ulps(M.hypot(3e200, 4e200), 5e200)).toBeLessThanOrEqual(1);
    expect(ulps(M.hypot(3e-200, 4e-200), 5e-200)).toBeLessThanOrEqual(1);
  });
  it('cbrt(27) = 3, cbrt(-8) = -2, cbrt(0) keeps its sign', () => {
    expect(M.cbrt(27)).toBe(3);
    expect(M.cbrt(-8)).toBe(-2);
    expect(M.cbrt(1)).toBe(1);
    expect(M.cbrt(1e-300)).toBe(1e-100);
    expect(Object.is(M.cbrt(-0), -0)).toBe(true);
  });
  it('PI and TAU are the doubles of Math', () => { expect(M.PI).toBe(Math.PI); expect(M.TAU).toBe(2 * Math.PI); });

  it('NaN in gives NaN out', () => {
    for (const f of [M.sin, M.cos, M.tan, M.atan, M.asin, M.acos, M.exp, M.log, M.cbrt]) expect(f(NaN)).toBeNaN();
    for (const f of [M.atan2, M.hypot]) { expect(f(NaN, 1)).toBeNaN(); expect(f(1, NaN)).toBeNaN(); }
    expect(M.pow(NaN, 1.5)).toBeNaN();
    expect(M.pow(1.5, NaN)).toBeNaN();
    expect(M.pow(-2, 0.5)).toBeNaN();
    expect(M.log(-1)).toBeNaN();
    expect(M.asin(1.0000001)).toBeNaN();
    expect(M.acos(-1.0000001)).toBeNaN();
  });
  it('the infinities and the zeros as Math gives them', () => {
    const ends = [Infinity, -Infinity, 0, -0, 1, -1, 0.5, -0.5, 2, -2, 3, -3, 1e300, -1e300, 5e-324, NaN];
    const one: [string, (x: number) => number, (x: number) => number][] = [
      ['sin', M.sin, Math.sin], ['cos', M.cos, Math.cos], ['tan', M.tan, Math.tan], ['atan', M.atan, Math.atan],
      ['asin', M.asin, Math.asin], ['acos', M.acos, Math.acos], ['exp', M.exp, Math.exp], ['log', M.log, Math.log], ['cbrt', M.cbrt, Math.cbrt],
    ];
    const far = (name: string, x: number) => (name === 'sin' || name === 'cos' || name === 'tan') && Math.abs(x) === 1e300; // PICK 1
    const bad: string[] = [];
    for (const [name, mine, theirs] of one) for (const x of ends) {
      if (far(name, x)) { if (!Number.isNaN(mine(x))) bad.push(`${name}(${x}) is not NaN`); continue; }
      const a = mine(x);
      const b = theirs(x);
      const same = Number.isFinite(b) && b !== 0 ? ulps(a, b) <= 1 : Object.is(a, b);
      if (!same) bad.push(`${name}(${x}) = ${a}, Math gives ${b}`);
    }
    const two: [string, (x: number, y: number) => number, (x: number, y: number) => number][] = [['atan2', M.atan2, Math.atan2], ['pow', M.pow, Math.pow], ['hypot', M.hypot, Math.hypot]];
    for (const [name, mine, theirs] of two) for (const x of ends) for (const y of ends) {
      const a = mine(x, y);
      const b = theirs(x, y);
      const same = Number.isFinite(b) && b !== 0 ? ulps(a, b) <= 1 : Object.is(a, b);
      if (!same) bad.push(`${name}(${x}, ${y}) = ${a}, Math gives ${b}`);
    }
    expect(bad).toEqual([]);
  });
  it('sin(-x) = -sin(x), cos(-x) = cos(x), tan(-x) = -tan(x), atan(-x) = -atan(x), bit for bit', () => {
    const s = new Random(SEED).fresh('math-test/odd');
    let bad = 0;
    for (let i = 0; i < COUNT; i++) {
      const x = angle(s, i)[0];
      if (!Object.is(M.sin(-x), -M.sin(x)) || !Object.is(M.cos(-x), M.cos(x)) || !Object.is(M.tan(-x), -M.tan(x)) || !Object.is(M.atan(-x), -M.atan(x))) bad++;
    }
    expect(bad).toBe(0);
  });
  it("atan2's four quadrants", () => {
    expect(M.atan2(1, 1)).toBe(M.PI / 4);
    expect(M.atan2(1, -1)).toBe(3 * (M.PI / 4));
    expect(M.atan2(-1, -1)).toBe(-3 * (M.PI / 4));
    expect(M.atan2(-1, 1)).toBe(-M.PI / 4);
    const s = new Random(SEED).fresh('math-test/quadrants');
    for (let i = 0; i < 10000; i++) {
      const y = s.range(1e-6, 10);
      const x = s.range(1e-6, 10);
      const a = M.atan2(y, x);
      expect(a > 0 && a < M.PI / 2).toBe(true);
      expect(M.atan2(-y, x)).toBe(-a);
      const b = M.atan2(y, -x);
      expect(b > M.PI / 2 && b < M.PI).toBe(true);
      expect(M.atan2(-y, -x)).toBe(-b);
    }
  });
});

describe('core/math: monotone where the true function is', () => {
  const N = 200000;
  /** The count of steps on a grid where f goes the wrong way (dir +1: must not fall; -1: must not rise). */
  function wrong(f: (x: number) => number, from: number, to: number, dir: number, n = N): number {
    let bad = 0;
    let last = f(from);
    for (let i = 1; i <= n; i++) {
      const v = f(from + ((to - from) * i) / n);
      if (dir > 0 ? v < last : v > last) bad++;
      last = v;
    }
    return bad;
  }
  it('sin rises on [-PI/2, PI/2] and cos falls on [0, PI]', () => {
    expect(wrong(M.sin, -M.PI / 2, M.PI / 2, 1)).toBe(0);
    expect(wrong(M.cos, 0, M.PI, -1)).toBe(0);
  });
  it('tan rises between its poles', () => { expect(wrong(M.tan, -1.5707, 1.5707, 1)).toBe(0); });
  it('atan, asin rise and acos falls', () => {
    expect(wrong(M.atan, -50, 50, 1)).toBe(0);
    expect(wrong(M.asin, -1, 1, 1)).toBe(0);
    expect(wrong(M.acos, -1, 1, -1)).toBe(0);
  });
  it('exp, log, cbrt rise, and pow rises in its base and in its exponent', () => {
    expect(wrong(M.exp, -700, 700, 1)).toBe(0);
    expect(wrong(M.log, 1e-3, 1e3, 1)).toBe(0);
    expect(wrong(M.cbrt, -1e3, 1e3, 1)).toBe(0);
    expect(wrong((x) => M.pow(x, 1.7), 1e-3, 1e3, 1)).toBe(0);
    expect(wrong((y) => M.pow(1.3, y), -50, 50, 1)).toBe(0);
  });
  it('a body that turns does not jitter: atan2 of a turning direction rises all the way round', () => {
    let bad = 0;
    let last = -Infinity;
    for (let i = 1; i < N; i++) {
      const t = -M.PI + (M.TAU * i) / N;
      const a = M.atan2(M.sin(t), M.cos(t));
      if (!(a > last)) bad++;
      last = a;
    }
    expect(bad).toBe(0);
  });
  it('on neighbouring doubles (steps of one ulp, 100,000 of them at each of five places) sin, cos, atan, exp, log never turn back', () => {
    const step = (x: number) => { f64[0] = x; u64[0] += 1n; return f64[0]; };
    const bad: string[] = [];
    const fns: [string, (x: number) => number, number][] = [['sin', M.sin, 1], ['cos', M.cos, -1], ['atan', M.atan, 1], ['exp', M.exp, 1], ['log', M.log, 1]];
    for (const [name, f, dir] of fns) for (const start of [0.1, 0.5, 0.78, 1.2, 1.5]) {
      let x = start;
      let last = f(x);
      let n = 0;
      for (let i = 0; i < 100000; i++) {
        x = step(x);
        const v = f(x);
        if (dir > 0 ? v < last : v > last) n++;
        last = v;
      }
      if (n) bad.push(`${name} from ${start}: ${n}`);
    }
    expect(bad).toEqual([]);
  });
});

describe('core/math: accuracy against the Math of this engine, in ulps', () => {
  const lines: string[] = [];
  for (const c of CASES) {
    it(`${c.name}: within 2 ulp of Math on ${COUNT} seeded arguments`, () => {
      const w = worst(c, `math-test/${c.name}`, COUNT);
      lines.push(`${c.name}: largest ${w.max} ulp (at ${w.at[0]}${c.arity === 2 ? `, ${w.at[1]}` : ''}); more than 1 ulp from Math: ${w.over1} of ${COUNT}`);
      expect(w.max).toBeLessThanOrEqual(2);
    });
  }
  for (const c of FAR) {
    it(`${c.name} (2^21 <= |x| < 2^52): within 2 ulp of Math on ${COUNT} seeded arguments`, () => {
      const w = worst(c, `math-test/${c.name}`, COUNT);
      lines.push(`${c.name}: largest ${w.max} ulp (at ${w.at[0]}); more than 1 ulp from Math: ${w.over1} of ${COUNT}`);
      expect(w.max).toBeLessThanOrEqual(2);
    });
  }
  it('prints the largest error of each function', () => {
    console.log(`core/math against Math (Node ${process.version}):\n  ${lines.join('\n  ')}`);
    expect(lines.length).toBe(CASES.length + FAR.length);
  });
  it('prints the time of a call (not held to a number)', () => {
    const n = 2000000;
    const xs = new Float64Array(1024);
    const s = new Random(SEED).fresh('math-test/speed');
    for (let i = 0; i < xs.length; i++) xs[i] = s.range(-100, 100);
    const time = (f: (a: number, b: number) => number): number => {
      let sum = 0;
      for (let i = 0; i < 200000; i++) sum += f(xs[i & 1023], xs[(i + 7) & 1023]);
      const t0 = process.hrtime.bigint();
      for (let i = 0; i < n; i++) sum += f(xs[i & 1023], xs[(i + 7) & 1023]);
      const ns = Number(process.hrtime.bigint() - t0) / n;
      return sum === sum ? ns : ns;
    };
    const out: string[] = [];
    for (const c of CASES) out.push(`${c.name}: ${time(c.mine).toFixed(1)} ns, Math ${time(c.theirs).toFixed(1)} ns`);
    console.log(`core/math, ns a call (Node ${process.version}, arguments in [-100, 100)):\n  ${out.join('\n  ')}`);
    expect(out.length).toBe(CASES.length);
  });
});

describe('core/math: the frozen bits', () => {
  function bitsNow(): Record<string, string> {
    const out: Record<string, string> = {};
    for (const c of CASES) {
      const s = new Random(SEED).fresh(`math-bits/${c.name}`);
      let all = '';
      for (let i = 0; i < BITS_COUNT; i++) {
        const [a, b] = c.gen(s, i);
        all += hex(c.mine(a, b));
      }
      out[c.name] = all;
    }
    const s = new Random(SEED).fresh('math-bits/powInt');
    let all = '';
    for (let i = 0; i < BITS_COUNT; i++) all += hex(M.powInt(s.range(0.5, 2), s.int(129) - 64));
    out.powInt = all;
    return out;
  }
  if (process.env.MATH_BITS_WRITE) {
    it('writes tests/core/math-bits.json anew', () => {
      const note = `The bits of src/core/math.ts in Node, ${BITS_COUNT} seeded arguments a function (seed ${SEED}, streams math-bits/<name>), sixteen hex digits a result. Made by tests/core/math.test.ts with MATH_BITS_WRITE=1.`;
      writeFileSync(BITS_FILE, `${JSON.stringify({ note, seed: SEED, count: BITS_COUNT, bits: bitsNow() }, null, 1)}\n`);
      expect(existsSync(BITS_FILE)).toBe(true);
    });
    return;
  }
  const frozen = JSON.parse(readFileSync(BITS_FILE, 'utf8')) as { seed: number; count: number; bits: Record<string, string> };
  const now = bitsNow();
  it('holds every function of the module', () => {
    expect(Object.keys(frozen.bits).sort()).toEqual(Object.keys(now).sort());
    expect(frozen.seed).toBe(SEED);
    expect(frozen.count).toBe(BITS_COUNT);
  });
  for (const name of Object.keys(now)) {
    it(`${name}: no result's bits have changed`, () => {
      const a = frozen.bits[name] ?? '';
      const b = now[name];
      const changed: string[] = [];
      for (let i = 0; i < BITS_COUNT; i++) {
        const was = a.slice(i * 16, i * 16 + 16);
        const is = b.slice(i * 16, i * 16 + 16);
        if (was !== is && changed.length < 5) changed.push(`argument ${i}: was ${was}, is ${is}`);
      }
      expect(changed).toEqual([]);
      expect(b.length).toBe(BITS_COUNT * 16);
    });
  }
});
