// A FADING GROUND HELD OFF AN OVAL (the word `hold` of a layout element, src/ui/layouts.ts; the composer's
// `Radial.hold`, src/ui/compose.ts; the painter's `glowBytes` and the key of its kept pictures, src/ui/paint.ts):
// the seam the dim of the FALLEN prompt is held off the rider by (the keeper's row O2728; game-plan/SCREENS-run.md
// l.1129; src/ui/revive-patch.ts). The screens and app builder's clauses for it (Dec 10, 2026, 11:09 AM MT): "the
// word `hold` is written by the app alone (a clause: no carried file names it), the picture's key carries it,
// and a dim with no hold is drawn byte for byte as before (a clause)".
//
// HOW IT IS HELD:
//   - NO CARRIED FILE NAMES IT: every element of every layout of every screen's folder, found by being there.
//   - THE COMPOSER reads it from the element's units to device px as it reads the gradient, and a ground with no
//     such word carries none.
//   - BYTE FOR BYTE AS BEFORE: the real carried dim of the FALLEN prompt in each family's own window, with no
//     hold, is the gradient as this file's own reading of it draws it (the arithmetic of the painter before the
//     seam, written out here).
//   - HELD: nothing on a dot whose middle is inside the clear oval; the carried dot at and past the whole oval;
//     between them never stronger than the carried dot and never weaker going outward along the row through the
//     oval's middle; a hold whose two ovals are one leaves every dot either nothing or the carried one.
//   - THE PICTURE'S KEY CARRIES IT: the painter keeps one picture for one ground and one hold, and another for
//     another hold.
// The ovals are made from the dim's own box by shares that are this file's own; no length of the game is typed.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { MOMENT, screens } from '../../src/ui/binders/revive_prompt';
import { compose } from '../../src/ui/compose';
import type { Composed, HeldOff, Item, Radial } from '../../src/ui/compose';
import { NO_KIT } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

/** The limit of a test of this file, in milliseconds: it reads every carried file and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
const SCREEN = screens[0];
const CLEAR = 0;
const CHANNELS = 4;
const HALF = 2;
const BYTE_TOP = 2 ** 8 - 1;
/** The made ovals, as shares of the dim's own box: the middle a third in from its corner each way, clear to a fifth of the box, whole at two fifths. The test's own. */
const THIRD = 3;
const FIFTH = 5;
const CLEAR_SHARE = 1 / FIFTH;
const WHOLE_SHARE = 2 / FIFTH;

type Pixi = typeof import('pixi.js');
type Plate = Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>;
type Ground = Plate & { glow: Radial };
const isGround = (item: Item): item is Ground => item.kind !== 'text' && item.glow !== undefined;
/** The dim: a fading ground that is not clear at its middle. */
const isDim = (item: Ground): boolean => item.glow.stops[0]!.paint.alpha !== CLEAR;
const isDimEl = (el: LayoutElement): boolean => el.bleed === true && el.part === undefined && typeof el.fill === 'string' && el.fill.startsWith('radial-gradient(') && !el.fill.includes(' at ');

function composed(file: LayoutFile): Composed {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: true, words, nameOf, deviceScale: win.deviceScale });
}

/** The carried prompt of each family at the first Text size. */
const prompts = (): { name: string; file: LayoutFile }[] => layoutsOf(SCREEN).filter(({ name, file }) => name.startsWith(`${MOMENT}_`) && file.text_scale === 1);

function dimOf(made: Composed, name: string): Ground {
  const dims = made.items.filter(isGround).filter(isDim);
  expect(dims.length, `${name}: the fading grounds that are not clear at their middle`).toBe(1);
  return dims[0]!;
}

/** A made oval on a ground's box, by the file's own shares: `whole` as a share of the box, or the clear oval itself. */
function holdOn(rect: Rect, whole: number = WHOLE_SHARE): HeldOff {
  return { centre: { x: rect.x + rect.width / THIRD, y: rect.y + rect.height / THIRD }, clear: { x: rect.width * CLEAR_SHARE, y: rect.height * CLEAR_SHARE }, whole: { x: rect.width * whole, y: rect.height * whole } };
}

