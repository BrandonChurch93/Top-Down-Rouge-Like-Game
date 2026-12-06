// The Runner's wall says WHAT it is (T49: src/sim/contract/types.ts, Barrier.what and BARRIER_WHATS,
// "'bramble', the Bramble Cutoff of the Runner's land (boss-cards/LA2-blackwood-weald.md l.166 to l.168)";
// modules.ts, BarrierAsk.what: "what it is, a word of BARRIER_WHATS (types.ts); the field copies it onto
// the barrier"; the contract builder's words of Dec 5, 2026, 11:13 AM MT, as the lords' LORD 47 quotes
// them: "each maker its what"). The maker is the Runner's role (src/sim/boss/runner.ts, raiseWall), asked by
// its land's signature through RunnerSeams.spill; the one signature that asks it is the Reliquary Hart's
// Bramble Cutoff, so these tests ride the Hart in its own land.
//
// One clause, one test:
//   1. from the tell's end every disc's barrier carries the word bramble, on both forms;
//   2. told to rest with the wall live, each disc's end is told once, with the word, as lowered;
//   3. a signature whose answer names another word of the contract's list: every disc carries that word;
//   4. in a ridden fight of the Hart's on the real loop (every real module, the field's too) the word is
//      there and right (word-watch.ts): every disc the role's bag holds by its number lies in the field as a
//      barrier that carries the word, no other barrier carries it, and each end of such a barrier is told
//      with it and no other end is; on both forms;
//   5. a ride that starts in a level with a Runner's fight is played anew from its file on the real loop
//      under the same watch: the ride made here (below), and each stored ride (replays/, judged/) that
//      starts in such a level, a test a ride.
//
// What clause 4 held before, and why it is turned (the lead's ruling of Dec 6, 2026, 9:25 AM MT, on the
// Skylord's clause of the same shape, which T52's joined head showed red): it held that "no stored ride
// starts in a level with a Runner's fight: the word is written into none of them". That was the proof of
// one round, T49, that the word moved no ride stored before it; it landed with that round. A ride made after
// the word may start in such a level and is not forbidden. THE RED (be0f3341): the old clause asked of one
// ride more, made in the test as the capture builder would store one, "expected [ 'made here: LA2.3' ] to
// deeply equal []". No stored ride starts in a Runner's level today, so that made ride stays: it is the one
// ride the turned clause plays on every tree, whatever the stored rides are.
//
// What the field does with the word is the field's and the contract's stub's; in clauses 1 to 3 the role's
// ask is held through the stub. Every expected number is read from the data by its name or from the role's
// own bag.
import { describe, expect, it, vi } from 'vitest';
import { TAU } from '../../../src/core/math';
import { BARRIER_WHATS, ticksOf } from '../../../src/sim/contract/index';
import type { Barrier, BarrierWhat, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { RUNNER_KEY, runner, runnerKit, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit, RunnerSeams } from '../../../src/sim/boss/runner';
import { brambleCutoff, cutoffOwn } from '../../../src/sim/boss/runner-la2';
import type { Signature } from '../../../src/sim/boss/role';
import { STEER_GRID, buildModules, createSim } from '../../../src/sim/index';
import type { InputBody } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { at, events, fightOf, rideTo, roleFixture, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { REAL_RIDE_MS, newSeen, ofThisDataSet, playedUnderWatch, startsWith, stored, watch } from './word-watch';
import type { Maker, Stored } from './word-watch';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). Three tests ride the role's fixture and one reads the carried
 * rides. A test that rides the real loop with every real module says REAL_RIDE_MS of word-watch.ts (the
 * same rule: at least 240,000). No number of the game.
 */
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<RunnerKit>;
type Ended = Extract<SimEvent, { type: 'barrierEnded' }>;
const WORD = 'bramble';
const QUARTER = TAU / 4;
const LAND = brambleCutoff().land;
const bag = (f: F) => runnerOwn(f.fight);
const barriers = (f: F): Barrier[] => f.state.field.barriers ?? [];
const ended = (f: F) => events(f, 'barrierEnded') as Ended[];
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * The rider rides behind the Hart within R1's range, off its line to the side of the ring's middle by a
 * disc's width and his own body: the inside of its bend, where a link is legal (LA2 l.168).
 */
function ridesInside(f: F): void {
  const ring = f.fight.ring!;
  const head = bag(f).head;
  const behind = at(f.body.pos, head, -f.kit.caltrop.withinL / 2);
  const off = f.kit.caltrop.radiusL * 2 + f.data.number('rider_body_radius_L');
  const sides = [QUARTER, -QUARTER].map((turn) => at(behind, head + turn, off));
  rideTo(f, far(sides[0]!, ring) <= far(sides[1]!, ring) ? sides[0]! : sides[1]!);
}

/** The Hart's flight run to the tick the wall's tell ends: the wall is live. */
function live(strong = false, sign: Signature<RunnerSeams> = brambleCutoff()): F {
  const f: F = roleFixture((frame) => runner(frame, [sign]), 'Runner', strong, LAND);
  f.answer = () => true;
  until(f, () => {
    ridesInside(f);
    return bag(f).solids.length > 0;
  }, 'a link');
  const from = cutoffOwn(f.fight).from;
  until(f, () => f.state.clock.tick >= from, 'the tell\'s end');
  expect(f.state.clock.tick).toBe(from);
  return f;
}

// ---------------------------------------------------------------------------------------------------
// The real loop (clauses 4 and 5)

/** The Runner's wall as the watch asks it: the role's word, its bag's key and the numbers of its discs. */
const WALL: Maker = { word: WORD, key: RUNNER_KEY, solids: (fight) => runnerOwn(fight).solids.map((r) => r.solid) };

/**
 * The rider of clause 4, who does on the real loop what `ridesInside` does on the fixture: while the Hart's
 * fight stands he steers for the place behind it within R1's range, off its line to the side of the ring's
 * middle (the inside of its bend, where a link is legal, LA2 l.168). At any other time he is the bed's rider.
 */
class InsideTheBend implements BedRider {
  private readonly kit = runnerKit(data, LAND);

  constructor(private readonly bed: BedRider) {}

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    if (state.run.overlay !== null || fight === null || fight.stage !== 'fight' || fight.ring === null || fight.own[RUNNER_KEY] === undefined) return this.bed.inputs(state);
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) return this.bed.inputs(state);
    const head = runnerOwn(fight).head;
    const behind = at(body.pos, head, -this.kit.caltrop.withinL / 2);
    const off = this.kit.caltrop.radiusL * 2 + data.number('rider_body_radius_L');
    const sides = [QUARTER, -QUARTER].map((turn) => at(behind, head + turn, off));
    const to = far(sides[0]!, fight.ring) <= far(sides[1]!, fight.ring) ? sides[0]! : sides[1]!;
    const here = state.rider.pos;
    const d = far(to, here);
    if (d <= 0) return [];
    // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
    return [{ type: 'steer', x: Math.round(((to.x - here.x) / d) * STEER_GRID) + 0, y: Math.round(((to.y - here.y) / d) * STEER_GRID) + 0 }];
  }
}

