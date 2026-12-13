// O3512 (the keeper's row of Dec 12, 2026, 10:36 PM MT; the scene builder's read of
// src/scenes/level/gone-barriers.ts; the contract builder's word of 10:38 PM MT): THE WORD OF A SOLID THAT IS
// TAKEN OFF AND GOES ON. Two Breakers take a solid of their own off the field while the thing itself lives on:
//   - the Briar Boggart of land 7 takes its Standing Stone UP as the opening ends and at a Rise again, and
//     plants it anew at its next Smash (game-plan/boss-cards/LA7-gloaming-glade.md l.52 to l.58;
//     src/sim/boss/breaker-la7.ts, `hauled`);
//   - the Gold-Seam Titan's Loose Drum, pushed by the knight, is no solid any longer and ROLLS ON
//     (game-plan/boss-cards/LA8-dawnreach-terrace.md l.55 to l.60; src/sim/boss/breaker-la8.ts, the PICK at
//     the push).
// The contract (src/sim/contract/types.ts, BARRIER_ENDS, R181): "'moved': where NOTHING ENDED: the owner takes
// the solid off because the thing goes on ... (a block a lane ends at; a lying drum pushed, that rolls on).
// No ending is shown". Said with no word the end is 'lowered', "the barrier's own ending picture", and the
// scene draws a spent stone or drum where the thing stood while it is carried or rolls.
// The contract builder's word on the stone, which is raised LATER and not in that tick: "a thing carried and
// raised later or not at all stands under the word".
//
// HELD HERE of the one event the field tells of each such solid (barrierEnded, `how`):
//   (A) the stone taken up as the opening ends: 'moved';
//   (B) the stone taken up at a Rise again: 'moved';
//   (C) the drum pushed: 'moved';
//   (D) where the fight ENDS the stone and a lying drum END with their boss: no 'moved' there (the contract
//       builder's word of Dec 12, 2026, 10:53 PM MT: "'moved' stands only where nothing ended; at the Boggart's
//       death the stone ends"). WHICH word of an end is the plan's own word for that end (R181):
//       - the stone: 'sunk'. The Boggart's death (boss-cards/LA7-gloaming-glade.md l.43): "leaving the stone
//         club to sink into the moss and vanish". PICK (the line is worded of the stone that slips from its
//         hand; of a stone that stands planted as it dies no other line speaks): the planted stone ends by
//         the same word. To undo: no word in the seam `over`, and 'lowered' here.
//       - a lying drum: 'lowered', no word. The Titan's death (boss-cards/LA8-dawnreach-terrace.md l.46)
//         names the column's drums, "the column drops and its drums roll apart", and no end of a drum that
//         lies on the floor. PICK (no line of the plan says that a signature's solid leaves the field with
//         its boss; ENEMIES-bosses.md l.111 says it of helpers alone, "When the boss dies its helpers fade
//         with it, as ash"; src/sim/boss/breaker-la8.ts, the seam `over`, takes the drums off): it ends
//         with no word of its own. To undo: the word in that seam and here.
// What the field does with the word is the field's and the contract's stub's; their own tests hold it.
// No number of the game is typed here: every length is read from the settings or the kit's own marks.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { standingStone, standingStoneOwn } from '../../../src/sim/boss/breaker-la7';
import { looseDrum, looseDrumOwn } from '../../../src/sim/boss/breaker-la8';
import type { Drum } from '../../../src/sim/boss/breaker-la8';
import { boss } from '../../../src/sim/boss/index';
import type { BarrierEndHow, LevelId, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bossBody, bossFixture, enter, events, hazard, hit, own, planNumber, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule: a test's limit is a named number of
 * its own). The tests play the boss's fixture, not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

type Ended = Extract<SimEvent, { type: 'barrierEnded' }>;

/** The words of the contract, held by tsc: the word of a thing that goes on, the word of no word, and the word of a sinking. */
const MOVED: BarrierEndHow = 'moved';
const LOWERED: BarrierEndHow = 'lowered';
const SUNK: BarrierEndHow = 'sunk';

// Stages of the tests, no numbers of the game: shares of a length.
const HALF = 2;
const EIGHTH = 8;
const TENTH = 10;

/** The plain Breaker of a land in its ring: the first such fight of the land. */
function breaker(land: number): BossFixture {
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm !== true);
    if (fight < 0) continue;
    const level: LevelId = `LA${land}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${land} has no plain Breaker`);
}

/** The ends the field told of one solid, by its number. */
function endsOf(f: BossFixture, id: number): Ended[] {
  return (events(f, 'barrierEnded') as Ended[]).filter((e) => e.id === id);
}

/** From a Breaker's middle to the middle of its Smash's ring (card B2). */
const reach = (f: BossFixture) => f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
const middle = (f: BossFixture): Vec => ({ x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y });

/** The tick the rest before the Smash ends, the Breaker where the test puts it and the knight east of it on its Landing ring: the Smash locks on it. */
function lockSmash(f: BossFixture, breakerAt: Vec): void {
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest before the Smash');
  const b = bossBody(f);
  b.pos = { ...breakerAt };
  b.prev = { ...breakerAt };
  rideTo(f, { x: breakerAt.x + reach(f), y: breakerAt.y });
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('smash');
  expect(hazard(f).shape.kind).toBe('circle');
}

