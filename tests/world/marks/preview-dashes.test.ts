/**
 * The dev page's dashes of a mark shown as a preview (the keeper's rows O1476 with O1910; the sheet of
 * MARKS 223): the outline the page's hand reckons, how it is cut into dashes and gaps, and the lay of the
 * two attacks the plan names for the sheet. Fast tests of the hand's own pieces with this file's own
 * figures: no picture is drawn here (the sheet is the proof of the look).
 *
 * The plan (game-plan/GAME-PLAN-settings.md, "A mark shown as a preview", Fitting): "A dash is centred on
 * every corner of the live footprint's outline: on a round corner on the middle of its arc ... The run
 * from the middle of one corner dash to the middle of the next is cut into whole periods (one dash and one
 * gap), as many as come nearest to 0.50 L each and at least one, and the dash and the gap of that run are
 * scaled together to fill it."
 *
 * NOT held here: where the cutters lie on the ground (gapCutters' sides: the sheet's close crops show
 * them); an outline with no corner (the hand lays none: null); the dev page's painter itself.
 */
import { describe, expect, it, vi } from 'vitest';
import { gapCutters, gapsAlong, outlineOf } from '../../../src/world/marks/dev/preview-hand';
import { PREVIEW_LAY, crossCardOf, lightCardOf } from '../../../src/world/marks/dev/preview-lay';
import { packState, type Asked } from '../../../src/world/marks/dev/pack-state';
import { settingNumber } from '../../../src/data/index';
import type { Card } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** How near two lengths in L are to be one. */
const NEAR = 1e-9;
/** This file's own figures: the growth, the dash and the gap, in L. */
const G = 0.47;
const DASH = 0.3;
const GAP = 0.2;
const LANE: Card = { kind: 'lane', x: 1, y: 2, x2: 7, y2: 10, r: 0.9, square: true };
const WEDGE: Card = { kind: 'wedge', x: -2, y: 3, r: 4.3, hole: 1.5, dir: 0.3, half: Math.PI / 4 };
/** The four windows' shapes (config/showcase.json): breadth over height. */
const WINDOWS: readonly (readonly [string, number])[] = [['wide', 1920 / 1080], ['ipad', 2048 / 1536], ['phoneUpright', 1179 / 2556], ['phoneSideways', 2556 / 1179]];

type Pieces = NonNullable<ReturnType<typeof outlineOf>>;
type Piece = Pieces[number];
const startOf = (q: Piece): [number, number] => (q.kind === 'line' ? [q.ax, q.ay] : [q.cx + Math.cos(q.from) * q.r, q.cy + Math.sin(q.from) * q.r]);
const endOf = (q: Piece): [number, number] => (q.kind === 'line' ? [q.bx, q.by] : [q.cx + Math.cos(q.from + q.span) * q.r, q.cy + Math.sin(q.from + q.span) * q.r]);
/** How far the end of each piece lies from the start of the next, the last to the first: the most of them. */
function rift(pieces: Pieces): number {
  let most = 0;
  for (let k = 0; k < pieces.length; k++) {
    const [ex, ey] = endOf(pieces[k]!);
    const [sx, sy] = startOf(pieces[(k + 1) % pieces.length]!);
    most = Math.max(most, Math.hypot(ex - sx, ey - sy));
  }
  return most;
}
/** Where each corner's middle lies along the outline, from its first piece's start. */
function middles(pieces: Pieces): number[] {
  const out: number[] = [];
  let s = 0;
  for (const q of pieces) {
    if (q.corner) out.push(s + q.long / 2);
    s += q.long;
  }
  return out;
}
/** Whether a place along a closed outline lies in a gap (a gap may pass the whole length). */
const inGap = (gaps: readonly (readonly [number, number])[], whole: number, s: number): boolean => gaps.some(([a, b]) => (s > a + NEAR && s < b - NEAR) || (s + whole > a + NEAR && s + whole < b - NEAR));

