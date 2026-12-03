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
// The hash is 16 hexadecimal digits. It is no secret hash: it tells two states apart, nothing more.
import { mix32 } from '../../core/rng';
import { ZOOM_NONE } from './state';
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
  const plain = base === undefined || (base.w === view.w && base.h === view.h && base.hudTop === 0);
  return { ...view, zoom: view.zoom === ZOOM_NONE ? undefined : view.zoom, base: plain ? undefined : base };
}

/** Rule 7: options with no key that holds a value. */
function nothingGiven(options: State['options'] | undefined): boolean {
  return options === undefined || Object.values(options).every((v) => v === undefined);
}

/**
 * Rule 8: the field as it is hashed. A list of solids that holds none is left out (rule 5 does the rest).
 * PICK (the lead's order of Dec 2, 2026, 9:45 PM MT: "no behaviour moves, the list is empty until the field
 * fills it"): an empty list is hashed as an absent one, so the field may write its window before a solid
 * stands in it and no hash moves. To undo: hash the field as it stands.
 */
function fieldHashed(field: State['field']): Record<string, unknown> {
  return { ...field, solids: field.solids !== undefined && field.solids.length > 0 ? field.solids : undefined };
}

/** The hash of a state, by the rule above. */
export const hashState: HashState = (state) => {
  const h = new Hasher();
  const keys = (Object.keys(state) as (keyof State)[]).filter((k) => k !== 'log' && !(k === 'options' && nothingGiven(state.options))).sort();
  h.feed(keys.length);
  for (const k of keys) {
    h.text(k);
    walk(h, k === 'view' ? viewHashed(state.view) : k === 'field' ? fieldHashed(state.field) : state[k], k);
  }
  return h.hex();
};
