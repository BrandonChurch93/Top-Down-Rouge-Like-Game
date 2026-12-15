// THE PALE BAND OF THE MUSTER LINE (card W4, game-plan/ENEMIES-bosses.md l.519 to l.528: "pale and see-through,
// no rim ... the pale wash joins them into one unbroken band ... Behind the row the mark clears as the row
// passes"). The scene builder's row of Dec 6, 2026, 3:24 PM MT and its answer of 4:15 PM MT: one item a side,
// kind `burst`, look 'muster.band', form 'live'; x, y the capsule's FIRST middle (the end at the gap), x2, y2
// its SECOND (the end at the wall), size its radius, angle the march's way, t the share of the march run;
// listed after every danger mark of the ground and before every body.
// RULED by the lead Dec 6, 2026, 4:51 PM MT on the sheet of assets-src/fx-muster/proof/: "(1) KEEP, your
// pick: pale steel as the plan says ... (2) YES, your pick: build B grown, red first ... The straight cut at
// the gap: leave it as asked."
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { MUSTER, MUSTER_BAND_FORM, MUSTER_BAND_KIND, MUSTER_BAND_LOOK, musterBand } from '../../../src/world/effects/muster';
import { REACH } from '../../../src/world/effects/reach';
import { PACK, installEffects } from '../../../src/world/effects/index';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const EPS = 1e-9;
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'burst', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: 'muster.band', form: 'live', t: 0, value: 0, flags: 0, ...over } as WorldItem);
type Shape = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; p0: number | undefined; p1: number | undefined };
type Laid = { shapes: Shape[]; pictures: string[] };
type Screen = { highlightAttacks?: boolean; pointL?: number; pixelL?: number; markPalette?: string | undefined };
// a screen of the test's own: a point and a pixel of the ground, as a sink hands them
const SCREEN: Screen = { highlightAttacks: false, pointL: 1 / 80, pixelL: 1 / 107 };
// the words of the setting `danger_mark_palette` (game-plan/GAME-PLAN-settings.md l.43), as a sink hands one of them
const PALETTES = ['default', 'red_green', 'blue_yellow'];
function run(painter: WorldPainter, it0: WorldItem, now = 300, screen: Screen = SCREEN): Laid {
  const laid: Laid = { shapes: [], pictures: [] };
  const sink = {
    now, ...screen,
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number) => { laid.shapes.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); },
    picture: (frame: string) => { laid.pictures.push(frame); },
  } as unknown as WorldSink;
  painter(it0, sink);
  return laid;
}
/** The strength where the given layers lie over each other: one less the product of what each lets through. */
const stacked = (l: Shape[]): number => 1 - l.reduce((through, s) => through * (1 - s.alpha), 1);

// A row of the test's own (not the card's numbers): the march's way, the side's way out from the gap, the
// first middle, how long the middle line is, half the row's depth.
const WAY = 0.4;
const M = { x: Math.cos(WAY), y: Math.sin(WAY) };
const OUT = (side: number): { x: number; y: number } => ({ x: -M.y * side, y: M.x * side });
const FIRST = { x: 2, y: -1 };
const LONG = 3.5, R = 0.6;
const row = (side = 1, long = LONG, r = R, over: Partial<WorldItem> = {}): WorldItem => {
  const u = OUT(side);
  return item({ x: FIRST.x, y: FIRST.y, x2: FIRST.x + u.x * long, y2: FIRST.y + u.y * long, size: r, angle: WAY, t: 0.3, value: side, ...over });
};
/** A layer in the row's own measures: from `near` to `far` out from the first middle, from `lo` to `hi` along the march; and how far its turn is off (0 wanted). */
const spanOf = (s: Shape, side = 1): { near: number; far: number; lo: number; hi: number; turn: number } => {
  const u = OUT(side);
  const dx = s.x - FIRST.x, dy = s.y - FIRST.y;
  const along = dx * u.x + dy * u.y, mid = dx * M.x + dy * M.y;
  const off = s.rot - Math.atan2(u.y, u.x);
  return { near: along - s.sx / 2, far: along + s.sx / 2, lo: mid - s.sy / 2, hi: mid + s.sy / 2, turn: Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) };
};
/** What the marks' painter grows a danger mark by, and its two edges inside the grown shape, on the test's screen. */
const grown = (screen: Screen = SCREEN): { q: number; edges: number } => {
  const n = paintNumbers(screen.highlightAttacks, screen.markPalette);
  const w = widths(n, screen.pointL, true, screen.pixelL);
  return { q: n.outsetL, edges: w.dark + w.pale };
};
/** The strength at a place along the march, where the band is as long as it gets. */
const strengthAt = (l: Shape[], y: number): number => stacked(l.filter((s) => { const p = spanOf(s); return p.lo <= y && y <= p.hi; }));

