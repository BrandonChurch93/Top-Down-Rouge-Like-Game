// The states the styles make on a part's own picture (the lead's mail of Dec 3, 2026, 9:21 AM MT, point 2,
// MEASURED by the kit's painter: src/data/ui/styles.json `states`, each a glow or a filter): the state's
// `filter` and its `effect` (a name of `effects`) are CSS filter lists, read here into what the painter lays:
// one colour matrix for the functions that move colours, and a glow a `drop-shadow`. Every number is the
// styles' own, read by the state's name; none is typed. No Pixi: this file is plain data and sums.
import styles from '../data/ui/styles.json';
import { parsePaint } from './compose';

/** A soft copy of the part's shape in one colour under it: `blur`, `dx`, `dy` in the styles' px. */
export interface Glow { dx: number; dy: number; blur: number; color: number; alpha: number }

/**
 * How a state changes its part's picture: `matrix` is a colour matrix of four rows of five (red, green, blue,
 * alpha; the fifth of a row is added, in shares of the whole), or null where no colour moves; `glows` in the
 * order the styles write them (the tightest first).
 */
export interface Look { matrix: number[] | null; glows: Glow[] }

const ROWS = 4;
const COLS = 5;
const IDENTITY: readonly number[] = Array.from({ length: ROWS * COLS }, (_, i) => (i % COLS === Math.floor(i / COLS) ? 1 : 0));
/** How much of the light of a colour each channel carries (CSS Filter Effects Module Level 1, `grayscale()`): the measure of the web, no number of the game. */
const LIGHT = [0.2126, 0.7152, 0.0722] as const;
const WHOLE = 100; // a share written with a percent sign
const CHANNEL_MOST = 255;

/** The matrix of doing `first`, then `then`. */
function after(first: readonly number[], then: readonly number[]): number[] {
  const out: number[] = [];
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      let sum = c === COLS - 1 ? then[r * COLS + c]! : 0;
      for (let k = 0; k < ROWS; k += 1) sum += then[r * COLS + k]! * first[k * COLS + c]!;
      out.push(sum);
    }
  }
  return out;
}

/** Each colour channel `amount` of itself and the rest of the colour's light (CSS `saturate(amount)`; `grayscale(g)` is this at 1 - g). */
function saturate(amount: number): number[] {
  const m = [...IDENTITY];
  for (let r = 0; r < LIGHT.length; r += 1) for (let c = 0; c < LIGHT.length; c += 1) m[r * COLS + c] = LIGHT[c]! * (1 - amount) + (r === c ? amount : 0);
  return m;
}

function brightness(amount: number): number[] {
  const m = [...IDENTITY];
  for (let r = 0; r < LIGHT.length; r += 1) m[r * COLS + r] = amount;
  return m;
}

const FUNCTION = /([a-z-]+)\(((?:[^()]|\([^()]*\))*)\)/g;
const amountOf = (word: string): number => (word.trim().endsWith('%') ? Number(word.trim().slice(0, -1)) / WHOLE : Number(word.trim()));
const lengthOf = (word: string): number => Number(word.endsWith('px') ? word.slice(0, -'px'.length) : word);

/**
 * A CSS filter list as a look, or null where it holds a function this painter does not draw (so a state is
 * never drawn half): `brightness`, `saturate`, `grayscale` (a number or a percent) and `drop-shadow(<x> <y>
 * <blur> <colour>)`. The colour functions are joined into one matrix in the order written. An empty list is no look.
 */
export function lookOf(css: string): Look | null {
  let matrix: number[] | null = null;
  const glows: Glow[] = [];
  for (const found of css.matchAll(FUNCTION)) {
    const [, name, inside] = found as unknown as [string, string, string];
    if (name === 'drop-shadow') {
      const colour = inside.match(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/);
      const paint = colour !== null ? parsePaint(colour[0]) : null;
      const lengths = (colour !== null ? inside.replace(colour[0], ' ') : inside).trim().split(/\s+/).map(lengthOf);
      if (paint === null || lengths.length < 2 || lengths.length > 3 || lengths.some((n) => !Number.isFinite(n)) || (lengths[2] ?? 0) < 0) return null;
      glows.push({ dx: lengths[0]!, dy: lengths[1]!, blur: lengths[2] ?? 0, color: paint.color, alpha: paint.alpha });
      continue;
    }
    const amount = inside.trim() === '' ? Number.NaN : amountOf(inside);
    if (!Number.isFinite(amount) || amount < 0) return null;
    // A colour function after a glow would move the glow's colour too: not drawn, so not read.
    if (glows.length > 0) return null;
    let step: number[];
    if (name === 'brightness') step = brightness(amount);
    else if (name === 'saturate') step = saturate(amount);
    else if (name === 'grayscale') step = saturate(1 - Math.min(1, amount));
    else return null;
    matrix = after(matrix ?? IDENTITY, step);
  }
  if (css.replace(FUNCTION, '').trim() !== '') return null;
  if (matrix === null && glows.length === 0) return null;
  return { matrix, glows };
}

const STATES: Record<string, unknown> = styles.states;
const EFFECTS: Record<string, string> = styles.effects;
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * The look the styles give a state on the part's own picture: its `filter`, then its `effect`'s list. Null for a
 * state the styles do not name, one that changes no picture (`filled`), and one whose list this painter cannot draw.
 */
export function stateLook(state: string | undefined): Look | null {
  if (state === undefined || !Object.hasOwn(STATES, state)) return null;
  const row = STATES[state];
  if (!isObject(row)) return null;
  const lists: string[] = [];
  if (typeof row.filter === 'string') lists.push(row.filter);
  if (typeof row.effect === 'string') {
    if (!Object.hasOwn(EFFECTS, row.effect)) return null;
    lists.push(EFFECTS[row.effect]!);
  }
  const css = lists.join(' ').trim();
  return css === '' ? null : lookOf(css);
}

/** The matrix that gives every pixel of a picture one colour and `alpha` of its own alpha: a glow's copy of its part. */
export function glowMatrix(glow: Glow): number[] {
  const channel = (shift: number): number => ((glow.color >> shift) & CHANNEL_MOST) / CHANNEL_MOST;
  const m = Array.from({ length: ROWS * COLS }, () => 0);
  [16, 8, 0].forEach((shift, r) => { m[r * COLS + COLS - 1] = channel(shift); });
  m[(ROWS - 1) * COLS + ROWS - 1] = glow.alpha;
  return m;
}
