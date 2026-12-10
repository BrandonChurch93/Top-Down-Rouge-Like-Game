// A REGULAR REVEAL TEACHES ONE POOL BEFORE MIXING IT WITH OTHER ANNOUNCED ATTACKS (row O33, its one clause
// left; game-plan/ENEMIES-behaviours.md l.272, the Changes of the card "Acid Glob and Puddle, LA3 Venom
// Toad": "A regular reveal teaches one pool before mixing it with other announced attacks").
//
// WHAT STOOD BEFORE (src/sim/enemies/skirmisher.ts l.11 to l.13, its own words): the clause was "held of
// this hand's own attacks alone: in a lesson the cap is one and a pool holds that place to its last live
// tick; no rule of this hand holds another role's attack back". MEASURED by the first two tests of the
// first group, red without the cure: in the Toad's beat a body of another role began its card before the
// Toad's first tell and while the Toad's pool lay.
// THE CURE: src/sim/enemies/skirmisher.ts, teachesPool, asked by src/sim/enemies/index.ts, takePlace.
//
// The bed has no director: the test writes the beat into the director's bag as the director does
// (tests/sim/enemies/lesson.test.ts, the same idiom; tests/sim/director/lesson.test.ts shows that it does).
// The test is not about the view: its bed lies at a view of one by name. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { Enemy, Hazard, State, Vec } from '../../../src/sim/contract/index';
import { bodyId, warningBudget } from '../../../src/sim/enemies/index';
import { has, num } from '../../../src/sim/enemies/reads';
import { mine } from '../director/driver';
import { VIEW_OF_ONE, cardOf, enemies, makeBed, nearOf, toItsSide } from './driver';
import type { Bed } from './driver';

/** The time limit of a test of this file, in the machine's milliseconds: it reads the pack and steps a bed; no number of the game. */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

/** Eight ways round the rider: the test's own geometry. */
const D = Math.SQRT1_2;
const WAYS: Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }, { x: D, y: D }, { x: -D, y: D }, { x: -D, y: -D }, { x: D, y: -D }];

const HOOK = 'Hook, Swarmer';
const CUT = 'Cut-in, Pack Flanker';
const SHOVE = 'Shield Shove, Heavy Shieldbearer';
const BOLT = 'Single Bolt, Skirmisher';
const RAM = 'Ram, Telegraphed Charger';
const BILE = 'Lingering Bile, LA3 Flanker, Skirmisher and Sapper';
/** The land rule's name on a deposit and on a reservation (Hazard.own.rule). */
const DEPOSIT = BILE.split(',')[0]!;
/** The land and the name of the body the pool's card names, and of the land of the bed's other bodies. */
const TOAD_LAND = 'LA3';
const TOAD = 'Venom Toad';
const LAND = 'LA1';
/** Counts of the tests, no number of the game. */
const NONE = 0;
const ONE = 1;
const TWICE = 2;

const nameOf = (heading: string): string => heading.split(',')[0]!.trim();
const placeOf = (e: Enemy): number | undefined => e.ai['place'] as number | undefined;
const holders = (state: State): Enemy[] => mine(state).filter((e) => placeOf(e) !== undefined && e.ai['off'] !== 1);

/** A distance at which a card's "When" holds: the module's own as its tests place it, a hand's by its band. */
function near(heading: string, own: boolean): number {
  if (own) return nearOf(cardOf(nameOf(heading)));
  const band = has(heading, 'range_L') ? heading : BOLT;
  return has(band, 'rangeFrom_L') ? (num(band, 'rangeFrom_L') + num(band, 'range_L')) / TWICE : num(band, 'range_L') / TWICE;
}

/** A body set down on one of the eight ways, at the distance of its card, where it stands. */
function set(bed: Bed, land: string, name: string, form: 'regular' | 'elite', way: number, d: number): Enemy {
  const rider = bed.state.rider.pos;
  const w = WAYS[way % WAYS.length]!;
  const e = toItsSide(bed, bed.put(bodyId(bed.data, land, name), form, { x: rider.x + w.x * d, y: rider.y + w.y * d }));
  e.slowMult = 0;
  return e;
}

