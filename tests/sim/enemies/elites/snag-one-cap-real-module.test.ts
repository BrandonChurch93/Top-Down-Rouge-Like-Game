// ONE CAP OF BRIAR SNAGS ACROSS THE REGULARS AND THE ALPHA DIRE WOLF, IN THE REAL MODULE (the keeper's row
// O502: "the Alpha Dire Wolf's is D2's (`leaveSnag` turns a named elite away by `carriesSnags`; 'D2 is told
// what is there to share the cap (`own.rule`)')"; the keeper's word of 10:28 AM MT, Dec 10, 2026: "is the
// Alpha Dire Wolf's half met on main, and by which test of main; or what is left").
// The Wolf's snag is built (src/sim/enemies/elites/play.ts, the slow patch a card attempts) and held in the
// hand's own bed by ./patches.test.ts (the cap there is filled by a patch the test lays by hand); the
// regulars' is held by ../briar-snags.test.ts. No test rode the two hands together: this file does, in the
// module's own bed on a level of Land 2, the Wolf's card played by the real hand and the regulars' snag
// left by the land's own `leaveSnag`.
//
// THE PLAN: game-plan/ENEMIES-elites.md l.111 ("claiming a slot from shared `LandRule.BriarSnagsCap` (1 on
// L1 to L3, 2 on L4 to L10 across regulars and elites) ...; if unavailable, the lunge brakes cleanly with
// no snag"); l.26 ("every named elite that uses its land's regular rule ... uses it with the exact mark,
// sizes, times, placement offsets, caps"); game-plan/ENEMIES-behaviours.md l.523 (the caps).
//
// WHAT IS HELD, on the last level before the later cap and on the level it begins at (both by the card's
// own number, none typed):
//   1. THE BED: the Wolf alone lays one snag of the land's rule on the tick his last lunge ends.
//   2. THE WOLF'S SNAG FILLS THE REGULARS' COUNT: while it stands a regular's snag is refused on the earlier
//      level and let on the later; once it has ended the regular's is let on the earlier level too.
//   3. A REGULAR'S SNAG FILLS THE WOLF'S COUNT: with one standing when his last lunge ends, he lays none on
//      the earlier level and lays his own beside it on the later.
//   4. On no tick of any ride do more snags stand than the level's cap.
// No test of this file is about the view: each bed is laid at the view of 1 by name. No number of the game
// is typed: each is read by its name.
import { describe, expect, it, vi } from 'vitest';
import { levelId } from '../../../../src/sim/contract/index';
import type { Enemy, Hazard, Vec } from '../../../../src/sim/contract/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { hostOf } from '../../../../src/sim/enemies/index';
import { SNAG_CARRIERS, SNAG_RULE, leaveSnag } from '../../../../src/sim/enemies/landrule';
import { VIEW_OF_ONE, makeBed } from '../driver';
import type { Bed } from '../driver';
import { boundOf, idByName } from './bed';
import { REAL_LOOP_MS } from './real-loop';

/**
 * The time limit of every test of this file that names none beside its own title: the real loop's, a named
 * number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own; the keeper's
 * row O3634). No number of the game.
 */
vi.setConfig({ testTimeout: REAL_LOOP_MS });

const WOLF = 'Alpha Dire Wolf';
const CARD = 'Triple Briar Lunge, Alpha Dire Wolf';
const n = (key: string): number => eliteNumber(CARD, key);
/** Counts of the test: none of a thing, one of it. No number of the game. */
const NONE = 0;
const ONE = 1;
/** The level the later cap begins at, and the last level before it. */
const LATER = n('snagCapLaterFromLevel');
const EARLIER = LATER - ONE;
const capOf = (level: number): number => (level < LATER ? n('snagCap') : n('snagCapLater'));
/** A regular that carries the rule: the first the land's rule names. */
const CARRIER = SNAG_CARRIERS[NONE]!;

/** The snags of the land's rule that stand: a tell or live, no site at rest. */
const standing = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['rule'] === SNAG_RULE && h.own['rest'] !== true && h.phase !== 'spent');

interface Ride {
  bed: Bed;
  wolf: Enemy;
  /** A carrier far from the rider: its snags are left by the land's own `leaveSnag`, far from everything. */
  far: Enemy;
  /** The most snags that stood on any tick so far. */
  most: () => number;
  /** One tick. */
  step: () => void;
  /** A regular's snag, left far from everything by the land's own hand; null when the land refuses it. */
  leave: (k?: number) => Hazard | null;
}

/**
 * A level of Land 2 at the view of 1: the Wolf at the far edge of his card's range from a rider who stands
 * (he comes into it at his own gait over his arrival; laid nearer, the module's pursuit has him inside the
 * card's least range before the arrival is over and he lays no card: BUILD-31, 7b, play.ts `switches`), a
 * carrier far off.
 */
