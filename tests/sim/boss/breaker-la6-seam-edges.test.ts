// Cracked Step Plates (game-plan/boss-cards/LA6-ashen-citadel.md l.27 to l.31): the edges of its seams that
// tests/sim/boss/breaker-la6.test.ts did not hold. A sweep of single changed lines (the lead's sb33 of
// Dec 10, 2026) left changes of src/sim/boss/breaker-la6.ts with no test red, each a word the signature's
// own state promises (PlatesOwn and Crack, their written meanings) and no ridden fight happened to ask:
//   - a ring whose edge alone touches a plate lies over it or not (underRing);
//   - what a lock leaves of the Smash before it (`broke`, `flash`), and which locks flash a plate;
//   - a plate cooled on the very tick of the lock;
//   - what the end of a run leaves (`lane`, a new crack's `flash`, the cracks' ids), and a Charge that
//     carried no lane;
//   - what `after`, `rose` and `over` leave.
// The seams are asked by themselves on a state the test lays (a stage of the test), as the frame asks them
// (breaker.ts, BreakerSeams). Every number of the game is read from the data or off the kit's cards.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, LevelId } from '../../../src/sim/contract/index';
import type { BreakerNow } from '../../../src/sim/boss/breaker';
import { crackedStepPlates, platesOwn, underRing } from '../../../src/sim/boss/breaker-la6';
import type { Crack, Lane } from '../../../src/sim/boss/breaker-la6';
import { laneBox, laneTold } from '../../../src/sim/boss/lane';
import { bossBody, bossFixture, enter, own, planNumber } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const SIGN = crackedStepPlates();
const S = SIGN.seams;
const LAND = SIGN.land;
/** The frame's code names of the kit's attacks (breaker.ts, BreakerNow.attack). */
const [CHARGE, SMASH, QUAKE] = ['charge', 'smash', 'quake'] as const;

/** The Breaker of the land in its ring: the first such fight of the land (the way of breaker-la6.test.ts). */
function behemoth(): BossFixture {
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm !== true);
    if (fight < 0) continue;
    const level: LevelId = `LA${LAND}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${LAND} has no plain Breaker`);
}

const plates = (f: BossFixture) => platesOwn(f.state.boss!);
const T = (f: BossFixture, name: Parameters<BossFixture['data']['number']>[0]) => f.ctx.ticks(f.data.number(name));
/** What the frame tells a seam of the attack played (a stage of the test: no damage, the way out always open). */
const now = (attack: string): BreakerNow => ({ attack, place: 0, extraTellS: 0, raw: () => 0, wayOut: () => true });

/** A lane across the ring's middle, the Smash's ring wide on either side of its middle line. */
function laneOf(f: BossFixture): Lane {
  const ring = f.state.boss!.ring!;
  const r = planNumber('breaker.smash.radius_L');
  return { x0: ring.x - r - r, y0: ring.y, x1: ring.x + r + r, y1: ring.y, r };
}

/** A Charge's mark as the frame lays it: the lane's told shape, its rectangle carried for the paint. */
function chargeMark(f: BossFixture, lane: Lane): Hazard {
  const tick = f.state.clock.tick;
  return addHazard(f.state, {
    ownerId: bossBody(f).id, owner: 'boss', attack: CHARGE, class: 'Hit', phase: 'tell', shape: laneTold(lane),
    liveAt: tick, endAt: tick, once: true, raw: 0, own: {}, mark: { kind: 'lane', shape: laneBox(lane), from: tick },
  });
}

/** A Smash's mark: a ring of the card's radius about a place. */
function ringMark(f: BossFixture, x: number, y: number): Hazard {
  const tick = f.state.clock.tick;
  return addHazard(f.state, {
    ownerId: bossBody(f).id, owner: 'boss', attack: SMASH, class: 'Hit', phase: 'tell',
    shape: { kind: 'circle', x, y, r: planNumber('breaker.smash.radius_L') }, liveAt: tick, endAt: tick, once: true, raw: 0, own: {},
  });
}

/** One whole Charge as the frame tells it to the signature: its lock, then the end of its run. Gives the crack it left. */
function charge(f: BossFixture, lane: Lane): Crack {
  S.locked!(f.state, f.ctx, f.state.boss!, bossBody(f), now(CHARGE), chargeMark(f, lane));
  S.struck!(f.state, f.ctx, f.state.boss!, bossBody(f), now(CHARGE), 'recovery');
  return plates(f).cracks[plates(f).cracks.length - 1]!;
}

