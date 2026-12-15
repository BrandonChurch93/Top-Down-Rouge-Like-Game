// THE SEAM OF CROSSED GRAFT, PAINTED (the keeper's row O1835: "The scene does not read `BossFight.grounds`
// yet: Crossed Graft's seam stays unseen until it does"; its cell: "marks_painter: the painting of the seam").
// The scene reads the grounds (src/scenes/level/model.ts, fightGrounds) and lists a ground only where a
// painter is named for its look by a line of its own. This file asks that line and its picture.
//
// THE CARD (game-plan/boss-cards/LA2-blackwood-weald.md): l.32 "A dashed seam `sentinel.graft.seam_L` = 1.6 L
// long has hoof ticks on both sides"; "light the nearer side's ticks first"; l.33 "No damage, solid wall or
// slow. At the first crossing through the seam ... the far ticks turn into return arrows".
// THE ITEM (src/contracts/world.ts, "On a warning whose `look` is the kind of a fight's neutral ground"): a
// capsule of size nought, `x`, `y` and `x2`, `y2` its two ends, `value` the side the rider stood on at the
// lock (1 or -1 by the ends' order, 0 where none is told), `state` the word of a crossing ridden.
//
// THE LAW ASKED:
//   - THE TWO WORDS ARE ONE: the marks' word of the look and of its two states (numbers.ts, GRAFT_SEAM) are
//     the role's own (src/sim/boss/breaker-la2.ts, SEAM_KIND, SEAM_STATES), read and not typed;
//   - THE LINE: one row of the marks for the look, answered by a painter of its own in every form;
//   - WIRED BY HAND: with the marks named the scene lists a ground of the word once, with its ends, its
//     ticks, its side and its state, and not at all where they are not named;
//   - THE SEAM IS DASHED from end to end: equal dashes, bare gaps between them, a first dash at the first
//     end and a last at the last, each the neutral cue's line (graphite, the off-white a dark edge within);
//   - HOOF TICKS ON BOTH SIDES: as many on each side, each side the other's picture across the line, each
//     at right angles to the seam beside a dash's middle and clear of the seam's line;
//   - THE NEARER SIDE'S ARE LIT FIRST: before a crossing the ticks of the side the item says wear the
//     off-white, the far side's the graphite alone; with no side told both are lit;
//   - CROSSED: the far ticks are gone and a return arrow stands in each one's place, pointing at the seam;
//     the near side and the dashes are as before; with no side told no arrow is laid;
//   - RETURNED: no arrow; ticks on both sides, all lit;
//   - NEUTRAL: the cue's two colours alone, every part whole, no wash and no picture; never a danger colour;
//   - NO CLOCK (LEAD-RULINGS.md LR161, "Neutral effects have no countdown to damage"): the same parts at
//     every tick of the run, with Reduce Motion and without;
//   - never a throw: no second end, no length and numbers that are none lay nothing; a word of state the
//     marks do not know is painted as the first state.
// The pieces that stand before the painter does are read as things that may not be there (red first).
// NOT ASKED: the look (a still of the game's page is owed: no look is called finished); the roots that
// "follow under the horse" (l.33: the item says no place of the horse; asked of the scene's builder); the
// seam of the Sentinel's own fight ridden through a crossing (a wired test, owed); a cut at a wall (the scene
// says none on a ground: the seam is locked "on clear floor", l.32).
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter } from '../../../src/contracts/world';
import { levels, settingNumber } from '../../../src/data/index';
import { FLAG } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { SEAM_KIND, SEAM_STATES, crossedGraft } from '../../../src/sim/boss/breaker-la2';
import type { FightGround, LevelId } from '../../../src/sim/contract/index';
import { ANY, lookFor, unregister } from '../../../src/world/index';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import * as numbers from '../../../src/world/marks/numbers';
import { NEUTRAL, paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { bossFixture, enter } from '../../sim/boss/helpers';
import { inPart, item, recorder, type Part } from './raster';
import { RIDE_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** The marks' words, read as things that may not be there yet; else the role's own. */
const SEAM = (numbers as unknown as { GRAFT_SEAM?: { look?: string; crossed?: string; returned?: string } }).GRAFT_SEAM;
const LOOK = SEAM?.look ?? SEAM_KIND;
const CROSSED = SEAM?.crossed ?? SEAM_STATES[0];
const RETURNED = SEAM?.returned ?? SEAM_STATES[1];
const EPS = 1e-9;
/** The test's own: the tick a hand-made seam is locked at and the ticks of its fill; no number of the game. */
const SINCE = 1000;
const RUN = 84;
/** The seam's length, the plan's by name. */
const LONG = settingNumber('sentinel.graft.seam_L');
/** The test's own: two sizes of a point of the screen in L (none, and a small phone's). */
const POINTS = [0, 1 / 32];

interface Ends { x: number; y: number; x2: number; y2: number }
/** The test's own: three seams of the plan's length, level, upright and aslant. */
const seamAt = (x: number, y: number, way: number): Ends => ({ x, y, x2: x + Math.cos(way) * LONG, y2: y + Math.sin(way) * LONG });
const SEAMS: Ends[] = [seamAt(0, 0, 0), seamAt(-3, 2, Math.PI / 2), seamAt(1.5, -2.25, 2.3)];

const seamOf = (e: Ends, side: number, state?: string, more: Partial<WorldItem> = {}): WorldItem =>
  ({ ...item('warning', { id: 0, look: LOOK, x: e.x, y: e.y, x2: e.x2, y2: e.y2, size: 0, value: side }), shape: 'capsule', since: SINCE, until: SINCE + RUN, state, stateSince: state === undefined ? undefined : SINCE + 10, ...more }) as WorldItem;

const marksOff = (): void => {
  for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
};
afterEach(marksOff);

/** The painter the register answers the look with, the marks named. */
function painter(): WorldPainter {
  installMarks();
  const by = lookFor('warning', LOOK, '');
  if (by === null) throw new Error('no painter answers the look');
  return by;
}
const paint = (it: WorldItem, pointL = 0, now = SINCE + 1): Part[] => {
  const rec = recorder(pointL, now);
  painter()(it, rec.sink);
  return rec.parts;
};

/** A place by the seam's own line: how far along it from its first end, and how far off it to the side 1 (FightGround.side). */
function byLine(e: Ends, x: number, y: number): { along: number; off: number } {
  const ux = (e.x2 - e.x) / LONG;
  const uy = (e.y2 - e.y) / LONG;
  return { along: (x - e.x) * ux + (y - e.y) * uy, off: ux * (y - e.y) - uy * (x - e.x) };
}
/** How far a part's own way is turned off the seam's: its sine (nought: along the seam) and its cosine (nought: at right angles to it). */
function turned(e: Ends, p: Part): { sin: number; cos: number } {
  const a = p.rot - Math.atan2(e.y2 - e.y, e.x2 - e.x);
  return { sin: Math.sin(a), cos: Math.cos(a) };
}

interface Read {
  /** The seam's dashes: the graphite boxes on the line, by their place along it, and the off-white within them. */
  dashes: Part[]; cores: Part[];
  /** By side (1, then -1): the graphite ticks, the off-white within them, the graphite arrows, the off-white within them. */
  ticks: [Part[], Part[]]; lit: [Part[], Part[]]; arrows: [Part[], Part[]]; points: [Part[], Part[]];
}
/** What a painter laid, told apart by shape, colour and side; every part must be one of these. */
function read(e: Ends, parts: readonly Part[]): Read {
  const r: Read = { dashes: [], cores: [], ticks: [[], []], lit: [[], []], arrows: [[], []], points: [[], []] };
  for (const p of parts) {
    const { off } = byLine(e, p.x, p.y);
    const dark = p.colour === NEUTRAL.outer;
    expect(dark || p.colour === NEUTRAL.inner, 'a colour of the neutral cue').toBe(true);
    const side = off > 0 ? 0 : 1;
    if (p.shape === 'tri') (dark ? r.arrows : r.points)[side]!.push(p);
    else if (p.shape !== 'box') throw new Error(`the seam lays no shape "${p.shape}"`);
    else if (Math.abs(off) < EPS) (dark ? r.dashes : r.cores).push(p);
    else (dark ? r.ticks : r.lit)[side]!.push(p);
  }
  const along = (a: Part, b: Part): number => byLine(e, a.x, a.y).along - byLine(e, b.x, b.y).along;
  for (const list of [r.dashes, r.cores, ...r.ticks, ...r.lit, ...r.arrows, ...r.points]) list.sort(along);
  return r;
}
/** A part's four (a box) or three (an arrow) corners. */
function corners(p: Part): { x: number; y: number }[] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const at = (u: number, v: number): { x: number; y: number } => ({ x: p.x + c * u * p.sx - s * v * p.sy, y: p.y + s * u * p.sx + c * v * p.sy });
  return p.shape === 'tri' ? [at(0.5, 0), at(-0.5, 0.5), at(-0.5, -0.5)] : [at(0.5, 0.5), at(0.5, -0.5), at(-0.5, 0.5), at(-0.5, -0.5)];
}
/** Whether `inner` lies wholly in `outer`, each of its corners no nearer `outer`'s sides than `by` less a hair. */
function within(inner: Part, outer: Part, by: number): boolean {
  const grown: Part = { ...inner };
  if (inner.shape === 'box') {
    grown.sx = inner.sx + 2 * (by - 1e-6);
    grown.sy = inner.sy + 2 * (by - 1e-6);
    return corners(grown).every((c) => inPart(outer, c.x, c.y));
  }
  return corners(inner).every((c) => inPart(outer, c.x, c.y));
}
const darkOf = (pointL: number): number => widths(paintNumbers(), pointL, false).dark;

describe('the two words of the seam, and the line of the look', () => {
  it('the marks\' word of the look and of its two states are the role\'s own', () => {
    expect(SEAM).toBeDefined();
    expect(SEAM!.look).toBe(SEAM_KIND);
    expect([SEAM!.crossed, SEAM!.returned]).toEqual([...SEAM_STATES]);
  });

  it('the marks\' rows hold ONE row of the kind `warning` and the look, and the register answers it with a painter of its own in every form', () => {
    expect(MARK_ROWS.filter(([kind, look]) => kind === 'warning' && look === LOOK)).toHaveLength(1);
    installMarks();
    const every = lookFor('warning', '', '');
    const own = lookFor('warning', LOOK, '');
    expect(every).not.toBeNull();
    expect(own).not.toBeNull();
    expect(own).not.toBe(every);
    for (const form of ['', 'tell', 'live']) expect(lookFor('warning', LOOK, form), form).toBe(own);
  });
});

describe('wired by hand: the scene lists a ground of the word where the marks are named (the Hollow Sentinel\'s ring; the ground laid by hand in the contract\'s form)', () => {
  it('listed once with its two ends, its ticks, its side and its state; not listed where the marks are not named; the painter lays parts of it', () => {
    const land = crossedGraft().land;
    let f: ReturnType<typeof bossFixture> | null = null;
    for (const lv of levels.find((l) => l.number === land)!.levels) {
      const fight = lv.fights.findIndex((x) => x.role === 'Breaker');
      if (fight < 0) continue;
      f = bossFixture({ level: `LA${land}.${lv.level}` as LevelId });
      enter(f, fight);
      break;
    }
    if (f === null) throw new Error(`land ${land} has no Breaker`);
    const model = new SceneModel();
    model.tick(f.state, []);
    const ring = f.state.boss!.ring!;
    const now = f.state.clock.tick;
    const e = seamAt(ring.x - LONG / 2, ring.y + 1, 0);
    const ground: FightGround = { id: 0, kind: LOOK, shape: { kind: 'capsule', x0: e.x, y0: e.y, x1: e.x2, y1: e.y2, r: 0 }, since: now, until: now + RUN, state: CROSSED, stateSince: now, side: -1 };
    f.state.boss!.grounds = [...(f.state.boss!.grounds ?? []), ground];
    const state = f.state;
    const listed = (): WorldItem[] => model.list(state, 0).filter((it) => it.kind === 'warning' && it.look === LOOK).map((it) => ({ ...it }) as WorldItem);
    marksOff();
    expect(listed()).toHaveLength(0);
    installMarks();
    const got = listed();
    expect(got).toHaveLength(1);
    const it0 = got[0]!;
    expect(it0.shape).toBe('capsule');
    expect([it0.x, it0.y, it0.x2, it0.y2]).toEqual([e.x, e.y, e.x2, e.y2]);
    expect(it0.size).toBe(0);
    expect([it0.since, it0.until, it0.state, it0.stateSince, it0.value]).toEqual([now, now + RUN, CROSSED, now, -1]);
    expect(it0.flags & FLAG.reduceMotion).toBe(0);
    const rec = recorder(1 / 32, now + 1);
    lookFor('warning', LOOK, '')!(it0, rec.sink);
    const r = read(e, rec.parts);
    expect(r.dashes.length).toBeGreaterThan(1);
    // The far side of a seam locked with the rider on the side -1 is the side 1: the arrows stand there.
    expect(r.arrows[0].length).toBeGreaterThan(0);
    expect(r.arrows[1]).toHaveLength(0);
  });
});

describe.each(POINTS)('the seam before a crossing (a point of the screen %f L)', (pointL) => {
  it('neutral: the cue\'s two colours alone, boxes alone, every part whole', () => {
    for (const e of SEAMS) {
      const parts = paint(seamOf(e, 1), pointL);
      expect(parts.length).toBeGreaterThan(0);
      for (const p of parts) {
        expect([NEUTRAL.outer, NEUTRAL.inner]).toContain(p.colour);
        expect(p.shape).toBe('box');
        expect(p.alpha).toBe(1);
      }
    }
  });

  it('a dashed seam from end to end: equal dashes, bare gaps, the first at the first end and the last at the last; each the cue\'s line with its off-white a dark edge within', () => {
    const dark = darkOf(pointL);
    for (const e of SEAMS) {
      const parts = paint(seamOf(e, 1), pointL);
      const r = read(e, parts);
      expect(r.dashes.length).toBeGreaterThan(1);
      const from = r.dashes.map((p) => byLine(e, p.x, p.y).along - p.sx / 2);
      const to = r.dashes.map((p) => byLine(e, p.x, p.y).along + p.sx / 2);
      expect(from[0]).toBeCloseTo(0, 9);
      expect(to[to.length - 1]).toBeCloseTo(LONG, 9);
      for (const p of r.dashes) {
        expect(turned(e, p).sin).toBeCloseTo(0, 9);
        expect(p.sx).toBeCloseTo(r.dashes[0]!.sx, 9);
        expect(p.sy).toBeCloseTo(r.dashes[0]!.sy, 9);
        // Longer than it is broad: a dash, not a dot.
        expect(p.sx).toBeGreaterThan(p.sy);
      }
      for (let i = 1; i < from.length; i++) {
        const gap = from[i]! - to[i - 1]!;
        expect(gap).toBeGreaterThan(dark);
        expect(gap).toBeCloseTo(from[1]! - to[0]!, 9);
        // The gap's middle is bare: no part of the seam lies on it.
        const m = (from[i]! + to[i - 1]!) / 2;
        const ux = (e.x2 - e.x) / LONG;
        const uy = (e.y2 - e.y) / LONG;
        expect(parts.filter((p) => inPart(p, e.x + ux * m, e.y + uy * m))).toHaveLength(0);
      }
      // The off-white: one in each dash, a dark edge within it on every side.
      expect(r.cores).toHaveLength(r.dashes.length);
      r.cores.forEach((c, i) => {
        expect(within(c, r.dashes[i]!, dark), `core ${i}`).toBe(true);
        expect(c.sx).toBeCloseTo(r.dashes[i]!.sx - 2 * dark, 9);
        expect(c.sy).toBeCloseTo(r.dashes[i]!.sy - 2 * dark, 9);
        expect(c.sy).toBeGreaterThan(0);
      });
    }
  });

  it('hoof ticks on both sides: as many on each, each side the other\'s picture across the line, each at right angles beside a dash\'s middle and clear of the seam\'s line', () => {
    for (const e of SEAMS) {
      const r = read(e, paint(seamOf(e, 1), pointL));
      const [left, right] = r.ticks;
      expect(left.length).toBeGreaterThan(1);
      expect(right).toHaveLength(left.length);
      expect(left).toHaveLength(r.dashes.length);
      const seamHalf = r.dashes[0]!.sy / 2;
      left.forEach((p, i) => {
        const q = right[i]!;
        const a = byLine(e, p.x, p.y);
        const b = byLine(e, q.x, q.y);
        expect(b.along).toBeCloseTo(a.along, 9);
        expect(b.off).toBeCloseTo(-a.off, 9);
        expect([q.sx, q.sy]).toEqual([p.sx, p.sy]);
        // At right angles to the seam, longer than broad, beside a dash's middle.
        for (const t of [p, q]) expect(turned(e, t).cos).toBeCloseTo(0, 9);
        expect(p.sx).toBeGreaterThan(p.sy);
        expect(a.along).toBeCloseTo(byLine(e, r.dashes[i]!.x, r.dashes[i]!.y).along, 9);
        // Clear of the seam's line: floor shows between the dash and the tick's near end.
        expect(Math.abs(a.off) - p.sx / 2).toBeGreaterThan(seamHalf + EPS);
      });
      // No tick lies on another, nor on a dash.
      for (const t of [...left, ...right]) for (const c of corners(t)) for (const o of [...left, ...right, ...r.dashes]) if (o !== t) expect(inPart(o, c.x, c.y)).toBe(false);
    }
  });

  it('the nearer side\'s ticks are lit first: the off-white in the ticks of the side the item says, the far side\'s the graphite alone; the other side told, the other picture; none told, both lit', () => {
    const dark = darkOf(pointL);
    for (const e of SEAMS) {
      for (const side of [1, -1, 0]) {
        const r = read(e, paint(seamOf(e, side), pointL));
        const want = [side === 1 || side === 0, side === -1 || side === 0];
        want.forEach((on, s) => {
          expect(r.lit[s as 0 | 1], `side ${side}, the ticks to the side ${s === 0 ? 1 : -1}`).toHaveLength(on ? r.ticks[s as 0 | 1].length : 0);
          r.lit[s as 0 | 1].forEach((c, i) => {
            const t = r.ticks[s as 0 | 1][i]!;
            expect(within(c, t, dark)).toBe(true);
            expect(c.sx).toBeCloseTo(t.sx - 2 * dark, 9);
            expect(c.sy).toBeCloseTo(t.sy - 2 * dark, 9);
            expect(c.sy).toBeGreaterThan(0);
          });
        });
        // The graphite is the same whichever side is told.
        const plain = read(e, paint(seamOf(e, 1), pointL));
        expect([...r.dashes, ...r.ticks[0], ...r.ticks[1]]).toEqual([...plain.dashes, ...plain.ticks[0], ...plain.ticks[1]]);
        expect(r.cores).toEqual(plain.cores);
      }
    }
  });

  it('no clock (LR161): the same parts at every tick of the run and after it, with Reduce Motion and without', () => {
    const e = SEAMS[2]!;
    for (const state of [undefined, CROSSED, RETURNED]) {
      const first = paint(seamOf(e, 1, state), pointL, SINCE);
      for (const now of [SINCE + 0.5, SINCE + RUN / 2, SINCE + RUN - 1, SINCE + RUN + 50]) expect(paint(seamOf(e, 1, state), pointL, now)).toEqual(first);
      expect(paint(seamOf(e, 1, state, { flags: FLAG.reduceMotion }), pointL, SINCE + RUN / 2)).toEqual(first);
      expect(paint(seamOf(e, 1, state, { since: undefined, until: undefined }), pointL, 0)).toEqual(first);
    }
  });
});

describe.each(POINTS)('the seam after a crossing (a point of the screen %f L)', (pointL) => {
  it('crossed: the far ticks are gone and a return arrow stands in each one\'s place, pointing at the seam, its off-white within it; the near side and the dashes are as before', () => {
    for (const e of SEAMS) {
      for (const side of [1, -1]) {
        const before = read(e, paint(seamOf(e, side), pointL));
        const r = read(e, paint(seamOf(e, side, CROSSED), pointL));
        const nearS = side === 1 ? 0 : 1;
        const farS = 1 - nearS;
        expect(r.dashes).toEqual(before.dashes);
        expect(r.cores).toEqual(before.cores);
        expect(r.ticks[nearS]).toEqual(before.ticks[nearS]);
        expect(r.lit[nearS]).toEqual(before.lit[nearS]);
        expect(r.arrows[nearS]).toHaveLength(0);
        expect(r.points[nearS]).toHaveLength(0);
        // The far side: no tick, an arrow for each tick that stood there.
        expect(r.ticks[farS]).toHaveLength(0);
        expect(r.lit[farS]).toHaveLength(0);
        expect(r.arrows[farS]).toHaveLength(before.ticks[farS]!.length);
        expect(r.points[farS]).toHaveLength(r.arrows[farS]!.length);
        r.arrows[farS]!.forEach((a, i) => {
          const t = before.ticks[farS]![i]!;
          const at = byLine(e, a.x, a.y);
          const was = byLine(e, t.x, t.y);
          // In the tick's place: beside the same dash, from the tick's near end to its far end.
          expect(at.along).toBeCloseTo(was.along, 9);
          expect(at.off).toBeCloseTo(was.off, 9);
          expect(a.sx).toBeCloseTo(t.sx, 9);
          // It points at the seam: its point is its nearest place to the line, on the line's own foot under its middle.
          const tip = byLine(e, a.x + Math.cos(a.rot) * a.sx / 2, a.y + Math.sin(a.rot) * a.sx / 2);
          expect(tip.along).toBeCloseTo(at.along, 9);
          expect(Math.abs(tip.off)).toBeCloseTo(Math.abs(at.off) - a.sx / 2, 9);
          expect(Math.abs(tip.off)).toBeGreaterThan(r.dashes[0]!.sy / 2 + EPS);
          // An arrow's head and no stroke: broader at its base than the tick was.
          expect(a.sy).toBeGreaterThan(t.sy);
          // The off-white within it, pointing the same way.
          const p = r.points[farS]![i]!;
          expect(p.rot).toBe(a.rot);
          expect(p.sx).toBeGreaterThan(0);
          expect(within(p, a, 0)).toBe(true);
          expect(p.sx).toBeLessThan(a.sx);
        });
        // No arrow lies on another.
        for (const a of r.arrows[farS]!) for (const c of corners(a)) for (const o of r.arrows[farS]!) if (o !== a) expect(inPart({ ...o, sx: o.sx * (1 - 1e-6), sy: o.sy * (1 - 1e-6) }, c.x, c.y)).toBe(false);
      }
    }
  });

  it('crossed with no side told: no arrow is laid, the picture is the first state\'s', () => {
    const e = SEAMS[0]!;
    expect(paint(seamOf(e, 0, CROSSED), pointL)).toEqual(paint(seamOf(e, 0), pointL));
  });

  it('returned: no arrow; the dashes as before, ticks on both sides, all lit: the picture of a seam with no side told', () => {
    for (const e of SEAMS) {
      for (const side of [1, -1, 0]) {
        const r = read(e, paint(seamOf(e, side, RETURNED), pointL));
        expect([...r.arrows[0], ...r.arrows[1], ...r.points[0], ...r.points[1]]).toHaveLength(0);
        expect(r.lit[0]).toHaveLength(r.ticks[0].length);
        expect(r.lit[1]).toHaveLength(r.ticks[1].length);
        expect(paint(seamOf(e, side, RETURNED), pointL)).toEqual(paint(seamOf(e, 0), pointL));
      }
    }
  });
});

describe('the seam never throws a picture away', () => {
  it('no second end, no length and numbers that are none lay nothing; a word of state the marks do not know is the first state; nothing is said on the console', () => {
    const said = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const e = SEAMS[0]!;
    const none: Partial<WorldItem>[] = [{ x2: e.x, y2: e.y }, { x: Number.NaN }, { y2: Number.POSITIVE_INFINITY }, { x2: undefined as unknown as number }];
    for (const more of none) expect(paint(seamOf(e, 1, undefined, more)), JSON.stringify(more)).toHaveLength(0);
    expect(paint(seamOf(e, 1, 'a word of no state'))).toEqual(paint(seamOf(e, 1)));
    expect(paint(seamOf(e, 1, CROSSED, { value: Number.NaN }))).toEqual(paint(seamOf(e, 0)));
    // A seam shorter than one dash is one dash of its own length, with its ticks.
    const short: Ends = { x: 0, y: 0, x2: 0.1, y2: 0 };
    const parts = paint(seamOf(short, 1));
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) expect(Number.isFinite(p.x + p.y + p.sx + p.sy + p.rot)).toBe(true);
    expect(said).not.toHaveBeenCalled();
    said.mockRestore();
  });
});
