// A RUNNER'S RING LOCKED WHERE BOTH ITS GATES ARE BLIND (row O2683 of work/OWED.md: "WHERE BOTH GATES OF A
// RUNNER'S RING ARE BLIND BY A SOLID, NOTHING IS BUILT"; what the cure of row O2653 leaves, by its builder's
// own word in src/sim/boss/runner.ts, toGate: "Where the two are alike (both shut, both blind, both neither)
// the farthest unbars, as l.542 has it", and in work/reports/boss_roles_builder.md: "where neither has (a
// prop behind one and the wall or a prop behind the other: 16 of 14,612 Bridge locks and 335 of 88,711 Open
// Field locks of the lattice) the farthest unbars as before and the fault can still be met").
//
// THE FAULT A PLAYER MEETS is row O2653's own (the lead's br168 of Dec 10, 2026, 5:43 AM MT: "the opening of
// a ring that unbars for a Runner opens straight onto the stone wall of the level"): the gate that unbars
// has no room behind it for the Runner's whole body, and he rides out at a prop or at the wall and is gone
// there. Where one gate has room the role picks it (tests/sim/boss/runner-gate-blind.test.ts). Where neither
// has, the role has nothing to pick, and the fault stands.
//
// THIS FILE NAMES NO FORM OF THE CURE (the lead's fr3l of Dec 10, 2026, 12:15 PM MT: "a failing test that
// names no form and holds the outcome alone (at a lock on a levels own props the gate that unbars for the
// Runner is not blind)"; the boss' builder's word of the same day: "A test that names the outcome and no form
// is right"). It holds one thing: AT A LOCK ON A LEVEL'S OWN PROPS, THE GATE THAT UNBARS FOR THE RUNNER IS
// NOT BLIND. Whether the lock keeps more room on a gated side (the boss' builder's form B,
// src/sim/boss/index.ts), or another way is ruled, is not this file's: it is green by any cure that leaves
// the Runner a gate with room behind it at these places, and it is to go if the lead rules that the fault
// stands.
//
// THE PLACES are the floors' builder's (his mail of Dec 10, 2026, 12:04 PM MT, STATED by him from a probe over
// his own measure, seed 20261202: the knight's place on a level, the lock asked by ringSpot there), one of the
// Open Field and two of the Bridge. Each is made here as tests/sim/boss/runner-gap-hunt.test.ts makes a lock
// ON THE LEVELS' OWN FIELDS: the level's own sim, its own props near the knight, the map's own walls, the ring
// where the lock's own law puts it (ringGates, ringSpot); then THE ROLE'S OWN CHOICE as that file rides it: a
// Runner of the land in that ring, the knight where he stands at the lock, its escape time run out. The gate
// is the role's own; whether it is blind is asked by the role's own word (runnerGateBlind) on the ground of
// the tick it turns.
//
// WRITTEN RED (floor reader 3, Dec 10, 2026; MEASURED on 3ba694ef, the boss roles' builder's head, 3 of 3
// red): the lock puts the ring where the floors' builder says it does, and both gates are blind at each
// place. LA1.7, the ring at (-39.000, 11.000): neither gate shut, the top unbars. LA2.5, the ring at
// (-45.798, 1.600), and LA3.5, the ring at (35.807, 1.600): the top gate is shut as well and the bottom
// unbars, onto the Bridge's wall. No file of src is touched by it.
//
// TURNED (the boss' builder, Dec 10, 2026, with form B of the lock, src/sim/boss/index.ts ringSpot; the file
// lent by name by floor reader 3 and the roles' builder): LA1.7 GREEN, the ring slides to a spot with a free
// gate. The two Bridge places are held as WANTED AND NOT SO below, by the lead's ruling bb46. The lock is
// handed the solids behind a gate as lockSpot hands them now; nothing else of the file is changed.
//
// TURNED AGAIN (the boss' builder, Dec 10, 2026; the file given over by floor reader 3's yes of 10:44 PM MT),
// by the lead's bb59 of 10:39 PM MT, A WORKING PICK OF HIS on row O2683, ONLY THERE: "where no spot the lock
// may take has a top or a bottom gate to leave by without a pocket more for the knight, the two gates lie
// left and right. Everywhere else LR277 stands to the letter, and the order of bb46 stands. The failing test
// first (the two places held as expected fails turn to plain tests)". The two Bridge places are plain tests,
// RED first (dc0305f4) and GREEN with the cure. The ring here is made by hand, so the lock's own word of the
// gates is laid on it as the frame lays it on the lock's tick (src/sim/boss/index.ts, ringSides; runner.ts,
// runnerGates), and a gate's place and name are read off the ring's own (runnerGatePoints, `ring.gates`).
// The one thing held is word for word what it was: the gate that unbars for the Runner is not blind.
import { describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId, Vec } from '../../../src/sim/index';
import { solidGap } from '../../../src/sim/contract/index';
import type { Solid } from '../../../src/sim/contract/index';
import { levels, proseNumber } from '../../../src/data/index';
import { ringGates, ringSides, ringSpot } from '../../../src/sim/boss/index';
import type { RingGround } from '../../../src/sim/boss/index';
import { footingOf, freeSpot, noRound } from '../../../src/sim/boss/role';
import { runner, runnerGateBlind, runnerGatePoints, runnerGateShut, runnerGates, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { rideTo, roleFixture, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT). Its ground: each case makes one level's sim and rides one fixture to the
// tick it turns for a gate, a few seconds alone; a whole run on two cores has made a file many times slower.
// No number of the game.
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<RunnerKit>;

const data = buildData();
/** The seed of the floors' builder's measure, under which his places were found. No number of the game. */
const SEED = 20261202;
/** No measure of the game: the rounding two bodies that touch may differ by. */
const TOUCH = 1e-9;

const R = data.number('boss_arena_radius_runner_L');
const BAND = proseNumber('boss_arena_band_L');
const CLEAR = data.number('way_out_clear_L');
const KEEP = data.number('boss_arena_slide_keep_inside_L');
const RIDER_R = data.number('rider_body_radius_L');

/**
 * The two gates: -1 the top (the top of the screen is where y is least), +1 the bottom; where the lock lays
 * them left and right (the lead's bb59), -1 the left (where x is least), +1 the right.
 */
const GATES = [-1, 1] as const;
type Gate = (typeof GATES)[number];
const nameOf = (gate: Gate, sides = false) => (sides ? (gate < 0 ? 'left' : 'right') : gate < 0 ? 'top' : 'bottom');
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const f3 = (n: number): string => n.toFixed(3);
const own = (f: F) => runnerOwn(f.fight);

/** THE PLACES: a level that holds a Runner's fight and the knight's place on it at the lock. */
const PLACES: readonly { level: string; map: string; knight: Vec; wanted?: true }[] = [
  { level: 'LA1.7', map: 'the Open Field', knight: { x: -39, y: 11 } },
  { level: 'LA2.5', map: 'the Bridge', knight: { x: -47, y: 10 }, wanted: true },
  { level: 'LA3.5', map: 'the Bridge', knight: { x: 36, y: 10 }, wanted: true },
];

/** The form of a land's first Runner's fight (as tests/sim/boss/runner-gap-hunt.test.ts reads it). */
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

interface Lock {
  /** Where the lock's own law puts the ring for the knight's place. */
  ring: Vec;
  /** The gate the role unbars. */
  gate: Gate;
  /** Do the two gates lie left and right, by the lock's own word (the lead's bb59). */
  sides: boolean;
  /** Is each gate (top, bottom; or left, right) blind, and is each shut, by the role's own words on the ground of the tick it turns. */
  blind: boolean[];
  shut: boolean[];
}

/**
 * THE LOCK AND THE ROLE'S OWN CHOICE at a place: the level's own sim, its props near the knight and its walls;
 * the ring by ringSpot with the gates of ringGates; a Runner of the land in that ring over the same ground,
 * the knight where he stands, its escape time run out, ridden to the tick it turns for a gate.
 */
function lockAt(level: string, knight: Vec): Lock {
  const land = Number(level.slice('LA'.length).split('.')[0]);
  const strong = formOf(land);
  const bodyR = roleFixture(runner, 'Runner', strong, land).body.radius;
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(data), level: level as LevelId, firstRun: false }, SEED, 'computer', modules);
  const state = sim.state;
  const held = levels.find((l) => l.number === land)?.levels.find((lv) => `LA${land}.${lv.level}` === level);
  expect(held?.fights.some((x) => x.role === 'Runner'), `${level} holds a Runner's fight`).toBe(true);
  const bounds = state.field.bounds ?? null;
  const ground: RingGround | null = bounds === null ? null : { bounds, bandL: BAND, bodyR: RIDER_R };
  const reach = R + R - (ground === null ? KEEP : Math.min(KEEP, ground.bodyR));
  const near = modules.field.solidsNear?.(state, sim.ctx, knight, reach) ?? [];
  // A place inside a solid is no place of a knight.
  expect(near.every((s) => solidGap(s.shape, knight.x, knight.y) >= RIDER_R), `${level}: the knight at (${knight.x}, ${knight.y}) stands in no solid`).toBe(true);
  // The lock's own law, as lockSpot hands it (src/sim/boss/index.ts).
  // The solids that can stand behind a gate of a ring in reach, as lockSpot hands them since form B.
  const behind = modules.field.solidsNear?.(state, sim.ctx, knight, reach + BAND + bodyR + bodyR) ?? [];
  const asked = ringGates(state, bodyR, behind);
  const spot = ringSpot(near, knight, R, CLEAR, KEEP, ground, asked);
  // The lock's own word of where the two gates lie (the lead's bb59), asked as lockOf asks it.
  const sides = ringSides(near, spot, R, asked);
  // The solids the Runner rides over: every one of the field a body in the ring can touch, each once.
  const seen = new Set<number>();
  const about: Solid[] = (modules.field.solidsNear?.(state, sim.ctx, spot, R + R) ?? []).filter((s) => !seen.has(s.id) && seen.add(s.id) !== undefined);

  const f = roleFixture(runner, 'Runner', strong, land);
  const ring = f.fight.ring!;
  expect(ring.r).toBe(R);
  ring.x = spot.x;
  ring.y = spot.y;
  // The wall rises with its gates where the lock says: the frame writes them so on the lock's tick.
  if (sides) ring.gates = runnerGates(null, true);
  rideTo(f, knight);
  f.state.field.solids = [...about];
  if (bounds !== null) f.state.field.bounds = bounds;
  const from = freeSpot(footingOf(f.state), ring, bodyR, spot);
  expect(far(from, spot) <= R - bodyR + TOUCH, `${level}: a place of the ring is free for the Runner`).toBe(true);
  f.body.pos = { ...from };
  f.body.prev = { ...from };
  own(f).round = noRound();
  own(f).lived = f.ctx.ticks(f.data.number('runner.escape_s'));
  until(f, () => own(f).phase === 'gate', 'the ride for the gate');
  // The two gates' places are the role's own, read off the ring as it stands (the first is the top, or the left).
  const places = runnerGatePoints(ring);
  const point = (g: Gate): Vec => (g < 0 ? places.top : places.bottom);
  const gate: Gate = far(own(f).gate!, point(-1)) < far(own(f).gate!, point(1)) ? -1 : 1;
  expect(far(own(f).gate!, point(gate)), `${level}: the gate it rides for is one of the ring's two`).toBeLessThan(TOUCH);
  // The contract's word of the ring's gates, which the edge marker reads, names the same one (the top first, or the left).
  expect(ring.gates!.map((g) => g.open)).toEqual([gate < 0, gate > 0]);
  ring.gates!.forEach((g, k) => expect(far({ x: ring.x + Math.cos(g.dir) * R, y: ring.y + Math.sin(g.dir) * R }, point(GATES[k]!)), `${level}: the contract's gate ${k} stands at the role's own place`).toBeLessThan(TOUCH));
  const footing = footingOf(f.state);
  return {
    ring: { x: spot.x, y: spot.y },
    gate,
    sides,
    blind: GATES.map((g) => runnerGateBlind(footing, ring, bodyR, BAND, point(g))),
    shut: GATES.map((g) => runnerGateShut(footing, ring, bodyR, point(g))),
  };
}

