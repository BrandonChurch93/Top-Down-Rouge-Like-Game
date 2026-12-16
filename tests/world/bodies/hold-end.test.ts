// A LONG HOLD TELLS ITS END BEFORE IT COMES (the manager's BUILD-56 point 1 (g), work/manager/BUILD-56.md l.14:
// "A LONG HOLD TELLS ITS END BEFORE IT COMES, built with the Phial and not before. On a hold of 2.0 s the player
// plans by its end."; "The ordinary Freeze of 0.75 s needs none. Under Reduce Motion the telling is a still
// change and no shake."; kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.30). The mapper's row O1222.
// What a painter is told: a held living body's item says the hold's first tick and its end (`heldSince`,
// `heldUntil`: asked of the lead for kit/REQUESTS.md on Dec 9, 2026, 8:08 PM MT; read by a type of the painter's
// own until the contract names them); the scene's `frozen` item says both already (`stateSince`, `until`: R104).
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldShape, WorldSink } from '../../../src/contracts/world';
import { visibleArea } from '../../../src/core/window';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { FLAG } from '../../../src/world/index';
import { PAINTED } from '../../../src/world/bodies/index';
import { codeMotionOfRegular, thawTimes } from '../../../src/world/bodies/plan';
import { GLASS, HOLD_END, ICE, THAW, frozenMarkOf, holdEndAt, holdEndSee, holdEndShiftL, holdEndTimes, icedBox } from '../../../src/world/bodies/ice';
import { regularBody, regularPainter } from '../../../src/world/bodies/regular';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const BOAR = PAINTED[0]!;
type Said = Partial<WorldItem> & { heldSince?: number; heldUntil?: number };
const item = (over: Said = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: BOAR.id, form: 'regular', t: 0, value: 1, flags: 0, speed: 0, ...over } as WorldItem);
type Pic = { frame: string; x: number; y: number; sx: number; sy: number; tint: number; alpha: number; add: boolean };
type Shape = { shape: WorldShape; x: number; y: number; sx: number; sy: number; colour: number; alpha: number };
function sink(now: number): { pics: Pic[]; shapes: Shape[]; sink: WorldSink } {
  const pics: Pic[] = [], shapes: Shape[] = [];
  return {
    pics, shapes,
    sink: {
      now,
      add: (shape, x, y, sx, sy, _rot, colour, alpha) => { shapes.push({ shape, x, y, sx, sy, colour, alpha }); },
      picture: (frame, x, y, sx, sy, _rot, tint, alpha, _ax, _ay, add) => { pics.push({ frame, x, y, sx, sy, tint, alpha, add: add === true }); },
    } as WorldSink,
  };
}
const ICE_PART = `${GLASS.part}/`;
const BODY = { wL: 1, hL: 2, ax: 0.5, ay: 1 };
/** The pieces as they are cut (assets-src/body-ice/pieces/index.json), a hundred of the take's px to one L: the test's own scale, as thaw.test.ts has it. */
const CUT = JSON.parse(readFileSync('assets-src/body-ice/pieces/index.json', 'utf8')) as Record<string, { box: [number, number, number, number] }>;
const PX = 100;
const withIce: FrameBook = (name) => {
  if (!name.startsWith(ICE_PART)) return BODY;
  const cut = CUT[name.slice(ICE_PART.length)];
  return cut ? { wL: cut.box[2] / PX, hL: cut.box[3] / PX, ax: 0.5, ay: 1 } : null;
};
const isIce = (p: Pic): boolean => p.frame.startsWith(ICE_PART);

