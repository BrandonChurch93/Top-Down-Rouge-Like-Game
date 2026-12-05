/**
 * A fight on a walled map, on the FIELD'S OWN WALLS (O106; kit/addenda/007-a-ring-and-the-solids.md, rules 5,
 * 7 and 9; ENEMIES-bosses.md l.78, l.79, l.144, l.253, l.263; BALANCE-feel.md l.326; the walls' seam of
 * src/sim/contract/types.ts, Solid).
 *
 * The walls are none of the test's: the field's own functions lay them (src/sim/field/solids.ts, solidsWindow,
 * solidsNear, freePlace; src/sim/field/maps.ts, boundsOf), in the state's list as the real field writes it for
 * the view, the view set on the knight (the camera's stand-in). The fights are the boss's own fixture, not
 * the real loop.
 *
 * What is held:
 *  - the field lays a wall for each bound near the knight, its face on the bound (the seam the ring counts on);
 *  - rule 7: where the ring gives way past the walls (a corner of the Courtyard) the boss enters whole inside
 *    the walls, in no solid, boss_entry_min_L or more from the knight, inside the ring;
 *  - l.253, l.263, BALANCE-feel.md l.326: a Charge whose lane runs into a map's wall that stands inside the
 *    ring ends at the map's wall with its Wall Stun, and with no wall in the list the same Charge runs past
 *    the bound (the control: the case is one the wall decides);
 *  - l.144 ("by a path clear of the ring wall, map walls, solid blocks"): no way out is counted on a place
 *    nearer a map's wall than half of way_out_clear_L;
 *  - rule 9: the locks counted by the cases of rule 5, through the fight's own lock from a lattice of places.
 *  - card B4 (l.289, l.292, l.296): a run of the stronger Breaker's Twin Charge into a map's wall, in a
 *    Courtyard's corner and at the Bridge's rail, ends there with its Wall Stun, the Ogre whole inside;
 *  - no level with a map's wall holds a giant today (the data), so a giant's lunge meets none.
 *  - row O1153: the way-out check for a fight whose body is gone. The frame plays no tick of such a fight,
 *    so that arm is reached through the frame's hand to a role alone (FRAME.wayOut); asked there, it counts
 *    no place nearer a map's wall than half of way_out_clear_L.
 *
 * Every number of the game is read by name; the grains and the tolerance are the test's.
 */