describe('a Runner\'s ring locked on a level\'s own props: the gate that unbars has room behind it for his whole body (row O2683)', () => {
  /** The one thing held at a place: the gate that unbars for the Runner is not blind. */
  const holds = ({ level, map, knight }: (typeof PLACES)[number]): void => {
    const lock = lockAt(level, knight);
    const said = `${level}, ${map}, seed ${SEED}, the knight at (${knight.x}, ${knight.y}), the ring at (${f3(lock.ring.x)}, ${f3(lock.ring.y)}): the ${nameOf(lock.gate, lock.sides)} gate unbars; blind: ${nameOf(-1, lock.sides)} ${lock.blind[0]}, ${nameOf(1, lock.sides)} ${lock.blind[1]}; shut: ${nameOf(-1, lock.sides)} ${lock.shut[0]}, ${nameOf(1, lock.sides)} ${lock.shut[1]}`;
    console.log(`runner-both-gates-blind: ${said}`);
    expect(lock.blind[GATES.indexOf(lock.gate)], said).toBe(false);
  };

  it.each(PLACES.filter((p) => p.wanted !== true))('$level, $map, the knight at ($knight.x, $knight.y): the gate that unbars for the Runner is not blind', holds);

  // WANTED, AND SO SINCE THE LEAD'S bb59 (Dec 10, 2026, 10:39 PM MT). Before it these two were held as wanted
  // and not so, by his bb46 of 3:38 PM MT ("the order of addendum 007 stands (its rule 4: the fewest pockets
  // first, a confirmed pick): a gate to leave by is not bought with a pocket more for the knight"). MEASURED
  // by the boss' builder on a lattice of a tenth of an L over every spot the lock may take at each: the
  // knight stands by the bottom wall, so the bottom gate is blind at every spot in reach; the top gate is
  // free only at spots where two props make a pocket at the ring's wall, and the lock's spot has one. The
  // order of bb46 stands, the ring locks where it did, and there its two gates lie left and right, where
  // both are free.
  for (const place of PLACES.filter((p) => p.wanted === true)) {
    it(`${place.level}, ${place.map}, the knight at (${place.knight.x}, ${place.knight.y}): the gate that unbars for the Runner is not blind`, () => holds(place));
  }
});
