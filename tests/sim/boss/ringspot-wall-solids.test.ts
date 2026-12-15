/**
 * Where a ring locks on a walled map whose walls stand in the list of solids (the walls' seam: the contract's
 * proposal of Dec 3, 2026, 10:48 PM MT, ruled YES by the lead at 10:49 PM MT; kit/addenda/007-a-ring-and-the-
 * solids.md, rules 2 and 5; ENEMIES-bosses.md l.78).
 *
 * The seam lays each map wall as a solid of class 'wall' (and, later, a gate as class 'gate' in the wall's
 * line), its flat inner face exactly on its line of state.field.bounds, and state.field.bounds stays the one
 * statement of the inner faces. The ring reads a map's wall by the bounds, in rule 5's own order, and the
 * walls in the list must not move it: rule 2's pocket is a PROP's ("where no prop makes a pocket at its
 * wall"). A KEPT TEST, green as it was written (MEASURED Dec 3, 2026, 10:51 PM MT): a pocket is a solid the
 * ring's wall crosses or one that stands inside it, rule 5 holds the ring its band inside every wall, so a
 * wall whose face lies on the bound is wholly outside the ring; and where the ring gives way at a wall its
 * spot is taken before a prop is counted. It holds that reading for the day the field lays the walls: a wall
 * whose face lay inside its bound, or a pocket rule that came to count a solid outside the ring, turns it red.
 *
 * The walls are the test's own, laid as the seam words them, from the field's own bounds (src/sim/field/maps.ts,
 * boundsOf). Every width is read by name from the data; the grain is the test's.
 */
import { describe, expect, it, vi } from 'vitest';
import { levels, proseNumber } from '../../../src/data/index';
import { ringSpot } from '../../../src/sim/boss/index';
import type { RingGround } from '../../../src/sim/boss/index';
import { solidCircle } from '../../../src/sim/contract/index';
import type { Bounds, LevelId, Solid, SolidClass, Vec } from '../../../src/sim/contract/index';
import { boundsOf, mapShape } from '../../../src/sim/field/maps';
import { bossFixture, until, warn } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const DATA = bossFixture().data;
const BAND = proseNumber('boss_arena_band_L');
const BODY = DATA.number('rider_body_radius_L');
const CLEAR = DATA.number('way_out_clear_L');
const KEEP = DATA.number('boss_arena_slide_keep_inside_L');
const RADII = [DATA.number('boss_arena_radius_L'), DATA.number('boss_arena_radius_runner_L')];
/** How deep the test's walls are behind their faces: the plan's Long solid's depth, a stand-in of the test (the depth is the field's pick). */
const DEPTH = proseNumber('prop_long_depth_L');
/** The grain the knight's places are laid by. */
const GRAIN_L = 1 / 2;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

interface Walled { shape: string; level: LevelId; fight: number; bounds: Bounds }
const WALLED: Walled[] = (() => {
  const out: Walled[] = [];
  for (const land of levels) for (const lv of land.levels) {
    const level: LevelId = `LA${land.number}.${lv.level}`;
    const fight = lv.fights.findIndex((x) => x.lord !== true && (x.role !== undefined || x.giantOf !== undefined));
    if (fight < 0) continue;
    const f = bossFixture({ level });
    const bounds = boundsOf(f.state, f.ctx);
    const shape = mapShape(f.state);
    if (bounds === null || out.some((w) => w.shape === shape)) continue;
    out.push({ shape, level, fight, bounds });
  }
  return out;
})();

const groundOf = (w: Walled): RingGround => ({ bounds: w.bounds, bandL: BAND, bodyR: BODY });

/** How far the test's ground runs along a way the map leaves open: wider than any ring with its band, twice. */
const OPEN_L = 4 * (Math.max(...RADII) + BAND);

/**
 * The walls of a map as the seam lays them: for each bound that is not null a capsule of the class, its flat
 * inner face on the bound's line, its spine past each corner by its own depth (no round end reaches into the
 * ground); a way that is open lays none.
 */
function wallsOf(b: Bounds, cls: SolidClass = 'wall'): Solid[] {
  const half = DEPTH / 2;
  const out: Solid[] = [];
  const lo = (v: number | null): number => (v === null ? -OPEN_L : v) - DEPTH;
  const hi = (v: number | null): number => (v === null ? OPEN_L : v) + DEPTH;
  const along = (from: number, to: number): { mid: number; half: number } => ({ mid: (from + to) / 2, half: (to - from) / 2 });
  const ys = along(lo(b.y0), hi(b.y1));
  const xs = along(lo(b.x0), hi(b.x1));
  let id = 1000;
  if (b.x0 !== null) out.push({ id: id++, class: cls, shape: { kind: 'capsule', x: b.x0 - half, y: ys.mid, hx: 0, hy: ys.half, r: half } });
  if (b.x1 !== null) out.push({ id: id++, class: cls, shape: { kind: 'capsule', x: b.x1 + half, y: ys.mid, hx: 0, hy: ys.half, r: half } });
  if (b.y0 !== null) out.push({ id: id++, class: cls, shape: { kind: 'capsule', x: xs.mid, y: b.y0 - half, hx: xs.half, hy: 0, r: half } });
  if (b.y1 !== null) out.push({ id: id++, class: cls, shape: { kind: 'capsule', x: xs.mid, y: b.y1 + half, hx: xs.half, hy: 0, r: half } });
  return out;
}