import { describe, expect, it, vi } from 'vitest';
import { levels, proseNumber } from '../../../src/data/index';
import { solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { AnyShape, Bounds, LevelId, Solid, Vec } from '../../../src/sim/contract/index';
import { FRAME } from '../../../src/sim/boss/index';
import { boundsOf, mapShape } from '../../../src/sim/field/maps';
import { freePlace, solidsNear, solidsWindow } from '../../../src/sim/field/solids';
import { bossBody, bossFixture, own, rideTo, tick, until, warn } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 120_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const DATA = bossFixture().data;
const BAND = proseNumber('boss_arena_band_L');
const BODY = DATA.number('rider_body_radius_L');
const CLEAR = DATA.number('way_out_clear_L');
const KEEP = DATA.number('boss_arena_slide_keep_inside_L');
const ENTRY_MIN = DATA.number('boss_entry_min_L');
/** The width of the arithmetic: the test's own, no number of the game. */
const EPS_L = 1 / 1_000_000;
/** The grain the lattice of the knight's places is laid by: the test's own. */
const GRAIN_L = 1;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

interface Walled { shape: string; level: LevelId; bounds: Bounds; fights: { fight: number; kind: string }[] }
/** The first level of each walled map shape that holds a Breaker, with its fights that are no lord's. */
const WALLED: Walled[] = walledWith('Breaker');
/** The same for a Runner, whose ring is its own (`boss_arena_radius_runner_L`). */
const RUNNER_FIELDS: Walled[] = walledWith('Runner');

function walledWith(kind: string): Walled[] {
  const out: Walled[] = [];
  for (const land of levels) for (const lv of land.levels) {
    const level: LevelId = `LA${land.number}.${lv.level}`;
    const fights = lv.fights
      .map((x, fight) => ({ fight, kind: x.lord === true ? 'lord' : x.role ?? (x.giantOf !== undefined ? 'giant' : '') }))
      .filter((x) => x.kind !== 'lord' && x.kind !== '');
    if (!fights.some((x) => x.kind === kind)) continue;
    const f = bossFixture({ level });
    const bounds = boundsOf(f.state, f.ctx);
    const shape = mapShape(f.state);
    if (bounds === null || out.some((w) => w.shape === shape)) continue;
    out.push({ shape, level, bounds, fights });
  }
  return out;
}
const COURTYARD = WALLED.find((w) => w.bounds.x0 !== null && w.bounds.x1 !== null && w.bounds.y0 !== null && w.bounds.y1 !== null);

/** The bounds of a map as the four lines a body is held by: [the bound, the way out of the ground along its axis, true for a bound along x]. */
function lines(b: Bounds): { at: number; out: number; x: boolean }[] {
  const all: { at: number | null; out: number; x: boolean }[] = [
    { at: b.x0, out: -1, x: true }, { at: b.x1, out: 1, x: true }, { at: b.y0, out: -1, x: false }, { at: b.y1, out: 1, x: false },
  ];
  return all.filter((l): l is { at: number; out: number; x: boolean } => l.at !== null);
}

/** How far a place is inside the nearest wall of the map (less than 0: past it). */
function insideWalls(b: Bounds, p: Vec): number {
  let least = Infinity;
  for (const l of lines(b)) least = Math.min(least, l.out * (l.at - (l.x ? p.x : p.y)));
  return least;
}

/**
 * A fixture of a walled level whose field answers as the real field does for the solids: the bounds, the
 * solids near a place and the free place are the field's own. `walls` false is the control: the same field
 * with no wall in the list (the pillars and the rail's solids stay), the bounds as they are.
 */
function walledFixture(w: Walled, walls = true): BossFixture {
  const f = bossFixture({ level: w.level });
  f.state.field.bounds = w.bounds;
  f.ctx.modules.field.freePlace = freePlace;
  f.ctx.modules.field.solidsNear = walls ? solidsNear : (state, ctx, pos, reach) => solidsNear(state, ctx, pos, reach).filter((s) => s.class !== 'wall');
  return f;
}

/** The field's window of the solids for a view set on the knight (the camera's stand-in), as the field writes it each tick. */
function sight(f: BossFixture, walls = true): void {
  f.state.view.x = f.state.rider.pos.x;
  f.state.view.y = f.state.rider.pos.y;
  solidsWindow(f.state, f.ctx);
  if (!walls) f.state.field.solids = (f.state.field.solids ?? []).filter((s) => s.class !== 'wall');
}

/** One tick of a fight on the field's own solids. */
function step(f: BossFixture, walls = true): void {
  sight(f, walls);
  tick(f);
}

/** The knight set at a place, the warning of a fight begun and run to the tick the boss stands in the ring. */
function lockAt(w: Walled, fight: number, knight: Vec, walls = true): BossFixture {
  const f = walledFixture(w, walls);
  f.state.rider.pos = { ...knight };
  f.state.rider.prev = { ...knight };
  sight(f, walls);
  warn(f, fight);
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && f.state.boss!.stage !== 'fight'; i++) step(f, walls);
  if (f.state.boss!.stage !== 'fight') throw new Error('the fight never started');
  return f;
}

/** The corner of a Courtyard the knight is tucked in: his edge on both walls. */
const cornerOf = (b: Bounds): Vec => ({ x: b.x1! - BODY, y: b.y1! - BODY });

describe('the field lays its own walls in the state\'s list (the walls\' seam)', () => {
  it('the data has a Walled Courtyard and a Bridge with a Breaker', () => {
    expect(WALLED.length).toBeGreaterThan(1);
    expect(COURTYARD).toBeDefined();
    expect(WALLED.some((w) => w.bounds.x0 === null || w.bounds.y0 === null)).toBe(true);
  });

  it('a wall of class \'wall\' stands for each bound near the knight, its face on the bound\'s line', () => {
    for (const w of WALLED) {
      const f = walledFixture(w);
      // The knight against the far bound of each axis that has one.
      const knight: Vec = { x: w.bounds.x1 === null ? 0 : w.bounds.x1 - BODY, y: w.bounds.y1 === null ? 0 : w.bounds.y1 - BODY };
      rideTo(f, knight);
      sight(f);
      const walls = solidsOf(f.state).filter((s) => s.class === 'wall');
      for (const l of lines(w.bounds).filter((x) => x.out > 0)) {
        const on: Vec = l.x ? { x: l.at, y: knight.y } : { x: knight.x, y: l.at };
        const inside: Vec = l.x ? { x: l.at - BODY, y: knight.y } : { x: knight.x, y: l.at - BODY };
        const gapOn = Math.min(...walls.map((s) => solidGap(s.shape, on.x, on.y)));
        const gapInside = Math.min(...walls.map((s) => solidGap(s.shape, inside.x, inside.y)));
        expect(Math.abs(gapOn), `${w.shape}: a place on the bound ${l.x ? 'x' : 'y'} = ${l.at} lies on a wall's face`).toBeLessThan(EPS_L);
        expect(Math.abs(gapInside - BODY), `${w.shape}: a place the knight's radius inside the bound is that far from the wall`).toBeLessThan(EPS_L);
      }
    }
  });
});