const budgetOf = (bed: Bed): number => warningBudget(bed.state.meta.level.land);
const graceOf = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s'));
const beatOf = (bed: Bed): number => bed.ctx.ticks(proseNumber('lesson_beat_s'));

/** The beat of a role begins on this tick, as the director writes it. */
function beginBeat(bed: Bed, role: string): void {
  const own = bed.state.director.own;
  own['lessonUntil'] = bed.state.clock.tick + beatOf(bed);
  own['lessonRole'] = role;
  delete own['lessonTold'];
}

/** The director's note of the role's first tell, on the tick after it is seen under way (as the director's step notes it). */
function note(bed: Bed, toad: Enemy): void {
  const own = bed.state.director.own;
  if (own['lessonTold'] === undefined && toad.ai['st'] === 'tell') own['lessonTold'] = bed.state.clock.tick;
}

/** The Toad, set down in its band on the first way. */
const toadOf = (bed: Bed): Enemy => set(bed, TOAD_LAND, TOAD, 'regular', NONE, near(BOLT, false));

/** More ready bodies of other roles than the land has places, none of the Toad's role. */
function others(bed: Bed): Enemy[] {
  const out = [
    set(bed, LAND, 'Boar Raider', 'regular', 2, near(HOOK, true)),
    set(bed, LAND, 'Ogre-Knight', 'regular', 3, near(SHOVE, true)),
    set(bed, LAND, 'Battering Rammer', 'regular', 4, near(RAM, false)),
    set(bed, LAND, 'Gargoyle Hound', 'regular', 5, near(CUT, true)),
  ];
  expect(out.length).toBeGreaterThan(budgetOf(bed));
  return out;
}

/** The Toad's pools and reservations in play: every hazard of the land rule's name that is not spent. */
const inPlay = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['rule'] === DEPOSIT && h.own['rest'] !== true && h.phase !== 'spent');
/** The pools of the list that a rider could see: a ring of some size. */
const rings = (bed: Bed): Hazard[] => inPlay(bed).filter((h) => h.shape.kind === 'circle' && h.shape.r > NONE);

/** The bodies that hold a counted place and are not the Toad. */
const mixing = (bed: Bed, toad: Enemy): Enemy[] => holders(bed.state).filter((e) => e.id !== toad.id);

interface Reveal { bed: Bed; toad: Enemy; crowd: Enemy[]; ring: Hazard; before: number; during: number }

/**
 * The Toad's beat, ridden from its first tick to the last live tick of the Toad's first pool: the most bodies
 * of other roles that held a counted place before the Toad's first tell (`before`) and from that tell to the
 * pool's last live tick (`during`). The beat is of `role` (the Toad's own where none is given).
 */
function reveal(role?: string, beat = true): Reveal {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const toad = toadOf(bed);
  const crowd = others(bed);
  if (beat) beginBeat(bed, role ?? toad.role);
  let before = NONE;
  let during = NONE;
  let told = false;
  const watch = (): void => {
    if (beat) note(bed, toad);
    told = told || toad.ai['st'] === 'tell';
    const n = mixing(bed, toad).length;
    if (told) during = Math.max(during, n);
    else before = Math.max(before, n);
  };
  // The Toad is held a while past the grace of all: the others are ready before its first tell.
  toad.stunUntil = bed.state.clock.tick + graceOf(bed) * TWICE;
  const cap = beatOf(bed);
  let n = NONE;
  while (rings(bed).length === NONE && n < cap) {
    bed.step(ONE, watch);
    n += ONE;
  }
  expect(rings(bed).length, 'the Toad laid a pool inside the beat').toBe(ONE);
  const ring = rings(bed)[NONE]!;
  expect(ring.endAt).toBeLessThan(bed.state.director.own['lessonUntil'] as number ?? Number.MAX_SAFE_INTEGER);
  bed.step(ring.endAt - bed.state.clock.tick - ONE, watch);
  expect(rings(bed).length).toBe(ONE);
  return { bed, toad, crowd, ring, before, during };
}

