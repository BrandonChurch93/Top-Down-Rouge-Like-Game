// The state hash: its signature and its rule (work/PHASE-1-MAP.md, 3.2).
//
// The rule:
//   1. The whole state but `log`.
//   2. An object is hashed by its keys in sorted order, so the order in which keys were written is no part of it.
//   3. A list of things that each hold a whole-number `id` is hashed in id order, wherever the things stand in
//      the list. Any other list is hashed in the order it stands.
//   4. A number is hashed by its 64 bits (so 0.1 + 0.2 and 0.3 differ, as they do in the rules). A number
//      that is no number or is endless is a fault of the state and throws. Minus zero is hashed as zero.
//   5. A key whose value is undefined is hashed as if it were not there.
//   6. The camera at rest is not hashed (work/CAMERA.md): `view.zoom` when it is ZOOM_NONE, and `view.base`
//      when it is the view's own w and h with no top HUD strip, are hashed as if they were not there. Each
//      is hashed whole when it is anything else, so two states that differ still differ in the hash; and a
//      run in which no camera moves hashes as it did before the camera's lines.
//   7. The player's options (`options`) are hashed only when the player gave one: with no key it is hashed
//      as if it were not there, so a run that gives none hashes as it did before the options' lines.
//   8. The solids (`field.solids`) are hashed only when one stands in the window: an absent or an empty list
//      is hashed as if it were not there, so a run that meets no solid hashes as it did before contract 2.
//   9. What contract 3 added to the state at rest is not hashed: `run.extraTryUsed` when false,
//      `rider.reviveSafetyUntil` when 0, `build.own` with no key that holds a value, `stats.rises` when 0,
//      `stats.firstSteerTick` when NO_TICK, `shapes` when empty, and `field.barriers` when absent or empty
//      are hashed as if they were not there. Each is hashed whole when it is anything else, so a run in
//      which no owner has written one hashes as it did before contract 3.
//  10. The last direction ridden (`rider.dir`, T50) is not hashed while it is the start's, right (1, 0): it
//      is hashed as if it were not there, and whole when it is any other pair, so a run whose rider turns
//      it nowhere hashes as it did before the word.
// The hash is 16 hexadecimal digits. It is no secret hash: it tells two states apart, nothing more.
import { mix32 } from '../../core/rng';
import { NO_TICK, ZOOM_NONE } from './state';
import type { State } from './types';

export type HashState = (state: State) => string;

const TAG_NULL = 1;
const TAG_FALSE = 2;
const TAG_TRUE = 3;
const TAG_NUMBER = 4;
const TAG_TEXT = 5;
const TAG_LIST = 6;
const TAG_OBJECT = 7;

const bits = new DataView(new ArrayBuffer(8));

class Hasher {
  private a = 0x243f6a88;
  private b = 0x85a308d3;
  feed(n: number): void {
    this.a = mix32(this.a ^ n);
    this.b = mix32((this.b + Math.imul(n | 0, 0x9e3779b1) + (this.a >>> 3)) | 0);
  }
  text(s: string): void {
    this.feed(s.length);
    for (let i = 0; i < s.length; i++) this.feed(s.charCodeAt(i));
  }
  hex(): string {
    return this.a.toString(16).padStart(8, '0') + this.b.toString(16).padStart(8, '0');
  }
}

function hasIds(list: unknown[]): boolean {
  return list.length > 1 && list.every((x) => typeof x === 'object' && x !== null && !Array.isArray(x) && Number.isInteger((x as { id?: unknown }).id));
}

function walk(h: Hasher, value: unknown, path: string): void {
  if (value === null) return h.feed(TAG_NULL);
  switch (typeof value) {
    case 'boolean':
      return h.feed(value ? TAG_TRUE : TAG_FALSE);
    case 'number':
      if (!Number.isFinite(value)) throw new Error(`The state holds a number that is no number at ${path}: ${value}`);
      bits.setFloat64(0, value === 0 ? 0 : value);
      h.feed(TAG_NUMBER);
      h.feed(bits.getUint32(0));
      return h.feed(bits.getUint32(4));
    case 'string':
      h.feed(TAG_TEXT);
      return h.text(value);
    case 'object':
      break;
    default:
      throw new Error(`The state holds what is no plain value at ${path}: ${typeof value}`);
  }
  if (Array.isArray(value)) {
    const list = hasIds(value) ? [...value].sort((p, q) => (p as { id: number }).id - (q as { id: number }).id) : value;
    h.feed(TAG_LIST);
    h.feed(list.length);
    for (let i = 0; i < list.length; i++) walk(h, list[i], `${path}[${i}]`);
    return;
  }
  const object = value as Record<string, unknown>;
  const keys = Object.keys(object).filter((k) => object[k] !== undefined).sort();
  h.feed(TAG_OBJECT);
  h.feed(keys.length);
  for (const k of keys) {
    h.text(k);
    walk(h, object[k], `${path}.${k}`);
  }
}