describe('addendum 007, rule 7: the entry at a ring that gives way past the walls', () => {
  it('in a corner of the Courtyard every boss and giant enters whole inside the walls, in no solid, far enough from the knight, inside the ring', () => {
    const w = COURTYARD!;
    const knight = cornerOf(w.bounds);
    const read: string[] = [];
    for (const { fight, kind } of w.fights) {
      const f = lockAt(w, fight, knight);
      const ring = f.state.boss!.ring!;
      const b = bossBody(f);
      const what = `${w.level} fight ${fight} (${kind})`;
      // The case is rule 5's last: the knight whole inside the ring, and the ring's wall past the map's.
      expect(away(ring, knight) + BODY, `${what}: the knight's whole body is inside the ring`).toBeLessThanOrEqual(ring.r + EPS_L);
      expect(insideWalls(w.bounds, { x: ring.x + ring.r, y: ring.y }), `${what}: the ring's wall passes a wall of the map`).toBeLessThan(0);
      expect(insideWalls(w.bounds, b.pos), `${what}: the boss's whole body is inside the walls`).toBeGreaterThanOrEqual(b.radius - EPS_L);
      for (const s of solidsOf(f.state)) expect(solidGap(s.shape, b.pos.x, b.pos.y, b.radius), `${what}: the boss stands in no solid (solid ${s.id}, ${s.class})`).toBeGreaterThanOrEqual(-EPS_L);
      expect(away(b.pos, knight), `${what}: boss_entry_min_L or more from the knight`).toBeGreaterThanOrEqual(ENTRY_MIN - EPS_L);
      expect(away(b.pos, ring) + b.radius, `${what}: inside the ring's wall`).toBeLessThanOrEqual(ring.r + EPS_L);
      read.push(`${kind} ${away(b.pos, knight).toFixed(2)} L from the knight, ${insideWalls(w.bounds, b.pos).toFixed(2)} L inside the walls`);
    }
    expect(read.length).toBeGreaterThan(0);
    console.log(`READING the entry in a corner of the ${w.shape} (${w.level}, the knight's edge on both walls): ${read.join('; ')}`);
  });
});

/** What a ride of the Charge at a map's wall gave. */
interface WallRide { stunned: boolean; boss: Vec; radius: number; ringWallPast: number; ways: Vec[] }

/**
 * A Breaker's fight locked in a corner of the Courtyard, where the ring's wall lies past the map's. The knight
 * leads the Ogre off the wall to the ring's far side, then leans on the map's wall beside the ring's middle,
 * where the map's wall stands inside the ring; the next Charge at him is played out. The ways out the checks
 * found are gathered from the lock to the end.
 */
function chargeAtTheWall(walls: boolean): WallRide {
  const w = COURTYARD!;
  const fight = w.fights.find((x) => x.kind === 'Breaker')!.fight;
  const f = lockAt(w, fight, cornerOf(w.bounds), walls);
  const ring = f.state.boss!.ring!;
  const b = bossBody(f);
  const ways: Vec[] = [];
  const play = (holds: () => boolean, what: string): void => {
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < limit; i++) {
      const way = own(f).way;
      if (way !== null && !ways.some((p) => p.x === way.place.x && p.y === way.place.y)) ways.push({ ...way.place });
      if (holds()) return;
      step(f, walls);
    }
    throw new Error(`never reached: ${what}`);
  };
  const idle = (): boolean => own(f).phase === 'rest' || own(f).phase === 'opening';
  // Off the wall: the knight half the ring's radius from its middle, away from the corner.
  rideTo(f, { x: ring.x - ring.r / 2, y: ring.y });
  play(() => idle() && b.pos.x < ring.x, 'the Ogre off the wall, between attacks');
  // At the wall: his edge on the map's wall, level with the ring's middle.
  const atWall: Vec = { x: w.bounds.x1! - BODY, y: ring.y };
  rideTo(f, atWall);
  play(() => own(f).phase === 'tell' && own(f).attack === 'charge', 'a Charge told at the knight at the wall');
  play(() => own(f).phase !== 'tell' && own(f).phase !== 'strike', 'the Charge over');
  return { stunned: own(f).phase === 'wallStun', boss: { ...b.pos }, radius: b.radius, ringWallPast: ring.x + ring.r - w.bounds.x1!, ways };
}

