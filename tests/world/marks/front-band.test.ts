// THE LIVE FRONT OF A KEPT MARK (the contract's words `cone.front` and `ring.front`, src/sim/contract/types.ts,
// DANGER_MARK_KINDS: "a footprint that stays marked whole to its last live tick while the front that hurts
// travels inside it"; src/contracts/world.ts, WorldItem.part: on a LIVE item of `cone.front` its `angle`,
// `arc`, `inner` and `outer`, of `ring.front` its `inner` and `outer`: "a band of the fan, a wedge of it, or
// the whole of it"). Before this file no painter read `part.inner` nor `part.outer` (MARKS 63, NOT BUILT):
// such a mark was laid whole as its family's, so through a whole strike nothing on the ground said where it
// hurt.
//
// THE LAW ASKED (src/world/marks/front.ts, paint.ts), under the lead's bound of Dec 6, 2026, 10:16 AM MT
// ("THE PART THAT HURTS NOW is the strongest thing in the mark ... in the strike the live part wears the live
// look a lane has when it strikes (its fill and its pale line)"). Of a live item whose word's front is a band
// (src/sim/contract/marks.ts, markFrontOf) and whose part can be read and lies inside the mark:
//   - the whole mark keeps its wash and its two edges, as the same item with no part wears them;
//   - THE CORE lies ONCE on every place of the front's own shape grown by the mark's own growth (a hole of
//     it that the growth closes painted closed, as a mark's is), and nowhere
//     beyond (game-plan/GAME-PLAN-settings.md l.132: "painted as the card's shape grown outward ... on every
//     side, as a true offset with round corners"; l.133: a hit lands only with the rider's pivot inside the
//     painted edge; game-plan/ENEMIES-lords.md l.28: "painted grown outward by `mark_paint_outset_L` on every
//     side"). PICK (no line says how the ground of a travelling front is painted): as a live mark of the
//     front's own shape is;
//   - THE PALE LINE of a live mark runs inward from that grown outline; no dark line (sweep.ts, THE BOUND);
//   - the mark's own front of the tell (a cone's crescent at its stopping place) is not laid: one front.
// Where the part cannot be read, strays outside the mark, or stands beside another word, the mark is laid as
// without it (whole, as its family's): a painter never throws for a part.
//
// Written BEFORE the painter (red first). The items carry the word and the part by hand. The shapes are the
// test's own, of the kinds the lords' cards lay (a fan with a band that runs out; a fan with a hole and a band
// that runs in; a wedge that crosses a fan; a path round a ring with a gap; a ring that closes) and reach no
// picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { markFrontOf } from '../../../src/sim/contract/marks';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { stroke, type Card, type Lay } from '../../../src/world/marks/shapes';
import { count, grid, item, outside, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L; how near an outline a place is not asked (L); how near two numbers are one. */
const POINT_L = 1 / 96;
const AWAY = 0.006;
const EPS = 1e-6;
const DEG = Math.PI / 180;
/** The test's own: the ticks of a strike it walks; the step of its grid (L). */
const STRIKE_TICKS = 24;
const STEP = 0.083;
/** The test's own: a ring wall's radius (L) and the way from a place on its face to its middle. */
const RING_R = 3;
const RING_WAY = 2.4;

type Wedge = Extract<Card, { kind: 'wedge' }>;
type Round = Extract<Card, { kind: 'round' }>;
interface Front { readonly inner: number; readonly outer: number; readonly angle?: number; readonly arc?: number }
interface Case { readonly word: 'cone.front' | 'ring.front'; readonly mark: Wedge | Round; readonly at: (p: number) => Front }

/** A band as deep as `deep` whose leading side runs from `from` to `to`, kept inside the two. */
const band = (from: number, to: number, deep: number, p: number): { inner: number; outer: number } => {
  const lead = from + (to - from) * p;
  return to > from ? { inner: Math.max(from, lead - deep), outer: Math.max(lead, from + 0.05) } : { inner: Math.min(lead, from - 0.05), outer: Math.min(from, lead + deep) };
};
const fan = (x: number, y: number, dir: number, half: number, r: number, hole = 0): Wedge => ({ kind: 'wedge', x, y, r, hole, dir, half });

const CASES: Record<string, Case> = {
  // A fan whose band runs from the point out to the rim, the fan's whole breadth across.
  'a fan, a band that runs out': (() => {
    const mark = fan(0.6, -1.1, 0.5, 55 * DEG, 2.6);
    return { word: 'cone.front' as const, mark, at: (p: number) => ({ ...band(0, mark.r, 0.55, p), angle: mark.dir, arc: mark.half }) };
  })(),
  // A fan with a hole whose band runs from the rim in to the hole.
  'a fan with a hole, a band that runs in': (() => {
    const mark = fan(-1.3, 0.4, -2.2, 40 * DEG, 5.5, 2);
    return { word: 'cone.front' as const, mark, at: (p: number) => ({ ...band(mark.r, mark.hole, 0.7, p), angle: mark.dir, arc: mark.half }) };
  })(),
  // A narrow wedge that crosses a fan from one side to the other, between two radii.
  'a fan, a wedge that crosses': (() => {
    const mark = fan(2.2, 1.7, 1.9, 45 * DEG, 3);
    const arc = 6 * DEG;
    return { word: 'cone.front' as const, mark, at: (p: number) => ({ inner: 1.6, outer: 2.6, angle: mark.dir - (mark.half - arc) + 2 * (mark.half - arc) * p, arc }) };
  })(),
  // A path round a ring with a gap (a fan wider than a half turn, with a hole), a wall that runs in.
  'a path round a ring with a gap, a wall that runs in': (() => {
    const mark = fan(0.2, 0.3, 0.7, 142.5 * DEG, 5.5, 2);
    return { word: 'cone.front' as const, mark, at: (p: number) => ({ ...band(mark.r, mark.hole, 0.8, p), angle: mark.dir, arc: mark.half }) };
  })(),
  // A whole ring whose band closes from its outer side to its inner.
  'a ring, a band that closes': (() => {
    const mark: Round = { kind: 'round', x: -0.4, y: 0.9, r: 4.5, hole: 3 };
    return { word: 'ring.front' as const, mark, at: (p: number) => band(mark.r, mark.hole, 0.5, p) };
  })(),
};

function row(c: Case, form: 'tell' | 'live', part: Record<string, unknown> | undefined, word: string | null = c.word, more: Record<string, unknown> = {}): WorldItem {
  const m = c.mark;
  const shape = m.kind === 'wedge' ? { look: 'sector.Heavy', angle: m.dir, arc: m.half } : { look: 'ring.Heavy', angle: 0, arc: 0 };
  return item('hazard', { ...shape, form, t: form === 'live' ? 1 : 0.6, x: m.x, y: m.y, size: m.r, size2: m.hole, ...(word === null ? {} : { mark: word }), ...(part === undefined ? {} : { part }), ...more } as Partial<WorldItem>);
}
const live = (c: Case, p: number, more: Record<string, unknown> = {}): WorldItem => row(c, 'live', { ...c.at(p) }, c.word, more);

/** The front's own shape, as a card: of the mark's form about the mark's place. */
function shapeOf(c: Case, f: Front): Card {
  return c.mark.kind === 'wedge' ? { kind: 'wedge', x: c.mark.x, y: c.mark.y, r: f.outer, hole: f.inner, dir: f.angle!, half: f.arc! } : { kind: 'round', x: c.mark.x, y: c.mark.y, r: f.outer, hole: f.inner };
}
function laid(it: WorldItem): Part[] {
  const rec = recorder(POINT_L, 0);
  hazard(it, rec.sink);
  return rec.parts;
}

const n = paintNumbers();
const w = widths(n, POINT_L, true);
/** What is translucent ends here outside a shape (paint.ts, paintDanger). */
const under = n.outsetL - w.dark - w.pale / 2;
/**
 * The shape whose growth is painted: the front's own, and where the growth closes its hole the front with no
 * hole (game-plan/GAME-PLAN-settings.md l.132: "Holes and safe wedges shrink by the same amount. Where that
 * closes a hole or a wedge ... the footprint is painted closed there"; shapes.ts, wedgeBuild), as every
 * mark's is.
 */
function grownOf(c: Case, f: Front): Card {
  const shape = shapeOf(c, f);
  return f.inner - under > 0 || shape.kind === 'lane' ? shape : { ...shape, hole: 0 };
}

const isWash = (p: Part): boolean => p.colour === n.palette.fill && p.alpha < 1 - EPS;
const isPale = (p: Part): boolean => p.colour === n.palette.bright && Math.abs(p.alpha - 1) < EPS;
const isDark = (p: Part): boolean => p.colour === n.edge && Math.abs(p.alpha - 1) < EPS;
const isCore = (p: Part): boolean => p.colour === n.palette.core;
const key = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.p0, p.p1, p.alpha].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');
const keys = (parts: readonly Part[]): string[] => parts.map(key);

