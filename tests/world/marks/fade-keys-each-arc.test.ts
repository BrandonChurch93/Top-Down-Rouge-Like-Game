// EVERY ARC OF THE CUE HAS ITS PIECE IN EVERY KEY OF THE HARMLESS FADE, AND A LEAF IS `broad` (MARKS, Dec 12,
// 2026; the keeper's rows O2686, O2699: the changed copies of src/world/marks/paint.ts, fadeKey, that stood
// every test reaching them). Laws only, the files' own words: paint.ts, fadeKey: "each of the cue's arcs as
// one piece under its own middle, IN PLACE on the radius of the live line's middle"; numbers.ts, FADE:
// "`broad`: a leaf's breadth at its middle, in the cue's line widths", the key's line being `line` of the
// live one. tests/world/marks/fade-keys.test.ts asks that every piece lies under A live arc; HERE that every
// live arc has its piece, under its own middle. The circle and the ticks are the test's own (no patch of the
// game), the circle large enough for the cue's whole line. No picture is read and no look is judged (the GUARD).
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { CUE, FADE, NEUTRAL, paintNumbers } from '../../../src/world/marks/numbers';
import { NEUTRAL_LOOK, fadeKeyOf, warning, widths } from '../../../src/world/marks/paint';
import { inPart, item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const POINT = 1 / 96;
const RAD = Math.PI / 180;
// The cue's whole line at this picture (paint.ts, widths; numbers.ts, CUE).
const WIDE = widths(paintNumbers(), POINT, false).dark * CUE.widthInDarks;
// The test's own: the circle, the tick the rules end it and the last the scene lists it, how far to each side of an arc's middle its piece is asked (degrees).
const AT = { x: -1.3, y: 0.6 } as const;
const R = 2;
const END_AT = 500;
const KEPT_UNTIL = 518;
const OFF_DEG = 1;
const KEYS = FADE.keys.length;

const patch: WorldItem = item('warning', { look: NEUTRAL_LOOK, form: 'live', mark: 'patch', shape: 'circle', ...AT, size: R, t: 1, liveAt: END_AT - 40, endAt: END_AT, keptUntil: KEPT_UNTIL });
const laid = (now: number): Part[] => {
  const rec = recorder(POINT, now);
  warning(patch, rec.sink);
  return rec.parts;
};
/** A tick within the key `k`: one past its first. */
const tickOf = (k: number): number => END_AT + ((KEPT_UNTIL - END_AT) * k) / KEYS + 1;
const graphite = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === NEUTRAL.outer);
/** The places asked of the live arc `i`: on the radius of the live line's middle, a step to each side of the arc's middle. */
function placesOf(i: number): { x: number; y: number }[] {
  const rim = R - WIDE / 2;
  const mid = CUE.firstDeg + (360 * i) / CUE.arcs + CUE.arcDeg / 2;
  return [-OFF_DEG, OFF_DEG].map((d) => ({ x: AT.x + Math.cos((mid + d) * RAD) * rim, y: AT.y + Math.sin((mid + d) * RAD) * rim }));
}
/** How broad a lozenge of two triangles base to base is at its middle: between the two sides' lines, half way from point to point. */
function across(out: Part, back: Part): number {
  const point = (p: Part): [number, number] => [p.x + (Math.cos(p.rot) * p.sx) / 2, p.y + (Math.sin(p.rot) * p.sx) / 2];
  const [ax, ay] = point(out);
  const [bx, by] = point(back);
  return Math.abs(out.sy) * (Math.hypot(ax - bx, ay - by) / 2 / Math.abs(out.sx));
}

describe('the keys of the harmless fade: every arc of the cue has its piece, and a leaf is `broad`', () => {
  it('the test\'s own patch reads true: live before its end, each key on its ticks, and the live cue lies at the places asked', () => {
    expect(fadeKeyOf(patch, END_AT - 1)).toBe(-1);
    for (let k = 0; k < KEYS; k++) expect(fadeKeyOf(patch, tickOf(k)), `key ${k}`).toBe(k);
    const live = graphite(laid(END_AT - 1));
    for (let i = 0; i < CUE.arcs; i++) for (const at of placesOf(i)) expect(live.some((p) => inPart(p, at.x, at.y)), `arc ${i}`).toBe(true);
  });

  it('IN EVERY KEY each of the cue\'s arcs has its piece under its own middle, on the radius of the live line\'s middle', () => {
    for (let k = 0; k < KEYS; k++) {
      const dark = graphite(laid(tickOf(k)));
      for (let i = 0; i < CUE.arcs; i++) for (const at of placesOf(i)) expect(dark.some((p) => inPart(p, at.x, at.y)), `key ${k}, arc ${i}`).toBe(true);
    }
  });

  it('a leaf is `broad` of its key\'s line across at its middle', () => {
    let leaves = 0;
    for (let k = 0; k < KEYS; k++) {
      const key = FADE.keys[k]!;
      if (!key.leaf) continue;
      const dark = graphite(laid(tickOf(k)));
      expect(dark.every((p) => p.shape === 'tri'), `key ${k}`).toBe(true);
      expect(dark.length, `key ${k}`).toBe(CUE.arcs * 2);
      for (let i = 0; i + 1 < dark.length; i += 2) {
        expect(across(dark[i]!, dark[i + 1]!), `key ${k}`).toBeCloseTo(WIDE * key.line * FADE.broad, 9);
        leaves++;
      }
    }
    expect(leaves).toBeGreaterThan(0);
  });
});