describe('a Charge at a map\'s wall that stands inside the ring (ENEMIES-bosses.md l.253, l.263; BALANCE-feel.md l.326)', () => {
  it('ends at the map\'s wall with its Wall Stun, the Ogre whole inside the walls; with no wall in the list the same Charge runs past the bound', () => {
    const w = COURTYARD!;
    const got = chargeAtTheWall(true);
    // The map's wall, not the ring's, is the one in the way: the ring's wall lies past it there.
    expect(got.ringWallPast).toBeGreaterThan(0);
    expect(got.stunned, 'a Wall Stun follows the Charge').toBe(true);
    expect(insideWalls(w.bounds, got.boss), 'the Ogre\'s whole body is inside the walls').toBeGreaterThanOrEqual(got.radius - EPS_L);
    // It ran to the wall: its edge no farther from it than a tick of the Charge's pace.
    const stride = DATA.number('breaker.charge.pace_L_per_s') / DATA.stepHz;
    expect(insideWalls(w.bounds, got.boss) - got.radius, 'its edge at the wall').toBeLessThanOrEqual(stride);
    // The control: the case is one the wall in the list decides.
    const bare = chargeAtTheWall(false);
    expect(insideWalls(w.bounds, bare.boss), 'with no wall in the list the Ogre\'s body passes the bound').toBeLessThan(bare.radius - EPS_L);
    console.log(`READING a Charge at a map's wall inside the ring (${w.level}): the ring's wall ${got.ringWallPast.toFixed(2)} L past the map's; the Ogre ends ${(insideWalls(w.bounds, got.boss) - got.radius).toFixed(3)} L from the wall, Wall Stun ${got.stunned}; with no wall in the list it ends ${(insideWalls(w.bounds, bare.boss) - bare.radius).toFixed(3)} L from the bound, Wall Stun ${bare.stunned}`);
  });

  it('no way out is counted nearer a map\'s wall than half of way_out_clear_L (l.144)', () => {
    const w = COURTYARD!;
    const got = chargeAtTheWall(true);
    expect(got.ways.length).toBeGreaterThan(0);
    for (const p of got.ways) expect(insideWalls(w.bounds, p), `the way out at (${p.x}, ${p.y})`).toBeGreaterThanOrEqual(CLEAR / 2 - EPS_L);
    const bare = chargeAtTheWall(false);
    const past = bare.ways.filter((p) => insideWalls(w.bounds, p) < CLEAR / 2 - EPS_L).length;
    // The control: with no wall in the list the same checks count a place that near a bound.
    expect(past).toBeGreaterThan(0);
    console.log(`READING ways out at a map's wall (${w.level}): ${got.ways.length} places counted with the field's walls, the nearest ${Math.min(...got.ways.map((p) => insideWalls(w.bounds, p))).toFixed(3)} L inside the walls (half of way_out_clear_L is ${CLEAR / 2}); with no wall in the list ${bare.ways.length} places, ${past} of them nearer a bound than that`);
  });
});

/** The props of a list that make a pocket at a ring's wall (addendum 007, rule 2): the wall crosses it, or it stands inside nearer the wall than way_out_clear_L. A map's wall is no prop. */
function pockets(solids: readonly Solid[], c: Vec, r: number): number {
  let count = 0;
  for (const s of solids) {
    if (s.class === 'wall' || s.class === 'gate') continue;
    if (solidGap(s.shape, c.x, c.y) >= r - EPS_L) continue;
    const ends: Vec[] = s.shape.kind === 'circle' ? [{ x: s.shape.x, y: s.shape.y }] : [{ x: s.shape.x - s.shape.hx, y: s.shape.y - s.shape.hy }, { x: s.shape.x + s.shape.hx, y: s.shape.y + s.shape.hy }];
    const far = Math.max(...ends.map((e) => away(e, c) + s.shape.r));
    if (far <= r - CLEAR + EPS_L) continue;
    count += 1;
  }
  return count;
}