describe("the Muster Line's pale band: the scene's item, its words and its line in the register", () => {
  it('is the kind burst, the look muster.band, the form live: the scene builder\'s words of 4:15 PM MT', () => {
    expect(MUSTER_BAND_KIND).toBe('burst');
    expect(MUSTER_BAND_LOOK).toBe('muster.band');
    expect(MUSTER_BAND_FORM).toBe('live');
  });
  it('installEffects names one line for it, for the shared pack, in the form live alone; the count answers; the shot\'s line is still the last', () => {
    const lines: string[] = [];
    const n = installEffects({ paint: (pack, kind, look, form) => { lines.push([pack, kind, look, form].join('|')); }, frameInfo: () => null, ANY: '*' });
    expect(n).toBe(lines.length);
    expect(lines.filter((l) => l.includes('muster'))).toEqual([`${PACK}|${MUSTER_BAND_KIND}|${MUSTER_BAND_LOOK}|${MUSTER_BAND_FORM}`]);
    // the death's line of every look stands beside it: a band's own line is the more exact one
    expect(lines).toContain(`${PACK}|burst|*|*`);
    expect(lines.at(-1)).toBe(`${PACK}|shot|*|*`);
  });
  it('the line named is the band\'s own painter: it lays the band and no picture, with no frame in any pack', () => {
    let named: WorldPainter | null = null;
    installEffects({ paint: (_pack, kind, look, _form, painter) => { if (kind === MUSTER_BAND_KIND && look === MUSTER_BAND_LOOK) named = painter; }, frameInfo: () => null, ANY: '*' });
    expect(named).not.toBeNull();
    const laid = run(named!, row());
    expect(laid.shapes).toEqual(run(musterBand(), row()).shapes);
    expect(laid.shapes.length).toBeGreaterThan(0);
    expect(laid.pictures).toEqual([]);
  });
});

describe("the Muster Line's pale band: pale and see-through, no rim, never a danger mark", () => {
  it('is boxes alone, every one in the row\'s turn: no ring, no line, no picture (no rim)', () => {
    const laid = run(musterBand(), row());
    expect(laid.pictures).toEqual([]);
    expect(laid.shapes.length).toBe(MUSTER.layers);
    for (const s of laid.shapes) {
      expect(s.shape).toBe('box');
      expect(spanOf(s).turn).toBeLessThan(EPS);
      expect(s.sx).toBeGreaterThan(0);
      expect(s.sy).toBeGreaterThan(0);
    }
  });
  it('is the pale steel of the knight\'s reach light and no colour a danger mark is painted in, whichever palette of the setting the sink hands and with none handed, with Highlight enemy attacks off and on (the lead: KEEP)', () => {
    expect(MUSTER.colour).toBe(REACH.colour);
    // every colour a danger mark is painted in, of every palette: the four of the plan's table and the edge in use
    const danger = PALETTES.flatMap((name) => [false, true].flatMap((highlightAttacks) => {
      const n = paintNumbers(highlightAttacks, name);
      return [n.palette.rim, n.palette.core, n.palette.fill, n.palette.bright, n.edge];
    }));
    expect(danger).not.toContain(MUSTER.colour);
    for (const markPalette of [undefined, ...PALETTES]) {
      for (const highlightAttacks of [false, true]) {
        const laid = run(musterBand(), row(), 300, { ...SCREEN, highlightAttacks, markPalette });
        expect(laid.shapes.length).toBe(MUSTER.layers);
        for (const s of laid.shapes) {
          expect(s.colour).toBe(MUSTER.colour);
        }
      }
    }
  });
  it('is as strong as its setting where every layer lies, no stronger than the Greatsword\'s fill, in layers of one strength, none stronger than a thirtieth (no step of it a ruled line)', () => {
    const laid = run(musterBand(), row());
    expect(stacked(laid.shapes)).toBeCloseTo(MUSTER.alpha, 9);
    expect(MUSTER.alpha).toBeLessThanOrEqual(REACH.alpha);
    expect(MUSTER.alpha).toBeLessThan(1);
    for (const s of laid.shapes) {
      expect(s.alpha).toBeCloseTo(laid.shapes[0]!.alpha, 12);
      expect(s.alpha).toBeLessThanOrEqual(1 / 30);
    }
  });
});

