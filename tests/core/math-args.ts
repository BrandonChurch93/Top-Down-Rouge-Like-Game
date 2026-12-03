// The seeded arguments of the mathematics' checks, one list for the test (tests/core/math.test.ts) and for
// the engine against engine check (tools/mathcheck.mjs, which bundles this file for the page). No function
// of the engine's Math makes an argument: an argument is the same double in every engine.
import * as M from '../../src/core/math';
import { Random } from '../../src/core/rng';
import type { Stream } from '../../src/core/rng';

export const SEED = 20261202;
export const COUNT = 200000;
export const BITS_COUNT = 2000;

const f64 = new Float64Array(1);
const u64 = new BigUint64Array(f64.buffer);
/** The sixteen hex digits of a double. */
export function hex(x: number): string {
  f64[0] = x;
  return u64[0].toString(16).padStart(16, '0');
}
/** The place of a double in the line of all doubles: neighbours differ by one. */
export function ordinal(x: number): bigint {
  f64[0] = x;
  const b = u64[0];
  return b >> 63n ? -(b & 0x7fffffffffffffffn) : b;
}
/** The distance of two doubles in ulps. NaN against NaN is 0; NaN against a number is Infinity. */
export function ulps(a: number, b: number): number {
  if (a !== a || b !== b) return a !== a && b !== b ? 0 : Infinity;
  const d = ordinal(a) - ordinal(b);
  return Number(d < 0n ? -d : d);
}

/** m * 2^e by exact steps: no function of the engine's Math makes an argument. */
export function ldexp(m: number, e: number): number {
  let x = m;
  for (let i = 0; i < e; i++) x *= 2;
  for (let i = 0; i > e; i--) x *= 0.5;
  return x;
}
/** A positive number whose exponent is uniform between two whole powers of two. */
export function logUniform(s: Stream, eMin: number, eMax: number): number {
  return ldexp(1 + s.next(), eMin + s.int(eMax - eMin));
}
export function signed(s: Stream, x: number): number {
  return s.next() < 0.5 ? -x : x;
}

export type Gen = (s: Stream, i: number) => [number, number];
export type Case = { name: string; arity: 1 | 2; mine: (a: number, b: number) => number; theirs: (a: number, b: number) => number; gen: Gen };

const MEDIUM = 1048576 * (M.PI / 2);
export const angle: Gen = (s, i) => {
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

export const CASES: Case[] = [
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
  { name: 'hypot', arity: 2, mine: (a, b) => M.hypot(a, b), theirs: (a, b) => Math.hypot(a, b), gen: (s, i) => (i % 2 ? [s.range(-1e4, 1e4), s.range(-1e4, 1e4)] : [signed(s, logUniform(s, -200, 200)), signed(s, logUniform(s, -200, 200))]) },
  { name: 'cbrt', arity: 1, mine: (a) => M.cbrt(a), theirs: (a) => Math.cbrt(a), gen: (s, i) => (i % 2 ? [s.range(-1e3, 1e3), 0] : [signed(s, logUniform(s, -1074, 1024)), 0]) },
];
export const FAR: Case[] = [
  { name: 'sin, far', arity: 1, mine: (a) => M.sin(a), theirs: (a) => Math.sin(a), gen: farAngle },
  { name: 'cos, far', arity: 1, mine: (a) => M.cos(a), theirs: (a) => Math.cos(a), gen: farAngle },
  { name: 'tan, far', arity: 1, mine: (a) => M.tan(a), theirs: (a) => Math.tan(a), gen: farAngle },
];

/** The bits of `count` results of a function, its own and the engine's Math, sixteen hex digits each. */
export function run(name: string, stream: string, count: number): { mine: string; math: string } {
  const c = [...CASES, ...FAR].find((k) => k.name === name);
  if (!c) throw new Error(`no function named ${name}`);
  const s = new Random(SEED).fresh(stream);
  const mine: string[] = [];
  const math: string[] = [];
  for (let i = 0; i < count; i++) {
    const [a, b] = c.gen(s, i);
    mine.push(hex(c.mine(a, b)));
    math.push(hex(c.theirs(a, b)));
  }
  return { mine: mine.join(''), math: math.join('') };
}

/** The frozen list of tests/core/math-bits.json as the module gives it now. */
export function bitsNow(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const c of CASES) out[c.name] = run(c.name, `math-bits/${c.name}`, BITS_COUNT).mine;
  const s = new Random(SEED).fresh('math-bits/powInt');
  let all = '';
  for (let i = 0; i < BITS_COUNT; i++) all += hex(M.powInt(s.range(0.5, 2), s.int(129) - 64));
  out.powInt = all;
  return out;
}

export function names(): string[] {
  return [...CASES, ...FAR].map((c) => c.name);
}