describe('addendum 007, rule 9: the locks on the walled fields, counted by the cases of rule 5', () => {
  it('through the fight\'s own lock on the field\'s own walls, from a lattice of the knight\'s places', () => {
    const fields: { w: Walled; kind: string; r: number }[] = [
      ...WALLED.map((w) => ({ w, kind: 'Breaker', r: DATA.number('boss_arena_radius_L') })),
      ...RUNNER_FIELDS.map((w) => ({ w, kind: 'Runner', r: DATA.number('boss_arena_radius_runner_L') })),
    ];
    expect(fields.map((x) => x.kind).sort()).toEqual(['Breaker', 'Breaker', 'Runner', 'Runner']);
    for (const { w, kind, r } of fields) {
      const fight = w.fights.find((x) => x.kind === kind)!.fight;
      const span = (lo: number | null, hi: number | null): number[] => {
        // An open way is cut at a ring's width with its band each side of the start.
        const from = lo === null ? -(r + BAND) : lo + BODY;
        const to = hi === null ? r + BAND : hi - BODY;
        const out: number[] = [];
        for (let v = from; v < to; v += GRAIN_L) out.push(v);
        out.push(to);
        return out;
      };
      const count = { places: 0, both: 0, keepYields: 0, wallsYield: 0, slid: 0, pocket: 0 };
      for (const x of span(w.bounds.x0, w.bounds.x1)) for (const y of span(w.bounds.y0, w.bounds.y1)) {
        const knight: Vec = { x, y };
        const f = walledFixture(w);
        f.state.rider.pos = { ...knight };
        f.state.rider.prev = { ...knight };
        sight(f);
        // A knight who stands in a pillar or a rail's solid is no place of a ride.
        if (solidsOf(f.state).some((s) => solidGap(s.shape, x, y, BODY) < -EPS_L)) continue;
        warn(f, fight);
        until(f, () => f.state.boss!.ring !== undefined && f.state.boss!.ring !== null, 'the ring locks');
        const ring = f.state.boss!.ring!;
        const what = `${w.shape} ${w.level} ${kind}, knight (${x}, ${y}), ring (${ring.x}, ${ring.y})`;
        expect(ring.r, `${what}: the ring's radius is the fight's own`).toBe(r);
        count.places += 1;
        // Kept always: the knight's whole body inside the ring's wall.
        expect(away(ring, knight) + BODY, `${what}: his whole body inside the ring`).toBeLessThanOrEqual(ring.r + EPS_L);
        // The ring whole inside the walls, at its band's outer edge.
        const whole = insideWalls(w.bounds, ring) >= ring.r + BAND - EPS_L;
        const kept = ring.r - away(ring, knight) >= KEEP - EPS_L;
        const nearWall = insideWalls(w.bounds, knight);
        // Rule 5's arithmetic: nearer than the band and the keep to a wall no spot does both; with his edge
        // nearer than the band no ring that holds him lies whole inside the walls.
        if (nearWall < BAND + KEEP - EPS_L) expect(whole && kept, `${what}: no spot does both this near a wall`).toBe(false);
        if (nearWall - BODY < BAND - EPS_L) expect(whole, `${what}: the ring cannot lie whole inside the walls`).toBe(false);
        // Kept next: the walls yield only where the keep has already yielded.
        if (!whole) expect(kept, `${what}: the walls yield after the 2 L`).toBe(false);
        if (whole && kept) count.both += 1;
        else if (whole) count.keepYields += 1;
        else count.wallsYield += 1;
        if (away(ring, knight) > EPS_L) count.slid += 1;
        if (pockets(solidsOf(f.state), ring, ring.r) > 0) count.pocket += 1;
      }
      expect(count.both).toBeGreaterThan(0);
      expect(count.keepYields).toBeGreaterThan(0);
      expect(count.wallsYield).toBeGreaterThan(0);
      console.log(`READING locks by rule 5's cases, ${w.shape} (${w.level}, ${kind}, a lattice of ${GRAIN_L} L, the fight's own lock, radius ${r}): ${count.places} places; the walls and the 2 L both kept ${count.both}; the 2 L yields ${count.keepYields}; the walls yield ${count.wallsYield}; the ring slid ${count.slid}; a prop makes a pocket at the lock ${count.pocket}`);
    }
  });
});

