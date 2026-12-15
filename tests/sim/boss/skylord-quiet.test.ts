// THE SKYLORD HOLDS ITS HELPERS BACK WHERE ITS LAND'S CARD SAYS SO (the keeper's row O2447; the difference D4
// of Land 3, tests/lands/la3/queen-call-ride.test.ts; game-plan/boss-cards/LA3-blighted-mire.md l.96 "S3 admits
// Plague Mosquitoes as regular Fliers. They never take part in the Feeding Reach beat and may not attack
// during it"; l.116 "no Plague Mosquito attack tells or other attacks may overlap it").
//
// The contract's word for it stands (src/sim/contract/types.ts, Enemy.holdAttackUntil: the body begins no
// attack while the world's tick is under it; "a card under way goes on"). The Skylord's role wrote it on
// nobody: a called Plague Mosquito told its Dive while the cone of the Feeding Reach was told.
//
// HELD HERE, on the roles' fixture (the real loop holds it in tests/lands/la3/queen-call-ride.test.ts):
//  THE SEAM (src/sim/boss/skylord.ts, SkylordSeams.quiet), with a signature of the test's own:
//   1. while it answers true, after every tick of the role each living helper is held at its next step (the
//      enemies' of the tick after this one, which asks `tick < holdAttackUntil`); a body that is no helper
//      and a helper that is gone are written nothing;
//   2. a hold of another's that stands longer is never shortened and never taken off;
//   3. once it answers false the role writes no more, and the helpers' second step after is free; a
//      signature that answers no `quiet`, and a Skylord of another land, write the key on nobody.
//  THE QUEEN (src/sim/boss/skylord-la3.ts, feedingReach), her loop run through the role:
//   4. from the first tick of the Rookery Call's tell to the last of the Feeding Reach that follows it (its
//      tell, its thrust, its plain recovery) every living helper is held at its next step, on every tick;
//   5. through the feeding opening too, the beat's other end;
//   6. in the rest after it, and in the dive after that, the role holds nobody;
//   7. by the data: the call's tell, strike and recovery together last no less than a Flier's Dive's mark
//      stands (its tell and its strike), so a Dive told before the call's first tick is over before the
//      cone is told. Were it not so the hold could not keep l.116, and this hold says so by name.
// No number of the game is typed here: every one is read by its name from the data.
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, kitCardDurationS, kitCardNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import type { Signature } from '../../../src/sim/boss/role';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit, SkylordSeams } from '../../../src/sim/boss/skylord';
import { FEEDING_REACH, feedingReach } from '../../../src/sim/boss/skylord-la3';
import { at, NEAR, rideTo, roleFixture, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, and
 * read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<SkylordKit>;

/** Counts of the tests, no number of the game: the tick after this one, and nothing. */
const NEXT = 1;
const NONE = 0;
/** How many ticks a held word of the test's own is watched: the test's own. */
const WATCH = 40;
/** A hold of another's, so many ticks ahead: far beyond anything the role writes; the test's own. */
const FAR_AHEAD = 100_000;

/** The Mire, and the helpers' behaviour and its regular card (ENEMIES-behaviours.md l.434; LA3-blighted-mire.md l.96). */
const LAND = feedingReach().land;
const FLIER = 'Flier';
const DIVE = 'Dive, Flier';
/** The kit's card of the call (ENEMIES-bosses.md l.450). */
const CALL_CARD = 'S3';

const helpersOf = (f: F): Enemy[] => f.state.enemies.filter((e) => e.form === 'helper' && !e.gone);
/** True when the body begins no attack at its next step: the enemies' of the tick after this one asks `tick < holdAttackUntil`. */
const heldNext = (f: F, e: Enemy): boolean => e.holdAttackUntil !== undefined && f.state.clock.tick + NEXT < e.holdAttackUntil;

/** A helper of the land's own put on the floor by the test, as the role's frame puts one (the fixture's stub of the enemies). */
function helper(f: F): Enemy {
  const ring = f.fight.ring!;
  const before = new Set(f.state.enemies.map((e) => e.id));
  f.ctx.modules.enemies.spawn(f.state, f.ctx, { body: f.state.enemies.find((e) => e.form === 'helper')?.body ?? helperBody(f), form: 'helper', pos: { x: ring.x, y: ring.y }, hpMult: 1, hp: null, slot: -1 });
  const made = f.state.enemies.find((e) => !before.has(e.id));
  if (!made) throw new Error('the fixture made no helper');
  return made;
}

/** The body the role's frame gives a called Flier in this land: asked of the fixture's own frame by a call. */
function helperBody(f: F): Enemy['body'] {
  const probe: F = roleFixture((frame) => skylord(frame, []), 'Skylord', false, f.state.meta.level.land);
  probe.answer = () => true;
  until(probe, () => helpersOf(probe).length > NONE, 'a call\'s helpers');
  return helpersOf(probe)[0]!.body;
}

/** A Skylord of the Mire with a signature of the test's own whose one seam is `quiet`. */
function listening(answer: () => boolean): F {
  const sign: Signature<SkylordSeams> = { land: LAND, role: 'Skylord', name: 'the test\'s quiet', key: 'test.quiet', seams: { quiet: () => answer() } };
  const f: F = roleFixture((frame) => skylord(frame, [sign]), 'Skylord', false, LAND);
  f.answer = () => true;
  return f;
}

/** The Queen: the Skylord's role with the Mire's signature. */
function queen(): F {
  const f: F = roleFixture((frame) => skylord(frame, [feedingReach()]), 'Skylord', false, LAND);
  f.answer = () => true;
  return f;
}
const bag = (f: F) => skylordOwn(f.fight);
const inCall = (f: F) => bag(f).attack === 'call' && (bag(f).phase === 'tell' || bag(f).phase === 'strike' || bag(f).phase === 'recovery');
const inMeal = (f: F) => bag(f).phase === 'beat' && bag(f).inter !== null && bag(f).inter!.name === FEEDING_REACH;

describe('SkylordSeams.quiet: the role holds its helpers back while its land\'s signature says so (O2447; LA3-blighted-mire.md l.96, l.116)', () => {
  it('1. while it answers true every living helper is held at its next step, on every tick; no other body and no helper that is gone is written', () => {
    const f = listening(() => true);
    const a = helper(f);
    const b = helper(f);
    const gone = helper(f);
    gone.gone = true;
    for (let i = NONE; i < WATCH; i++) {
      tick(f);
      expect(heldNext(f, a), `the first helper at tick ${f.state.clock.tick}`).toBe(true);
      expect(heldNext(f, b), `the second helper at tick ${f.state.clock.tick}`).toBe(true);
      expect(gone.holdAttackUntil, 'a helper that is gone').toBeUndefined();
      expect(f.body.holdAttackUntil, 'her own body').toBeUndefined();
    }
  });

  it('2. a hold of another\'s that stands longer is never shortened and never taken off', () => {
    let quiet = true;
    const f = listening(() => quiet);
    const a = helper(f);
    const theirs = f.state.clock.tick + FAR_AHEAD;
    a.holdAttackUntil = theirs;
    for (let i = NONE; i < WATCH; i++) tick(f);
    expect(a.holdAttackUntil).toBe(theirs);
    quiet = false;
    for (let i = NONE; i < WATCH; i++) tick(f);
    expect(a.holdAttackUntil).toBe(theirs);
  });

  it('3. once it answers false the role writes no more and the helpers\' second step after is free; with no such seam, and in another land, the key is written on nobody', () => {
    let quiet = true;
    const f = listening(() => quiet);
    const a = helper(f);
    tick(f);
    expect(heldNext(f, a)).toBe(true);
    quiet = false;
    tick(f);
    // The step after this tick is the last the hold of the tick before reaches; the one after it is free.
    const last = a.holdAttackUntil!;
    expect(last).toBeLessThanOrEqual(f.state.clock.tick + NEXT);
    for (let i = NONE; i < WATCH; i++) {
      tick(f);
      expect(a.holdAttackUntil).toBe(last);
      expect(heldNext(f, a)).toBe(false);
    }
    // A signature with no `quiet`, and the plain Skylord of every land with a Skylord's fight but the Mire.
    const plain: Signature<SkylordSeams> = { land: LAND, role: 'Skylord', name: 'the test\'s own, of no seam', key: 'test.none', seams: {} };
    const g: F = roleFixture((frame) => skylord(frame, [plain]), 'Skylord', false, LAND);
    g.answer = () => true;
    const c = helper(g);
    until(g, () => bag(g).attack === 'call' && bag(g).phase === 'recovery', 'a call\'s recovery');
    expect(helpersOf(g).length).toBeGreaterThan(NEXT);
    for (const e of [c, ...helpersOf(g)]) expect(e.holdAttackUntil, 'no seam, no hold').toBeUndefined();
  });
});

describe('the Mosquito Queen: no called helper begins an attack from her call\'s first tick to the end of the Feeding Reach (LA3-blighted-mire.md l.96, l.116)', () => {
  it('4. from the first tick of the Rookery Call\'s tell to the last of the Feeding Reach every living helper is held at its next step', () => {
    const f = queen();
    const early = helper(f);
    until(f, () => inCall(f), 'the call\'s tell');
    expect(bag(f).phase).toBe('tell');
    const calls = new Set<string>();
    let meals = NONE;
    let most = NONE;
    until(f, () => {
      if (!inCall(f) && !inMeal(f)) return true;
      if (inCall(f)) calls.add(bag(f).phase);
      else meals += NEXT;
      most = Math.max(most, helpersOf(f).length);
      for (const e of helpersOf(f)) expect(heldNext(f, e), `helper ${e.id} at tick ${f.state.clock.tick}, ${bag(f).phase} ${bag(f).attack} ${bag(f).inter?.part ?? ''}`).toBe(true);
      return false;
    }, 'the call and the Feeding Reach are over');
    // The ride is the case: the call, then the whole beat, with the call's helpers and the one that stood before.
    expect(Array.from(calls).sort(), 'the watch saw the call whole: its tell, its strike, its recovery').toEqual(['recovery', 'strike', 'tell']);
    expect(meals).toBeGreaterThan(NONE);
    expect(most).toBeGreaterThan(NEXT);
    expect(early.gone).toBe(false);
    expect(bag(f).phase).toBe('rest');
  });

  it('5. through the feeding opening too: with the rider beyond the rim she drops open, and the helpers are held until the opening ends', () => {
    const f = queen();
    until(f, () => inMeal(f), 'the Feeding Reach');
    const ring = f.fight.ring!;
    const b = f.body.pos;
    const away = Math.sqrt((ring.x - b.x) * (ring.x - b.x) + (ring.y - b.y) * (ring.y - b.y));
    const turn = away > NEAR ? Math.atan2(ring.y - b.y, ring.x - b.x) : bag(f).aim;
    rideTo(f, at(b, turn, f.data.number('queen.meal.scent_L') * (NEXT + NEAR)));
    until(f, () => f.fight.open, 'the feeding opening');
    expect(standing(f).filter((h) => h.attack === FEEDING_REACH)).toHaveLength(NONE);
    let open = NONE;
    until(f, () => {
      if (!f.fight.open) return true;
      open += NEXT;
      expect(helpersOf(f).length).toBeGreaterThan(NONE);
      for (const e of helpersOf(f)) expect(heldNext(f, e), `helper ${e.id} at tick ${f.state.clock.tick} of the opening`).toBe(true);
      return false;
    }, 'the opening ends');
    expect(open).toBeGreaterThan(NEXT);
  });

  it('6. in the rest after the Feeding Reach, and in the dive after it, the role holds nobody', () => {
    const f = queen();
    until(f, () => inMeal(f), 'the Feeding Reach');
    until(f, () => !inMeal(f), 'the Feeding Reach is over');
    expect(helpersOf(f).length).toBeGreaterThan(NONE);
    tick(f);
    let free = NONE;
    until(f, () => {
      if (bag(f).attack === 'swoop' && bag(f).phase === 'strike') return true;
      free += NEXT;
      for (const e of helpersOf(f)) expect(heldNext(f, e), `helper ${e.id} at tick ${f.state.clock.tick}, ${bag(f).phase} ${bag(f).attack}`).toBe(false);
      return false;
    }, 'the dive after it');
    expect(free).toBeGreaterThan(NEXT);
  });

  it('7. by the data: the call\'s tell, strike and recovery together last no less than a Flier\'s Dive\'s mark stands', () => {
    const f = queen();
    const call = f.ctx.ticks(kitCardNumber(CALL_CARD, 'Tell', 'time_s')) + f.ctx.ticks(kitCardDurationS(CALL_CARD, 'Strike')) + f.ctx.ticks(kitCardDurationS(CALL_CARD, 'Recovery'));
    const dive = f.ctx.ticks(enemyCardNumber(DIVE, 'Tell', 'time_s')) + f.ctx.ticks(enemyCardNumber(DIVE, 'Strike', 'duration_s'));
    expect(call, `the call lasts ${call} ticks, a ${FLIER}'s ${DIVE} stands ${dive}`).toBeGreaterThanOrEqual(dive);
    // And the role's own call is that long (the kit the role reads), with no first-loop extension counted.
    expect(f.ctx.ticks(f.kit.call.tellS) + f.ctx.ticks(f.kit.call.strikeS) + f.ctx.ticks(f.kit.call.recoveryS)).toBe(call);
  });
});