/** Rule 6: the view as it is hashed. A zoom and a base that say nothing are left out (rule 5 does the rest). */
function viewHashed(view: State['view']): Record<string, unknown> {
  const base = view.base;
  // R82: a base that carries the HUD's parts over the field says something; the key is absent where there is none.
  // R96: so does a base that carries the tray's foot.
  // O592: and one that carries the row's foot (it stands only over a strip, so never beside a hudTop of 0).
  const plain = base === undefined || (base.w === view.w && base.h === view.h && base.hudTop === 0 && base.hudOver === undefined && base.hudTray === undefined && base.hudRow === undefined);
  return { ...view, zoom: view.zoom === ZOOM_NONE ? undefined : view.zoom, base: plain ? undefined : base };
}

/** Rule 7 (and rule 9 for `build.own`): a bag with no key that holds a value. */
function nothingGiven(options: object | undefined): boolean {
  return options === undefined || Object.values(options).every((v) => v === undefined);
}

/**
 * Rule 8: the field as it is hashed. A list of solids that holds none is left out (rule 5 does the rest).
 * PICK (the lead's order of Dec 2, 2026, 9:45 PM MT: "no behaviour moves, the list is empty until the field
 * fills it"): an empty list is hashed as an absent one, so the field may write its window before a solid
 * stands in it and no hash moves. To undo: hash the field as it stands.
 */
function fieldHashed(field: State['field']): Record<string, unknown> {
  return {
    ...field,
    solids: field.solids !== undefined && field.solids.length > 0 ? field.solids : undefined,
    // Rule 9.
    barriers: field.barriers !== undefined && field.barriers.length > 0 ? field.barriers : undefined,
  };
}

/**
 * Rule 10 (T50, Rider.dir of types.ts): the last direction ridden is left out while it is the start's,
 * right (1, 0) (rule 5 does the rest), and hashed as it stands once the rider's step has turned it.
 * PICK (the lead's mail of Dec 5, 2026, 10:05 PM MT says "It moves every hash; the rides are recorded
 * anew in T50 anyway", and game-plan/GAME-PLAN-systems.md l.92 says nothing of a hash): as rule 9, the
 * word is made in makeState so that no reader meets an absent one, and hashed only once it says another
 * way than the start's, so that the word alone moves no hash and the hashes move in the one rev that
 * writes it, the rider's. Two states that differ in this pair alone still hash apart: a pair at (1, 0)
 * is the one value left out. To undo: hash the rider as it stands.
 */
function dirAtStart(dir: State['rider']['dir'] | undefined): boolean {
  return dir === undefined || (dir.x === 1 && dir.y === 0);
}

/**
 * Rule 9: the parts of the state that contract 3 widened, as they are hashed. A field at rest is left out
 * (rule 5 does the rest).
 * PICK (the lead's order of Dec 3, 2026, 2:08 AM MT, "src/data/MANIFEST.json moved in t21: a replay
 * committed before it is refused until H's ride lands", asks no second ride for the cut): the new fields
 * are made in makeState, so that no reader meets an absent one, and hashed only once written, so that no
 * hash and no replay moves by the cut alone. To undo: hash the state as it stands.
 */
const REST: { [K in keyof State]?: (part: State[K]) => unknown } = {
  view: viewHashed,
  field: fieldHashed,
  run: (run) => ({ ...run, extraTryUsed: run.extraTryUsed ? true : undefined }),
  // Rule 10 beside rule 9: the last direction ridden is left out while it stands at the start's (1, 0).
  rider: (rider) => ({ ...rider, reviveSafetyUntil: rider.reviveSafetyUntil === 0 ? undefined : rider.reviveSafetyUntil, dir: dirAtStart(rider.dir) ? undefined : rider.dir }),
  build: (build) => ({ ...build, own: nothingGiven(build.own) ? undefined : build.own }),
  stats: (stats) => ({ ...stats, rises: stats.rises === 0 ? undefined : stats.rises, firstSteerTick: stats.firstSteerTick === NO_TICK ? undefined : stats.firstSteerTick }),
};

/** One part of the state as it is hashed. */
function hashedPart<K extends keyof State>(state: State, key: K): unknown {
  const rest = REST[key] as ((part: State[K]) => unknown) | undefined;
  return rest === undefined ? state[key] : rest(state[key]);
}

/** Rules 7 and 9: a whole part of the state that is left out. */
function leftOut(state: State, key: keyof State): boolean {
  if (key === 'log') return true;
  if (key === 'options') return nothingGiven(state.options);
  if (key === 'shapes') return state.shapes === undefined || state.shapes.length === 0;
  return false;
}

/** The hash of a state, by the rule above. */
export const hashState: HashState = (state) => {
  const h = new Hasher();
  const keys = (Object.keys(state) as (keyof State)[]).filter((k) => !leftOut(state, k)).sort();
  h.feed(keys.length);
  for (const k of keys) {
    h.text(k);
    walk(h, hashedPart(state, k), k);
  }
  return h.hex();
};