describe('dev: the outline of a mark shown as a preview (MARKS 223)', () => {
  it('goes once round a square-ended lane grown by g: eight pieces that meet, four round corners of radius g, as long as the two sides (each r beyond either end where no reach is said), the two ends and one whole turn of g', () => {
    const pieces = outlineOf(LANE, G)!;
    expect(pieces).toHaveLength(8);
    expect(rift(pieces)).toBeLessThan(NEAR);
    const corners = pieces.filter((q) => q.corner);
    expect(corners).toHaveLength(4);
    for (const q of corners) expect(q.kind === 'arc' && Math.abs(q.r - G) < NEAR && Math.abs(Math.abs(q.span) - Math.PI / 2) < NEAR).toBe(true);
    const whole = pieces.reduce((s, q) => s + q.long, 0);
    expect(whole).toBeCloseTo((10 + 0.9 * 2) * 2 + 0.9 * 2 * 2 + Math.PI * 2 * G, 9);
    // A lane whose rectangle is said whole (the scene's Lane of a box: `reach`): its sides as long as it says.
    const said = outlineOf({ ...LANE, reach: 0 } as Card, G)!;
    expect(rift(said)).toBeLessThan(NEAR);
    expect(said.reduce((s, q) => s + q.long, 0)).toBeCloseTo(10 * 2 + 0.9 * 2 * 2 + Math.PI * 2 * G, 9);
  });

  it('goes once round a wedge with a hole grown by g: the rim at r and g, the hole\'s arc at the hole less g, the two sides, four round corners; the pieces meet', () => {
    const pieces = outlineOf(WEDGE, G)!;
    expect(pieces).toHaveLength(8);
    expect(rift(pieces)).toBeLessThan(NEAR);
    expect(pieces.filter((q) => q.corner)).toHaveLength(4);
    const arcs = pieces.filter((q) => q.kind === 'arc' && !q.corner).map((q) => (q.kind === 'arc' ? q.r : 0)).sort((a, b) => a - b);
    expect(arcs[0]).toBeCloseTo(1.5 - G, 9);
    expect(arcs[1]).toBeCloseTo(4.3 + G, 9);
    const whole = pieces.reduce((s, q) => s + q.long, 0);
    expect(whole).toBeCloseTo((4.3 + G) * (Math.PI / 2) + (1.5 - G) * (Math.PI / 2) + (4.3 - 1.5) * 2 + Math.PI * 2 * G, 9);
  });

  it('lays none where nothing grows, on a lane with round ends and on a wedge that is a whole ring', () => {
    expect(outlineOf(LANE, 0)).toBeNull();
    expect(outlineOf({ ...LANE, square: false } as Card, G)).toBeNull();
    expect(outlineOf({ ...WEDGE, ring: true } as Card, G)).toBeNull();
    expect(gapCutters({ ...WEDGE, ring: true } as Card, G, 0.05, DASH, GAP)).toBeNull();
  });
});