/** The first level of a walled shape whose Breaker is of the stronger form (the Twin Charge is its alone: card B4, l.289). */
function strong(courtyard: boolean): Walled {
  for (const land of levels) for (const lv of land.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm === true);
    if (fight < 0) continue;
    const level: LevelId = `LA${land.number}.${lv.level}`;
    const f = bossFixture({ level });
    const bounds = boundsOf(f.state, f.ctx);
    if (bounds === null || (bounds.x1 !== null) !== courtyard) continue;
    return { shape: mapShape(f.state), level, bounds, fights: [{ fight, kind: 'Breaker' }] };
  }
  throw new Error('the data holds no stronger Breaker on such a field');
}

/** A twelfth of a turn is a sixth of pi: the test's own angle, no number of the game. */
const TWELFTH = 6;

/** What a ride of a Twin Charge at a map's wall gave. */
interface TwinRide { told: number[]; stunned: boolean; boss: Vec; radius: number; ringWallPast: number; phases: string[] }

/**
 * The stronger Breaker's fight locked with the knight's edge on the map's wall (a Courtyard's corner; the
 * Bridge's rail). The knight leads the Ogre off the wall and waits for the Quake Stomp; the Twin Charge
 * follows it (card B4, l.289). `second` false: he leans on the wall from the Quake on, level with the ring's
 * middle, so the first run is aimed into the wall. `second` true: he stands a little past the ring's middle
 * through the first run's tell and leans on the wall once it runs, so the second lane is aimed into the wall.
 */
function twinAtTheWall(w: Walled, second: boolean, walls: boolean): TwinRide {
  const fight = w.fights[0]!.fight;
  const yard = w.bounds.x1 !== null;
  const wall = yard ? w.bounds.x1! : w.bounds.y1!;
  const f = lockAt(w, fight, yard ? cornerOf(w.bounds) : { x: 0, y: wall - BODY }, walls);
  const ring = f.state.boss!.ring!;
  const b = bossBody(f);
  // A place by how far it lies along the way to the wall from the ring's middle.
  const along = (d: number): Vec => (yard ? { x: ring.x + d, y: ring.y } : { x: ring.x, y: ring.y + d });
  const toWall = (p: Vec): number => (yard ? p.x - ring.x : p.y - ring.y);
  const atWall = along(wall - BODY - (yard ? ring.x : ring.y));
  const told: number[] = [];
  const phases: string[] = [];
  const play = (holds: () => boolean, what: string): void => {
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < limit; i++) {
      const word = `${own(f).attack} ${own(f).phase} ${own(f).run}`;
      if (phases[phases.length - 1] !== word) phases.push(word);
      if (own(f).attack === 'twin' && own(f).phase === 'tell' && !told.includes(own(f).run)) told.push(own(f).run);
      if (holds()) return;
      step(f, walls);
    }
    throw new Error(`never reached: ${what}; ${phases.slice(-12).join(', ')}`);
  };
  rideTo(f, along(second ? BODY - ring.r : -ring.r / 2));
  play(() => own(f).attack === 'quake' && own(f).phase === 'recovery' && toWall(b.pos) < 0, 'the Quake Stomp over, the Ogre off the wall');
  // The first run of `second`: across the ring, turned a twelfth of a turn off the way to the wall, so that it
  // stops short of every wall (the run is shorter than that chord of the ring).
  const turn = Math.PI / TWELFTH;
  const dir: Vec = yard ? { x: Math.cos(turn), y: -Math.sin(turn) } : { x: -Math.sin(turn), y: Math.cos(turn) };
  rideTo(f, second ? { x: b.pos.x + dir.x * ring.r / 2, y: b.pos.y + dir.y * ring.r / 2 } : atWall);
  play(() => own(f).attack === 'twin' && own(f).phase === 'tell', 'the Twin Charge told');
  if (second) {
    play(() => own(f).attack === 'twin' && own(f).phase === 'strike', 'the first run');
    rideTo(f, atWall);
  }
  play(() => own(f).attack !== 'twin' || (own(f).phase !== 'tell' && own(f).phase !== 'strike'), 'the Twin Charge over');
  return { told, stunned: own(f).phase === 'wallStun', boss: { ...b.pos }, radius: b.radius, ringWallPast: (yard ? ring.x : ring.y) + ring.r - wall, phases };
}

