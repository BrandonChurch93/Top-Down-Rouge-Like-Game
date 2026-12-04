// The Skylord and a wall of the map (contract 3, S3: state.field.bounds).
//
// A ring may reach beyond a wall of a walled map (ENEMIES-bosses.md l.78; addendum 007, rule 5), and a dive's
// lane runs "from ring wall to ring wall" (l.431). ENEMIES-bosses.md l.435 has the perch "standing 1 L inside
// the wall at the lane's far end, so it can always be reached"; l.421 has the Skylord fly "over the arena,
// ignoring nothing but the ring wall". So (the lead's word of Dec 3, 2026, 2:49 PM MT): on the ground the
// Skylord stands inside the map's walls, its perch that far inside the nearer wall along its lane, the ring's
// or the map's. In the air it flew over a map's wall then; the manager's BUILD-37 9 (b) of Dec 3, 2026,
// 10:45 PM MT overturned that ("he does not hang beyond a map's wall"): BALANCE-feel.md l.332 names the kit
// among the flyers ("Flyers (Crows, Bats, Skylord)") and has them "blocked only by outer map walls on Walled
// Courtyard and Bridge and by active arena rings". So aloft, and out of the view, it is inside the map's
// walls as on the ground, on every tick, and a dive starts as it ends: that far inside the nearer wall along
// its lane.
//
// The test sets its own walls: a wall `cut` inside the ring's wall, on one side or on all four. The cuts are
// shares of the kit's own lengths, read by name; no number of the game is typed. Every distance to a wall is
// the test's own reading, written apart from the role's.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import type { Bounds } from '../../../src/sim/contract/index';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit, SkylordSeams } from '../../../src/sim/boss/skylord';
import { BUCK_THE_DOWNDRAFT, buckTheDowndraft, downdraftOwn } from '../../../src/sim/boss/skylord-la4';
import { at, fightOf, loopOf, rideTo, roleFixture, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<SkylordKit>;
type P = { x: number; y: number };
/** A hair: the sums of a place along a lane, no number of the game. */
const EPS = 1e-9;
const LOOPS = 3;

/** How far a place is beyond the map's walls: nothing or less inside them. */
function beyond(b: Bounds, p: P): number {
  return Math.max(
    b.x0 === null ? -Infinity : b.x0 - p.x,
    b.x1 === null ? -Infinity : p.x - b.x1,
    b.y0 === null ? -Infinity : b.y0 - p.y,
    b.y1 === null ? -Infinity : p.y - b.y1,
  );
}

/** How far it is from a place along a way to the ring's wall. */
function toRing(ring: { x: number; y: number; r: number }, p: P, u: P): number {
  const ox = p.x - ring.x;
  const oy = p.y - ring.y;
  const along = ox * u.x + oy * u.y;
  const under = along * along - (ox * ox + oy * oy - ring.r * ring.r);
  return under <= 0 ? 0 : Math.max(0, Math.sqrt(under) - along);
}

/** How far it is from a place along a way to the first wall of the map it runs toward; none: Infinity. */
function toMapWall(b: Bounds, p: P, u: P): number {
  let least = Infinity;
  if (b.x1 !== null && u.x > 0) least = Math.min(least, (b.x1 - p.x) / u.x);
  if (b.x0 !== null && u.x < 0) least = Math.min(least, (b.x0 - p.x) / u.x);
  if (b.y1 !== null && u.y > 0) least = Math.min(least, (b.y1 - p.y) / u.y);
  if (b.y0 !== null && u.y < 0) least = Math.min(least, (b.y0 - p.y) / u.y);
  return least;
}

/** A circle of radius `r` held inside the map's walls: the nearest place where its edge is through none; between two facing walls nearer than it is wide, the middle between them. The test's own arithmetic. */
function heldAt(b: Bounds, r: number, p: P): P {
  const axis = (lo: number | null, hi: number | null, v: number): number => {
    if (lo !== null && hi !== null && hi - lo < r + r) return (lo + hi) / 2;
    if (lo !== null && v < lo + r) return lo + r;
    if (hi !== null && v > hi - r) return hi - r;
    return v;
  };
  return { x: axis(b.x0, b.x1, p.x), y: axis(b.y0, b.y1, p.y) };
}

/** The part of a lane inside the map's walls, from `from` to `to` along it (the test's own arithmetic); `to` below `from`: none. */
function partInside(b: Bounds, lane: { x0: number; y0: number; x1: number; y1: number; length: number }): { from: number; to: number } {
  const u = { x: (lane.x1 - lane.x0) / lane.length, y: (lane.y1 - lane.y0) / lane.length };
  let from = 0;
  let to = lane.length;
  const cut = (edge: number | null, p0: number, d: number, lower: boolean): void => {
    if (edge === null) return;
    if (d === 0) {
      if (lower ? p0 < edge : p0 > edge) to = -1;
      return;
    }
    const s = (edge - p0) / d;
    if ((d > 0) === lower) from = Math.max(from, s);
    else to = Math.min(to, s);
  };
  cut(b.x0, lane.x0, u.x, true);
  cut(b.x1, lane.x0, u.x, false);
  cut(b.y0, lane.y0, u.y, true);
  cut(b.y1, lane.y0, u.y, false);
  return { from, to };
}

/** The lane's own place for the body, `inside` from the nearer wall at its far end (`end`) or its near end, before it is held by its circle. */
function lanePlace(b: Bounds, lane: { x0: number; y0: number; x1: number; y1: number; length: number }, inside: number, end: boolean): P {
  const part = partInside(b, lane);
  const mid = (part.from + part.to) / 2;
  const along = part.to > part.from ? (end ? Math.max(part.to - inside, mid) : Math.min(part.from + inside, mid)) : (end ? lane.length : 0);
  const s = Math.min(Math.max(lane.length - inside, lane.length / 2), Math.max(Math.min(inside, lane.length / 2), along));
  return { x: lane.x0 + ((lane.x1 - lane.x0) / lane.length) * s, y: lane.y0 + ((lane.y1 - lane.y0) / lane.length) * s };
}

/** The walls of a test: `cut` inside the ring's wall on the sides named, none on the others. */
function walled(f: F, cut: number, sides: 'east' | 'all'): Bounds {
  const ring = f.fight.ring!;
  const half = ring.r - cut;
  return sides === 'all'
    ? { x0: ring.x - half, x1: ring.x + half, y0: ring.y - half, y1: ring.y + half }
    : { x0: null, x1: ring.x + half, y0: null, y1: null };
}

function fixture(strong: boolean, roc = false): F {
  const sign = buckTheDowndraft();
  const f: F = roc
    ? roleFixture((frame) => skylord(frame, [sign]), 'Skylord', strong, sign.land)
    : roleFixture((frame) => skylord(frame, []), 'Skylord', strong);
  f.answer = () => true;
  return f;
}

interface Seen {
  /** Ticks on the ground, and the farthest its middle stood beyond a wall of the map on one of them. */
  ground: number;
  farthest: number;
  /** Perches, those a wall of the map was the nearer wall of, and those whose lane's part inside was too short. */
  perches: number;
  byMapWall: number;
  short: number;
  /** The farthest the body went in one tick as it landed or banked, less the dive's own stride then. */
  step: number;
  /** Every place of the body, tick by tick. */
  places: string[];
  /** Ticks off the ground (in the air, or out of the view), and the farthest its middle was beyond a wall of the map on one of them. */
  aloft: number;
  farthestAloft: number;
  /** Perches and dives' starts at which its circle stood against a wall of the map: held off its lane's own place. */
  held: number;
  /** Dives begun, and those whose lane's near end, at the ring's wall, lies beyond a wall of the map. */
  dives: number;
  fromBeyond: number;
  /** Ticks of its flight to the ring's wall for a new block, and the most two steps of one flight turned from each other. */
  flight: number;
  bend: number;
}

/** A play of so many loops; each perch is held against the plan's line as it is taken. */
function play(f: F, bounds: Bounds | null, rider: P | null): Seen {
  if (bounds) f.state.field.bounds = bounds;
  if (rider) rideTo(f, rider);
  const ring = f.fight.ring!;
  const own = skylordOwn(f.fight);
  const inside = f.kit.insideL;
  const radius = f.body.radius;
  /** Half the width of the lane it dives: off its axis by no more, its middle is in the card's rectangle. */
  const half = (): number => (own.attack === 'cross' ? f.kit.cross.wideL : f.kit.swoop.wideL) / 2;
  /** True where its circle stands against a wall of the map (the manager's BUILD-55 point 3): held, and so maybe off its lane's own place. */
  const against = (p: P): boolean => bounds !== null && beyond(bounds, p) + radius >= -EPS;
  const seen: Seen = { ground: 0, farthest: -Infinity, perches: 0, byMapWall: 0, short: 0, step: -Infinity, places: [], held: 0, aloft: 0, farthestAloft: -Infinity, dives: 0, fromBeyond: 0, flight: 0, bend: 0 };
  let was = { phase: '', attack: '', pos: { ...f.body.pos }, stride: 0 };
  /** The last step of the flight under way: its way, as a unit. */
  let flew: P | null = null;
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && loopOf(f).loop < LOOPS; i++) {
    tick(f);
    const pos = { ...f.body.pos };
    seen.places.push(`${pos.x},${pos.y}`);
    if (own.air === 'ground' && bounds) {
      seen.ground += 1;
      seen.farthest = Math.max(seen.farthest, beyond(bounds, pos));
    }
    if (own.phase === 'flight' && was.phase === 'flight') {
      // Its flight to the ring's wall is straight: it flies to a place it comes to, and bends at no wall.
      const d = { x: pos.x - was.pos.x, y: pos.y - was.pos.y };
      const far = Math.hypot(d.x, d.y);
      if (far > EPS) {
        seen.flight += 1;
        const u = { x: d.x / far, y: d.y / far };
        if (flew) seen.bend = Math.max(seen.bend, Math.abs(flew.x * u.y - flew.y * u.x));
        flew = u;
      }
    } else {
      flew = null;
    }
    if (own.air !== 'ground' && bounds) {
      seen.aloft += 1;
      seen.farthestAloft = Math.max(seen.farthestAloft, beyond(bounds, pos));
    }
    if (was.phase === 'tell' && own.phase === 'strike' && (own.attack === 'swoop' || own.attack === 'cross')) {
      // The dive begins: where its body is on the strike's first tick, against the plan's line of the perch
      // read from the lane's near end (l.433 "slides to the start of the lane"; skylord.ts onLane).
      seen.dives += 1;
      const lane = own.lane;
      const u = { x: (lane.x1 - lane.x0) / lane.length, y: (lane.y1 - lane.y0) / lane.length };
      if (bounds && beyond(bounds, { x: lane.x0, y: lane.y0 }) > EPS) seen.fromBeyond += 1;
      const across = (pos.x - lane.x0) * -u.y + (pos.y - lane.y0) * u.x;
      const back = { x: -u.x, y: -u.y };
      const behind = Math.min(toRing(ring, pos, back), bounds ? toMapWall(bounds, pos, back) : Infinity);
      const ahead = Math.min(toRing(ring, pos, u), bounds ? toMapWall(bounds, pos, u) : Infinity);
      // The body is the middle of what hurts, and that has run one tick of the lane.
      const run = lane.length / Math.max(1, own.until - own.from);
      if (bounds && against(pos)) {
        // Its circle stands against a wall of the map: the lane's own place, held inside by its circle.
        seen.held += 1;
        const want = heldAt(bounds, radius, lanePlace(bounds, lane, inside, false));
        expect(Math.hypot(pos.x - want.x, pos.y - want.y), 'the dive begins on its lane\'s own place held inside the walls by its circle').toBeLessThanOrEqual(run + EPS);
        expect(Math.abs(across), 'the dive begins inside its lane\'s rectangle').toBeLessThanOrEqual(half() + EPS);
      } else {
        expect(Math.abs(across), 'the dive begins on its lane').toBeLessThanOrEqual(EPS);
      }
      if (!(bounds && against(pos)) && ahead + behind >= inside * 2 - EPS) {
        expect(behind, `the dive begins ${inside} L inside the nearer wall at its lane's near end`).toBeGreaterThanOrEqual(inside - EPS);
        expect(behind, `the dive begins ${inside} L inside the nearer wall at its lane's near end`).toBeLessThanOrEqual(inside + run + EPS);
      }
    }
    const dived = was.phase === 'strike' && (was.attack === 'swoop' || was.attack === 'cross');
    if (dived && own.phase !== 'strike') {
      // It lands, or banks to its second lane, where the dive left it: no step in one tick.
      seen.step = Math.max(seen.step, Math.hypot(pos.x - was.pos.x, pos.y - was.pos.y) - was.stride);
    }
    if (dived && own.phase === 'perch') {
      seen.perches += 1;
      const lane = own.lane;
      const u = { x: (lane.x1 - lane.x0) / lane.length, y: (lane.y1 - lane.y0) / lane.length };
      // On its lane.
      const across = (pos.x - lane.x0) * -u.y + (pos.y - lane.y0) * u.x;
      const pressed = bounds !== null && against(pos);
      if (bounds && pressed) {
        // Its circle stands against a wall of the map: the lane's own place, held inside by its circle.
        seen.held += 1;
        const want = heldAt(bounds, radius, lanePlace(bounds, lane, inside, true));
        expect(Math.hypot(pos.x - want.x, pos.y - want.y), 'the perch is its lane\'s own place held inside the walls by its circle').toBeLessThanOrEqual(EPS * 10);
        expect(Math.abs(across), 'the perch is inside its lane\'s rectangle').toBeLessThanOrEqual(half() + EPS);
      } else {
        expect(Math.abs(across), 'the perch is on the lane').toBeLessThanOrEqual(EPS);
      }
      const ringWall = toRing(ring, pos, u);
      const mapWall = bounds ? toMapWall(bounds, pos, u) : Infinity;
      const behind = Math.min(toRing(ring, pos, { x: -u.x, y: -u.y }), bounds ? toMapWall(bounds, pos, { x: -u.x, y: -u.y }) : Infinity);
      const ahead = Math.min(ringWall, mapWall);
      if (mapWall < ringWall) seen.byMapWall += 1;
      if (ahead + behind < inside * 2 - EPS) {
        // The lane's part inside every wall is too short for it: its middle (skylord.ts onLane).
        seen.short += 1;
        if (!pressed) expect(Math.abs(ahead - behind), 'the middle of a short lane').toBeLessThanOrEqual(EPS * 10);
      } else if (!pressed) {
        expect(ahead, `the perch ${inside} L inside the nearer wall along its lane (the ring's ${ringWall}, the map's ${mapWall})`).toBeCloseTo(inside, 9);
      }
    }
    const striding = own.phase === 'strike' && (own.attack === 'swoop' || own.attack === 'cross');
    was = { phase: own.phase, attack: own.attack, pos, stride: striding ? own.lane.length / Math.max(1, own.until - own.from) : 0 };
  }
  expect(loopOf(f).loop, 'the loops were played').toBe(LOOPS);
  return seen;
}