const T = holdEndTimes();
/** The two holds of the plan, in ticks: the ordinary Freeze and the Stillwater Phial's (game-plan/BALANCE-build.md l.87; `phial_freeze_s`). */
const FREEZE = ticksOf(settingNumber('status_freeze_s'));
const PHIAL = ticksOf(settingNumber('phial_freeze_s'));
/** A hold that began at this tick: no tick of the game, the test's own start. */
const SINCE = 100;
const body = regularBody(BOAR.id, BOAR.part);
/** The Boar Raider held from SINCE for `hold` ticks, painted at `now`: its ice's pictures and the rest. `told`: its item says the hold. */
function held(now: number, hold: number, told = true, reduce = false, id = 0) {
  const s = sink(now);
  const flags = FLAG.stunned | (reduce ? FLAG.reduceMotion : 0);
  regularPainter(body, withIce)(item({ id, flags, ...(told ? { heldSince: SINCE, heldUntil: SINCE + hold } : {}) }), s.sink);
  const box = icedBox()!;
  return { ice: s.pics.filter(isIce), rest: s.pics.filter((p) => !isIce(p)), shapes: s.shapes, bw: box.w * (1 + 2 * ICE.pad) };
}
/** The four judged windows' pixels a L, by the window rule (config/showcase.json; src/core/window.ts). */
function windowsPxPerL(): Record<string, number> {
  const wins = (JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { windows: Record<string, { width?: number; height?: number }> }).windows;
  const out: Record<string, number> = {};
  for (const [name, w] of Object.entries(wins)) {
    if (typeof w !== 'object' || w.width === undefined || w.height === undefined) continue;
    out[name] = visibleArea(w.width, w.height, { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') }).pxPerL;
  }
  return out;
}

describe('a long hold tells its end before it comes (BUILD-56 point 1 (g))', () => {
  it('its times are the plan\'s by name: the telling is as long as an ordinary Freeze, its still change as long as the plan\'s named fade', () => {
    expect(T.tellTicks).toBe(FREEZE);
    expect(T.easeTicks).toBe(thawTimes().fadeTicks);
    expect(T.easeTicks).toBeLessThan(T.tellTicks);
    expect(PHIAL).toBeGreaterThan(FREEZE);
  });

  it('the ordinary Freeze tells nothing, on any tick of it; a hold that says nothing of itself tells nothing', () => {
    for (let now = SINCE; now <= SINCE + FREEZE; now++) expect(holdEndAt(SINCE, SINCE + FREEZE, now, false)).toBeNull();
    for (let now = SINCE; now <= SINCE + PHIAL; now++) {
      expect(holdEndAt(undefined, SINCE + PHIAL, now, false)).toBeNull();
      expect(holdEndAt(SINCE, undefined, now, false)).toBeNull();
    }
  });

  it('the Phial\'s hold is calm until an ordinary Freeze is left of it, then tells to its last tick, and is over at its end', () => {
    const first = SINCE + PHIAL - FREEZE;
    for (let now = SINCE; now < first; now++) expect(holdEndAt(SINCE, SINCE + PHIAL, now, false)).toBeNull();
    let before = -1;
    for (let now = first; now < SINCE + PHIAL; now++) {
      const end = holdEndAt(SINCE, SINCE + PHIAL, now, false)!;
      expect(end).not.toBeNull();
      expect(end.spent).toBe(now - first);
      expect(end.share).toBeCloseTo((now - first) / FREEZE, 12);
      expect(end.share).toBeGreaterThan(before);
      expect(end.share).toBeLessThan(1);
      before = end.share;
    }
    expect(holdEndAt(SINCE, SINCE + PHIAL, first, false)!.share).toBe(0);
    expect(holdEndAt(SINCE, SINCE + PHIAL, SINCE + PHIAL, false)).toBeNull();
    // an elite's, at half the time (game-plan/LEAD-RULINGS.md l.106, LR80: "half on elites"), is long too
    const half = PHIAL / 2;
    expect(half).toBeGreaterThan(FREEZE);
    expect(holdEndAt(SINCE, SINCE + half, SINCE + half - 1, false)).not.toBeNull();
  });

  it('the shake begins at nothing, never reaches past its share of the ice\'s box, swings both ways, and is nothing under Reduce Motion', () => {
    const bw = 1;
    const at = (spent: number, reduce = false) => holdEndShiftL({ spent, share: spent / T.tellTicks, reduce }, bw);
    expect(holdEndShiftL(null, bw)).toBe(0);
    expect(at(0)).toBe(0);
    const all = Array.from({ length: T.tellTicks }, (_, k) => at(k));
    for (const dx of all) expect(Math.abs(dx)).toBeLessThanOrEqual(HOLD_END.reach * bw + 1e-12);
    expect(Math.max(...all)).toBeGreaterThan(HOLD_END.reach * bw / 2);
    expect(Math.min(...all)).toBeLessThan(-HOLD_END.reach * bw / 2);
    // it grows: the widest swing of the last third is wider than the widest of the first
    const third = Math.floor(T.tellTicks / 3);
    const wide = (xs: number[]) => Math.max(...xs.map(Math.abs));
    expect(wide(all.slice(-third))).toBeGreaterThan(wide(all.slice(0, third)));
    for (let k = 0; k < T.tellTicks; k++) expect(at(k, true)).toBe(0);
    // every second body goes the other way first: a pack that tells on one tick does not go one way as one
    for (let k = 0; k < T.tellTicks; k++) {
      const end = { spent: k, share: k / T.tellTicks, reduce: false };
      expect(holdEndShiftL(end, bw, 1)).toBeCloseTo(-holdEndShiftL(end, bw, 0), 12);
      expect(holdEndShiftL(end, bw, 2)).toBe(holdEndShiftL(end, bw, 0));
    }
    expect(HOLD_END.reach).toBeLessThan(ICE.pad + 1 / 2);
  });

  it('the still change under Reduce Motion: the ice thins from its held strength to the strength its plain fade begins at, in the plan\'s named fade, and stays; with motion it keeps its strength', () => {
    const see = (spent: number, reduce = true) => holdEndSee({ spent, share: spent / T.tellTicks, reduce });
    expect(holdEndSee(null)).toBe(1);
    expect(see(0)).toBe(1);
    for (let k = 1; k <= T.easeTicks; k++) expect(see(k)).toBeLessThan(see(k - 1));
    for (let k = T.easeTicks; k < T.tellTicks; k++) expect(see(k)).toBeCloseTo(THAW.fadeFrom, 12);
    for (let k = 0; k < T.tellTicks; k++) expect(see(k, false)).toBe(1);
  });

  it('a painted body in a long hold: its ice stands still while the hold is calm, then moves as one piece, by no more than its reach, while the body stands; no picture is added', () => {
    const first = SINCE + PHIAL - FREEZE;
    for (const id of [0, 1, 2, 7]) {
      expect(held(SINCE, PHIAL, false, false, id).ice.length).toBeGreaterThan(0);
      for (let now = SINCE; now <= first; now++) expect(held(now, PHIAL, true, false, id).ice).toEqual(held(now, PHIAL, false, false, id).ice);
      let moved = 0;
      for (let now = first; now < SINCE + PHIAL; now++) {
        const h = held(now, PHIAL, true, false, id);
        const bare = held(now, PHIAL, false, false, id);
        // the body itself, its shadow and its marks: as if nothing were told
        expect(h.rest).toEqual(bare.rest);
        expect(h.shapes).toEqual(bare.shapes);
        expect(h.ice.map((p) => p.frame)).toEqual(bare.ice.map((p) => p.frame));
        const dx = h.ice.map((p, k) => p.x - bare.ice[k]!.x);
        const want = holdEndShiftL(holdEndAt(SINCE, SINCE + PHIAL, now, false), h.bw, id);
        for (const d of dx) expect(d).toBeCloseTo(want, 9);
        expect(Math.abs(want)).toBeLessThanOrEqual(HOLD_END.reach * h.bw + 1e-12);
        // nothing else of a piece changes: its height on the ground, its size, its strength
        h.ice.forEach((p, k) => expect({ ...p, x: 0 }).toEqual({ ...bare.ice[k]!, x: 0 }));
        if (Math.abs(want) > 0) moved++;
      }
      expect(moved).toBeGreaterThan(FREEZE / 2);
    }
  });

  it('a painted body in an ordinary Freeze, told or not: the same picture on every tick of it', () => {
    for (let now = SINCE; now < SINCE + FREEZE; now++) {
      const told = held(now, FREEZE, true), bare = held(now, FREEZE, false);
      expect(told.ice).toEqual(bare.ice);
      expect(told.rest).toEqual(bare.rest);
      // the same under Reduce Motion ("The ordinary Freeze of 0.75 s needs none"): no still change either, the ice as strong told as untold
      expect(held(now, FREEZE, true, true).ice).toEqual(held(now, FREEZE, false, true).ice);
    }
  });

  it('under Reduce Motion no piece of the ice moves: every piece thins by the one share, and the body keeps its own', () => {
    const first = SINCE + PHIAL - FREEZE;
    for (let now = first; now < SINCE + PHIAL; now++) {
      const h = held(now, PHIAL, true, true), bare = held(now, PHIAL, false, true);
      const see = holdEndSee(holdEndAt(SINCE, SINCE + PHIAL, now, true));
      expect(h.rest).toEqual(bare.rest);
      // every piece: the ice stands under Reduce Motion, and the told body is laid the untold body's pieces, one for one
      expect(bare.ice.length).toBeGreaterThan(0);
      expect(h.ice.map((p) => p.frame)).toEqual(bare.ice.map((p) => p.frame));
      h.ice.forEach((p, k) => {
        expect(p.x).toBe(bare.ice[k]!.x);
        expect(p.alpha).toBeCloseTo(bare.ice[k]!.alpha * see, 12);
      });
    }
    expect(holdEndSee(holdEndAt(SINCE, SINCE + PHIAL, SINCE + PHIAL - 1, true))).toBeCloseTo(THAW.fadeFrom, 12);
  });

  it('the scene\'s `frozen` item tells for a body no painter told of (a stand-in): by its own two ticks, the ice of code and the painted ice alike; nobody said the option to it, so it never shakes: the still change (ice.ts, frozenMarkOf; tests/world/bodies/hold-end-scene.test.ts holds the body a painter told of)', () => {
    const first = SINCE + PHIAL - FREEZE;
    const mark = (now: number, book: FrameBook | null, told: boolean, id: number) => {
      const s = sink(now);
      // another body's mark first, on a sink thrown away: the painter's memory of one body (ice.ts, `last`) is then of
      // that one, and this item's id is of no body painted before it in this picture: the ice round the item's own disc
      frozenMarkOf(null)(item({ kind: 'status', id: id + 1, look: 'frozen', form: '', size: 0.5, flags: FLAG.stunned }), sink(now).sink);
      frozenMarkOf(book)(item({ kind: 'status', id, look: 'frozen', form: '', size: 0.5, flags: FLAG.stunned, ...(told ? { stateSince: SINCE, until: SINCE + PHIAL } : {}) }), s.sink);
      return s;
    };
    for (const book of [withIce, null]) {
      const id = book === null ? 9001 : 9002;
      const calm = mark(SINCE, book, true, id), bare0 = mark(SINCE, book, false, id);
      expect(calm.pics).toEqual(bare0.pics);
      expect(calm.shapes).toEqual(bare0.shapes);
      let thinned = 0;
      for (let now = first; now < SINCE + PHIAL; now++) {
        const h = mark(now, book, true, id), bare = mark(now, book, false, id);
        const see = holdEndSee(holdEndAt(SINCE, SINCE + PHIAL, now, true));
        expect(h.pics.length).toBe(bare.pics.length);
        expect(h.shapes.length).toBe(bare.shapes.length);
        h.pics.forEach((p, k) => { expect(p.x).toBe(bare.pics[k]!.x); expect(p.alpha).toBeCloseTo(bare.pics[k]!.alpha * see, 12); });
        h.shapes.forEach((p, k) => { expect(p.x).toBe(bare.shapes[k]!.x); expect(p.alpha).toBeCloseTo(bare.shapes[k]!.alpha * see, 12); });
        if (see < 1) thinned++;
      }
      expect(thinned).toBeGreaterThan(FREEZE / 2);
    }
  });

  it('is seen in each of the four windows: round the test\'s body at the Boar Raider\'s drawn length (half as wide as it is long: narrower than his keys are cut), the widest swing is the plan\'s least shift or more', () => {
    // game-plan/ENEMIES-animation.md l.70 (`hold_shift_min_px`): the least shift a picture is seen to move by, in device pixels
    const least = codeMotionOfRegular().holdShiftPx;
    expect(BODY.wL).toBeLessThan(BODY.hL);
    const bw = held(SINCE, PHIAL, false).bw;
    const all = Array.from({ length: T.tellTicks }, (_, k) => holdEndShiftL({ spent: k, share: k / T.tellTicks, reduce: false }, bw));
    const swing = Math.max(...all) - Math.min(...all);
    const px = windowsPxPerL();
    expect(Object.keys(px).sort()).toEqual(['ipad', 'phoneSideways', 'phoneUpright', 'wide']);
    for (const [name, pxPerL] of Object.entries(px)) expect(swing * pxPerL, name).toBeGreaterThanOrEqual(least);
  });
});