describe('a Twin Charge at a map\'s wall (card B4: ENEMIES-bosses.md l.289, l.292, l.296)', () => {
  it('in a Courtyard\'s corner the first run ends at the map\'s wall that stands inside the ring: Wall Stun, the Ogre whole inside the walls, no second lane; with no wall in the list the same run passes the bound', () => {
    const w = strong(true);
    const got = twinAtTheWall(w, false, true);
    expect(got.ringWallPast).toBeGreaterThan(0);
    expect(got.told, 'l.296: the second run is cancelled before its lane shows').toEqual([0]);
    expect(got.stunned, 'a Wall Stun follows the first run').toBe(true);
    expect(insideWalls(w.bounds, got.boss), 'the Ogre\'s whole body is inside the walls').toBeGreaterThanOrEqual(got.radius - EPS_L);
    const stride = DATA.number('breaker.charge.pace_L_per_s') / DATA.stepHz;
    expect(insideWalls(w.bounds, got.boss) - got.radius, 'its edge at the wall').toBeLessThanOrEqual(stride);
    const bare = twinAtTheWall(w, false, false);
    expect(insideWalls(w.bounds, bare.boss), 'with no wall in the list the Ogre\'s body passes the bound').toBeLessThan(bare.radius - EPS_L);
    console.log(`READING a Twin Charge at a map's wall inside the ring (${w.level}, ${w.shape}): the ring's wall ${got.ringWallPast.toFixed(2)} L past the map's; the first run ends ${(insideWalls(w.bounds, got.boss) - got.radius).toFixed(3)} L from the wall, Wall Stun ${got.stunned}, lanes told ${got.told.length}; with no wall in the list it ends ${(bare.radius - insideWalls(w.bounds, bare.boss)).toFixed(3)} L past the bound`);
  });

  it('on the Bridge a ring locked with the knight\'s edge on the rail has its wall on the rail, and a run of the Twin Charge into the rail, the first or the second, ends there with its Wall Stun, the Ogre whole inside the rail', () => {
    const w = strong(false);
    const read: string[] = [];
    for (const second of [false, true]) {
      const got = twinAtTheWall(w, second, true);
      // The ring holds the knight whose edge is on the rail and does not pass it: its wall is on the rail's line.
      expect(Math.abs(got.ringWallPast), 'the ring\'s wall on the rail').toBeLessThanOrEqual(EPS_L);
      expect(got.told, second ? 'the first run stops short and the second lane is told' : 'l.296: no second lane after a first run into the wall').toEqual(second ? [0, 1] : [0]);
      expect(got.stunned, 'a Wall Stun follows the run into the rail').toBe(true);
      expect(insideWalls(w.bounds, got.boss), 'the Ogre\'s whole body is inside the rail').toBeGreaterThanOrEqual(got.radius - EPS_L);
      read.push(`${second ? 'the second run' : 'the first run'} ends ${(insideWalls(w.bounds, got.boss) - got.radius).toFixed(3)} L from the rail, lanes told ${got.told.length}`);
    }
    console.log(`READING a Twin Charge at the Bridge's rail (${w.level}): the ring's wall on the rail; ${read.join('; ')}`);
  });
});

describe('a giant at a map\'s wall', () => {
  it('no level of the data with a map\'s wall holds a giant: a giant\'s lunge meets no map wall today (a giant that comes to a walled field takes its test with it)', () => {
    const met: string[] = [];
    let walled = 0;
    for (const land of levels) for (const lv of land.levels) {
      const level: LevelId = `LA${land.number}.${lv.level}`;
      const f = bossFixture({ level });
      if (boundsOf(f.state, f.ctx) === null) continue;
      walled += 1;
      if (lv.fights.some((x) => x.giantOf !== undefined)) met.push(level);
    }
    expect(walled).toBeGreaterThan(0);
    expect(met).toEqual([]);
    console.log(`READING giants on walled fields: ${walled} levels with a map's wall, ${met.length} of them with a giant`);
  });
});