describe('a regular reveal teaches one pool before mixing it with other announced attacks (ENEMIES-behaviours.md l.272)', () => {
  it('in the Toad\'s beat, while a Toad stands on the field before the role\'s first tell, no body of another role begins a card', () => {
    const { before } = reveal();
    expect(before).toBe(NONE);
  });

  it('in the Toad\'s beat, from the Toad\'s tell through its pool\'s last live tick, no body of another role begins a card', () => {
    const { during } = reveal();
    expect(during).toBe(NONE);
  });

  it('the pool over, the others mix: on the tick after its last live tick they begin, inside the beat', () => {
    const { bed, toad, ring } = reveal();
    bed.step(TWICE);
    expect(bed.state.clock.tick).toBeGreaterThanOrEqual(ring.endAt);
    expect(bed.state.clock.tick).toBeLessThan(bed.state.director.own['lessonUntil'] as number);
    expect(mixing(bed, toad).length).toBeGreaterThan(NONE);
  });

  it('an elite waits as the others do (l.646, "A timed elite still arrives but cannot steal that first tell place"): it begins no card before the tell or while the pool lies', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const toad = toadOf(bed);
    const elite = set(bed, LAND, 'Boar Raider', 'elite', 2, near(HOOK, true));
    beginBeat(bed, toad.role);
    toad.stunUntil = bed.state.clock.tick + graceOf(bed) * TWICE;
    let most = NONE;
    const watch = (): void => {
      note(bed, toad);
      most = Math.max(most, mixing(bed, toad).length);
    };
    let n = NONE;
    while (rings(bed).length === NONE && n < beatOf(bed)) {
      bed.step(ONE, watch);
      n += ONE;
    }
    const ring = rings(bed)[NONE]!;
    expect(ring).toBeDefined();
    bed.step(ring.endAt - bed.state.clock.tick - ONE, watch);
    expect(most).toBe(NONE);
    bed.step(TWICE);
    expect(placeOf(elite)).toBeDefined();
  });

  it('the pool of a Toad that fell after its release is taught as well: the others wait through its last live tick', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const toad = toadOf(bed);
    others(bed);
    beginBeat(bed, toad.role);
    let n = NONE;
    while (rings(bed).length === NONE && n < beatOf(bed)) {
      bed.step(ONE, () => note(bed, toad));
      n += ONE;
    }
    const ring = rings(bed)[NONE]!;
    expect(ring).toBeDefined();
    enemies.kill(bed.state, bed.ctx, toad.id, null);
    expect(toad.gone).toBe(true);
    let most = NONE;
    bed.step(ring.endAt - bed.state.clock.tick - ONE, () => {
      most = Math.max(most, mixing(bed, toad).length);
    });
    expect(rings(bed).length).toBe(ONE);
    expect(most).toBe(NONE);
    bed.step(TWICE);
    expect(mixing(bed, toad).length).toBeGreaterThan(NONE);
  });
});

describe('what the clause does not hold (the set-up of the tests above bites)', () => {
  it('with no beat the same bodies begin their cards before the Toad\'s tell and while its pool lies', () => {
    const { before, during } = reveal(undefined, false);
    expect(before).toBeGreaterThan(NONE);
    expect(during).toBeGreaterThan(NONE);
  });

  it('in the beat of another role the Toad\'s pool holds nobody: the bodies that are not of the beat begin while it lies', () => {
    const probe = makeBed(undefined, VIEW_OF_ONE);
    const hound = set(probe, LAND, 'Gargoyle Hound', 'regular', NONE, near(CUT, true));
    const { during } = reveal(hound.role);
    expect(during).toBeGreaterThan(NONE);
  });

  it('a beat whose Toad is gone before its tell holds nobody: the others begin as their grace ends', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const toad = toadOf(bed);
    others(bed);
    beginBeat(bed, toad.role);
    enemies.kill(bed.state, bed.ctx, toad.id, null);
    let most = NONE;
    bed.step(graceOf(bed) * TWICE, () => {
      most = Math.max(most, mixing(bed, toad).length);
    });
    expect(inPlay(bed)).toEqual([]);
    expect(most).toBeGreaterThan(NONE);
  });
});