/** The gradient's bytes as the painter drew them before the seam: this file's own reading (the colours mixed with their strength laid in). */
function plainBytes(rect: Rect, glow: Radial, side: number): Uint8Array {
  const bytes = new Uint8Array(side * side * CHANNELS);
  const laid = glow.stops.map(({ at, paint }) => ({ at, a: paint.alpha, r: ((paint.color >> 16) & BYTE_TOP) * paint.alpha, g: ((paint.color >> 8) & BYTE_TOP) * paint.alpha, b: (paint.color & BYTE_TOP) * paint.alpha }));
  const first = laid[0]!;
  const last = laid[laid.length - 1]!;
  for (let row = 0; row < side; row += 1) for (let col = 0; col < side; col += 1) {
    const t = Math.hypot((rect.x + ((col + 1 / HALF) / side) * rect.width - glow.centre.x) / glow.radii.x, (rect.y + ((row + 1 / HALF) / side) * rect.height - glow.centre.y) / glow.radii.y);
    let from = first;
    let to = first;
    if (t >= last.at) { from = last; to = last; }
    else if (t > first.at) for (let i = 1; i < laid.length; i += 1) if (t <= laid[i]!.at) { from = laid[i - 1]!; to = laid[i]!; break; }
    const share = to.at > from.at ? (t - from.at) / (to.at - from.at) : 0;
    const at = (row * side + col) * CHANNELS;
    bytes[at] = Math.round(from.r + (to.r - from.r) * share);
    bytes[at + 1] = Math.round(from.g + (to.g - from.g) * share);
    bytes[at + 2] = Math.round(from.b + (to.b - from.b) * share);
    bytes[at + 3] = Math.round((from.a + (to.a - from.a) * share) * BYTE_TOP);
  }
  return bytes;
}

let pixi: Pixi;
let paint: typeof import('../../src/ui/paint');
let kit: Kit;