describe('dev: the dashes of a preview along its outline (MARKS 223)', () => {
  for (const [name, card] of [['lane', LANE], ['wedge', WEDGE]] as const) {
    it(`${name}: a run from corner to corner holds the whole periods nearest 0.50 L, a dash stands on the middle of every corner, and dash and gap keep 3 to 2 in each run`, () => {
      const pieces = outlineOf(card, G)!;
      const { whole, gaps, runs } = gapsAlong(pieces, DASH, GAP);
      const mids = middles(pieces);
      expect(runs).toHaveLength(4);
      expect(runs.reduce((s, r) => s + r.long, 0)).toBeCloseTo(whole, 9);
      let k = 0;
      runs.forEach((r, i) => {
        expect(r.periods).toBe(Math.max(1, Math.round(r.long / (DASH + GAP))));
        const each = r.long / r.periods;
        for (let j = 0; j < r.periods; j++) {
          const [a, b] = gaps[k++]!;
          // The gap of this run, scaled with it; before it half a dash from the corner's middle or a whole one from the gap before.
          expect(b - a).toBeCloseTo((each * GAP) / (DASH + GAP), 9);
          expect(a - (mids[i]! + each * j)).toBeCloseTo((each * DASH) / (DASH + GAP) / 2, 9);
        }
      });
      expect(k).toBe(gaps.length);
      for (const m of mids) expect(inGap(gaps, whole, m)).toBe(false);
      // The cutters' own count of gaps and of runs is the same reckoning.
      const cut = gapCutters(card, G, 0.05, DASH, GAP)!;
      expect(cut.gaps).toBe(gaps.length);
      expect(cut.whole).toBeCloseTo(whole, 9);
      expect(cut.cutters.length).toBeGreaterThanOrEqual(gaps.length);
    });
  }

  it('cuts a run shorter than half a period into one period all the same, and nothing where no period or no corner is', () => {
    const pieces = outlineOf({ ...LANE, r: 0.05, reach: 0 } as Card, 0.02)!;
    const { runs } = gapsAlong(pieces, DASH, GAP);
    expect(runs.some((r) => r.long < (DASH + GAP) / 2)).toBe(true);
    for (const r of runs) expect(r.periods).toBeGreaterThanOrEqual(1);
    expect(gapsAlong(outlineOf(LANE, G)!, 0, 0).gaps).toHaveLength(0);
    expect(gapsAlong(outlineOf(LANE, G)!.filter((q) => !q.corner), DASH, GAP).gaps).toHaveLength(0);
  });
});

