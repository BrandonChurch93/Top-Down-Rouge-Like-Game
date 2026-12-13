// THE ROOTS UNDER THE HORSE AT THE SEAM (the keeper's row O3450; game-plan/boss-cards/LA2-blackwood-weald.md
// l.33: "At the first crossing through the seam, thin pale roots follow under the horse and the far ticks turn
// into return arrows. If the horse crosses the same seam back before the fill ends, the second root follows
// the new hoofbeats and loops across the first. Without the return crossing the two tips meet end to end and
// settle flat").
//
// THE WORD: `roots` of an item of the look `seam` (src/contracts/world.ts at agent/contract-seam-roots
// dc6f864b285ead7aa09905eaf58eab92e3784365, NOT under this head: read as a text of that head, 23 lines, md5
// 72cea90ebbdbcdc4ecf2e6553a8aa27c): one list of places or two, in L of the world, the oldest place first,
// the last place of the growing list the rider's; "A list of fewer than two places: the painter lays nothing
// for it." The scene that lists them is agent/scene-seam-roots 7ed74ace96a26cbf39aca5413f4ef12f0c5e0aaf, not
// under this head either: THE LISTS ARE HANDED BY THIS TEST. NOT RUN here: the scene and the painter together
// (owed at the join). The painter reads the word ahead of a main, through the one cast own-words.test.ts names.
//
// THE LAW ASKED of the painter (picks of mine inside the piece):
//   - a root is ONE LINE through its places in their order, as broad as the cue's line (the seam's own dashes:
//     CUE.widthInDarks dark edges; no number of its own): a box from place to place and a disc on every place
//     between, so that no bend leaves a notch; graphite, with the off-white a dark edge within, closed at the
//     two tips; the tips lie on the first and on the last place (the last of the growing list is the rider's:
//     the root ends under the horse);
//   - every graphite part of the item lies before every off-white one, the roots' as the seam's;
//   - each list is painted as it would be alone; the seam's own parts stand as without roots;
//   - the roots read the lists alone: no clock, no state, no side;
//   - never throws: what is no list of lists lays no root; a place that is no place, or that lies on the one
//     kept before it, is left out; fewer than two places left lay nothing; a seam that lays nothing lays no
//     root.
// Written BEFORE the cure (red first). No picture is read: THE LOOK IS NOT SEEN by this file.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { ANY, lookFor, unregister } from '../../../src/world/index';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import { CUE, GRAFT_SEAM, NEUTRAL, paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { inPart, item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the tick a hand-made seam is locked at and the ticks of its fill; no number of the game. */
const SINCE = 1000;
const RUN = 84;
/** The seam's length, the plan's by name. */
const LONG = settingNumber('sentinel.graft.seam_L');
/** The test's own: two sizes of a point of the screen in L (none, and a small phone's). */
const POINTS = [0, 1 / 32];
/** The test's own: the least step of its lists; the line must be under half of it for the readings beside a line (no other step nearer than the line's breadth). */
const STEP = 0.5;

interface Place { x: number; y: number }
interface How { pointL?: number; state?: string | undefined; side?: number; now?: number }

/** A seam of the plan's length, level, its middle on the world's; the word `roots` set only where one is handed. */
const seam = (roots: unknown, how: How = {}, more: Partial<WorldItem> = {}): WorldItem => {
  const state = 'state' in how ? how.state : GRAFT_SEAM.crossed;
  return ({
    ...item('warning', { id: 0, look: GRAFT_SEAM.look, x: -LONG / 2, y: 0, x2: LONG / 2, y2: 0, size: 0, value: how.side ?? 1 }),
    shape: 'capsule', since: SINCE, until: SINCE + RUN, state, stateSince: state === undefined ? undefined : SINCE + 10,
    ...more, ...(roots === undefined ? {} : { roots }),
  }) as WorldItem;
};

const marksOff = (): void => {
  for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
};
afterEach(marksOff);

/** The painter the register answers the look with, the marks named. */
function painter(): WorldPainter {
  installMarks();
  const by = lookFor('warning', GRAFT_SEAM.look, '');
  if (by === null) throw new Error('no painter answers the look');
  return by;
}
const paint = (it: WorldItem, how: How = {}): Part[] => {
  const rec = recorder(how.pointL ?? 0, how.now ?? SINCE + 20);
  painter()(it, rec.sink);
  return rec.parts;
};

