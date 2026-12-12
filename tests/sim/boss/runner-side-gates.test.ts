// WHERE NO TOP AND NO BOTTOM GATE CAN BE LEFT BY, THE TWO GATES OF A RUNNER'S RING LIE LEFT AND RIGHT (row
// O2683 of work/OWED.md; the lead's bb59 of Dec 10, 2026, 10:39 PM MT, A WORKING PICK OF HIS, ONLY THERE:
// "where no spot the lock may take has a top or a bottom gate to leave by without a pocket more for the
// knight, the two gates lie left and right. Everywhere else LR277 stands to the letter, and the order of bb46
// stands. The failing test first").
//
// The plan: ENEMIES-bosses.md l.540 "two gates on opposite sides, at the top and the bottom of the ring
// (LR277), drawn as barred gaps in the wall"; l.542 "The gate farthest from the knight unbars"; l.543 "it
// rides through the gate and is gone". The fault is row O2653's (the lead's br168 of Dec 10, 2026: "the
// opening of a ring that unbars for a Runner opens straight onto the stone wall of the level"): on a Bridge,
// where the knight stands by one of its long walls, the gate on that side has the wall behind it at every
// spot the lock may take, and the other is free only where a prop makes a pocket more at the ring's wall.
//
// THIS FILE RIDES THE REAL LOOP at the floors' builder's two places (his mail of Dec 10, 2026, 12:04 PM MT,
// seed 20261202; the same two that tests/sim/boss/runner-both-gates-blind.test.ts holds on a ring made by
// hand): the level's own sim with every module, the knight set on the place a tick before the Runner's
// fight is due and standing there, the warning, the lock, the body's entry, and the Runner's time run out.
// Held: THE GATE THAT UNBARS IS NEITHER BLIND NOR SHUT, by the roles' own words on the ground of that tick,
// read off the contract's own list (`ring.gates`: the angle of each from the ring's middle and whether it
// stands open), which is what the scene draws. And the twin: with the knight on the Bridge's middle line of
// the same levels the two gates stand at the top and the bottom, as the card has them.
//
// WRITTEN RED (the boss' builder, Dec 10, 2026, on f9e5be82): both places red by the gate that unbars, onto
// the Bridge's wall; the twins green. No number of the game is typed: a place is the floors' builder's
// measure, and every width is read by its name.
import { describe, expect, it, vi } from 'vitest';
import { levels, proseNumber } from '../../../src/data/index';
import { footingOf } from '../../../src/sim/boss/role';
import { runnerGateBlind, runnerGateShut, runnerOwn } from '../../../src/sim/boss/runner';
import { ticksOf } from '../../../src/sim/contract/index';
import type { LevelId, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { StandRider, data, start } from '../integration/bed';

// THE TIME LIMIT of every test of this file, in milliseconds: a limit of the test (the lead's rule 1 of
// Dec 4, 2026, 1:22 AM MT). Each case makes one level's sim and rides its real loop through one warning and
// one entry. No number of the game.
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The seed of the floors' builder's measure, under which his places were found. No number of the game. */
const SEED = 20261202;
/** No measure of the game: the rounding two places that are one may differ by. */
const HAIR = 1e-6;
const NONE = 0;
const ONE = 1;
const TWICE = 2;

const BAND = proseNumber('boss_arena_band_L');
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const f3 = (n: number): string => n.toFixed(3);

/** THE PLACES: a Bridge that holds a Runner's fight and the knight's place on it at the lock (the floors' builder's). */
const PLACES: readonly { level: LevelId; knight: Vec }[] = [
  { level: 'LA2.5' as LevelId, knight: { x: -47, y: 10 } },
  { level: 'LA3.5' as LevelId, knight: { x: 36, y: 10 } },
];

/** The place of a level's Runner's fight among its fights. */
function runnerOf(level: LevelId): number {
  for (const land of levels) {
    for (const lv of land.levels) {
      if (`LA${land.number}.${lv.level}` !== level) continue;
      const who = lv.fights.findIndex((x) => x.lord !== true && x.role === 'Runner');
      if (who >= NONE) return who;
    }
  }
  throw new Error(`${level} holds no Runner's fight`);
}

interface Seen {
  /** Where the knight stood on the tick of the lock, and the ring's middle. */
  knight: Vec;
  ring: Vec;
  /** The ring's two gates as the contract holds them on the tick the Runner turns for one, each with its point on the wall. */
  gates: { dir: number; open: boolean; point: Vec; blind: boolean; shut: boolean }[];
  /** The place the Runner's own state holds as its gate. */
  ridesFor: Vec;
  said: string;
}

/**
 * THE REAL LOOP at a place: the level's own sim, the knight set on `knight(state)` a tick before the Runner's
 * fight is due, standing; stepped through the warning, the lock and the entry; then the Runner's time run
 * out, to the tick it turns for a gate.
 */
function rideAt(level: LevelId, knightOf: (bounds: { y0: number | null; y1: number | null } | null) => Vec): Seen {
  const row = data.level(level);
  const who = runnerOf(level);
  const sim = createSim({ ...start, level, firstRun: false }, SEED, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - ONE;
  const knight = knightOf(state.field.bounds ?? null);
  state.rider.pos = { ...knight };
  state.rider.prev = { ...knight };
  const rider = new StandRider();
  // The test's own patience: twice the level's length.
  const cap = TWICE * ticksOf(row.lengthS);
  let steps = NONE;
  for (; steps < cap && state.run.end === null && state.boss?.stage !== 'fight'; steps += ONE) sim.step(rider.inputs(state));
  const fight = state.boss;
  expect(fight?.stage, `${level}: the Runner's fight is locked`).toBe('fight');
  expect(fight!.fight).toBe(who);
  const ring = fight!.ring!;
  const at = { x: state.rider.pos.x, y: state.rider.pos.y };
  const middle = { x: ring.x, y: ring.y };
  const bodyR = state.enemies.find((e) => e.id === fight!.enemyId)!.radius;
  // Its time runs out (l.542): the role's own count, set to the card's length on every tick until it turns.
  // A Runner that stands at the gate it turns for is through it on the same tick (`gone`): the ring's list
  // and the role's gate are read as that tick leaves them.
  const out = ticksOf(data.number('runner.escape_s'));
  const turned = (): boolean => runnerOwn(fight!).phase === 'gate' || runnerOwn(fight!).phase === 'gone';
  for (; steps < cap && state.run.end === null && !turned(); steps += ONE) {
    runnerOwn(fight!).lived = out;
    sim.step(rider.inputs(state));
  }
  expect(turned(), `${level}: the Runner turns for a gate`).toBe(true);
  const footing = footingOf(state);
  const gates = (ring.gates ?? []).map((g) => {
    const point = { x: ring.x + Math.cos(g.dir) * ring.r, y: ring.y + Math.sin(g.dir) * ring.r };
    return { dir: g.dir, open: g.open, point, blind: runnerGateBlind(footing, ring, bodyR, BAND, point), shut: runnerGateShut(footing, ring, bodyR, point) };
  });
  const ridesFor = { ...runnerOwn(fight!).gate! };
  const said = `${level}, seed ${SEED}, the knight at (${f3(at.x)}, ${f3(at.y)}) at the lock, the ring at (${f3(middle.x)}, ${f3(middle.y)}): ${gates.map((g) => `the gate at (${f3(g.point.x - ring.x)}, ${f3(g.point.y - ring.y)}) from the middle ${g.open ? 'UNBARS' : 'stays barred'}, blind ${g.blind}, shut ${g.shut}`).join('; ')}`;
  console.log(`runner-side-gates: ${said}`);
  return { knight: at, ring: middle, gates, ridesFor, said };
}

describe('a Runner\'s ring on a Bridge, the real loop (row O2683, the lead\'s bb59): the gate that unbars is one the Runner can leave by', () => {
  it.each(PLACES)('$level, the knight by the long wall at ($knight.x, $knight.y): two gates on opposite sides, one unbars, and it is neither blind nor shut', ({ level, knight }) => {
    const seen = rideAt(level, () => knight);
    expect(far(seen.knight, knight), `${seen.said}: the knight stood where he was set`).toBeLessThan(HAIR);
    expect(seen.gates.length, seen.said).toBe(TWICE);
    // On opposite sides of the ring (l.540).
    expect(far({ x: seen.gates[NONE]!.point.x + seen.gates[ONE]!.point.x, y: seen.gates[NONE]!.point.y + seen.gates[ONE]!.point.y }, { x: TWICE * seen.ring.x, y: TWICE * seen.ring.y }), seen.said).toBeLessThan(HAIR);
    const open = seen.gates.filter((g) => g.open);
    expect(open.length, `${seen.said}: one gate unbars`).toBe(ONE);
    // The gate the contract names open is the one the Runner rides for.
    expect(far(open[NONE]!.point, seen.ridesFor), seen.said).toBeLessThan(HAIR);
    expect(open[NONE]!.blind, `${seen.said}: the gate that unbars is not blind`).toBe(false);
    expect(open[NONE]!.shut, `${seen.said}: the gate that unbars is not shut`).toBe(false);
    // The ruling's own form: there the two lie left and right of the ring's middle.
    for (const g of seen.gates) expect(Math.abs(g.point.y - seen.ring.y), `${seen.said}: a gate at the ring's side`).toBeLessThan(HAIR);
  });

  it.each(PLACES)('$level, the knight on the Bridge\'s middle line: LR277 stands to the letter, the two gates at the top and the bottom, and the one that unbars is neither blind nor shut', ({ level, knight }) => {
    const seen = rideAt(level, (bounds) => {
      expect(bounds !== null && bounds.y0 !== null && bounds.y1 !== null, `${level} is a map with two long walls`).toBe(true);
      return { x: knight.x, y: (bounds!.y0! + bounds!.y1!) / TWICE };
    });
    expect(seen.gates.length, seen.said).toBe(TWICE);
    for (const g of seen.gates) expect(Math.abs(g.point.x - seen.ring.x), `${seen.said}: a gate at the ring's top or bottom`).toBeLessThan(HAIR);
    // The top of the screen first (where y is least).
    expect(seen.gates[NONE]!.point.y, seen.said).toBeLessThan(seen.gates[ONE]!.point.y);
    const open = seen.gates.filter((g) => g.open);
    expect(open.length, `${seen.said}: one gate unbars`).toBe(ONE);
    expect(far(open[NONE]!.point, seen.ridesFor), seen.said).toBeLessThan(HAIR);
    expect(open[NONE]!.blind, `${seen.said}: the gate that unbars is not blind`).toBe(false);
    expect(open[NONE]!.shut, `${seen.said}: the gate that unbars is not shut`).toBe(false);
  });
});