describe('dev: the lay of the two attacks that show a preview (MARKS 223)', () => {
  const ask = (more: Partial<Asked>): Asked => ({ land: 'LA5', pack: 'none', marks: 'tell', lay: 'preview', ...more } as Asked);
  const g = settingNumber('mark_paint_outset_L');

  for (const [name, aspect] of WINDOWS) {
    it(`${name}, the Cross Swoop: two lanes through the rider at the card's turn, the second a preview whose tell begins when the first ends; every corner of both stands in the window`, () => {
      const { state } = packState(ask({ preview: 'cross', share: 0.5 }), aspect);
      const v = state.view;
      expect(state.hazards).toHaveLength(2);
      const [first, second] = state.hazards as [typeof state.hazards[number], typeof state.hazards[number]];
      expect(first.mark?.preview).not.toBe(true);
      expect(second.mark?.preview).toBe(true);
      expect(second.tellAt).toBe(first.endAt);
      expect(second.phase).toBe('tell');
      const card = crossCardOf();
      const boxes = [first, second].map((h) => h.shape as unknown as { kind: string; x: number; y: number; hx: number; hy: number; w: number });
      for (const b of boxes) {
        expect(b.kind).toBe('box');
        expect(Math.hypot(b.x - state.rider.pos.x, b.y - state.rider.pos.y)).toBeLessThan(NEAR);
        expect(b.w).toBeCloseTo(card.wideL / 2, 9);
        const long = Math.hypot(b.hx, b.hy);
        const far = long + b.w + g;
        // The grown lane lies in the disk of its half length and half breadth about its middle, turned: its own box.
        const ex = (Math.abs(b.hx) / long) * (long + g) + (Math.abs(b.hy) / long) * (b.w + g);
        const ey = (Math.abs(b.hy) / long) * (long + g) + (Math.abs(b.hx) / long) * (b.w + g);
        expect(ex).toBeLessThanOrEqual(v.w / 2 + NEAR);
        expect(ey).toBeLessThanOrEqual(v.h / 2 + NEAR);
        expect(far).toBeGreaterThan(0);
      }
      const [a, b] = boxes as [typeof boxes[number], typeof boxes[number]];
      const turned = Math.atan2(a.hx * b.hy - a.hy * b.hx, a.hx * b.hx + a.hy * b.hy);
      expect(Math.abs(turned)).toBeCloseTo(Math.abs(card.turn), 9);
      expect(Math.atan2(a.hy, a.hx)).toBeCloseTo(PREVIEW_LAY.turn * Math.PI * 2, 9);
    });

    it(`${name}, First Light: two sectors and then the two between them, about the window's middle with the card's refuge, the later pair a preview whose tell begins when the first strikes; the grown rim stands in the window`, () => {
      const { state } = packState(ask({ preview: 'light', share: 0.5 }), aspect);
      const v = state.view;
      expect(state.hazards).toHaveLength(4);
      const card = lightCardOf();
      const way = PREVIEW_LAY.turn * Math.PI * 2;
      const dirs: number[] = [];
      state.hazards.forEach((h, k) => {
        const s = h.shape as unknown as { kind: string; x: number; y: number; rInner: number; rOuter: number; dir: number; halfAngle: number };
        expect(s.kind).toBe('sector');
        expect(Math.hypot(s.x - v.x, s.y - v.y)).toBeLessThan(NEAR);
        expect(s.rInner).toBeCloseTo(card.refugeR, 9);
        expect(s.halfAngle).toBeCloseTo(card.full / 2, 9);
        expect(s.rOuter + g).toBeLessThanOrEqual(Math.min(v.w, v.h) / 2 + NEAR);
        expect(h.mark?.preview === true).toBe(k >= 2);
        if (k >= 2) expect(h.tellAt).toBe(state.hazards[0]!.liveAt);
        dirs.push(s.dir - way);
      });
      const quarter = Math.PI / 2;
      expect(dirs[0]).toBeCloseTo(0, 9);
      expect(dirs[1]).toBeCloseTo(quarter * 2, 9);
      expect(Math.abs(dirs[2]!)).toBeCloseTo(quarter, 9);
      expect(Math.abs(dirs[3]!)).toBeCloseTo(quarter, 9);
      expect(dirs[2]! + dirs[3]!).toBeCloseTo(0, 9);
      // The rider stands on the floor under the preview: off the first pair's axis by a quarter turn.
      const r = state.rider.pos;
      const at = Math.atan2(r.y - v.y, r.x - v.x) - way;
      expect(Math.abs(Math.sin(at))).toBeCloseTo(1, 9);
    });
  }

  it('the first beat\'s tell runs by the share asked, and the later mark stands still as a preview through it', () => {
    for (const which of ['cross', 'light'] as const) {
      const at = [0, 0.5, 1].map((share) => packState(ask({ preview: which, share }), 16 / 9));
      const tick = at[0]!.tick;
      const run = at.map((m) => m.state.hazards[0]!);
      const span = run[0]!.liveAt - tick;
      expect(span).toBeGreaterThan(0);
      expect(run[1]!.liveAt - tick).toBe(span - Math.round(span * 0.5));
      expect(run[2]!.liveAt).toBe(tick);
      for (const m of at) expect(m.state.hazards.filter((h) => h.mark?.preview === true)).toHaveLength(which === 'cross' ? 1 : 2);
    }
  });

  it('with `later` the first beat is over: the later mark alone, in its own tell and no preview; with no marks asked, none', () => {
    for (const which of ['cross', 'light'] as const) {
      const { state, tick } = packState(ask({ preview: which, later: 0.5 }), 16 / 9);
      expect(state.hazards).toHaveLength(which === 'cross' ? 1 : 2);
      for (const h of state.hazards) {
        expect(h.mark?.preview).not.toBe(true);
        expect(h.phase).toBe('tell');
        expect(h.tellAt).toBeLessThan(tick);
        expect(h.liveAt).toBeGreaterThan(tick);
      }
      expect(packState(ask({ preview: which, marks: 'none' }), 16 / 9).state.hazards).toHaveLength(0);
    }
  });
});