/** The clock moved on so many ticks (a stage of the test: nothing else of the world moves). */
function later(f: BossFixture, ticks: number): void {
  f.state.clock.tick += ticks;
}

describe('Cracked Step Plates: under the ring (LA6 l.28)', () => {
  it('a ring whose edge alone touches a plate\'s side does not lie over it; one drawn nearer by any length does', () => {
    const r = planNumber('breaker.smash.radius_L');
    // A lane along the floor's first axis, as wide either side as the ring is, and a ring whose middle
    // stands two such lengths off its middle line: the ring's edge and the plate's side are one line.
    const lane: Lane = { x0: 0, y0: 0, x1: r + r, y1: 0, r };
    expect(underRing(lane, { x: r, y: r + r, r })).toBe(false);
    expect(underRing(lane, { x: r, y: r + r - r / (r + r + r + r), r })).toBe(true);
  });
});

describe('Cracked Step Plates: what the signature keeps (PlatesOwn, its written meanings)', () => {
  it('at the fight\'s start nothing lies, no loop is calm and no Smash broke a plate', () => {
    const f = behemoth();
    const { lane, cracks, calm, broke } = plates(f);
    expect({ lane, cracks, calm, broke }).toEqual({ lane: null, cracks: [], calm: false, broke: false });
  });

  it('the end of a Charge\'s run leaves no lane on hand and a crack that does not flash; no two cracks carry one id', () => {
    const f = behemoth();
    const first = charge(f, laneOf(f));
    expect(plates(f).lane).toBeNull();
    expect(first.flash).toBe(false);
    const second = charge(f, laneOf(f));
    expect(second.flash).toBe(false);
    expect(plates(f).cracks).toHaveLength([first, second].length);
    expect(second.id).not.toBe(first.id);
  });

  it('a Charge that carried no lane leaves no crack', () => {
    const f = behemoth();
    // A Charge locked with a mark that carries no lane (a stage of the test): the signature has none on hand.
    S.locked!(f.state, f.ctx, f.state.boss!, bossBody(f), now(CHARGE), ringMark(f, 0, 0));
    expect(plates(f).lane).toBeNull();
    S.struck!(f.state, f.ctx, f.state.boss!, bossBody(f), now(CHARGE), 'recovery');
    expect(plates(f).cracks).toEqual([]);
  });
});

describe('Cracked Step Plates: what a lock flashes (LA6 l.28)', () => {
  /** A fight with one plate that has cooled on this very tick, and the place of its middle. */
  function cooledNow(): { f: BossFixture; plate: Crack; x: number; y: number } {
    const f = behemoth();
    const plate = charge(f, laneOf(f));
    later(f, plate.cooledAt - f.state.clock.tick);
    expect(f.state.clock.tick).toBe(plate.cooledAt);
    return { f, plate, x: (plate.x0 + plate.x1) / 2, y: (plate.y0 + plate.y1) / 2 };
  }

  it('a Smash locked on the tick a plate has cooled, its ring over it, flashes it', () => {
    const { f, plate, x, y } = cooledNow();
    S.locked!(f.state, f.ctx, f.state.boss!, bossBody(f), now(SMASH), ringMark(f, x, y));
    expect(plate.flash).toBe(true);
  });

  it('the lock of a Charge flashes no plate, and ends the flash a Smash before it left', () => {
    const { f, plate, x, y } = cooledNow();
    S.locked!(f.state, f.ctx, f.state.boss!, bossBody(f), now(SMASH), ringMark(f, x, y));
    expect(plate.flash).toBe(true);
    S.locked!(f.state, f.ctx, f.state.boss!, bossBody(f), now(CHARGE), chargeMark(f, laneOf(f)));
    expect(plate.flash).toBe(false);
  });

  it('the lock of another attack of the kit, its ring over a cooled plate, flashes nothing: the Smash alone shatters', () => {
    const { f, plate, x, y } = cooledNow();
    S.locked!(f.state, f.ctx, f.state.boss!, bossBody(f), now(QUAKE), ringMark(f, x, y));
    expect(plate.flash).toBe(false);
  });

  it('a lock ends the word of a Smash that broke a plate, whatever came between', () => {
    const { f, x, y } = cooledNow();
    S.locked!(f.state, f.ctx, f.state.boss!, bossBody(f), now(SMASH), ringMark(f, x, y));
    S.struck!(f.state, f.ctx, f.state.boss!, bossBody(f), now(SMASH), 'recovery');
    expect(plates(f).broke).toBe(true);
    // No `after` is told between (a stage of the test): the next lock alone.
    S.locked!(f.state, f.ctx, f.state.boss!, bossBody(f), now(QUAKE), ringMark(f, x, y));
    expect(plates(f).broke).toBe(false);
  });
});