/** The steps of the ride made in the test: a count of the test, no number of the game. */
const MADE_STEPS = 600;

/**
 * A ride made here as the capture builder would store one: the real loop with every real module, from a
 * first ride's start in the data's first level with the Hart's fight, the bed's rider in the saddle; its
 * file is the loop's own (`Sim.replay`), of this tree's data set.
 */
function madeRide(): Stored {
  const where = fightOf('Runner', false, LAND);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, BED_SEEDS[0], 'computer', buildModules());
  const rider = new EveryTickRider(BED_SEEDS[0]);
  for (let steps = 0; steps < MADE_STEPS && sim.state.run.end === null; steps++) sim.step(rider.inputs(sim.state));
  return { name: `made here: ${where.level}`, file: sim.replay() };
}

/** The stored rides that start in a level with a Runner's fight. */
const startThere = stored.filter((s) => startsWith('Runner', s.file));

describe('the Runner\'s wall says what it is (T49, Barrier.what)', () => {
  it('1. from the tell\'s end every disc\'s barrier carries the word bramble, a word of the contract\'s list, on both forms', () => {
    expect(BARRIER_WHATS).toContain(WORD);
    for (const strong of [false, true]) {
      const f = live(strong);
      expect(barriers(f).length).toBeGreaterThan(0);
      expect(barriers(f)).toHaveLength(bag(f).solids.length);
      for (const b of barriers(f)) expect(b.what, `strong ${strong}`).toBe(WORD);
    }
  });

  it('2. told to rest with the wall live (a Rise again): each disc\'s end is told once, with the word, as lowered', () => {
    const f = live();
    const ids = barriers(f).map((b) => b.id).sort();
    expect(ids.length).toBeGreaterThan(0);
    expect(ended(f)).toHaveLength(0);
    f.role.rest(f.state, f.ctx, f.fight, f.body, f.kit.restS);
    expect(barriers(f)).toEqual([]);
    expect(ended(f).map((e) => e.id).sort()).toEqual(ids);
    for (const e of ended(f)) expect(e).toMatchObject({ how: 'lowered', what: WORD });
  });

  it('3. a signature whose answer names another word of the contract\'s list: every disc carries that word', () => {
    const other: BarrierWhat = BARRIER_WHATS.find((w) => w !== WORD)!;
    const sign = brambleCutoff();
    const spill = sign.seams.spill!;
    sign.seams.spill = (...args) => {
      const answer = spill(...args);
      return answer === null ? null : { ...answer, what: other };
    };
    const f = live(false, sign);
    expect(barriers(f).length).toBeGreaterThan(0);
    for (const b of barriers(f)) expect(b.what).toBe(other);
  });

  it('4. in a ridden fight of the Hart\'s on the real loop every disc the role holds lies in the field as a barrier with the word, no other barrier carries it, and each end of such a barrier is told with it, on both forms', () => {
    for (const strong of [false, true]) {
      const where = fightOf('Runner', strong, LAND);
      const row = data.level(where.level);
      // The hand of the ride, as skylord-la6-ride.test.ts has it: the knight starts as a first ride starts,
      // the wave's clock is put one tick before the Hart's fight and the fights before it are marked done,
      // and his health is filled before every tick (whether he lives is not asked here).
      const sim = createSim({ ...start, level: where.level, firstRun: false }, BED_SEEDS[0], 'computer', buildModules());
      const state = sim.state;
      state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
      state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
      const rider = new InsideTheBend(new EveryTickRider(BED_SEEDS[0]));
      const seen = newSeen();
      // The ride: to the tick the Hart's fight is over and no disc of its wall lies any more (a wall stands
      // to its time, runner.ts, raiseWall); its guard, as long as the level's waves last, a length of the data.
      const cap = ticksOf(row.lengthS);
      for (let steps = 0; state.run.end === null && steps < cap; steps++) {
        state.rider.hp = state.rider.maxHp;
        watch(WALL, state, sim.step(rider.inputs(state)).events, seen);
        if (seen.fought > 0 && state.boss === null && !(state.field.barriers ?? []).some((b) => seen.solids.has(b.id))) break;
      }
      expect(seen.faults, `strong ${strong}`).toEqual([]);
      // The watch saw what it is there to see: discs that lay with the word, and the end of each told.
      expect(seen.lain.size, `strong ${strong}`).toBeGreaterThan(0);
      expect(seen.lain.size, `strong ${strong}`).toBe(seen.solids.size);
      expect(seen.ended, `strong ${strong}`).toBe(seen.solids.size);
    }
  }, REAL_RIDE_MS);

  it('5. a ride made here that starts in a level with a Runner\'s fight is held and not forbidden: of this tree\'s data set, played anew from its file under the watch', () => {
    const made = madeRide();
    expect(startsWith('Runner', made.file)).toBe(true);
    expect(ofThisDataSet(made.file)).toBe(true);
    const seen = playedUnderWatch(WALL, made.file);
    expect(seen.faults).toEqual([]);
    // A play in which the Runner's fight never stood holds no disc, and so no word.
    if (seen.fought === 0) expect(seen.lain.size).toBe(0);
  }, REAL_RIDE_MS);

  it('5. there are stored rides to speak of, each start names a level of the data, and the data holds levels with a Runner\'s fight', () => {
    expect(stored.length).toBeGreaterThan(0);
    for (const s of stored) expect(() => startsWith('Runner', s.file), s.name).not.toThrow();
    const f = live();
    expect(data.level(f.state.meta.start.level).fights.some((x) => x.row.role === 'Runner')).toBe(true);
  });

  for (const s of startThere) {
    it.skipIf(!ofThisDataSet(s.file))(`5. ${s.name}, which starts in a level with a Runner's fight, played anew: every disc the role holds lies as a barrier with the word, no other barrier carries it, and each end of such a barrier is told with it`, () => {
      const seen = playedUnderWatch(WALL, s.file);
      expect(seen.faults, s.name).toEqual([]);
      if (seen.fought === 0) expect(seen.lain.size, s.name).toBe(0);
    }, REAL_RIDE_MS);
  }
});