describe("the Muster Line's pale band: its ground is the row's capsule, grown as the side's mark is grown", () => {
  it('its back is the capsule\'s own back and its front the capsule\'s front grown by the marks\' whole outset: nothing of any layer behind or before', () => {
    const { q } = grown();
    const spans = run(musterBand(), row()).shapes.map((s) => spanOf(s));
    expect(Math.min(...spans.map((p) => p.lo))).toBeCloseTo(-R, 9);
    expect(Math.max(...spans.map((p) => p.hi))).toBeCloseTo(R + q, 9);
    for (const p of spans) {
      expect(p.lo).toBeGreaterThanOrEqual(-R - EPS);
      expect(p.hi).toBeLessThanOrEqual(R + q + EPS);
    }
  });
  it('its end at the gap is one straight line over its whole depth, set out from the aisle\'s edge by the outset less the mark\'s dark edge and its pale edge: it covers no line of the mark\'s edge beside the aisle', () => {
    const { q, edges } = grown();
    expect(q - edges).toBeGreaterThan(0);
    const spans = run(musterBand(), row()).shapes.map((s) => spanOf(s));
    for (const p of spans) expect(p.near).toBeCloseTo(-R - (q - edges), 9);
    // the mark's edge beside the aisle lies from the grown shape's side inward by its two edges: the band begins where they end
    const edgeEnds = -R - q + edges;
    for (const p of spans) expect(p.near).toBeGreaterThanOrEqual(edgeEnds - EPS);
  });
  it('its end at the wall is the capsule\'s round end, grown at the front alone: every corner of every layer lies in it, and the longest layer reaches past the second middle', () => {
    const { q } = grown();
    const spans = run(musterBand(), row()).shapes.map((s) => spanOf(s));
    for (const p of spans) {
      for (const y of [p.lo, p.hi]) {
        const round = y < 0 ? R : R + q;
        expect(Math.hypot(p.far - LONG, y)).toBeLessThanOrEqual(round + EPS);
      }
    }
    expect(Math.max(...spans.map((p) => p.far))).toBeGreaterThan(LONG);
  });
  it('it is grown by the marks\' paint\'s outset and that paint\'s two edges, with Highlight enemy attacks off and on, under each palette of the setting and with none handed', () => {
    for (const markPalette of [undefined, ...PALETTES]) {
      for (const highlightAttacks of [false, true]) {
        const screen = { ...SCREEN, highlightAttacks, markPalette };
        const { q, edges } = grown(screen);
        const spans = run(musterBand(), row(), 300, screen).shapes.map((s) => spanOf(s));
        expect(spans.length).toBe(MUSTER.layers);
        expect(Math.max(...spans.map((p) => p.hi))).toBeCloseTo(R + q, 9);
        for (const p of spans) expect(p.near).toBeCloseTo(-R - Math.max(0, q - edges), 9);
      }
    }
  });
  it('a thin row (the march\'s first ticks) keeps its square end at the gap and its own back', () => {
    const thin = 0.04;
    const { q, edges } = grown();
    const laid = run(musterBand(), row(1, LONG, thin));
    expect(laid.shapes.length).toBe(MUSTER.layers);
    const spans = laid.shapes.map((s) => spanOf(s));
    expect(Math.min(...spans.map((p) => p.lo))).toBeCloseTo(-thin, 9);
    for (const p of spans) expect(p.near).toBeCloseTo(-thin - (q - edges), 9);
  });
});