function ride(level: number): Ride {
  const bed = makeBed(undefined, VIEW_OF_ONE, levelId({ land: idLand(), level }));
  const rider = bed.state.rider.pos;
  const wolf = bed.put(idByName(WOLF).id, 'namedElite', { x: rider.x + n('range_L'), y: rider.y });
  // Far: many times his card's range away, where no lunge, no body and no rider comes within the test.
  const reach = n('range_L') * bed.data.stepHz;
  const far = bed.put(idByName(CARRIER).id, 'regular', { x: rider.x - reach, y: rider.y - reach });
  far.slowMult = NONE;
  let most = NONE;
  const sites: Vec[] = [];
  return {
    bed, wolf, far,
    most: () => most,
    step: () => {
      bed.step();
      most = Math.max(most, standing(bed).length);
    },
    leave: (k = NONE) => {
      // Each of the test's snags on a site of its own, a snag's width and more from the last.
      const site = { x: far.pos.x - (k + ONE) * n('snagDiameter_L') * bed.data.stepHz, y: far.pos.y };
      sites.push(site);
      return leaveSnag(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), far, site);
    },
  };
}

/** The number of the Wolf's land, by the data. */
function idLand(): number {
  return Number(idByName(WOLF).land.replace(/\D/g, ''));
}

/** Step until the Wolf's own snag stands; the tick. Throws at the bound. */
function toHisSnag(r: Ride): number {
  const bound = boundOf(r.bed);
  for (let i = NONE; i < bound; i++) {
    r.step();
    if (standing(r.bed).some((h) => h.ownerId === r.wolf.id)) return r.bed.state.clock.tick;
  }
  throw new Error('The Wolf laid no snag inside a level\'s length');
}

/** The tick the Wolf alone lays his snag on this level: the bed of clause 1. */
function hisTick(level: number): number {
  return toHisSnag(ride(level));
}

describe('one cap of Briar Snags across the regulars and the Alpha Dire Wolf, in the real module (ENEMIES-elites.md l.26, l.111; ENEMIES-behaviours.md l.523; the keeper\'s row O502)', () => {
  it('the data: the later cap is the greater, it begins past the first level, and the land\'s rule names a carrier', () => {
    expect(n('snagCapLater')).toBeGreaterThan(n('snagCap'));
    expect(EARLIER).toBeGreaterThanOrEqual(ONE);
    expect(CARRIER).toBeDefined();
    expect(idByName(CARRIER).land).toBe(idByName(WOLF).land);
  });

  for (const level of [EARLIER, LATER]) {
    it(`level ${level}, the bed: the Wolf alone lays one snag of the land's rule, and no more than the cap stands`, { timeout: REAL_LOOP_MS }, () => {
      const r = ride(level);
      toHisSnag(r);
      const his = standing(r.bed);
      expect(his).toHaveLength(ONE);
      expect(his[NONE]!.ownerId).toBe(r.wolf.id);
      expect(r.most()).toBeLessThanOrEqual(capOf(level));
    });

    it(`level ${level}: while the Wolf's snag stands a regular's is ${capOf(level) > ONE ? 'let beside it' : 'refused, and let once his has ended'}`, { timeout: REAL_LOOP_MS }, () => {
      const r = ride(level);
      toHisSnag(r);
      const his = standing(r.bed).find((h) => h.ownerId === r.wolf.id)!;
      const beside = r.leave();
      if (capOf(level) > ONE) {
        expect(beside, 'the regular\'s snag is let beside the Wolf\'s').not.toBeNull();
        expect(standing(r.bed)).toHaveLength(capOf(level));
      } else {
        expect(beside, 'the regular\'s snag is refused while the Wolf\'s stands').toBeNull();
        // To the tick his snag ends, and one more: the slot is free.
        const bound = boundOf(r.bed);
        for (let i = NONE; i < bound && standing(r.bed).some((h) => h.id === his.id); i++) r.step();
        expect(standing(r.bed).some((h) => h.id === his.id)).toBe(false);
        expect(r.leave(ONE), 'the regular\'s snag is let once the Wolf\'s has ended').not.toBeNull();
      }
      expect(r.most()).toBeLessThanOrEqual(capOf(level));
    });

    it(`level ${level}: with a regular's snag standing when his last lunge ends, the Wolf ${capOf(level) > ONE ? 'lays his own beside it' : 'lays none'}`, { timeout: REAL_LOOP_MS }, () => {
      const lays = hisTick(level);
      const r = ride(level);
      // The regular's snag is left one tell of a snag before the tick the Wolf alone lays his: it stands then.
      const before = r.bed.ctx.ticks(n('snagTell_s'));
      expect(lays - before).toBeGreaterThan(r.bed.state.clock.tick);
      while (r.bed.state.clock.tick < lays - before) r.step();
      const regular = r.leave();
      expect(regular, 'the regular\'s snag is laid').not.toBeNull();
      while (r.bed.state.clock.tick < lays) r.step();
      expect(standing(r.bed).some((h) => h.id === regular!.id), 'the regular\'s snag stands on the tick the Wolf alone lays his').toBe(true);
      const his = standing(r.bed).filter((h) => h.ownerId === r.wolf.id);
      if (capOf(level) > ONE) {
        expect(his, 'the Wolf lays his own beside it').toHaveLength(ONE);
        expect(standing(r.bed)).toHaveLength(capOf(level));
      } else {
        expect(his, 'the Wolf lays none: the lunge brakes with no snag').toHaveLength(NONE);
        // Nor on any tick while the regular's stands.
        const bound = boundOf(r.bed);
        for (let i = NONE; i < bound && standing(r.bed).some((h) => h.id === regular!.id); i++) {
          r.step();
          expect(standing(r.bed).filter((h) => h.ownerId === r.wolf.id)).toHaveLength(NONE);
        }
      }
      expect(r.most()).toBeLessThanOrEqual(capOf(level));
    });
  }
});