/** A line of a mark of a shape, as its parts: inward from the outline grown by `g`, of a breadth, in a colour. */
function edge(card: Card, g: number, broad: number, colour: number): string[] {
  const parts: Part[] = [];
  const lay: Lay = (shape, x, y, sx, sy, rot, p0 = 0, p1 = 0) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha: 1, p0, p1 }); };
  stroke(lay, card, g, broad);
  return keys(parts);
}
/** The two edges a mark of a shape wears: the last two strokes of a danger mark (paint.ts, paintDanger). */
const paleEdge = (card: Card): string[] => edge(card, n.outsetL - w.dark, w.pale, n.palette.bright);
const darkEdge = (card: Card): string[] => edge(card, n.outsetL, w.dark, n.edge);

/** The places about a mark, off every line of the test's own. */
function* places(c: Case): Generator<[number, number]> {
  for (const [x, y] of grid(c.mark, n.outsetL + 0.3, STEP)) yield [x + 0.0071, y + 0.0137];
}

describe('the live front of a kept mark: the words', () => {
  it('the contract says a band is the front of `cone.front` and of `ring.front`, and of no plain cone or ring', () => {
    expect(markFrontOf('cone.front')).toBe('band');
    expect(markFrontOf('ring.front')).toBe('band');
    expect(markFrontOf('cone')).toBeNull();
    expect(markFrontOf('ring')).toBeNull();
  });
});

