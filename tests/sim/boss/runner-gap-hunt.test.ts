// THE HUNT WITH THE DRAWN GAP (the manager's BUILD-57, point 1 (d), work/manager/BUILD-57.md l.11: "MEASURED as
// rule 9 of addendum 007, one line each when they exist: the locks of a Runner's ring that find no such spot,
// by field shape; and the hunt run again with the drawn gap: the rides in which any part of the Runner is
// outside the gap as it passes the wall (0 wanted wherever a spot exists)"; the lead's order of Dec 4, 2026,
// 6:52 PM MT).
//
// What stands behind it: point 1 (c), l.10: "A RUNNER'S RING IS NOT LOCKED WHERE A SOLID MAKES THE RUNNER LEAVE
// OUTSIDE THE DRAWN GAP OF A GATE. The ring slides as rule 2 of addendum 007 slides it from a pocket (the props
// stay, the knight is never moved); where no spot in the slide's reach is free, rule 4's way stands". The lock
// is the boss agent's (src/sim/boss/index.ts, ringSpot with the gates of ringGates); the ride for the gate is
// this role's (runner.ts; ENEMIES-bosses.md l.542 "the Runner rides for it at Run", l.543 "it rides through
// the gate and is gone").
//
// THE HUNT, three times:
// - ABOUT THE GATE (the hunt of Dec 4, 2026, 10:22 AM MT run again, work/reports/boss_roles_builder.md: a prop
//   of each class at the wall beside a gate, a long one at every turn, its edge from half way_out_clear_L off
//   the wall to two bodies and more, along the wall across all that a prop and the body cover): the places
//   where a prop stood in a Runner's way out. The ring is put where the lock's own law puts it.
// - ON MADE GROUND: one solid prop of each class the field lays (a small and a medium round one, a long one at
//   every sixteenth of a turn) at every place of a lattice round a knight. The ring is put where the lock's
//   own law puts it. Then the Runner leaves by each of its two gates, from several places of the ring.
// - ON THE LEVELS' OWN FIELDS: every level of the data that holds a Runner's fight, the field's own props and
//   the map's own walls, a knight at every place of a lattice (the lattice of tests/sim/boss/runner-ring.test.ts,
//   THE SWEEP). The ring by the lock's own law; the Runner leaves by each gate.
// Neither rides a whole fight: THE TEST'S HAND puts the Runner in its ring with its escape time run out. The
// whole fights on the real loop, with the same reading at the wall, are THE RIDES of runner-ring.test.ts.
//
// WHAT IS READ at each lock, by the test's own way and not by the lock's answer: is a gate OPEN, which is to
// say its own place (its point on the wall drawn in by the Runner's body) is clear of every prop and inside
// the map's walls by the body, and a body in the ring can come to it (read only where a ride ended elsewhere:
// a grid of the ring's ground, its free places joined to the ride's start by free neighbours). And on each
// ride: is the Runner through within THE BOUND (the ring's whole wall once at Run, as in
// tests/sim/boss/runner-gate-prop.test.ts), and how far from the gate's own place it stood as it passed the
// wall. With half the drawn gap `halfGapL` (the frame's word, ringGates: a stand-in until its painter names
// the width) a part of its body is outside the gap where that is more than halfGapL less its body.
// And at a lock with a gate left shut: does A SPOT EXIST, a spot of the test's own grid over the slide's reach
// with no pocket and both gates open. And at each such lock (the lead's ask of Dec 4, 2026, 8:22 PM MT): ONE
// GATE IS OPEN (both shut is a fault), and THE KNIGHT'S OWN BODY COMES TO AN OPEN GATE'S PLACE from where he
// stands (a fault where it comes to none), by the test's own search; the whole hunt names each such lock where
// the ring lies whole inside the map's walls.
// And at every lock THE ROLE'S OWN CHOICE (the lead's ruling of Dec 4, 2026, 10:11 PM MT: "where the gate
// farthest from the knight lies beyond a wall of the map, or a solid stands on its place (the Bridges 77),
// THE OTHER GATE UNBARS, the edge marker points to it and the Runner rides for it"): one ride more with the
// ground laid before its escape time runs out and the knight where he stands at the lock; the gate that
// unbars is the role's own. Held: it is the farthest where that one is open, the other where the farthest is
// shut and the other open; and through an open gate no part of the Runner is outside the gap.
// TURNED by the lead's br168 of Dec 10, 2026, 5:43 AM MT (the ring against the lower wall of LA1.6, its lower
// gate unbarred, the Runner gone at the stone): a gate that is open and BLIND, with no room behind it for the
// Runner's whole body beyond the ring's band (runner.ts, runnerGateBlind; the word itself is held to its
// bound in runner-gate-blind.test.ts), gives way to an open one that is not blind. So the nearer gate with
// the farthest open is a fault only where the farthest is not blind or the nearer one is blind too; and a
// blind gate unbarred with the other one open and not blind is a fault. Both are counted in the line.
//
// WHAT IS HELD (l.11: "0 wanted wherever a spot exists"):
// - every ride is through within THE BOUND and lies over no prop and through no wall on any tick;
// - to a gate that is open, no part of the Runner is outside the gap as it passes the wall;
// - at a lock where a spot exists, no part of the Runner is outside the gap as it passes the wall;
// - at a lock with a gate left shut one gate is open, and the knight's own body comes to an open gate's place.
// Where the lock left a gate shut and the grid finds no spot either (rule 4's way stands, l.10), the rides
// are counted and printed.
// A START IN A ROOM: THE TEST'S HAND may put the Runner into a room of the ring no way leads out of (a long
// prop along the wall elsewhere than at a gate, each end nearer the wall than the Runner is wide), where
// the ring's middle comes to the gate and the start does not. Such a ride is no ride for the gate: it is
// counted and printed apart, and nothing is held of it.
// THE PLACES THE WHOLE HUNT FOUND (Dec 4, 2026, 7:32 PM MT, RUNNER_HUNT=all, 9 faults in 909,768 rides, all on
// the Open Field): the suite's share rides them too, by name.
//
// The lines are printed (RUNNER GAP HUNT ...). The sizes: the suite hunts a share; the whole hunt runs with
// RUNNER_HUNT=all in the environment (`RUNNER_HUNT=all npx vitest run tests/sim/boss/runner-gap-hunt.test.ts`).
// Every length of the game is read by its name from the data.
import { describe, expect, it } from 'vitest';
import { TAU } from '../../../src/core/math';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId, State, Vec } from '../../../src/sim/index';
import { solidCapsule, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Bounds, Solid, SolidShape } from '../../../src/sim/contract/index';
import { levels, proseNumber } from '../../../src/data/index';
import { longSize } from '../../../src/sim/field/solids';
import { WALLED_COURTYARD, mapShape, wallsOf } from '../../../src/sim/field/maps';
import { ringGates, ringSpot } from '../../../src/sim/boss/index';
import type { RingGround } from '../../../src/sim/boss/index';
import { footingOf, freeSpot, noRound } from '../../../src/sim/boss/role';
import { runner, runnerGateBlind, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<RunnerKit>;

const data = buildData();

/** The test's own choices, no numbers of the game. */
const ALL = process.env['RUNNER_HUNT'] === 'all';
/**
 * THE TIME LIMITS, in milliseconds: named numbers of the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM
 * MT). Each hunt rides the role's own move many thousands of times; a whole run on two cores has made a file
 * many times slower.
 */
const GATE_MS = ALL ? 3_600_000 : 600_000;
const MADE_MS = ALL ? 3_600_000 : 600_000;
const FIELDS_MS = ALL ? 3_600_000 : 600_000;
/** ON MADE GROUND: the lattice of a prop's places round the knight (rings of this many, this many round each), and the turns of a long prop over half a turn. */
const MADE_RINGS = ALL ? 36 : 12;
const MADE_ROUND = ALL ? 48 : 16;
const LONG_TURNS = ALL ? 8 : 4;
/** ABOUT THE GATE: the places each way along the wall from the gate, and the rooms between way_out_clear_L and two bodies and a half. */
const GATE_PLACES = ALL ? 30 : 6;
const GATE_ROOMS = ALL ? 8 : 2;
/** ON THE LEVELS' FIELDS: half the side of the lattice on an open way, its step there, and its step across a walled way (runner-ring.test.ts, THE SWEEP). */
const SWEEP_HALF_L = 50;
const SWEEP_STEP_L = ALL ? 2 : 10;
const SWEEP_WALLED_STEP_L = ALL ? 1 / 2 : 3;
/** How finely the grid that looks for a free spot of its own is laid, in body radii of the Runner. */
const GRID_STEP_BODIES = 1 / 2;
/**
 * THE PLACES THE WHOLE HUNT FOUND: a level and a knight's place on it, the test's own. At the first and the
 * last the ring's slide ends where a gate's own place touches a long prop that lies along the wall just
 * inside it (THE WEDGE): the way to the gate is along the prop's own edge. At all four a long prop along the
 * wall elsewhere shuts a room off (A START IN A ROOM).
 */
const FOUND: readonly (readonly [string, number, number])[] = [
  ['LA1.7', 42, -38],
  ['LA4.2', -44, -14],
  ['LA4.2', -16, 46],
  ['LA4.2', 0, 22],
];
/**
 * A PLACE THE RIDERS' BUILDER FOUND (its mails of Dec 4, 2026, 8:03 PM and 8:29 PM MT; seed 88, every level of
 * the Walled Courtyard): the knight by the map's wall, the ring over that wall at the reach of his body, and
 * the yard's own pillar on the bottom gate's place. The lattice does not hold it: every level of that map
 * rides it by name, from every start of the whole hunt, and says what it finds there.
 */
const TOLD: readonly (readonly [number, number])[] = [[17.263, -0.763]];
/** No measures of the game: the rounding two bodies that touch may differ by, and what counts as no slide. */
const TOUCH = 1e-9;
const EDGE = 1e-6;

const R = data.number('boss_arena_radius_runner_L');
const BAND = proseNumber('boss_arena_band_L');
const CLEAR = data.number('way_out_clear_L');
const KEEP = data.number('boss_arena_slide_keep_inside_L');
const RIDER_R = data.number('rider_body_radius_L');

const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const own = (f: F) => runnerOwn(f.fight);
const f3 = (n: number): string => n.toFixed(3);

/** The two gates: -1 the top (the top of the screen is where y is least), +1 the bottom. */
const GATES = [-1, 1] as const;
type Gate = (typeof GATES)[number];
const nameOf = (gate: Gate) => (gate < 0 ? 'top' : 'bottom');

/** A gate's own place: its point on the wall drawn in by the body (runner.ts, the place its ride heads for on bare ground). */
function gatePlace(ring: Vec, gate: Gate, bodyR: number): Vec {
  return { x: ring.x, y: ring.y + gate * (R - bodyR) };
}

function wallGap(b: Bounds | null, r: number, at: Vec): number {
  if (b === null) return Infinity;
  return Math.min(
    b.x0 === null ? Infinity : at.x - r - b.x0,
    b.x1 === null ? Infinity : b.x1 - r - at.x,
    b.y0 === null ? Infinity : at.y - r - b.y0,
    b.y1 === null ? Infinity : b.y1 - r - at.y,
  );
}

/**
 * A solid the lock stands the ring clear of and a body rides round: every one that is not the map's own wall
 * or gate (src/sim/boss/index.ts, ringSpot's own word; the map's walls are read from its bounds here). The
 * yard's pillars are among them.
 */
function isProp(s: Solid): boolean {
  return s.class !== 'wall' && s.class !== 'gate';
}

/** Is this a place a body of radius `r` can stand on: clear of every prop and inside the map's walls. */
function clearAt(props: readonly Solid[], bounds: Bounds | null, at: Vec, r: number, slack = TOUCH): boolean {
  if (wallGap(bounds, r, at) < -slack) return false;
  for (const s of props) if (solidGap(s.shape, at.x, at.y, r) < -slack) return false;
  return true;
}

function ends(shape: SolidShape): { x: number; y: number; r: number }[] {
  if (shape.kind === 'circle') return [{ x: shape.x, y: shape.y, r: shape.r }];
  return [
    { x: shape.x - shape.hx, y: shape.y - shape.hy, r: shape.r },
    { x: shape.x + shape.hx, y: shape.y + shape.hy, r: shape.r },
  ];
}

/** The props that make a pocket at the wall of a ring round `c` (addendum 007, rule 2's two cases), counted by the test. */
function pocketsAt(props: readonly Solid[], c: Vec): number {
  return pocketProps(props, c).length;
}

/** Those props themselves. */
function pocketProps(props: readonly Solid[], c: Vec): Solid[] {
  return props.filter((s) => {
    if (solidGap(s.shape, c.x, c.y) >= R - EDGE) return false;
    let reach = 0;
    for (const e of ends(s.shape)) reach = Math.max(reach, far(e, c) + e.r);
    return reach > R - CLEAR + EDGE;
  });
}

/** A solid, named: its class, its number on the field and its middle. */
const propName = (s: Solid): string => `a ${s.class} solid (id ${s.id}) with its middle at (${f3(s.shape.x)}, ${f3(s.shape.y)})`;

/** THE BOUND in ticks: the ring's whole wall once at Run (runner-gate-prop.test.ts). */
const bound = (f: F) => f.ctx.ticks((TAU * R) / f.kit.runLs);

/** One ride for a gate, read. */
interface Pass {
  /** Through within THE BOUND. */
  through: boolean;
  /** How far from the gate's own place it stood as it passed the wall. */
  off: number;
  ticks: number;
  /** Did its body lie over a prop or through a wall on a tick of the ride. */
  over: boolean;
}

/**
 * THE TEST'S HAND: a Runner in a ring at `ring`, its escape time run out, riding for the gate named from the
 * place nearest `at` that its body can stand on, over the props and inside the walls handed. Null where no
 * such place is free.
 */
function leave(strong: boolean, land: number, ring: Vec, gate: Gate, at: Vec, solids: readonly Solid[], bounds: Bounds | null): { pass: Pass; bodyR: number; from: Vec } | null {
  const f = roleFixture(runner, 'Runner', strong, land);
  const at0 = f.fight.ring!;
  expect(at0.r).toBe(R);
  at0.x = ring.x;
  at0.y = ring.y;
  // The rider stands toward the other gate: the gate farthest from him unbars (ENEMIES-bosses.md l.542).
  rideTo(f, { x: ring.x, y: ring.y - (gate * R) / 2 });
  f.body.pos = { x: ring.x, y: ring.y };
  f.body.prev = { ...f.body.pos };
  tick(f);
  own(f).lived = f.ctx.ticks(f.data.number('runner.escape_s'));
  until(f, () => own(f).phase === 'gate', 'the ride for the gate');
  expect(own(f).gate).toEqual({ x: ring.x, y: ring.y + gate * R });
  f.state.field.solids = [...solids];
  if (bounds !== null) f.state.field.bounds = bounds;
  const props = solids.filter(isProp);
  const bodyR = f.body.radius;
  const from = freeSpot(footingOf(f.state), at0, bodyR, at);
  if (!clearAt(props, bounds, from, bodyR) || far(from, ring) > R - bodyR + TOUCH) return null;
  f.body.pos = { ...from };
  f.body.prev = { ...from };
  own(f).round = noRound();
  const pass: Pass = { through: false, off: Infinity, ticks: 0, over: false };
  const most = bound(f);
  while (!own(f).escaped && pass.ticks <= most) {
    pass.ticks += 1;
    tick(f);
    if (!clearAt(props, bounds, f.body.pos, bodyR) || far(f.body.pos, ring) > R - bodyR + TOUCH) pass.over = true;
  }
  pass.through = own(f).escaped;
  pass.off = far(f.body.pos, gatePlace(ring, gate, bodyR));
  return { pass, bodyR, from };
}

/**
 * THE ROLE'S OWN CHOICE: a Runner in a ring at `ring` over the props and inside the walls handed, the knight
 * at `knight`, the ground laid before its escape time runs out. It starts on the nearest free place to the
 * ring's middle; the time is run out, and the gate that unbars is the role's own. Then it is ridden through.
 * Null where no place is free.
 */
function chooses(strong: boolean, land: number, ring: Vec, knight: Vec, solids: readonly Solid[], bounds: Bounds | null): { gate: Gate; pass: Pass; blind: boolean[] } | null {
  const f = roleFixture(runner, 'Runner', strong, land);
  const at0 = f.fight.ring!;
  at0.x = ring.x;
  at0.y = ring.y;
  rideTo(f, knight);
  f.state.field.solids = [...solids];
  if (bounds !== null) f.state.field.bounds = bounds;
  const props = solids.filter(isProp);
  const bodyR = f.body.radius;
  const from = freeSpot(footingOf(f.state), at0, bodyR, ring);
  if (!clearAt(props, bounds, from, bodyR) || far(from, ring) > R - bodyR + TOUCH) return null;
  f.body.pos = { ...from };
  f.body.prev = { ...from };
  own(f).round = noRound();
  own(f).lived = f.ctx.ticks(f.data.number('runner.escape_s'));
  until(f, () => own(f).phase === 'gate', 'the ride for the gate');
  const gate: Gate = own(f).gate!.y < ring.y ? -1 : 1;
  // Is each gate blind on this ground (the role's own word, asked as the role asks it: of the ground at the tick it turns).
  const blind = GATES.map((g) => runnerGateBlind(footingOf(f.state), at0, bodyR, BAND, { x: ring.x, y: ring.y + g * R }));
  // The contract's word of the ring's gates, which the edge marker reads, names the same one (the top first).
  expect(at0.gates!.map((g) => g.open)).toEqual([gate < 0, gate > 0]);
  const pass: Pass = { through: false, off: Infinity, ticks: 0, over: false };
  const most = bound(f);
  while (!own(f).escaped && pass.ticks <= most) {
    pass.ticks += 1;
    tick(f);
    if (!clearAt(props, bounds, f.body.pos, bodyR) || far(f.body.pos, ring) > R - bodyR + TOUCH) pass.over = true;
  }
  pass.through = own(f).escaped;
  pass.off = far(f.body.pos, gatePlace(ring, gate, bodyR));
  return { gate, pass, blind };
}

/** The places of a ring a ride starts from: its middle, either side of it, and the wall's own places a sixth of a turn to either side of the gate. */
function startsOf(ring: Vec, gate: Gate, bodyR: number, whole: boolean): Vec[] {
  const out: Vec[] = [
    { x: ring.x, y: ring.y },
    { x: ring.x - R / 2, y: ring.y + (gate * R) / 3 },
    { x: ring.x + R / 2, y: ring.y + (gate * R) / 3 },
  ];
  if (whole) {
    for (const side of [-1, 1]) {
      const turn = (side * TAU) / 6;
      out.push({ x: ring.x + Math.sin(turn) * (R - bodyR), y: ring.y + gate * Math.cos(turn) * (R - bodyR) });
    }
    out.push({ x: ring.x, y: ring.y - gate * (R - bodyR) });
  }
  return out;
}

/** What a hunt counts, by a name (a prop's class, a field's shape). */
interface Tally {
  locks: number;
  slid: number;
  /** The locks with a gate left shut: by a prop or a map's wall on its place, by a room no way leads into; and of them all, those where the test's own grid finds a spot. */
  shutLocks: number;
  /** Of them, the locks with both gates shut. */
  bothLocks: number;
  roomLocks: number;
  spotLocks: number;
  pocketLocks: number;
  /** Of the locks with a gate left shut: those where the ring lies whole inside the map's walls at the outer edge of its band (every one on a map with no wall), and those where the knight's own body comes to an open gate's place from where he stands at the lock. */
  insideLocks: number;
  knightOut: number;
  /** The locks with a gate left shut and the ring whole inside the map's walls, each named. */
  named: string[];
  /** The last lock hunted, said so if a gate was left shut at it; null if none was. */
  last: string | null;
  rides: number;
  openRides: number;
  shutRides: number;
  /** The rides with a part of the body outside the gap as it passed the wall: to an open gate (0 wanted), to a shut one, and of those last the ones at a lock where a spot exists (0 wanted). */
  outsideOpen: number;
  outsideShut: number;
  outsideSpot: number;
  /** The rides that began in a room the ring's middle cannot come to, and how far from the gate's own place the farthest was through. */
  roomStarts: number;
  farthestRoom: number;
  stands: number;
  over: number;
  farthestOpen: number;
  farthestShut: number;
  longest: number;
  /**
   * THE ROLE'S OWN CHOICE: the rides in which the gate that unbarred was the role's own; those where it was
   * the nearer one to the knight; those where it unbarred a shut gate with the other one open (0 wanted);
   * those where it took the nearer one with the farthest open and not blind, or with both blind (0 wanted);
   * those where the nearer one unbarred for the farthest, open, was blind and the nearer one was not (br168);
   * those where a blind gate unbarred with the other one open and not blind (0 wanted); those through an open
   * gate with a part of the body outside the gap (0 wanted); and how far from the gate's own place the
   * farthest was through.
   */
  chosen: number;
  chosenNearer: number;
  chosenShut: number;
  chosenAstray: number;
  chosenAside: number;
  chosenBlind: number;
  chosenOutside: number;
  farthestChosen: number;
  faults: string[];
}

const tally = (): Tally => ({ locks: 0, slid: 0, shutLocks: 0, bothLocks: 0, roomLocks: 0, spotLocks: 0, pocketLocks: 0, insideLocks: 0, knightOut: 0, named: [], last: null, rides: 0, openRides: 0, shutRides: 0, outsideOpen: 0, outsideShut: 0, outsideSpot: 0, roomStarts: 0, farthestRoom: 0, stands: 0, over: 0, farthestOpen: 0, farthestShut: 0, longest: 0, chosen: 0, chosenNearer: 0, chosenShut: 0, chosenAstray: 0, chosenAside: 0, chosenBlind: 0, chosenOutside: 0, farthestChosen: 0, faults: [] });

function lineOf(what: string, name: string, t: Tally, halfGapL: number): string {
  return `RUNNER GAP HUNT ${what}, ${name}: ${t.locks} locks, the ring slides at ${t.slid}; a gate is left shut at ${t.shutLocks} (both gates at ${t.bothLocks} of them; at ${t.roomLocks} of them by a room no way leads into; the test's grid finds a free spot in reach at ${t.spotLocks} of them), a pocket is left at ${t.pocketLocks}`
    + `; of the ${t.shutLocks} with a gate shut the ring lies whole inside the map's walls at ${t.insideLocks}, and the knight's own body comes to an open gate's place from where he stands at ${t.knightOut} (all wanted)`
    + `; ${t.rides} rides for a gate, ${t.openRides} to an open gate and ${t.shutRides} to a shut one; not through within the bound: ${t.stands}; over a prop or through a wall on a tick: ${t.over}`
    + `; with half the drawn gap ${f3(halfGapL)} L, a part of the Runner is outside the gap as it passes the wall in ${t.outsideOpen} of the ${t.openRides} rides to an open gate (0 wanted), ${f3(t.farthestOpen)} L from the gate's own place at the most`
    + `, and in ${t.outsideShut} of the ${t.shutRides} to a shut one, ${f3(t.farthestShut)} L at the most, ${t.outsideSpot} of them where a spot exists (0 wanted)`
    + `; ${t.roomStarts} more rides began in a room the ring's middle cannot come to and were through there, ${f3(t.farthestRoom)} L from the gate's own place at the most (not held); the longest ride ${t.longest} ticks`
    + `; THE ROLE'S OWN CHOICE, the knight where he stands at the lock: ${t.chosen} rides, the nearer gate unbarred at ${t.chosenNearer}; a shut gate unbarred with the other one open at ${t.chosenShut} (0 wanted); the nearer one with the farthest open and not blind, or both blind, at ${t.chosenAstray} (0 wanted); the nearer one for the farthest, open, is blind and the nearer is not at ${t.chosenAside}; a blind gate unbarred with the other one open and not blind at ${t.chosenBlind} (0 wanted); through an open gate a part of the Runner is outside the gap at ${t.chosenOutside} (0 wanted), ${f3(t.farthestChosen)} L from the gate's own place at the most`;
}

/**
 * Can a body that stands on `from` come to `to`, by search (the test's own way, not the role's): a grid of the
 * ring's ground, its free places joined to `from`'s by free neighbours; true where one of them lies within a
 * step of `to`. A way narrower than the grid is not found by it. `spread` takes the grid's places a step or
 * more farther round `from` as its own too (a body that stands at the very reach of the ring's wall).
 */
function comesTo(props: readonly Solid[], bounds: Bounds | null, ring: Vec, bodyR: number, from: Vec, to: Vec, spread = 0): boolean {
  const step = bodyR / 8;
  const side = Math.ceil((R + R) / step) + 1;
  const place = (i: number, k: number): Vec => ({ x: ring.x - R + i * step, y: ring.y - R + k * step });
  const state = new Uint8Array(side * side);
  const isFree = (i: number, k: number): boolean => {
    if (i < 0 || k < 0 || i >= side || k >= side) return false;
    const at = i * side + k;
    if (state[at] === 0) {
      const p = place(i, k);
      state[at] = far(p, ring) <= R - bodyR && clearAt(props, bounds, p, bodyR, 0) ? 1 : 3;
    }
    return state[at] === 1;
  };
  const queue: number[] = [];
  const i0 = Math.floor((from.x - (ring.x - R)) / step);
  const k0 = Math.floor((from.y - (ring.y - R)) / step);
  for (let i = i0 - spread; i <= i0 + 1 + spread; i += 1) {
    for (let k = k0 - spread; k <= k0 + 1 + spread; k += 1) {
      if (isFree(i, k)) {
        state[i * side + k] = 2;
        queue.push(i * side + k);
      }
    }
  }
  while (queue.length > 0) {
    const at = queue.pop()!;
    const i = Math.floor(at / side);
    const k = at - i * side;
    if (far(place(i, k), to) <= step + step) return true;
    for (const [a, b] of [[i + 1, k], [i - 1, k], [i, k + 1], [i, k - 1]] as [number, number][]) {
      if (isFree(a, b)) {
        state[a * side + b] = 2;
        queue.push(a * side + b);
      }
    }
  }
  return false;
}

/**
 * A SPOT OF THE TEST'S OWN FINDING: a grid over the slide's reach round the knight, a spot of it taken where
 * the ring has no pocket, both gates' places are clear and a body at the ring's middle can come to both, and
 * (on a walled map) the ring lies whole inside the walls at the outer edge of its band (addendum 007, rule
 * 5). The first such spot, or null. A spot narrower than the grid is not found by it.
 */
function gridFinds(props: readonly Solid[], bounds: Bounds | null, knight: Vec, bodyR: number): Vec | null {
  const step = bodyR * GRID_STEP_BODIES;
  const reach = R - KEEP;
  for (let x = knight.x - reach; x <= knight.x + reach; x += step) {
    for (let y = knight.y - reach; y <= knight.y + reach; y += step) {
      const c = { x, y };
      if (far(c, knight) > reach) continue;
      if (bounds !== null && wallGap(bounds, R + BAND, c) < 0) continue;
      if (pocketsAt(props, c) > 0) continue;
      if (!GATES.every((gate) => clearAt(props, bounds, gatePlace(c, gate, bodyR), bodyR, 0))) continue;
      if (!clearAt(props, bounds, c, bodyR, 0)) continue;
      if (GATES.every((gate) => comesTo(props, bounds, c, bodyR, c, gatePlace(c, gate, bodyR)))) return c;
    }
  }
  return null;
}

/** One lock hunted: the ring where the lock's law puts it, and the rides by both gates. */
function hunt(t: Tally, strong: boolean, land: number, knight: Vec, spot: Vec, solids: readonly Solid[], bounds: Bounds | null, halfGapL: number, bodyR: number, where: string, whole = ALL): void {
  const props = solids.filter(isProp);
  t.locks += 1;
  if (far(spot, knight) > EDGE) t.slid += 1;
  // Rule 5, kept always: the knight's whole body is inside the wall.
  expect(R - far(spot, knight), `${where}: the knight's whole body inside the wall`).toBeGreaterThanOrEqual(RIDER_R - EDGE);
  if (pocketsAt(props, spot) > 0) t.pocketLocks += 1;
  const room = halfGapL - bodyR;
  /** Each gate: is its place clear; is it shut by a room no way leads into; the rides for it. */
  const clear = GATES.map((gate) => clearAt(props, bounds, gatePlace(spot, gate, bodyR), bodyR));
  const shutIn = GATES.map(() => false);
  const rode: { gate: Gate; k: number; off: number; said: string }[] = [];
  GATES.forEach((gate, k) => {
    /** Where a ride from the ring's middle began (the first start), and whether a body there comes to the gate's place: asked once, when a ride ends elsewhere. */
    let middle: Vec | null = null;
    let fromMiddle: boolean | null = null;
    for (const at of startsOf(spot, gate, bodyR, whole)) {
      const ride = leave(strong, land, spot, gate, at, solids, bounds);
      if (ride === null) continue;
      expect(ride.bodyR, where).toBe(bodyR);
      const pass = ride.pass;
      t.rides += 1;
      t.longest = Math.max(t.longest, pass.ticks);
      const said = `${where}; the ${nameOf(gate)} gate, from (${f3(at.x - spot.x)}, ${f3(at.y - spot.y)}) off the ring's middle`;
      if (pass.over) {
        t.over += 1;
        t.faults.push(`${said}: its body lay over a prop or through a wall`);
      }
      if (!pass.through) {
        t.stands += 1;
        t.faults.push(`${said}: not through its gate within the bound`);
        continue;
      }
      if (middle === null) middle = ride.from;
      // It ended elsewhere than on a place that is clear: could it come to the place; and if not, can a body
      // at the ring's middle (then the start was in a room, and the gate is not shut by it).
      if (clear[k] && pass.off > room + EDGE && !comesTo(props, bounds, spot, bodyR, ride.from, gatePlace(spot, gate, bodyR))) {
        if (fromMiddle === null) fromMiddle = ride.from !== middle && comesTo(props, bounds, spot, bodyR, middle, gatePlace(spot, gate, bodyR));
        if (fromMiddle && ride.from !== middle) {
          t.roomStarts += 1;
          t.farthestRoom = Math.max(t.farthestRoom, pass.off);
          continue;
        }
        shutIn[k] = true;
      }
      rode.push({ gate, k, off: pass.off, said });
    }
  });
  const open = GATES.map((_, k) => clear[k]! && !shutIn[k]!);
  const found = open.every((o) => o) ? null : gridFinds(props, bounds, knight, bodyR);
  if (open.some((o) => !o)) t.shutLocks += 1;
  if (open.every((o) => !o)) t.bothLocks += 1;
  if (shutIn.some((o) => o)) t.roomLocks += 1;
  if (found !== null) t.spotLocks += 1;
  if (open.some((o) => !o)) {
    // A GATE LEFT SHUT (the lead's ask of Dec 4, 2026, 8:22 PM MT): is one gate open, and does the knight's own
    // body come to its place from where he stands at the lock, by the test's own search; and the lock named
    // where the ring lies whole inside the map's walls.
    const inside = bounds === null || wallGap(bounds, R + BAND, spot) >= -EDGE;
    if (inside) t.insideLocks += 1;
    const reached = GATES.filter((gate, k) => open[k]! && comesTo(props, bounds, spot, RIDER_R, knight, gatePlace(spot, gate, RIDER_R), 1));
    if (reached.length > 0) t.knightOut += 1;
    if (open.every((o) => !o)) t.faults.push(`${where}: both gates are left shut, no gate is open`);
    else if (reached.length === 0) t.faults.push(`${where}: a gate is left shut and the knight's own body comes to no open gate's place from where he stands`);
    {
      const gatesSaid = GATES.map((gate, k) => {
        if (open[k]) return `the ${nameOf(gate)} gate open${reached.includes(gate) ? ' and the knight\'s body comes to its place' : ''}`;
        const place = gatePlace(spot, gate, bodyR);
        const on = props.filter((s) => solidGap(s.shape, place.x, place.y, bodyR) < -TOUCH).map(propName);
        if (wallGap(bounds, bodyR, place) < -TOUCH) on.push('the map\'s wall');
        return `the ${nameOf(gate)} gate shut${shutIn[k] ? ' by a room no way leads into' : ''}${on.length > 0 ? `, on its place ${on.join(' and ')}` : ''}`;
      });
      const pockets = pocketProps(props, spot).map((s) => `${propName(s)}, its edge ${f3(solidGap(s.shape, knight.x, knight.y) - RIDER_R)} L from the knight's`);
      const line = `${where}, slid ${f3(far(spot, knight))} L, the knight's edge ${f3(R - far(spot, knight) - RIDER_R)} L inside the ring's wall: ${gatesSaid.join('; ')}; ${pockets.length === 0 ? 'no pocket' : `a pocket by ${pockets.join(' and by ')}`}`;
      if (inside) t.named.push(line);
      t.last = line;
    }
  } else {
    t.last = null;
  }
  {
    // THE ROLE'S OWN CHOICE (the lead's ruling of Dec 4, 2026, 10:11 PM MT), the knight where he stands at the lock.
    const ride = chooses(strong, land, spot, knight, solids, bounds);
    if (ride !== null) {
      t.chosen += 1;
      // The farthest gate from the knight, as runner.ts reads it: the bottom where it is the farther, else the top.
      const farthest: Gate = far(knight, { x: spot.x, y: spot.y + R }) > far(knight, { x: spot.x, y: spot.y - R }) ? 1 : -1;
      const k = GATES.indexOf(ride.gate);
      const said = `${where}; THE ROLE'S OWN CHOICE (the ${GATES.map((gate, i) => `${nameOf(gate)} gate ${open[i] ? 'open' : 'shut'}`).join(', the ')}; the ${nameOf(farthest)} one the farthest from the knight): the ${nameOf(ride.gate)} gate unbarred`;
      if (ride.gate !== farthest) t.chosenNearer += 1;
      if (!open[k] && open.some((o) => o)) {
        t.chosenShut += 1;
        t.faults.push(`${said}: a shut gate, with the other one open`);
      }
      const kFar = GATES.indexOf(farthest);
      const kOther = 1 - k;
      if (ride.gate !== farthest && open[kFar]) {
        if (ride.blind[kFar] && !ride.blind[k]) {
          // The farthest is open and blind, the nearer one is not blind: the nearer one unbars (br168).
          t.chosenAside += 1;
        } else {
          t.chosenAstray += 1;
          t.faults.push(`${said}: the nearer one, with the farthest open and ${ride.blind[kFar] ? 'both gates blind' : 'not blind'}`);
        }
      }
      if (open[k] && ride.blind[k] && open[kOther] && !ride.blind[kOther]) {
        t.chosenBlind += 1;
        t.faults.push(`${said}: a blind gate, with the other one open and not blind`);
      }
      if (ride.pass.over) {
        t.over += 1;
        t.faults.push(`${said}: its body lay over a prop or through a wall`);
      }
      if (!ride.pass.through) {
        t.stands += 1;
        t.faults.push(`${said}: not through its gate within the bound`);
      } else if (open[k]) {
        t.farthestChosen = Math.max(t.farthestChosen, ride.pass.off);
        if (ride.pass.off > room + EDGE) {
          t.chosenOutside += 1;
          t.faults.push(`${said}: the gate is open and it passed the wall ${f3(ride.pass.off)} L from the gate's own place`);
        }
      }
    }
  }
  let outsideHere = 0;
  for (const ride of rode) {
    const outside = ride.off > room + EDGE;
    if (open[ride.k]) {
      t.openRides += 1;
      t.farthestOpen = Math.max(t.farthestOpen, ride.off);
      if (outside) {
        t.outsideOpen += 1;
        t.faults.push(`${ride.said}: the gate is open and it passed the wall ${f3(ride.off)} L from the gate's own place`);
      }
    } else {
      t.shutRides += 1;
      t.farthestShut = Math.max(t.farthestShut, ride.off);
      if (outside) {
        t.outsideShut += 1;
        outsideHere += 1;
      }
    }
  }
  if (found !== null && outsideHere > 0) {
    t.outsideSpot += outsideHere;
    t.faults.push(`${where}: a gate is left shut (${GATES.map((gate, k) => `the ${nameOf(gate)} one ${open[k] ? 'open' : shutIn[k] ? 'shut by a room no way leads into' : 'shut on its place'}`).join(', ')}) and a part of the Runner is outside the gap in ${outsideHere} rides, though a spot exists: the test's grid finds (${f3(found.x)}, ${f3(found.y)}) in reach, with no pocket and both gates open`);
  }
}

/** How far a solid's nearest edge is inside the wall of a ring round `c`: found on the wall, a turn at a time. */
function roomOf(c: Vec, shape: SolidShape): number {
  let least = Infinity;
  const steps = 1440;
  for (let i = 0; i < steps; i += 1) {
    const a = (i / steps) * TAU;
    least = Math.min(least, solidGap(shape, c.x + Math.cos(a) * R, c.y + Math.sin(a) * R));
  }
  return least;
}

/** A round prop of a class's radius, `alongL` along the wall from the gate of a ring round `c`, its edge `roomL` from the wall. */
function roundAt(c: Vec, gate: Gate, cls: 'small' | 'medium', roomL: number, alongL: number): Solid {
  const r = data.number(cls === 'small' ? 'prop_small_radius_L' : 'prop_medium_radius_L');
  const d = R - roomL - r;
  const turn = alongL / R;
  return { id: 1, class: cls, shape: solidCircle(c.x + Math.sin(turn) * d, c.y + gate * Math.cos(turn) * d, r) };
}

/** A long prop at `angle` to the wall's line at its place, `alongL` along the wall from the gate, its nearest edge `roomL` from the wall. */
function longAt(c: Vec, gate: Gate, angle: number, roomL: number, alongL: number): Solid {
  const long = longSize();
  const turn = alongL / R;
  const lean = angle - gate * turn;
  let mid: Vec = { x: c.x + Math.sin(turn) * (R - roomL - long.length / 2), y: c.y + gate * Math.cos(turn) * (R - roomL - long.length / 2) };
  let shape: SolidShape = solidCapsule(mid.x, mid.y, long.length, long.depth, lean);
  for (let i = 0; i < 40; i += 1) {
    const room = roomOf(c, shape);
    const d = far(mid, c);
    if (Math.abs(room - roomL) < TOUCH || d === 0) break;
    const k = (d + room - roomL) / d;
    mid = { x: c.x + (mid.x - c.x) * k, y: c.y + (mid.y - c.y) * k };
    shape = solidCapsule(mid.x, mid.y, long.length, long.depth, lean);
  }
  return { id: 1, class: 'long', shape };
}

/** The first fight of the data's Runner of a land, in either form: what a fixture of that land is made by. */
function formOf(land: number): boolean {
  for (const l of levels) {
    if (l.number !== land) continue;
    for (const lv of l.levels) {
      const fight = lv.fights.find((x) => x.role === 'Runner');
      if (fight !== undefined) return fight.strongerForm;
    }
  }
  throw new Error(`land ${land} holds no Runner`);
}

describe('THE HUNT WITH THE DRAWN GAP (BUILD-57, point 1 (d)): the ring where the lock\'s own law puts it, the Runner leaves by each gate', () => {
  it('ABOUT THE GATE: a prop of each class at the wall beside each gate of the ring round the knight, from half way_out_clear_L off the wall to two bodies and a half: wherever the gate is open at the lock, no part of the Runner is outside the drawn gap as it passes the wall', () => {
    const probe = roleFixture(runner, 'Runner');
    const land = probe.state.meta.level.land;
    const bodyR = probe.body.radius;
    const two = bodyR + bodyR;
    const knight = { x: probe.fight.ring!.x, y: probe.fight.ring!.y };
    // The rooms between a prop's edge and the wall: a pocket's (half the plan's least), the plan's least, the
    // body's own width to a hair on each side, and between and beyond, to two bodies and a half.
    const rooms = [CLEAR / 2, CLEAR, two - TOUCH, two + TOUCH];
    for (let i = 1; i <= GATE_ROOMS; i += 1) rooms.push(CLEAR + ((two + two + bodyR - CLEAR) * i) / GATE_ROOMS);
    // Along the wall from the gate: across the whole of what a prop and the body cover, each way.
    const span = data.number('prop_medium_radius_L') + longSize().length / 2 + two;
    const byClass = new Map<string, Tally>();
    let halfGapL = 0;
    for (const gate of GATES) {
      for (const roomL of rooms) {
        for (let k = -GATE_PLACES; k <= GATE_PLACES; k += 1) {
          const alongL = (span * k) / GATE_PLACES;
          const laid: [string, Solid][] = [
            ['a small prop', roundAt(knight, gate, 'small', roomL, alongL)],
            ['a medium prop', roundAt(knight, gate, 'medium', roomL, alongL)],
          ];
          for (let turn = 0; turn < LONG_TURNS; turn += 1) laid.push(['a long prop', longAt(knight, gate, (turn * TAU) / (LONG_TURNS + LONG_TURNS), roomL, alongL)]);
          for (const [name, prop] of laid) {
            probe.state.field.solids = [prop];
            const gates = ringGates(probe.state, bodyR);
            halfGapL = gates.halfGapL;
            const spot = ringSpot([prop], knight, R, CLEAR, KEEP, null, gates);
            const t = byClass.get(name) ?? tally();
            byClass.set(name, t);
            hunt(t, false, land, knight, spot, [prop], null, halfGapL, bodyR, `${name} ${JSON.stringify(prop.shape)}, its edge ${roomL} L from the wall, ${alongL} L along it from the ${nameOf(gate)} gate; the knight at (${knight.x}, ${knight.y}), the ring at (${f3(spot.x)}, ${f3(spot.y)})`);
          }
        }
      }
    }
    const faults: string[] = [];
    let rides = 0;
    for (const [name, t] of byClass) {
      console.log(lineOf(`ABOUT THE GATE (${rooms.length} rooms, ${GATE_PLACES + GATE_PLACES + 1} places along the wall, both gates)`, name, t, halfGapL));
      faults.push(...t.faults);
      rides += t.rides;
    }
    expect(rides).toBeGreaterThan(0);
    expect(faults.slice(0, 4), `${faults.length} faults in ${rides} rides`).toEqual([]);
  }, GATE_MS);

  it('ON MADE GROUND: one prop of each class at every place of a lattice round the knight: wherever the gate is open at the lock, no part of the Runner is outside the drawn gap as it passes the wall', () => {
    const probe = roleFixture(runner, 'Runner');
    const land = probe.state.meta.level.land;
    const strong = false;
    const bodyR = probe.body.radius;
    const knight = { x: probe.fight.ring!.x, y: probe.fight.ring!.y };
    const long = longSize();
    const byClass = new Map<string, Tally>();
    let halfGapL = 0;
    // The farthest a prop's middle matters: the ring's wall where it has slid as far as it may, and the prop's own reach.
    const farthest = R + (R - KEEP) + long.length / 2;
    for (let i = 0; i <= MADE_RINGS; i += 1) {
      const d = (farthest * i) / MADE_RINGS;
      for (let k = 0; k < (i === 0 ? 1 : MADE_ROUND); k += 1) {
        const a = (k * TAU) / MADE_ROUND;
        const mid = { x: knight.x + Math.cos(a) * d, y: knight.y + Math.sin(a) * d };
        const laid: [string, Solid][] = [
          ['a small prop', { id: 1, class: 'small', shape: solidCircle(mid.x, mid.y, data.number('prop_small_radius_L')) }],
          ['a medium prop', { id: 1, class: 'medium', shape: solidCircle(mid.x, mid.y, data.number('prop_medium_radius_L')) }],
        ];
        for (let turn = 0; turn < LONG_TURNS; turn += 1) laid.push(['a long prop', { id: 1, class: 'long', shape: solidCapsule(mid.x, mid.y, long.length, long.depth, (turn * TAU) / (LONG_TURNS + LONG_TURNS)) }]);
        for (const [name, prop] of laid) {
          // A place inside a solid is no place of a knight.
          if (solidGap(prop.shape, knight.x, knight.y) < RIDER_R) continue;
          probe.state.field.solids = [prop];
          const gates = ringGates(probe.state, bodyR);
          halfGapL = gates.halfGapL;
          const spot = ringSpot([prop], knight, R, CLEAR, KEEP, null, gates);
          const t = byClass.get(name) ?? tally();
          byClass.set(name, t);
          hunt(t, strong, land, knight, spot, [prop], null, halfGapL, bodyR, `${name} ${JSON.stringify(prop.shape)}, the knight at (${knight.x}, ${knight.y}), the ring at (${f3(spot.x)}, ${f3(spot.y)})`);
        }
      }
    }
    const faults: string[] = [];
    let rides = 0;
    for (const [name, t] of byClass) {
      console.log(lineOf(`ON MADE GROUND (a prop at ${MADE_RINGS} rings of ${MADE_ROUND} places round the knight)`, name, t, halfGapL));
      faults.push(...t.faults);
      rides += t.rides;
    }
    expect(rides).toBeGreaterThan(0);
    expect(faults.slice(0, 4), `${faults.length} faults in ${rides} rides`).toEqual([]);
  }, MADE_MS);

  it('ON THE LEVELS\' OWN FIELDS: a knight at every place of a lattice over each level that holds a Runner, the field\'s own props and the map\'s own walls: wherever the gate is open at the lock, no part of the Runner is outside the drawn gap as it passes the wall', () => {
    const byShape = new Map<string, Tally>();
    let halfGapL = 0;
    for (const land of levels) {
      for (const lv of land.levels) {
        const fight = lv.fights.find((x) => x.role === 'Runner');
        if (fight === undefined) continue;
        const id = `LA${land.number}.${lv.level}` as LevelId;
        // The Runner's body of this land, as a fixture of the land holds it (the lock reads the same: the
        // role's bodySize of the land).
        const strong = formOf(land.number);
        const bodyR = roleFixture(runner, 'Runner', strong, land.number).body.radius;
        const modules = buildModules();
        const sim = createSim({ ...firstRideStart(data), level: id, firstRun: false }, 1, 'computer', modules);
        const state: State = sim.state;
        const walls = wallsOf(state, sim.ctx);
        const bounds = state.field.bounds ?? null;
        const ground: RingGround | null = bounds === null ? null : { bounds, bandL: BAND, bodyR: RIDER_R };
        const reach = R + R - (ground === null ? KEEP : Math.min(KEEP, ground.bodyR));
        const way = (half: number | null): { half: number; step: number } =>
          half === null ? { half: SWEEP_HALF_L, step: SWEEP_STEP_L } : { half: half - RIDER_R, step: SWEEP_WALLED_STEP_L };
        const wx = way(walls?.halfX ?? null);
        const wy = way(walls?.halfY ?? null);
        const t = byShape.get(mapShape(state)) ?? tally();
        byShape.set(mapShape(state), t);
        const at = (x: number, y: number, whole = ALL): void => {
          const knight = { x, y };
          const near = modules.field.solidsNear?.(state, sim.ctx, knight, reach) ?? [];
          if (near.some((s) => solidGap(s.shape, x, y) < RIDER_R)) return;
          const gates = ringGates(state, bodyR);
          halfGapL = gates.halfGapL;
          // The lock's own law, as lockSpot hands it (src/sim/boss/index.ts).
          const spot = ringSpot(near, knight, R, CLEAR, KEEP, ground, gates);
          // The solids the Runner rides over: every one of the field a body in the ring can touch, each once.
          const seen = new Set<number>();
          const about = (modules.field.solidsNear?.(state, sim.ctx, spot, R + R) ?? []).filter((s) => !seen.has(s.id) && seen.add(s.id) !== undefined);
          hunt(t, strong, land.number, knight, spot, about, bounds, halfGapL, bodyR, `${id}, the knight at (${x}, ${y}), the ring at (${f3(spot.x)}, ${f3(spot.y)})`, whole);
        };
        for (let x = -wx.half; x <= wx.half; x += wx.step) {
          for (let y = -wy.half; y <= wy.half; y += wy.step) at(x, y);
        }
        // THE PLACES THE WHOLE HUNT FOUND: the whole hunt's lattice holds them; the share rides them by name, from every start of the whole hunt.
        if (!ALL) for (const [level, x, y] of FOUND) if (level === id) at(x, y, true);
        if (mapShape(state) === WALLED_COURTYARD) {
          for (const [x, y] of TOLD) {
            t.last = null;
            at(x, y, true);
            console.log(`RUNNER GAP HUNT AT THE PLACE THE RIDERS' BUILDER FOUND: ${t.last ?? `${id}, the knight at (${x}, ${y}): no lock with a gate left shut`}`);
          }
        }
      }
    }
    const faults: string[] = [];
    let rides = 0;
    for (const [shape, t] of byShape) {
      console.log(lineOf('ON THE LEVELS\' OWN FIELDS (a lattice of places, seed 1 a level)', shape, t, halfGapL));
      // The locks with a gate shut and the ring whole inside the map's walls, named for the pin of the lock (the whole hunt says each).
      if (ALL) for (const line of t.named) console.log(`RUNNER GAP HUNT A GATE SHUT INSIDE THE WALLS, ${shape}: ${line}`);
      faults.push(...t.faults);
      rides += t.rides;
    }
    expect(rides).toBeGreaterThan(0);
    expect(faults.slice(0, 4), `${faults.length} faults in ${rides} rides`).toEqual([]);
  }, FIELDS_MS);
});