describe('a fading ground held off an oval', () => {
  beforeAll(async () => {
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    kit = { register: NO_KIT, texture: () => undefined, face: () => paint.STAND_IN_FACE, stamp: () => 0, ready: Promise.resolve(), faults: () => [] };
  });

  it('no carried file names the word: it is written by the app alone', () => {
    let read = 0;
    const named: string[] = [];
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) for (const { el, who } of everyElement(file)) {
      read += 1;
      if ('hold' in el) named.push(`${screen}/${name}: ${who}`);
    }
    expect(read).toBeGreaterThan(0);
    expect(named).toEqual([]);
  }, TEST_MS);

  it("the composer reads the word from the element's units to device px, as it reads the gradient; a ground with no such word carries none", () => {
    const found = prompts();
    expect(found.length).toBeGreaterThan(0);
    for (const { name, file } of found) {
      const plain = dimOf(composed(file), name);
      expect('hold' in plain.glow, `${name}: the carried dim carries no hold`).toBe(false);
      const index = file.elements.findIndex(isDimEl);
      expect(index, `${name}: the dim's element`).toBeGreaterThanOrEqual(0);
      const el = file.elements[index]!;
      const [, , width, height] = el.box as [number, number, number, number];
      const word = [width / THIRD, height / THIRD, width * CLEAR_SHARE, height * CLEAR_SHARE, width * WHOLE_SHARE, height * WHOLE_SHARE];
      const held = dimOf(composed({ ...file, elements: file.elements.map((e, i) => (i === index ? { ...e, hold: word } : e)) }), name);
      // The ground itself is the carried one.
      expect(held.rect).toEqual(plain.rect);
      expect({ centre: held.glow.centre, radii: held.glow.radii, stops: held.glow.stops }).toEqual({ centre: plain.glow.centre, radii: plain.glow.radii, stops: plain.glow.stops });
      const want = holdOn(plain.rect);
      const got = held.glow.hold!;
      const near = 6;
      for (const part of ['centre', 'clear', 'whole'] as const) for (const axis of ['x', 'y'] as const) expect(got[part][axis], `${name}: the hold's ${part}, ${axis}`).toBeCloseTo(want[part][axis], near);
    }
  }, TEST_MS);

  it('a dim with no hold is drawn byte for byte as before; held, it lays nothing inside the clear oval, the carried dot at and past the whole one, and never more between', () => {
    const side = paint.GLOW_SIDE;
    for (const { name, file } of prompts()) {
      const { rect, glow } = dimOf(composed(file), name);
      const before = plainBytes(rect, glow, side);
      expect(before.some((byte) => byte !== CLEAR), `${name}: the carried dim lays something`).toBe(true);
      expect(Buffer.compare(paint.glowBytes(rect, glow), before), `${name}: the dim with no hold`).toBe(0);

      const dotAt = (col: number, row: number): { x: number; y: number } => ({ x: rect.x + ((col + 1 / HALF) / side) * rect.width, y: rect.y + ((row + 1 / HALF) / side) * rect.height });
      const out = (p: { x: number; y: number }, hold: HeldOff, radii: { x: number; y: number }): number => Math.hypot((p.x - hold.centre.x) / radii.x, (p.y - hold.centre.y) / radii.y);
      const strength = (bytes: Uint8Array, col: number, row: number): number => bytes[(row * side + col) * CHANNELS + CHANNELS - 1]!;
      const same = (bytes: Uint8Array, col: number, row: number): boolean => [...Array(CHANNELS).keys()].every((c) => bytes[(row * side + col) * CHANNELS + c] === before[(row * side + col) * CHANNELS + c]);

      // Coming in evenly between two ovals.
      const soft = holdOn(rect);
      const softBytes = paint.glowBytes(rect, { ...glow, hold: soft });
      const count = { inside: 0, tinted: 0, past: 0, changedPast: 0, between: 0, stronger: 0, weakerThanCarried: 0 };
      for (let row = 0; row < side; row += 1) for (let col = 0; col < side; col += 1) {
        const p = dotAt(col, row);
        if (out(p, soft, soft.clear) < 1) { count.inside += 1; if (!([...Array(CHANNELS).keys()].every((c) => softBytes[(row * side + col) * CHANNELS + c] === CLEAR))) count.tinted += 1; }
        else if (out(p, soft, soft.whole) >= 1) { count.past += 1; if (!same(softBytes, col, row)) count.changedPast += 1; }
        else { count.between += 1; if (strength(softBytes, col, row) > strength(before, col, row)) count.stronger += 1; if (strength(softBytes, col, row) < strength(before, col, row)) count.weakerThanCarried += 1; }
      }
      // Each of the three places holds dots, and between the ovals the hold is felt.
      expect(Math.min(count.inside, count.past, count.between), `${name}: ${JSON.stringify(count)}`).toBeGreaterThan(0);
      expect(count.weakerThanCarried, `${name}: the dots between the ovals that are weaker than the carried ones`).toBeGreaterThan(0);
      expect({ tinted: count.tinted, changedPast: count.changedPast, stronger: count.stronger }, `${name}: ${JSON.stringify(count)}`).toEqual({ tinted: 0, changedPast: 0, stronger: 0 });
      // Along the row through the oval's middle, going outward from it, the share kept never falls (the carried dim is at its full strength there: the oval lies in its unfading middle or the row is checked by the share alone).
      const row = Math.min(side - 1, Math.floor(((soft.centre.y - rect.y) / rect.height) * side));
      const first = Math.min(side - 1, Math.floor(((soft.centre.x - rect.x) / rect.width) * side));
      let last = 0;
      for (let col = first; col < side; col += 1) {
        const carried = strength(before, col, row);
        if (carried === CLEAR) break;
        const kept = strength(softBytes, col, row) / carried;
        // A byte's rounding: one step of the carried strength.
        expect(kept, `${name}: the share kept at dot ${col} of row ${row}`).toBeGreaterThanOrEqual(last - 1 / carried);
        last = Math.max(last, kept);
      }

      // The two ovals one: every dot is nothing or the carried one.
      const hard = holdOn(rect, CLEAR_SHARE);
      const hardBytes = paint.glowBytes(rect, { ...glow, hold: hard });
      let other = 0;
      for (let r = 0; r < side; r += 1) for (let col = 0; col < side; col += 1) {
        const inside = out(dotAt(col, r), hard, hard.clear) < 1;
        if (inside ? strength(hardBytes, col, r) !== CLEAR : !same(hardBytes, col, r)) other += 1;
      }
      expect(other, `${name}: the dots of a hold that ends hard which are neither nothing inside it nor the carried ones outside it`).toBe(0);
    }
  }, TEST_MS);

  it("the picture's key carries the hold: one picture for one ground and one hold, another for another hold", () => {
    const { name, file } = prompts()[0]!;
    const dim = dimOf(composed(file), name);
    const painter = new paint.ScreenPainter(kit);
    const screen = (items: Item[]): Composed => ({ items, controls: [], scrolls: [] });
    const withHold = (hold?: HeldOff): Item => ({ ...dim, glow: hold === undefined ? dim.glow : { ...dim.glow, hold } });
    const pictureOf = (item: Item): unknown => {
      painter.show(screen([item]), null, null);
      const laid = paint.laidOf(painter.root).filter((c) => c instanceof pixi.Sprite && c.label === paint.GLOW);
      expect(laid.length).toBe(1);
      return (laid[0] as InstanceType<Pixi['Sprite']>).texture;
    };
    // Shown together, so that none is let go between: the three grounds, and the first hold a second time.
    painter.show(screen([withHold(), withHold(holdOn(dim.rect)), withHold(holdOn(dim.rect, CLEAR_SHARE)), withHold(holdOn(dim.rect))]), null, null);
    const laid = paint.laidOf(painter.root).filter((c) => c instanceof pixi.Sprite && c.label === paint.GLOW).map((c) => (c as InstanceType<Pixi['Sprite']>).texture);
    expect(laid.length).toBe(4);
    const [bare, soft, hard, softAgain] = laid;
    expect(soft).not.toBe(bare);
    expect(hard).not.toBe(bare);
    expect(hard).not.toBe(soft);
    expect(softAgain).toBe(soft);
    // And a ground shown alone after them is drawn from its own picture.
    expect(pictureOf(withHold(holdOn(dim.rect)))).toBe(soft);
    painter.destroy();
  }, TEST_MS);
});