describe('the live front of a kept mark: the part that hurts now wears the live look', () => {
  for (const [name, c] of Object.entries(CASES)) {
    it(`${name}: at every tick of a strike of ${STRIKE_TICKS} the core lies ONCE on every place of the front grown as the mark is, and nowhere beyond; every such place lies on the mark's wash`, () => {
      for (let k = 0; k < STRIKE_TICKS; k++) {
        const f = c.at((k + 1) / STRIKE_TICKS);
        const shape = grownOf(c, f);
        const parts = laid(live(c, (k + 1) / STRIKE_TICKS));
        const core = parts.filter(isCore);
        const wash = parts.filter(isWash);
        expect(core.length, `tick ${k}`).toBeGreaterThan(0);
        let on = 0;
        for (const [x, y] of places(c)) {
          const off = outside(shape, x, y);
          if (Math.abs(off - under) <= AWAY) continue;
          const got = count(core, x, y);
          expect(got, `tick ${k}, ${x.toFixed(4)}, ${y.toFixed(4)}: ${off === 0 ? 'it hurts here' : `${off.toFixed(4)} outside the front`}`).toBe(off < under ? 1 : 0);
          if (got > 0) {
            on++;
            expect(count(wash, x, y), `tick ${k}, ${x.toFixed(4)}, ${y.toFixed(4)}: the front off the mark's wash`).toBe(1);
          }
        }
        expect(on, `tick ${k}`).toBeGreaterThan(20);
      }
    });
    it(`${name}: the wash is the whole mark's, piece for piece, as the same item with no part wears it, and the one dark line is the whole mark's dark edge, at every tick of the strike`, () => {
      const whole = laid(row(c, 'live', undefined));
      expect(whole.filter(isWash).length).toBeGreaterThan(0);
      const dark = darkEdge(c.mark);
      expect(dark.length).toBeGreaterThan(0);
      for (let k = 0; k < STRIKE_TICKS; k++) {
        const parts = laid(live(c, (k + 1) / STRIKE_TICKS));
        expect(keys(parts.filter(isWash)), `tick ${k}`).toEqual(keys(whole.filter(isWash)));
        expect(keys(parts.filter(isDark)), `tick ${k}`).toEqual(dark);
      }
    });
    it(`${name}: the pale lines are two and no more: the mark's own pale edge and a live mark's pale edge about the front's own shape; the core lies under both, over the wash`, () => {
      for (const p of [0.25, 0.5, 0.75]) {
        const parts = laid(live(c, p));
        const want = [...paleEdge(shapeOf(c, c.at(p))), ...paleEdge(c.mark)].sort();
        expect(keys(parts.filter(isPale)).sort(), `at ${p}`).toEqual(want);
        const firstCore = parts.findIndex(isCore);
        const lastCore = parts.map(isCore).lastIndexOf(true);
        expect(firstCore, `at ${p}`).toBeGreaterThan(parts.map(isWash).lastIndexOf(true));
        expect(parts.findIndex(isPale), `at ${p}`).toBeGreaterThan(lastCore);
      }
    });
    it(`${name}: a front that is the whole mark fills the whole painted footprint, once on every place`, () => {
      const m = c.mark;
      const whole = m.kind === 'wedge' ? { inner: m.hole, outer: m.r, angle: m.dir, arc: m.half } : { inner: m.hole, outer: m.r };
      const core = laid(row(c, 'live', whole)).filter(isCore);
      let on = 0;
      for (const [x, y] of places(c)) {
        const off = outside(m, x, y);
        if (Math.abs(off - under) <= AWAY) continue;
        expect(count(core, x, y), `${x.toFixed(4)}, ${y.toFixed(4)}`).toBe(off < under ? 1 : 0);
        if (off < under) on++;
      }
      expect(on).toBeGreaterThan(200);
    });
    it(`${name}: a guard against a green for nothing: with the part the paint is another than without it, and holds a core where the item with no part holds none there`, () => {
      const f = c.at(0.5);
      const shape = shapeOf(c, f);
      const withPart = laid(live(c, 0.5));
      const without = laid(row(c, 'live', undefined));
      expect(keys(withPart)).not.toEqual(keys(without));
      // A place far outside the front and inside the mark: the item with no part may fill it; the front never.
      let bare = 0;
      for (const [x, y] of places(c)) if (outside(c.mark, x, y) === 0 && outside(shape, x, y) > under + 0.2 && count(withPart.filter(isCore), x, y) === 0) bare++;
      expect(bare).toBeGreaterThan(20);
    });
    it(`${name}: laid as without the part: in the tell; beside the family's plain word; beside no word; a part that cannot be read; a part that strays outside the mark`, () => {
      const f = c.at(0.5);
      const plain = c.word === 'cone.front' ? 'cone' : 'ring';
      expect(keys(laid(row(c, 'tell', { ...f }))), 'the tell').toEqual(keys(laid(row(c, 'tell', undefined))));
      expect(keys(laid(row(c, 'live', { ...f }, plain))), 'the plain word').toEqual(keys(laid(row(c, 'live', undefined, plain))));
      expect(keys(laid(row(c, 'live', { ...f }, null))), 'no word').toEqual(keys(laid(row(c, 'live', undefined, null))));
      const whole = keys(laid(row(c, 'live', undefined)));
      const bad: Record<string, Record<string, unknown>> = {
        'no outer': { ...f, outer: undefined },
        'no inner': { ...f, inner: undefined },
        'an outer that is no number': { ...f, outer: Number.NaN },
        'an inner over the outer': { ...f, inner: f.outer + 0.1 },
        'an inner under nought': { ...f, inner: -0.2 },
        'an outer past the rim': { ...f, outer: c.mark.r + 0.2 },
        ...(c.mark.hole > 0 ? { 'an inner inside the hole': { ...f, inner: c.mark.hole - 0.2 } } : {}),
        ...(c.mark.kind === 'wedge'
          ? { 'no angle': { ...f, angle: undefined }, 'no arc': { ...f, arc: undefined }, 'an arc of nought': { ...f, arc: 0 }, 'a side past the fan': { ...f, angle: c.mark.dir + c.mark.half, arc: 5 * DEG }, 'an angle that is no number': { ...f, angle: Number.POSITIVE_INFINITY } }
          : {}),
      };
      for (const [what, part] of Object.entries(bad)) {
        let parts: Part[] = [];
        expect(() => { parts = laid(row(c, 'live', part)); }, what).not.toThrow();
        expect(keys(parts), what).toEqual(whole);
      }
    });
    it(`${name}: the second listing's pale line is the whole mark's pale edge, with the part as without it`, () => {
      const parts = laid(live(c, 0.5, { line: true }));
      expect(parts.length).toBeGreaterThan(0);
      expect(keys(parts)).toEqual(keys(laid(row(c, 'live', undefined, c.word, { line: true }))));
    });
  }
});