/** The knight's places on a walled map: a lattice over the ground his body may stand on, the open way cut at a ring's width. */
function places(w: Walled, r: number): Vec[] {
  const span = (lo: number | null, hi: number | null): number[] => {
    const from = lo === null ? -(r + BAND) : lo + BODY;
    const to = hi === null ? r + BAND : hi - BODY;
    const out: number[] = [];
    for (let v = from; v < to; v += GRAIN_L) out.push(v);
    out.push(to);
    return out;
  };
  const out: Vec[] = [];
  for (const x of span(w.bounds.x0, w.bounds.x1)) for (const y of span(w.bounds.y0, w.bounds.y1)) out.push({ x, y });
  return out;
}

describe('a map wall that stands in the list of solids makes no pocket at a ring (addendum 007, rules 2 and 5; the walls\' seam)', () => {
  it('the data has walled maps, and the test lays a wall for each bound', () => {
    expect(WALLED.length).toBeGreaterThan(0);
    for (const w of WALLED) {
      const bounds = [w.bounds.x0, w.bounds.x1, w.bounds.y0, w.bounds.y1].filter((v) => v !== null).length;
      expect(wallsOf(w.bounds).length, w.shape).toBe(bounds);
    }
  });

  for (const cls of ['wall', 'gate'] as const) {
    it(`with the walls in the list as class '${cls}' the ring locks where it locks by the bounds alone, from every place of a lattice, at both radii`, () => {
      const wrong: string[] = [];
      let seen = 0;
      let slid = 0;
      for (const w of WALLED) for (const r of RADII) {
        const walls = wallsOf(w.bounds, cls);
        for (const knight of places(w, r)) {
          seen += 1;
          const alone = ringSpot([], knight, r, CLEAR, KEEP, groundOf(w));
          const withWalls = ringSpot(walls, knight, r, CLEAR, KEEP, groundOf(w));
          if (away(alone, knight) > 0) slid += 1;
          if (withWalls.x !== alone.x || withWalls.y !== alone.y) wrong.push(`${w.shape} ${w.level}, r ${r}, knight (${knight.x}, ${knight.y}): by the bounds (${alone.x}, ${alone.y}), with the walls (${withWalls.x}, ${withWalls.y})`);
        }
      }
      console.log(`ring and wall solids of class '${cls}': ${seen} places on ${WALLED.length} walled maps at ${RADII.length} radii, ${slid} where the bounds slide the ring, ${wrong.length} where the walls in the list move it`);
      expect(wrong.slice(0, 5)).toEqual([]);
      // The lattice reaches the walls: the bounds slide the ring at some of its places.
      expect(slid).toBeGreaterThan(0);
    });
  }

  it('a prop beside the walls is read as before: the ring locks where it locks with the prop and the bounds alone', () => {
    const r = RADII[0]!;
    const small = DATA.number('prop_small_radius_L');
    const wrong: string[] = [];
    let moved = 0;
    for (const w of WALLED) {
      const walls = wallsOf(w.bounds);
      for (const knight of places(w, r)) {
        const plain = ringSpot([], knight, r, CLEAR, KEEP, groundOf(w));
        // A prop on the wall of the ring as it would lock with no prop, on the side of the map's middle.
        const to = Math.atan2(-plain.y, -plain.x);
        const prop: Solid = { id: 1, class: 'small', shape: solidCircle(plain.x + Math.cos(to) * r, plain.y + Math.sin(to) * r, small) };
        const alone = ringSpot([prop], knight, r, CLEAR, KEEP, groundOf(w));
        const withWalls = ringSpot([prop, ...walls], knight, r, CLEAR, KEEP, groundOf(w));
        if (alone.x !== plain.x || alone.y !== plain.y) moved += 1;
        if (withWalls.x !== alone.x || withWalls.y !== alone.y) wrong.push(`${w.shape} ${w.level}, knight (${knight.x}, ${knight.y})`);
      }
    }
    expect(wrong.slice(0, 5)).toEqual([]);
    // The prop is read: it moves the ring at some places.
    expect(moved).toBeGreaterThan(0);
  });

  it('through the fight\'s own lock: on a walled level the ring locks at the same place with the walls in the state\'s list and without', () => {
    let near = 0;
    for (const w of WALLED) {
      const r = RADII[0]!;
      // The knight a little inside a wall, where a ring whole inside the walls stands its band from it.
      const d = BODY + BAND + GRAIN_L;
      const knight: Vec = w.bounds.x1 !== null ? { x: w.bounds.x1 - d, y: 0 } : { x: 0, y: w.bounds.y1! - d };
      const rings: { x: number; y: number; r: number }[] = [];
      for (const walled of [false, true]) {
        const f = bossFixture({ level: w.level });
        f.state.field.bounds = w.bounds;
        f.state.field.solids = walled ? wallsOf(w.bounds) : [];
        f.state.rider.pos = { ...knight };
        f.state.rider.prev = { ...knight };
        warn(f, w.fight);
        // The ring stands from the warning's first tick (unlocked, where it would lock then): the lock itself is waited for.
        until(f, () => f.state.boss!.ring?.locked === true, 'the ring locks');
        const ring = f.state.boss!.ring!;
        rings.push({ x: ring.x, y: ring.y, r: ring.r });
      }
      expect(rings[1], `${w.shape} ${w.level}`).toEqual(rings[0]);
      if (rings[0]!.r === r && away(rings[0]!, knight) > 0) near += 1;
    }
    // The case is one the wall decides: the ring slid off the wall by the bounds.
    expect(near).toBeGreaterThan(0);
  });
});
