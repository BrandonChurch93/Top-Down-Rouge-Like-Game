// The Skylord's fallen block says WHAT it is (T49: src/sim/contract/types.ts, Barrier.what and BARRIER_WHATS,
// "'block', the Skylord's fallen block (ENEMIES-bosses.md l.444)"; modules.ts, BarrierAsk.what: "what it is,
// a word of BARRIER_WHATS (types.ts); the field copies it onto the barrier"; the lead's ask of Dec 5, 2026,
// 4:11 PM MT, on the capture builder's finding at LA1.4, by the pattern of the lords' LORD 47). The maker is
// the Skylord's role (src/sim/boss/skylord.ts, raiseBlock): every barrier it raises is a fallen block.
//
// One clause, one test:
//   1. the round block's barrier carries the word from the tick it lies;
//   2. a land's long block carries it too;
//   3. a block laid again to a dive's end carries it again, and the taking off of its first barrier is told
//      once, with the word, as moved (R181: types.ts, BARRIER_ENDS, "'moved': where NOTHING ENDED: the owner
//      takes the solid off because the thing goes on, raised again by its owner in that tick to stand longer
//      or in another place (a block a lane ends at ...)"; the keeper's row O3497, on the scene builder's
//      word: told as lowered, the scene lists a gone block under one that stands): the block lies on in the
//      bag and none of it has gone;
//   4. a block whose time is over: its end is told once with the word;
//   5. a dive that ends against the block: its end is told once with the word, as shattered (types.ts,
//      BARRIER_ENDS: "'shattered': its owner had it taken off and says it broke ... LA1-borderland-keep.md
//      l.122, a dive that ends against the block \"crashes into it, the block shatters\"");
//   6. in a ridden fight on the real loop (every real module, the field's too) the word is there and right:
//      every block the role holds lies in the field as a barrier that carries the word, no other barrier
//      carries it, and each end of such a barrier is told with it and no other end is;
//   7. the stored rides (replays/, judged/): one that starts in a level with a Skylord's fight is played
//      anew from its file on the real loop under the same watch, a test a ride.
//
// What clause 6 held before, and why it is turned (the lead's order of Dec 6, 2026, 9:08 AM MT, on the red
// the cards and chests builder found on T52's joined head): it held that "no stored ride starts in a level
// with a Skylord's fight: the word is written into none of them". That was the proof of one round, T49,
// that the word moved no ride stored before it; it landed with that round. A ride made after the word may
// start in such a level (the capture builder's four of LA1.5 do) and is not forbidden: "the clause must hold
// THAT (the word is there and right) and not forbid the ride". What stands from now on is the watch below,
// first on a fight ridden here (clause 6: no stored ride need reach a block for the watch to be shown to see
// one), then on every stored ride that starts in such a level (clause 7), whatever its window or its end.
// Whether a play meets its file's checkpoints and end is the replay tool's to hold (`node tools/replay.mjs`)
// and tests/sim/integration/stored-rides.test.ts's; it is not asked again here.
//
// PICK (the lead's mail of Dec 4, 2026, 11:58 AM MT: "ON THE HEAD the nine stored rides are of the main
// before it; the capture's builder makes them anew"; no line of the plan names a test for such a tree;
// src/sim/loop/replay.ts, refuseReplay; the same pick as stored-rides.test.ts holds): a stored ride made on
// another data set is no proof of anything on this tree, and the loop refuses it by name. Such a ride's test
// is SKIPPED, by name in the run's count, never passed in silence; it runs the moment the ride is made
// anew. To undo: take the skipIf away.
//
// What the field does with the word (the copy at the raise, the telling at an end) is the field's and the
// contract's stub's, and their own tests hold it; in clauses 1 to 5 the role's ask is held through the stub.
// Every expected number is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMITS of the tests of this file, in milliseconds: named numbers of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop, at least 60,000
// for one that reads a pack, a carried file"). FILE_MS, clauses 1 to 5 and the reading of the carried rides:
// they ride a fixture. REAL_RIDE_MS, clause 6 and each ride of clause 7: the real loop with every real
// module; it is word-watch.ts's, one number for the files that ask the watch. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { bossCards } from '../../../src/data/index';
import { BARRIER_WHATS, ticksOf } from '../../../src/sim/contract/index';
import type { Barrier, SimEvent, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { SKYLORD_KEY, skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { Block, SkylordKit } from '../../../src/sim/boss/skylord';
import { stoneOnStone } from '../../../src/sim/boss/skylord-la1';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { events, fightOf, hazardById, rideTo, roleFixture, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { REAL_RIDE_MS, newSeen, ofThisDataSet, playedUnderWatch, startsWith, stored, watch } from './word-watch';
import type { Maker } from './word-watch';

type F = RoleFixture<SkylordKit>;
type Ended = Extract<SimEvent, { type: 'barrierEnded' }>;

const WORD = 'block';
const landsWith = (ending: string) => Object.keys(bossCards)
  .filter((code) => (bossCards[code] ?? []).some((c) => c.role === 'Skylord' && c.settings.some((s) => s.endsWith(ending))))
  .map((code) => Number(code.replace('LA', '')));
const LONG = landsWith('.drop.obstacle_length_L');

const own = (f: F) => skylordOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const barriers = (f: F): Barrier[] => f.state.field.barriers ?? [];
const ended = (f: F) => events(f, 'barrierEnded') as Ended[];
const plain = (land?: number): F => {
  const f = roleFixture(skylord, 'Skylord', false, land);
  f.answer = () => true;
  return f;
};
/** The Gargoyle: the Skylord's role with the Keep's signature, whose dive ends against a block. */
const gargoyle = (): F => roleFixture((frame) => skylord(frame, [stoneOnStone()]), 'Skylord', false);

/** The first Block Drop on the ring's middle, to the tick its block lies. */
function dropped(f: F): Block {
  rideTo(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
  untilPhase(f, 'flight');
  expect(own(f).blocks).toHaveLength(1);
  return own(f).blocks[0]!;
}

/** The place a body's length and a little more behind a block, seen from the Skylord. */
function behind(f: F, block: Block): Vec {
  const d = far(block, f.body.pos);
  const gap = block.r + n(f, 'rider_body_radius_L') + n(f, 'way_out_clear_L');
  return { x: block.x + ((block.x - f.body.pos.x) / d) * gap, y: block.y + ((block.y - f.body.pos.y) / d) * gap };
}

/** The rider behind the block through the flight, so that the Swoop's lane locks through it; `during` runs on each tick of the flight. */
function bait(f: F, block: Block, during: () => void = () => {}) {
  until(f, () => {
    if (own(f).phase !== 'flight') return true;
    rideTo(f, behind(f, block));
    during();
    return false;
  }, 'the flight ends');
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('swoop');
  return hazardById(f, own(f).hazard);
}

// ---------------------------------------------------------------------------------------------------
// The watch of a play on the real loop (clauses 6 and 7): word-watch.ts, asked with the Skylord's word

/** The ends of a block's barrier the ridden fight of clause 6 is ridden to: a count of the test, no number of the game. */
const ENDS = 2;

/** The maker the watch is asked of: the Skylord's bag and the solids its blocks hold. */
const BLOCK: Maker = { word: WORD, key: SKYLORD_KEY, solids: (fight) => skylordOwn(fight).blocks.map((b) => b.solid) };

// ---------------------------------------------------------------------------------------------------
// The stored rides (clause 7)

/** The stored rides that start in a level with a Skylord's fight. */
const startThere = stored.filter((s) => startsWith('Skylord', s.file));

describe('the Skylord\'s fallen block says what it is (T49, Barrier.what)', () => {
  it('1. the round block\'s barrier carries the word block, a word of the contract\'s list, from the tick it lies', () => {
    expect(BARRIER_WHATS).toContain(WORD);
    const f = plain();
    const block = dropped(f);
    expect(barriers(f)).toHaveLength(1);
    expect(barriers(f)[0]!.id).toBe(block.solid);
    expect(barriers(f)[0]!.what).toBe(WORD);
  });

  it('2. a land\'s long block carries the word too', () => {
    expect(LONG.length).toBeGreaterThan(0);
    for (const land of LONG) {
      const f = plain(land);
      const block = dropped(f);
      expect(block.hx).toBeDefined();
      expect(barriers(f).map((b) => b.what), `land ${land}`).toEqual([WORD]);
    }
  });

  it('3. a block laid again to a dive\'s end carries the word again, and the taking off of its first barrier is told once, with the word, as moved: nothing ended (R181; O3497)', () => {
    const f = gargoyle();
    const live = dropped(f);
    const first = live.solid;
    // The block's time is over one tick after the flight: its solid is laid again to the dive's end at the lock.
    const short = own(f).until + 1;
    bait(f, structuredClone(live), () => { live.until = short; });
    expect(own(f).stop).toBe(live.id);
    expect(barriers(f)).toHaveLength(1);
    expect(barriers(f)[0]!.id).not.toBe(first);
    expect(barriers(f)[0]!.what).toBe(WORD);
    expect(ended(f)).toHaveLength(1);
    expect(ended(f)[0]!).toMatchObject({ id: first, how: 'moved', what: WORD });
    // Nothing ended: the block lies on in the bag, and the bag names none gone.
    expect(own(f).blocks.map((b) => b.id)).toEqual([live.id]);
    expect(own(f).gone ?? []).toEqual([]);
  });

  it('4. a block whose time is over: its end is told once, with the word', () => {
    const f = plain();
    const block = dropped(f);
    const solid = block.solid;
    const until_ = block.until;
    expect(ended(f)).toHaveLength(0);
    until(f, () => f.state.clock.tick >= until_, 'the block\'s life');
    tick(f);
    expect(own(f).blocks.some((b) => b.id === block.id)).toBe(false);
    expect(ended(f)).toHaveLength(1);
    expect(ended(f)[0]!).toMatchObject({ id: solid, what: WORD });
    // The role says no word of its own at this end.
    expect(ended(f)[0]!.how).not.toBe('shattered');
  });

  it('5. a dive that ends against the block: its end is told once, with the word, as shattered', () => {
    const f = gargoyle();
    const live = dropped(f);
    bait(f, structuredClone(live));
    expect(own(f).stop).toBe(live.id);
    const solid = live.solid;
    const before = ended(f).length;
    until(f, () => own(f).phase === 'perch', 'the crash');
    expect(own(f).crashed).toBe(true);
    expect(own(f).blocks).toEqual([]);
    expect(barriers(f)).toEqual([]);
    const told = ended(f).slice(before);
    expect(told).toHaveLength(1);
    expect(told[0]!).toMatchObject({ id: solid, how: 'shattered', what: WORD });
  });

  it('6. in a ridden fight on the real loop every block the role holds lies in the field as a barrier with the word, no other barrier carries it, and each end of such a barrier is told with it', () => {
    const where = fightOf('Skylord', false);
    const row = data.level(where.level);
    // The hand of the ride, as skylord-la6-ride.test.ts has it: the knight starts as a first ride starts, the
    // wave's clock is put one tick before the Skylord's fight and the fights before it are marked done, and
    // his health is filled before every tick (whether he lives is not asked here).
    const sim = createSim({ ...start, level: where.level, firstRun: false }, BED_SEEDS[0], 'computer', buildModules());
    const state = sim.state;
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
    state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
    const rider = new EveryTickRider(BED_SEEDS[0]);
    const seen = newSeen();
    // The guard of the ride: as long as the level's waves last, a length of the data.
    const cap = ticksOf(row.lengthS);
    for (let steps = 0; state.run.end === null && steps < cap && seen.ended < ENDS; steps++) {
      state.rider.hp = state.rider.maxHp;
      const told = sim.step(rider.inputs(state)).events;
      watch(BLOCK, state, told, seen);
      if (told.some((e) => e.type === 'bossKilled' && e.fight === where.fight)) break;
    }
    expect(seen.faults).toEqual([]);
    // The watch saw what it is there to see: blocks that lay with the word, and ends told with it.
    expect(seen.lain.size).toBeGreaterThanOrEqual(ENDS);
    expect(seen.ended).toBe(ENDS);
  }, REAL_RIDE_MS);

  it('7. there are stored rides to speak of, and the data holds levels with a Skylord\'s fight: a ride may start in one', () => {
    expect(stored.length).toBeGreaterThan(0);
    const f = plain();
    expect(data.level(f.state.meta.start.level).fights.some((x) => x.row.role === 'Skylord')).toBe(true);
    // Every stored ride's start names a level of the data, with or without such a fight.
    for (const s of stored) expect(() => startsWith('Skylord', s.file), s.name).not.toThrow();
  });

  for (const s of startThere) {
    it.skipIf(!ofThisDataSet(s.file))(`7. ${s.name}, which starts in a level with a Skylord's fight, played anew: every block the role holds lies as a barrier with the word, no other barrier carries it, and each end of such a barrier is told with it`, () => {
      const seen = playedUnderWatch(BLOCK, s.file);
      expect(seen.faults, s.name).toEqual([]);
      // A play in which the Skylord's fight never stood holds no block, and so no word.
      if (seen.fought === 0) expect(seen.lain.size, s.name).toBe(0);
    }, REAL_RIDE_MS);
  }
});