describe("the live front of a kept mark: a ring wall's face ends it", () => {
  for (const [name, c] of Object.entries(CASES)) {
    it(`${name}: with the ring wall handed no paint lies past its face, and the core inside it is the uncut front's`, () => {
      const m = c.mark;
      // A ring whose face runs through the middle of the front half run.
      const f = c.at(0.5);
      const way = f.angle ?? 0.8;
      const mid = (f.inner + f.outer) / 2;
      const ring = { x: m.x + Math.cos(way) * mid + Math.cos(RING_WAY) * RING_R, y: m.y + Math.sin(way) * mid + Math.sin(RING_WAY) * RING_R, r: RING_R };
      const it = live(c, 0.5);
      const whole = laid(it);
      const cut = laid({ ...it, paintCut: { ring } } as WorldItem);
      const shape = grownOf(c, f);
      let past = 0;
      let kept = 0;
      for (const [x, y] of places(c)) {
        const d = Math.hypot(x - ring.x, y - ring.y) - ring.r;
        if (Math.abs(d) <= 0.02) continue;
        if (d > 0) {
          if (count(whole, x, y) > 0) past++;
          expect(count(cut, x, y), `${x.toFixed(3)}, ${y.toFixed(3)}: painted past the face`).toBe(0);
        } else {
          if (Math.abs(outside(shape, x, y) - under) <= 0.02) continue;
          const got = count(cut.filter(isCore), x, y);
          expect(got, `${x.toFixed(3)}, ${y.toFixed(3)}: the core inside the face`).toBe(count(whole.filter(isCore), x, y));
          if (got > 0) kept++;
        }
      }
      expect(past).toBeGreaterThan(50);
      expect(kept).toBeGreaterThan(20);
    });
  }
});