describe('a fight whose boss is gone (row O1153: the way-out check\'s arm for a boss that is gone)', () => {
  /**
   * A Breaker's fight in the Courtyard's corner, played from the lock until its first tell is laid, with the
   * Ogre's body gone from the lock's tick (`gone`) or not. What is read: the ticks played, the hazards laid in
   * them, and whether a way-out check was run (the frame writes what its last check found, own.way).
   */
  function fromTheLock(gone: boolean, ticks: number | null): { ticks: number; hazards: number; checked: boolean; phase: string } {
    const w = COURTYARD!;
    const fight = w.fights.find((x) => x.kind === 'Breaker')!.fight;
    const f = lockAt(w, fight, cornerOf(w.bounds));
    const laid = f.state.hazards.length;
    const way = own(f).way;
    bossBody(f).gone = gone;
    const limit = ticks ?? f.ctx.ticks(f.data.number('level_length_s'));
    let played = 0;
    while (played < limit && (ticks !== null || own(f).phase !== 'tell')) {
      step(f);
      played += 1;
    }
    return { ticks: played, hazards: f.state.hazards.length - laid, checked: own(f).way !== way, phase: own(f).phase };
  }

  it('tells nothing and checks no way out: the frame plays no tick of a fight whose body is gone, so that arm of the check is reached by no fight of the game', () => {
    // The control: with its body the Ogre tells, on a check that found a way.
    const live = fromTheLock(false, null);
    expect(live.phase).toBe('tell');
    expect(live.hazards).toBeGreaterThan(0);
    expect(live.checked).toBe(true);
    // The same fight with its body gone, for twice those ticks: nothing is laid and no check is run.
    const dead = fromTheLock(true, live.ticks + live.ticks);
    expect(dead.ticks).toBe(live.ticks + live.ticks);
    expect(dead.hazards).toBe(0);
    expect(dead.checked).toBe(false);
    expect(dead.phase).not.toBe('tell');
  });

  /**
   * The frame's hand to a role (FRAME.wayOut) asked for a fight whose body is gone, the knight's edge on a
   * map's wall and no mark near him: the place the check counted (own.way), with the field's walls in the
   * list or not.
   */
  function askedAtTheWall(walls: boolean): { found: boolean; place: Vec | null; knight: Vec } {
    const w = COURTYARD!;
    const fight = w.fights.find((x) => x.kind === 'Breaker')!.fight;
    const f = lockAt(w, fight, cornerOf(w.bounds), walls);
    const ring = f.state.boss!.ring!;
    const knight: Vec = { x: w.bounds.x1! - BODY, y: ring.y };
    rideTo(f, knight);
    sight(f, walls);
    bossBody(f).gone = true;
    // A mark nowhere near: four radii of the ring from its middle, away from the wall. A tell long enough to
    // cross the ring at the no-upgrades pace, with the plan's margin.
    const far: AnyShape = { kind: 'circle', x: ring.x - ring.r * 4, y: ring.y, r: BODY };
    const tellS = DATA.number('boss_reach_margin_s') + ring.r / DATA.number('knight_ride_speed_L_s');
    const found = FRAME.wayOut(f.state, f.ctx, f.state.boss!, knight, tellS, [far]);
    const way = own(f).way;
    return { found, place: way ? { ...way.place } : null, knight };
  }

  it('asked through the frame\'s hand to a role, the check for a fight whose body is gone counts no place nearer a map\'s wall than half of way_out_clear_L (l.144)', () => {
    const w = COURTYARD!;
    // The case is one a wall decides: his own place, his edge on the wall, is nearer it than the disk's half.
    expect(BODY).toBeLessThan(CLEAR / 2);
    const got = askedAtTheWall(true);
    expect(got.found).toBe(true);
    expect(insideWalls(w.bounds, got.knight)).toBeLessThan(CLEAR / 2 - EPS_L);
    expect(insideWalls(w.bounds, got.place!), `the way out at (${got.place!.x}, ${got.place!.y})`).toBeGreaterThanOrEqual(CLEAR / 2 - EPS_L);
    // The control: with no wall in the list the same check counts his own place, that near the bound.
    const bare = askedAtTheWall(false);
    expect(bare.found).toBe(true);
    expect(bare.place).toEqual(bare.knight);
    console.log(`READING a way out asked for a fight whose body is gone (${w.level}): with the field's walls the place is ${insideWalls(w.bounds, got.place!).toFixed(3)} L inside them (half of way_out_clear_L is ${(CLEAR / 2).toFixed(3)}); with none it is his own place, ${insideWalls(w.bounds, bare.place!).toFixed(3)} L inside`);
  });
});