describe('the Skylord at a wall of the map (ENEMIES-bosses.md l.435, l.421)', () => {
  /** The walls of the tests: so far inside the ring's wall, in the kit's own lengths. */
  const cuts = (f: F) => [f.kit.insideL / 2, f.kit.insideL * 2, f.kit.insideL * 3, f.fight.ring!.r / 2];
  /** Where the rider stands: the ring's middle, and places off it (inside every wall of the tests). */
  const riders = (f: F): (P | null)[] => {
    const ring = f.fight.ring!;
    const away = ring.r / 4;
    return [null, at(ring, 0, away), at(ring, Math.PI / 3, away), at(ring, Math.PI * 5 / 4, away)];
  };

  it('on the ground its middle is inside the map\'s walls, and its perch is the kit\'s length inside the nearer wall along its lane, the ring\'s or the map\'s', () => {
    let byMapWall = 0;
    let perches = 0;
    let ground = 0;
    let short = 0;
    for (const strong of [false, true]) {
      for (const sides of ['east', 'all'] as const) {
        for (let c = 0; c < cuts(fixture(strong)).length; c++) {
          for (let r = 0; r < riders(fixture(strong)).length; r++) {
            const f = fixture(strong);
            const cut = cuts(f)[c]!;
            const seen = play(f, walled(f, cut, sides), riders(f)[r]!);
            const what = `${strong ? 'stronger' : 'plain'}, a wall ${cut} L inside the ring's on ${sides === 'all' ? 'all four sides' : 'the east'}, rider ${r}`;
            expect(seen.ground, `${what}: it stood on the ground`).toBeGreaterThan(0);
            expect(seen.farthest, `${what}: its middle beyond a wall of the map while on the ground`).toBeLessThanOrEqual(EPS);
            expect(seen.step, `${what}: it lands where the dive left it`).toBeLessThanOrEqual(EPS);
            byMapWall += seen.byMapWall;
            perches += seen.perches;
            ground += seen.ground;
            short += seen.short;
          }
        }
      }
    }
    // The test asked what it says: perches at a wall of the map were played, and perches at the ring's wall.
    expect(byMapWall).toBeGreaterThan(0);
    expect(perches - byMapWall).toBeGreaterThan(0);
    console.log(`THE SKYLORD AT A MAP WALL: ${perches} perches, ${byMapWall} of them at a wall of the map, ${short} on a lane too short; ${ground} ticks on the ground`);
  });

  it('aloft and out of the view its middle is inside the map\'s walls on every tick, and a dive begins the kit\'s length inside the nearer wall at its lane\'s near end (BUILD-37 9 (b); BALANCE-feel.md l.332)', () => {
    let aloft = 0;
    let dives = 0;
    let fromBeyond = 0;
    for (const strong of [false, true]) {
      for (const sides of ['east', 'all'] as const) {
        for (let c = 0; c < cuts(fixture(strong)).length; c++) {
          for (let r = 0; r < riders(fixture(strong)).length; r++) {
            const f = fixture(strong);
            const cut = cuts(f)[c]!;
            const seen = play(f, walled(f, cut, sides), riders(f)[r]!);
            const what = `${strong ? 'stronger' : 'plain'}, a wall ${cut} L inside the ring's on ${sides === 'all' ? 'all four sides' : 'the east'}, rider ${r}`;
            expect(seen.aloft, `${what}: it was off the ground`).toBeGreaterThan(0);
            expect(seen.farthestAloft, `${what}: its middle beyond a wall of the map while off the ground`).toBeLessThanOrEqual(EPS);
            expect(seen.flight, `${what}: it flew to the ring's wall`).toBeGreaterThan(0);
            expect(seen.bend, `${what}: its flight to the ring's wall bends`).toBeLessThanOrEqual(EPS * 1000);
            aloft += seen.aloft;
            dives += seen.dives;
            fromBeyond += seen.fromBeyond;
          }
        }
      }
    }
    // The test asked what it says: dives were played whose lane begins beyond a wall of the map.
    expect(fromBeyond).toBeGreaterThan(0);
    expect(dives - fromBeyond).toBeGreaterThan(0);
    console.log(`THE SKYLORD ALOFT AT A MAP WALL: ${aloft} ticks off the ground; ${dives} dives, ${fromBeyond} of them on a lane that begins beyond a wall of the map`);
  });

  it('its body\'s circle is inside the map\'s walls on every tick, on the ground and off it: a body is held by its circle (the manager\'s BUILD-55 point 3)', () => {
    let touched = 0;
    let plays = 0;
    let held = 0;
    for (const strong of [false, true]) {
      for (const sides of ['east', 'all'] as const) {
        for (let c = 0; c < cuts(fixture(strong)).length; c++) {
          for (let r = 0; r < riders(fixture(strong)).length; r++) {
            const f = fixture(strong);
            const cut = cuts(f)[c]!;
            const seen = play(f, walled(f, cut, sides), riders(f)[r]!);
            const what = `${strong ? 'stronger' : 'plain'}, a wall ${cut} L inside the ring's on ${sides === 'all' ? 'all four sides' : 'the east'}, rider ${r}`;
            expect(seen.farthest + f.body.radius, `${what}: its circle beyond a wall of the map while on the ground`).toBeLessThanOrEqual(EPS);
            expect(seen.farthestAloft + f.body.radius, `${what}: its circle beyond a wall of the map while off the ground`).toBeLessThanOrEqual(EPS);
            expect(seen.step, `${what}: it lands where the dive left it`).toBeLessThanOrEqual(EPS);
            plays += 1;
            held += seen.held;
            // It came to a wall: its circle touched one on some tick.
            if (Math.max(seen.farthest, seen.farthestAloft) + f.body.radius >= -EPS) touched += 1;
          }
        }
      }
    }
    // The test asked what it says: in plays of it the circle stood against a wall of the map.
    expect(touched).toBeGreaterThan(0);
    // And a perch or a dive's start was held off its lane's own place by it.
    expect(held).toBeGreaterThan(0);
    console.log(`THE SKYLORD'S CIRCLE AT A MAP WALL: ${plays} plays, in ${touched} of them its circle touched a wall of the map; ${held} perches and dives' starts held against one`);
  }, FILE_MS);

  it('a ring whose middle lies beyond a wall of the map: it lands for its opening at the place inside the walls nearest the middle, and the play goes on', () => {
    for (const strong of [false, true]) {
      const f = fixture(strong);
      const ring = f.fight.ring!;
      // The east wall stands west of the ring's middle by the kit's length; the rider stands inside it.
      const walls = walled(f, ring.r + f.kit.insideL, 'east');
      const own = skylordOwn(f.fight);
      f.state.field.bounds = walls;
      rideTo(f, at(ring, Math.PI, ring.r / 2));
      let openings = 0;
      let was = '';
      const limit = f.ctx.ticks(f.data.number('level_length_s'));
      for (let i = 0; i < limit && loopOf(f).loop < LOOPS; i++) {
        tick(f);
        expect(beyond(walls, f.body.pos), `tick ${i}: its middle`).toBeLessThanOrEqual(EPS);
        if (own.phase === 'opening' && was !== 'opening') {
          openings += 1;
          expect(f.body.pos.x, 'its circle against the wall').toBeCloseTo(walls.x1! - f.body.radius, 9);
          expect(f.body.pos.y).toBeCloseTo(ring.y, 9);
        }
        was = own.phase;
      }
      // The play went on: it landed, opened, and began its loop again.
      expect(loopOf(f).loop, 'the loops were played').toBe(LOOPS);
      expect(openings).toBeGreaterThan(0);
    }
  });

  for (const door of ['before', 'staggers'] as const) {
   it(`a stand a land's signature asks (${door}) at a place beyond a wall of the map is taken at the place inside the walls nearest it, and the play goes on`, () => {
    for (const strong of [false, true]) {
      const seams: SkylordSeams = {};
      const f: F = roleFixture((frame) => skylord(frame, [{ land: fightOf('Skylord', strong).land, role: 'Skylord', name: 'a test', key: 'test', seams }]), 'Skylord', strong);
      f.answer = () => true;
      const ring = f.fight.ring!;
      const walls = walled(f, f.kit.insideL * 2, 'east');
      f.state.field.bounds = walls;
      // The place asked: on the ring's wall, beyond the map's east wall. Asked once.
      const asked = at(ring, 0, ring.r - f.body.radius);
      expect(beyond(walls, asked)).toBeGreaterThan(0);
      let asks = 0;
      const own = skylordOwn(f.fight);
      if (door === 'before') {
        seams.before = () => {
          asks += 1;
          return asks === 1 ? { at: asked, openS: f.kit.perchS } : null;
        };
      } else {
        // A stagger, once, as it rests in the air.
        seams.staggers = () => {
          if (asks > 0 || own.phase !== 'rest') return null;
          asks += 1;
          return { at: asked, openS: f.kit.perchS };
        };
      }
      let stood = 0;
      const limit = f.ctx.ticks(f.data.number('level_length_s'));
      for (let i = 0; i < limit && loopOf(f).loop < 1; i++) {
        tick(f);
        expect(beyond(walls, f.body.pos), `tick ${i}: its middle`).toBeLessThanOrEqual(EPS);
        if (own.phase === 'beat' && own.inter?.part === 'stand') {
          stood += 1;
          expect(f.body.pos.x, 'its circle against the wall').toBeCloseTo(walls.x1! - f.body.radius, 9);
          expect(f.body.pos.y).toBeCloseTo(asked.y, 9);
        }
      }
      // It came to the stand and stood it out; the loop went on to its end.
      expect(asks).toBeGreaterThan(0);
      expect(stood).toBeGreaterThan(0);
      expect(loopOf(f).loop, 'the loop was played').toBe(1);
    }
   });
  }

  it('a lane whose part inside the map\'s walls is too short for the kit\'s length from both ends: the perch is that part\'s middle, inside the walls', () => {
    let short = 0;
    for (const strong of [false, true]) {
      const f = fixture(strong);
      // Walls so near the ring's middle that no lane has twice the kit's length between them.
      const seen = play(f, walled(f, f.fight.ring!.r - f.kit.insideL / 2, 'all'), null);
      expect(seen.farthest).toBeLessThanOrEqual(EPS);
      expect(seen.farthestAloft, 'off the ground').toBeLessThanOrEqual(EPS);
      expect(seen.step).toBeLessThanOrEqual(EPS);
      expect(seen.short).toBe(seen.perches);
      short += seen.short;
    }
    expect(short).toBeGreaterThan(0);
  });

  it('where no wall of the map cuts a lane the play is the play of the open field, place for place', () => {
    for (const strong of [false, true]) {
      const open = play(fixture(strong), null, null);
      const f = fixture(strong);
      const ring = f.fight.ring!;
      // Walls that stand clear of the ring on every side.
      const far = ring.r * 2;
      const walls = play(f, { x0: ring.x - far, x1: ring.x + far, y0: ring.y - far, y1: ring.y + far }, null);
      expect(walls.places).toEqual(open.places);
      expect(walls.perches).toBeGreaterThan(0);
      expect(walls.byMapWall).toBe(0);
    }
  });

  it('the Great Roc cries and blows its downdraft from inside the map\'s walls: its middle and its chest', () => {
    let blown = 0;
    for (const strong of [false, true]) {
      for (const share of [2, 3]) {
        const f = fixture(strong, true);
        const walls = walled(f, f.kit.insideL * share, 'all');
        f.state.field.bounds = walls;
        const own = skylordOwn(f.fight);
        let was = '';
        const limit = f.ctx.ticks(f.data.number('level_length_s'));
        for (let i = 0; i < limit && loopOf(f).loop < LOOPS; i++) {
          tick(f);
          const now = `${own.phase}/${own.attack}`;
          if (now !== was && own.attack === 'call') {
            expect(beyond(walls, f.body.pos), `${now}: its middle`).toBeLessThanOrEqual(EPS);
          }
          if (now !== was && own.phase === 'beat' && own.attack === BUCK_THE_DOWNDRAFT) {
            blown += 1;
            const d = downdraftOwn(f.fight);
            expect(beyond(walls, f.body.pos), 'the downdraft\'s first tick: its middle').toBeLessThanOrEqual(EPS);
            expect(beyond(walls, { x: d.x, y: d.y }), 'the downdraft\'s first tick: its chest').toBeLessThanOrEqual(EPS);
          }
          was = now;
        }
      }
    }
    expect(blown).toBeGreaterThan(0);
  });
});