describe("the Muster Line's pale band: strong at its front, nothing at its back (which way it marches), no step a line", () => {
  it('the layers are nested: each begins after the one before and ends before it, and no layer\'s edge lies on another\'s', () => {
    const spans = run(musterBand(), row()).shapes.map((s) => spanOf(s));
    for (let i = 1; i < spans.length; i++) {
      expect(spans[i]!.lo).toBeGreaterThan(spans[i - 1]!.lo);
      expect(spans[i]!.hi).toBeLessThan(spans[i - 1]!.hi);
    }
    const edges = spans.flatMap((p) => [p.lo, p.hi]).sort((a, b) => a - b);
    for (let i = 1; i < edges.length; i++) expect(edges[i]! - edges[i - 1]!).toBeGreaterThan(EPS);
  });
  it('the back comes up over the setting\'s share of the whole depth and the front over its share of half the depth', () => {
    const { q } = grown();
    const depth = 2 * R + q;
    const spans = run(musterBand(), row()).shapes.map((s) => spanOf(s));
    expect(Math.max(...spans.map((p) => p.lo))).toBeCloseTo(-R + MUSTER.softBack * depth, 9);
    expect(Math.min(...spans.map((p) => p.hi))).toBeCloseTo(R + q - (MUSTER.softFront * depth) / 2, 9);
    expect(MUSTER.softBack).toBeGreaterThan(MUSTER.softFront);
  });
  it('the strength rises from the back to the front and never falls before the front\'s soft edge: a tenth in from the back under a quarter of it, the middle between, whole behind the front', () => {
    const { q } = grown();
    const depth = 2 * R + q;
    const laid = run(musterBand(), row()).shapes;
    const at = (share: number): number => strengthAt(laid, -R + share * depth);
    const whole = 1 - MUSTER.softFront / 2 - 0.001;
    expect(at(whole)).toBeCloseTo(MUSTER.alpha, 9);
    // PICK (the card W4, game-plan/ENEMIES-bosses.md l.519 to l.528, gives "pale and see-through" and no number of how the wash rises): a tenth
    // in from the back the wash is under a quarter of its whole strength. It is this test's bar for "nothing at the back", which tells which
    // way the row marches; the two shares stand under PICK M4 (muster.ts), this bar stood under no mark. To undo: turn the two shares of the next line.
    expect(at(0.1)).toBeLessThan(MUSTER.alpha / 4);
    expect(at(0.5)).toBeGreaterThan(at(0.1));
    expect(at(0.5)).toBeLessThan(at(whole));
    let last = 0;
    for (let i = 0; i <= 200; i++) {
      const now = at((whole * i) / 200);
      expect(now).toBeGreaterThanOrEqual(last - EPS);
      last = now;
    }
    // and no step between two places a hair apart is more than one layer's
    expect(at(0.001)).toBeLessThanOrEqual(laid[0]!.alpha + EPS);
  });
});

describe("the Muster Line's pale band: a side the rules have cut to a disc, and what it reads", () => {
  it('where the two middles are one place the way out from the gap is the march\'s way turned a quarter, times the item\'s value (1 or -1; none: as 1)', () => {
    const { q, edges } = grown();
    for (const [value, side] of [[1, 1], [-1, -1], [0, 1]] as const) {
      const laid = run(musterBand(), row(side, 0, R, { value }));
      expect(laid.shapes.length).toBe(MUSTER.layers);
      const spans = laid.shapes.map((s) => spanOf(s, side));
      for (const p of spans) {
        expect(p.turn).toBeLessThan(EPS);
        expect(p.near).toBeCloseTo(-R - (q - edges), 9);
        expect(p.far).toBeGreaterThan(p.near);
        expect(p.far).toBeLessThanOrEqual(R + q + EPS);
      }
    }
  });
  it('a side with its two middles apart takes its way out from them, whatever the value says', () => {
    const a = run(musterBand(), row(1, LONG, R, { value: 1 })).shapes;
    const b = run(musterBand(), row(1, LONG, R, { value: -1 })).shapes;
    expect(b).toEqual(a);
    // and the other side of the aisle is the same band turned about
    const other = run(musterBand(), row(-1)).shapes.map((s) => spanOf(s, -1));
    const one = a.map((s) => spanOf(s, 1));
    other.forEach((p, i) => {
      expect(p.near).toBeCloseTo(one[i]!.near, 9);
      expect(p.far).toBeCloseTo(one[i]!.far, 9);
      expect(p.lo).toBeCloseTo(one[i]!.lo, 9);
      expect(p.hi).toBeCloseTo(one[i]!.hi, 9);
    });
  });
  it('a side with no size, or a size that is no number, lays nothing', () => {
    for (const size of [0, -1, Number.NaN]) expect(run(musterBand(), row(1, LONG, size)).shapes).toEqual([]);
  });
  it('reads the item and the sink\'s screen and nothing else: the same at every tick and every share of the march, and the item is not changed', () => {
    const it0 = Object.freeze(row());
    const first = run(musterBand(), it0, 100).shapes;
    expect(run(musterBand(), it0, 100_000).shapes).toEqual(first);
    expect(run(musterBand(), row(1, LONG, R, { t: 0.9 }), 100).shapes).toEqual(first);
    expect(it0).toEqual(row());
  });
  it('with no screen handed (a list drawn for no screen) it is still laid, grown by the settings\' own start', () => {
    const laid = run(musterBand(), row(), 300, {});
    expect(laid.shapes.length).toBe(MUSTER.layers);
    const q = paintNumbers().outsetL;
    expect(Math.max(...laid.shapes.map((s) => spanOf(s).hi))).toBeCloseTo(R + q, 9);
  });
});