describe('Cracked Step Plates: what the ends leave (LA6 l.29; LR34; ENEMIES-bosses.md l.111)', () => {
  /** A fight where a Smash has just shattered a cooled plate, with a second plate cooled and flashing and a crack that burns. */
  function shattered(): { f: BossFixture; cooled: Crack; burning: Crack } {
    const f = behemoth();
    const first = charge(f, laneOf(f));
    later(f, first.cooledAt - f.state.clock.tick);
    S.locked!(f.state, f.ctx, f.state.boss!, bossBody(f), now(SMASH), ringMark(f, (first.x0 + first.x1) / 2, first.y0));
    S.struck!(f.state, f.ctx, f.state.boss!, bossBody(f), now(SMASH), 'recovery');
    expect(plates(f).broke).toBe(true);
    expect(plates(f).cracks).toEqual([]);
    // The loop after: a crack that cools, then one that burns, and a Charge told with its lane on hand.
    S.looped!(f.state, f.ctx, f.state.boss!, bossBody(f));
    const cooled = charge(f, laneOf(f));
    later(f, cooled.cooledAt - f.state.clock.tick);
    const burning = charge(f, laneOf(f));
    expect(f.state.clock.tick).toBeLessThan(burning.hotUntil);
    S.locked!(f.state, f.ctx, f.state.boss!, bossBody(f), now(CHARGE), chargeMark(f, laneOf(f)));
    expect(plates(f).lane).not.toBeNull();
    // What a Smash under way would have left (a stage of the test): its word and a plate's flash.
    plates(f).broke = true;
    cooled.flash = true;
    return { f, cooled, burning };
  }

  it('after the recovery of the Smash that shattered, the word of it is gone', () => {
    const { f } = shattered();
    expect(S.after!(f.state, f.ctx, f.state.boss!, bossBody(f), now(SMASH))).toBeNull();
    expect(plates(f).broke).toBe(false);
  });

  // TURNED by the bosses' builder (J 159) on the lead's ruling of Dec 11, 2026, 2:14 PM MT (the keeper's row
  // O3173; ENEMIES-bosses.md l.196, LR34): the burning cracks STAY at a Rise again, each with the hot time
  // and the cooling it had. This test held the rule before it (the crack spent, cooling from that tick).
  it('a Rise again leaves no lane, no word of a shatter and no flash; the burning cracks STAY, each with its hot time and its cooling (row O3173)', () => {
    const { f, cooled, burning } = shattered();
    const hazard = f.state.hazards.find((h) => h.id === burning.hazard)!;
    expect(hazard.phase).toBe('live');
    const { hazard: id, hotUntil, cooledAt } = burning;
    expect(f.state.clock.tick).toBeLessThan(hotUntil);
    S.rose!(f.state, f.ctx, f.state.boss!, bossBody(f));
    expect(plates(f).lane).toBeNull();
    expect(plates(f).broke).toBe(false);
    expect(cooled.flash).toBe(false);
    expect(burning.flash).toBe(false);
    expect(hazard.phase).toBe('live');
    expect(burning.hazard).toBe(id);
    expect(burning.hotUntil).toBe(hotUntil);
    expect(burning.cooledAt).toBe(cooledAt);
    expect(burning.cooledAt).toBe(hotUntil + T(f, 'behemoth.plate_cool_s'));
    expect(plates(f).cracks).toEqual([cooled, burning]);
  });

  it('the fight over leaves no plate, no lane and no word of a shatter', () => {
    const { f } = shattered();
    S.over!(f.state, f.ctx, f.state.boss!);
    const { lane, cracks, broke } = plates(f);
    expect({ lane, cracks, broke }).toEqual({ lane: null, cracks: [], broke: false });
  });
});
