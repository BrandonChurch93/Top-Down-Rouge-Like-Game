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
//   4. no stored ride (replays/, judged/) starts in a level with a Runner's fight: the word, which is
//      written into the state, is written in none of them. THE RED OF T53 (the lead's ruling of Dec 6, 2026,
//      9:25 AM MT, on the Skylord's clause of the same shape, which T52's joined head showed red): a ride
//      made after the word may start in such a level, and the clause forbids it. It is asked here of one
//      ride more, made in the test as the capture builder would store one (the real loop from a first
//      ride's start in the Hart's level, its file by `Sim.replay`), and is red by that ride.
//
// What the field does with the word is the field's and the contract's stub's; here the role's ask is held
// through the stub. Every expected number is read from the data by its name or from the role's own bag.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { TAU } from '../../../src/core/math';
import { BARRIER_WHATS } from '../../../src/sim/contract/index';
import type { Barrier, BarrierWhat, ReplayFile, SimEvent, Vec } from '../../../src/sim/contract/index';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit, RunnerSeams } from '../../../src/sim/boss/runner';
import { brambleCutoff, cutoffOwn } from '../../../src/sim/boss/runner-la2';
import type { Signature } from '../../../src/sim/boss/role';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { at, events, fightOf, rideTo, roleFixture, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). Three tests ride the role's fixture and one reads the carried
 * rides. REAL_RIDE_MS: a test that rides the real loop with every real module (the same rule: at least
 * 240,000). No number of the game.
 */
const FILE_MS = 60_000;
const REAL_RIDE_MS = 240_000;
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

/** The steps of the ride made in the test: a count of the test, no number of the game. */
const MADE_STEPS = 600;

/**
 * A ride made here as the capture builder would store one: the real loop with every real module, from a
 * first ride's start in the data's first level with the Hart's fight, the bed's rider in the saddle; its
 * file is the loop's own (`Sim.replay`), of this tree's data set.
 */
function madeRide(): { name: string; file: ReplayFile } {
  const where = fightOf('Runner', false, LAND);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, BED_SEEDS[0], 'computer', buildModules());
  const rider = new EveryTickRider(BED_SEEDS[0]);
  for (let steps = 0; steps < MADE_STEPS && sim.state.run.end === null; steps++) sim.step(rider.inputs(sim.state));
  return { name: `made here: ${where.level}`, file: sim.replay() };
}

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

  it('4. no stored ride starts in a level with a Runner\'s fight: the word is written into none of them', () => {
    const root = path.resolve(__dirname, '../../..');
    const stored = ['replays', 'judged'].flatMap((folder) => {
      const full = path.join(root, folder);
      if (!fs.existsSync(full)) return [];
      return fs.readdirSync(full).filter((name) => name.endsWith('.json')).sort().map((name) => ({
        name: `${folder}/${name}`,
        file: JSON.parse(fs.readFileSync(path.join(full, name), 'utf8')) as ReplayFile,
      }));
    });
    // There are stored rides to speak of, and the data holds levels with a Runner's fight.
    expect(stored.length).toBeGreaterThan(0);
    const f = live();
    expect(data.level(f.state.meta.start.level).fights.some((x) => x.row.role === 'Runner')).toBe(true);
    // One ride more: made here, after the word, in a level with a Runner's fight.
    const made = madeRide();
    expect(made.file.dataHash).toBe(data.hash);
    const withRunner = [...stored, made].filter((s) => data.level(s.file.start.level).fights.some((x) => x.row.role === 'Runner'));
    expect(withRunner.map((s) => s.name)).toEqual([]);
  }, REAL_RIDE_MS);
});