const key = (p: Part): string => JSON.stringify(p);
/** A seam's parts with the roots handed, parted: `rest`, those the same seam lays without the word, in their order; `roots`, the others. */
function parted(roots: unknown, how: How = {}): { all: Part[]; bare: Part[]; rest: Part[]; roots: Part[] } {
  const all = paint(seam(roots, how), how);
  const bare = paint(seam(undefined, how), how);
  const left = new Map<string, number>();
  for (const b of bare) left.set(key(b), (left.get(key(b)) ?? 0) + 1);
  const rest: Part[] = [];
  const more: Part[] = [];
  for (const p of all) {
    const n = left.get(key(p)) ?? 0;
    if (n > 0) { left.set(key(p), n - 1); rest.push(p); } else more.push(p);
  }
  return { all, bare, rest, roots: more };
}
/** The colour seen at a place: the last part laid over it; null where none lies. */
function top(parts: readonly Part[], x: number, y: number): number | null {
  let seen: number | null = null;
  for (const p of parts) if (inPart(p, x, y)) seen = p.colour;
  return seen;
}
const darkOf = (pointL: number): number => widths(paintNumbers(), pointL, false).dark;
const sorted = (parts: readonly Part[]): string[] => parts.map(key).sort();

/** The test's own lists: one straight across the seam; one of eight places with bends both ways, one of them sharp. */
const STRAIGHT: Place[] = [{ x: -0.4, y: -1 }, { x: -0.4, y: -0.5 }, { x: -0.4, y: 0 }, { x: -0.4, y: 0.6 }];
const BENT: Place[] = [{ x: 0.2, y: -1.4 }, { x: 0.3, y: -0.8 }, { x: 0.8, y: -0.4 }, { x: 0.7, y: 0.3 }, { x: 0.1, y: 0.5 }, { x: 0.4, y: 1.1 }, { x: -0.2, y: 1.3 }, { x: 0.35, y: 1.75 }];
/** A second root: from the first's last place back over the seam, across the first at (-0.4, -0.45). */
const SECOND: Place[] = [{ x: -0.4, y: 0.6 }, { x: 0.1, y: 0.9 }, { x: 0.3, y: 0.3 }, { x: -0.1, y: -0.3 }, { x: -0.7, y: -0.6 }];
const P: Place = { x: 0.5, y: 0.5 };
/** What is no root: no list of lists, no list, too few places, places that are none, one place over and over, a line too long to measure. */
const NONE: unknown[] = [[], [[]], [[P]], [[P, P, P]], 'ab', 7, null, {}, [null, 3, 'ab', {}], [[{ x: NaN, y: 0 }, { x: 1, y: Infinity }]], [[{ x: 1 }, null, 'a', 4, P]], [[{ x: -1e308, y: 0 }, { x: 1e308, y: 0 }]]];