describe('O3512, the Standing Stone of land 7: taken up, it goes on in the Boggart\'s hand (the contract\'s word \'moved\')', () => {
  const SIGN = standingStone();
  const s = (f: BossFixture) => standingStoneOwn(f.state.boss!);

  /** The Smash on the ring's middle plants the stone; gives its number. */
  function planted(f: BossFixture): number {
    lockSmash(f, middle(f));
    untilPhase(f, 'strike', 'smash');
    const id = s(f).solid;
    expect(id).toBeDefined();
    expect((f.state.field.barriers ?? []).map((b) => b.id)).toEqual([id]);
    expect(endsOf(f, id!)).toEqual([]);
    return id!;
  }

  it('(A) as the opening ends the Boggart hauls it out: ONE end is told of the stone, and its word is \'moved\'', () => {
    const f = breaker(SIGN.land);
    const id = planted(f);
    until(f, () => own(f).loop === 1, 'the next loop');
    expect(s(f).solid).toBeUndefined();
    expect(f.state.field.barriers ?? []).toHaveLength(0);
    expect(endsOf(f, id).map((e) => e.how)).toEqual([MOVED]);
    // And the thing did go on: the next Smash plants it anew.
    untilPhase(f, 'strike', 'smash');
    expect(s(f).solid).toBeDefined();
  });

  it('(B) at a Rise again the stone is taken up with the loop that begins anew: ONE end, \'moved\'', () => {
    const f = breaker(SIGN.land);
    const id = planted(f);
    // The knight's Rise again, as the rider's module calls it (the contract's revision 1: BossModule.rest).
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(s(f).solid).toBeUndefined();
    expect(f.state.field.barriers ?? []).toHaveLength(0);
    expect(endsOf(f, id).map((e) => e.how)).toEqual([MOVED]);
  });

  it('(D) as the Boggart dies the stone ENDS with it: ONE end, told by the card\'s own word for it, a sinking (\'sunk\')', () => {
    const f = breaker(SIGN.land);
    const id = planted(f);
    expect(hit(f, bossBody(f).hp * HALF).killed).toBe(true);
    expect(f.state.field.barriers ?? []).toHaveLength(0);
    expect(endsOf(f, id).map((e) => e.how)).toEqual([SUNK]);
  });
});

describe('O3512, the Loose Drum of land 8: pushed, it is no solid and rolls on (the contract\'s own example of \'moved\')', () => {
  const SIGN = looseDrum();
  const d = (f: BossFixture) => looseDrumOwn(f.state.boss!);
  const num = (f: BossFixture, name: string) => f.data.number(name as Parameters<BossFixture['data']['number']>[0]);

  /** A Smash from a place off the ring's middle, played to the first tick of its recovery: the one drum lies on the floor. Gives it. */
  function lying(f: BossFixture): Drum {
    const c = middle(f);
    const ring = f.state.boss!.ring!;
    lockSmash(f, { x: c.x - ring.r / EIGHTH, y: c.y + ring.r / TENTH });
    untilPhase(f, 'recovery', 'smash');
    expect(d(f).drums).toHaveLength(1);
    const drum = d(f).drums[0]!;
    expect(drum.solid).toBeDefined();
    expect(endsOf(f, drum.solid!)).toEqual([]);
    return drum;
  }

  /** The Titan out of the drum's way: by the wall, on the ring's diameter square to the drum's roll line. */
  function titanAway(f: BossFixture, drum: Drum): void {
    const c = middle(f);
    const b = bossBody(f);
    const out = f.state.boss!.ring!.r - b.radius - num(f, 'titan.drum_across_L');
    b.pos = drum.rollsX ? { x: c.x, y: c.y + (drum.y > c.y ? -out : out) } : { x: c.x + (drum.x > c.x ? -out : out), y: c.y };
    b.prev = { ...b.pos };
  }

  /** The knight against the drum's side, steering into it: on the next tick it is pushed away from him. */
  function push(f: BossFixture, drum: Drum): void {
    const reachOf = num(f, 'titan.drum_across_L') / HALF + num(f, 'rider_body_radius_L');
    if (drum.rollsX) {
      rideTo(f, { x: drum.x + reachOf, y: drum.y });
      f.state.rider.steer = { x: -1, y: 0 };
    } else {
      rideTo(f, { x: drum.x, y: drum.y + reachOf });
      f.state.rider.steer = { x: 0, y: -1 };
    }
    tick(f);
  }

  it('(C) the knight rides into a lying drum: ONE end is told of its solid on that tick, and its word is \'moved\'', () => {
    const f = breaker(SIGN.land);
    const drum = lying(f);
    const id = drum.solid!;
    titanAway(f, drum);
    push(f, drum);
    // It rolls: the drum is there still, with no solid.
    expect(d(f).drums).toHaveLength(1);
    expect(drum.way).toBe(-1);
    expect(drum.solid).toBeUndefined();
    expect((f.state.field.barriers ?? []).some((b) => b.id === id)).toBe(false);
    expect(endsOf(f, id).map((e) => e.how)).toEqual([MOVED]);
  });

  it('(D) as the Titan dies a lying drum ENDS with it: ONE end, told with no word of the owner\'s (\'lowered\')', () => {
    const f = breaker(SIGN.land);
    const id = lying(f).solid!;
    expect(hit(f, bossBody(f).hp * HALF).killed).toBe(true);
    expect(d(f).drums).toHaveLength(0);
    expect(endsOf(f, id).map((e) => e.how)).toEqual([LOWERED]);
  });
});