describe('the roots under the horse at the seam, the lists handed', () => {
  it('the test\'s own lists: every step as long as STEP at the least, the cue\'s line under half of it', () => {
    for (const list of [STRAIGHT, BENT, SECOND]) for (let i = 1; i < list.length; i++) expect(Math.hypot(list[i]!.x - list[i - 1]!.x, list[i]!.y - list[i - 1]!.y)).toBeGreaterThanOrEqual(STEP - 1e-9);
    for (const pointL of POINTS) {
      expect(darkOf(pointL)).toBeGreaterThan(0);
      expect(darkOf(pointL) * CUE.widthInDarks).toBeLessThan(STEP / 2);
    }
  });

  it('what is no root lays nothing more and throws nothing: the seam as without the word, in each state, on each side', () => {
    for (const none of NONE) for (const pointL of POINTS) for (const state of [undefined, GRAFT_SEAM.crossed, GRAFT_SEAM.returned]) for (const side of [1, -1]) {
      const got = parted(none, { pointL, state, side });
      expect(got.bare.length).toBeGreaterThan(0);
      expect(got.all, JSON.stringify(none)).toEqual(got.bare);
    }
  });

  it('a place that is no place, or that lies on the one kept before it, is left out: the root of the places left', () => {
    const junk: unknown[] = [BENT[0], BENT[0], null, { x: 'a', y: 1 }, BENT[1], { x: NaN, y: 2 }, BENT[1], BENT[2], 5, { y: 3 }, { x: 0, y: NaN }, { x: 0, y: 'b' }, { x: 0 }, ...BENT.slice(3), BENT[7], BENT[7]];
    for (const pointL of POINTS) {
      const clean = parted([BENT], { pointL });
      expect(clean.roots.length).toBeGreaterThan(0);
      expect(parted([junk], { pointL }).all).toEqual(clean.all);
    }
  });

  it('the seam\'s own parts stand as without roots, in their order; a root of k places is k - 1 boxes and k - 2 discs, twice: the cue\'s two colours, whole, every number finite', () => {
    for (const pointL of POINTS) for (const list of [STRAIGHT, BENT, SECOND]) for (const state of [GRAFT_SEAM.crossed, GRAFT_SEAM.returned]) {
      const got = parted([list], { pointL, state });
      expect(got.rest).toEqual(got.bare);
      const k = list.length;
      for (const colour of [NEUTRAL.outer, NEUTRAL.inner]) {
        expect(got.roots.filter((p) => p.colour === colour && p.shape === 'box').length).toBe(k - 1);
        expect(got.roots.filter((p) => p.colour === colour && p.shape === 'disc').length).toBe(k - 2);
      }
      expect(got.roots.length).toBe(2 * (k - 1) + 2 * (k - 2));
      for (const p of got.roots) {
        expect(p.alpha).toBe(1);
        for (const v of [p.x, p.y, p.sx, p.sy, p.rot, p.p0, p.p1]) expect(Number.isFinite(v)).toBe(true);
        expect(p.sx).toBeGreaterThan(0);
        expect(p.sy).toBeGreaterThan(0);
      }
    }
  });

  it('one line from place to place as broad as the cue\'s line: off-white a dark edge within the graphite, bare beside it; closed at the two tips, which lie on the first and the last place', () => {
    for (const pointL of POINTS) for (const list of [STRAIGHT, BENT, SECOND]) {
      const dark = darkOf(pointL);
      const wide = dark * CUE.widthInDarks;
      const e = dark / 20;
      const parts = parted([list], { pointL }).roots;
      for (let i = 1; i < list.length; i++) {
        const a = list[i - 1]!;
        const b = list[i]!;
        const long = Math.hypot(b.x - a.x, b.y - a.y);
        const nx = -(b.y - a.y) / long;
        const ny = (b.x - a.x) / long;
        // Across the line at the middle of the step, to both sides.
        const at = (off: number): number | null => top(parts, (a.x + b.x) / 2 + nx * off, (a.y + b.y) / 2 + ny * off);
        expect(at(0)).toBe(NEUTRAL.inner);
        for (const s of [1, -1]) {
          expect(at(s * (wide / 2 - dark - e))).toBe(NEUTRAL.inner);
          expect(at(s * (wide / 2 - dark + e))).toBe(NEUTRAL.outer);
          expect(at(s * (wide / 2 - e))).toBe(NEUTRAL.outer);
          expect(at(s * (wide / 2 + e))).toBeNull();
        }
      }
      // The tips: along the line from the tip inward.
      const last = list.length - 1;
      for (const [tip, next] of [[list[0]!, list[1]!], [list[last]!, list[last - 1]!]] as const) {
        const long = Math.hypot(next.x - tip.x, next.y - tip.y);
        const on = (d: number): number | null => top(parts, tip.x + ((next.x - tip.x) / long) * d, tip.y + ((next.y - tip.y) / long) * d);
        expect(on(-e)).toBeNull();
        expect(on(e)).toBe(NEUTRAL.outer);
        expect(on(dark - e)).toBe(NEUTRAL.outer);
        expect(on(dark + e)).toBe(NEUTRAL.inner);
      }
    }
  });

  it('the off-white ends a dark edge short of each tip ALONG THE LINE: a last step as short as the rider\'s last move, straight on or bent, and the same at the first tip', () => {
    /** The place so far along a list from its first place. */
    const along = (list: readonly Place[], far: number): Place => {
      let left = far;
      for (let i = 1; i < list.length; i++) {
        const a = list[i - 1]!;
        const b = list[i]!;
        const long = Math.hypot(b.x - a.x, b.y - a.y);
        if (left <= long || i === list.length - 1) return { x: a.x + ((b.x - a.x) / long) * left, y: a.y + ((b.y - a.y) / long) * left };
        left -= long;
      }
      throw new Error('a list of one place');
    };
    const end = STRAIGHT[STRAIGHT.length - 1]!;
    for (const pointL of POINTS) {
      const dark = darkOf(pointL);
      const e = dark / 20;
      // STRAIGHT runs up the world; the short step turns off its way by so much (under a quarter turn: a tip
      // that folds back lies in the line's own body, where no reading along the line holds).
      for (const short of [dark / 3, dark - e, dark + e, dark * 2.5]) for (const turn of [0, 1, -1]) {
        const grown: Place[] = [...STRAIGHT, { x: end.x + Math.cos(Math.PI / 2 + turn) * short, y: end.y + Math.sin(Math.PI / 2 + turn) * short }];
        for (const list of [grown, [...grown].reverse()]) {
          const parts = parted([list], { pointL }).roots;
          for (const walk of [list, [...list].reverse()]) {
            const seen = (far: number): number | null => { const p = along(walk, far); return top(parts, p.x, p.y); };
            const word = `short ${short / dark} dark, turn ${turn}`;
            expect(seen(e), word).toBe(NEUTRAL.outer);
            expect(seen(dark - e), word).toBe(NEUTRAL.outer);
            expect(seen(dark + e), word).toBe(NEUTRAL.inner);
            expect(seen(dark * 4), word).toBe(NEUTRAL.inner);
          }
        }
      }
    }
  });

  it('a disc on every place between and none on a tip, half the line broad and the off-white a dark edge less: no bend leaves a notch', () => {
    for (const pointL of POINTS) for (const list of [STRAIGHT, BENT, SECOND]) {
      const dark = darkOf(pointL);
      const wide = dark * CUE.widthInDarks;
      const e = dark / 20;
      const parts = parted([list], { pointL }).roots;
      const discs = parts.filter((p) => p.shape === 'disc');
      const on = (p: Place): Part[] => discs.filter((d) => Math.hypot(d.x - p.x, d.y - p.y) < 1e-9);
      expect(on(list[0]!).length).toBe(0);
      expect(on(list[list.length - 1]!).length).toBe(0);
      for (let j = 1; j + 1 < list.length; j++) {
        const here = on(list[j]!);
        expect(here.length).toBe(2);
        const outer = here.find((d) => d.colour === NEUTRAL.outer)!;
        const inner = here.find((d) => d.colour === NEUTRAL.inner)!;
        for (const r of [outer.sx, outer.sy]) expect(r).toBeCloseTo(wide / 2, 12);
        for (const r of [inner.sx, inner.sy]) expect(r).toBeCloseTo(wide / 2 - dark, 12);
        // All about the place: the line's own breadth is covered, and its heart is off-white.
        for (let t = 0; t < 24; t++) {
          const c = Math.cos((t / 24) * Math.PI * 2);
          const s = Math.sin((t / 24) * Math.PI * 2);
          expect(top(parts, list[j]!.x + c * (wide / 2 - e), list[j]!.y + s * (wide / 2 - e))).not.toBeNull();
          expect(top(parts, list[j]!.x + c * (wide / 2 - dark - e), list[j]!.y + s * (wide / 2 - dark - e))).toBe(NEUTRAL.inner);
        }
      }
    }
  });

  it('every graphite part of the item lies before every off-white one, the roots\' as the seam\'s', () => {
    for (const pointL of POINTS) for (const lists of [[STRAIGHT], [BENT], [STRAIGHT, SECOND]]) for (const state of [GRAFT_SEAM.crossed, GRAFT_SEAM.returned]) {
      const got = parted(lists, { pointL, state });
      expect(got.roots.length).toBeGreaterThan(0);
      const colours = got.all.map((p) => p.colour);
      expect(colours.lastIndexOf(NEUTRAL.outer)).toBeGreaterThan(-1);
      expect(colours.lastIndexOf(NEUTRAL.outer)).toBeLessThan(colours.indexOf(NEUTRAL.inner));
      expect(new Set(colours)).toEqual(new Set([NEUTRAL.outer, NEUTRAL.inner]));
    }
  });

  it('each list is painted as it would be alone, two or more; where the second lies across the first the off-white of both shows', () => {
    for (const pointL of POINTS) {
      for (const lists of [[STRAIGHT, SECOND], [BENT, STRAIGHT, SECOND], [STRAIGHT, [P], SECOND]]) {
        const each = lists.flatMap((list) => parted([list], { pointL }).roots);
        const got = parted(lists, { pointL, state: GRAFT_SEAM.returned }).roots;
        expect(each.length).toBeGreaterThan(0);
        expect(sorted(got)).toEqual(sorted(each));
      }
      expect(top(parted([STRAIGHT, SECOND], { pointL }).roots, -0.4, -0.45)).toBe(NEUTRAL.inner);
    }
  });

  it('the roots read the lists alone: the same parts at every tick, in every state, on every side', () => {
    const first = sorted(parted([STRAIGHT, SECOND]).roots);
    expect(first.length).toBeGreaterThan(0);
    for (const now of [SINCE, SINCE + 1, SINCE + RUN, 1e6]) expect(sorted(parted([STRAIGHT, SECOND], { now }).roots)).toEqual(first);
    for (const state of [undefined, GRAFT_SEAM.crossed, GRAFT_SEAM.returned, 'a word unknown']) for (const side of [1, -1, 0]) expect(sorted(parted([STRAIGHT, SECOND], { state, side }).roots)).toEqual(first);
  });

  it('a seam that lays nothing lays no root: no length, an end that is no number', () => {
    expect(paint(seam([BENT])).length).toBeGreaterThan(0);
    expect(paint(seam([BENT], {}, { x2: -LONG / 2, y2: 0 }))).toEqual([]);
    expect(paint(seam([BENT], {}, { x: NaN }))).toEqual([]);
    expect(paint(seam([BENT], {}, { y2: Infinity }))).toEqual([]);
  });
});
