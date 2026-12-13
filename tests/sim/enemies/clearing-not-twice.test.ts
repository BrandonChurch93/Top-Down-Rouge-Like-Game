// O3495: THE FIELD IS NOT CLEARED A SECOND TIME IN A WARNING LAID ANEW AT A TAKE-UP (the keeper's row O3495 of
// Dec 12, 2026; the lead's bb113 (4)).
// THE PLAN, game-plan/GAME-PLAN-exact-rules.md l.125, H4: "On resuming live play, replay its full warning and
//   start the same boss at full health and the opening phase, not its recorded tell or old helper positions.
//   Do not run field clearing or pay warning loot a second time."
//   game-plan/ENEMIES-bosses.md l.60: "At 1.0 s: the field clears"; l.72: "Enemy shots and harmful ground
//   marks still on screen vanish, and marks not yet released are dropped."
// THE DOOR, the contract's (src/sim/contract/cleared.ts, `clearedBeforeOf`): `BossFight.clearedBefore`, a
//   presence the boss writes only where a take-up makes anew a fight whose field was cleared before the save.
// WHAT STOOD: the enemies' clearing (src/sim/enemies/index.ts, fieldClears) counted back from the end of the
//   warning laid anew, or read the tick the fight tells, and ran its four clearings again: the shots, the
//   effects of the field, the broods and the blasts.
// One clause a test, on the enemies' own bed, the fight written by hand as the boss writes it. Each thing of
// the four clearings is laid in a warning so that it would outlive the tick the clearing falls on:
//   1. the witness, each of the five things: in a warning of play, which says no such word, it goes on the
//      clearing's tick (green before the cure and after: the pair of 2, the same bed but for the word);
//   2. each of the five things: in a warning that says the field was cleared before, it stands through the
//      tick the clearing would fall on;
//   3. the same where the fight tells the tick of its clearing: the told tick is not asked either;
//   4. play goes on in such a warning: the Toad's glob lands and its pool is laid.
// The five things: a Toad's glob in flight (the shots); a warned Lingering Bile ring and a Cinder Fall pulse
// in its tell (the effects); a Splitter's brood that has not risen (the broods); a dead Sapper's pop (the
// blasts).
// NOT HELD HERE: who writes the word and when (the boss's, tests/sim/boss/taken-up-says-cleared-before.test.ts);
// the bodies the boss takes at its clearing (the boss's); a lord's warning (clearing.test.ts). Not a test of
// the view: every bed is laid at a view of 1 by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { BossFight, Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { BILE_CARRIERS, BILE_POOL, CINDER_CARRIERS, PULSE, bileMeasures, cinderMeasures, claimBile, leaveBile } from '../../../src/sim/enemies/landrule';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

const LIMIT_MS = RIDE_LIMIT_MS;
const BOLT = 'Single Bolt, Skirmisher';
const ACID = 'Acid Glob and Puddle, LA3 Venom Toad';
const LIT = 'Lit Fuse, Sapper';
const SHOT = 'skirmisher.shot';
const POOL = 'skirmisher.pool';
const TOAD_HANDS = [SHOT, 'skirmisher.reserve', POOL];
const BROOD_HANDS = ['splitter.birth', 'splitter.seed'];
const POP = 'sapper.dead';

/** The word of the contract's door, said by hand as the boss says it at a take-up after the clearing. */
const CLEARED_BEFORE: Partial<BossFight> = { clearedBefore: true };

const bed1 = (): Bed => makeBed(undefined, VIEW_OF_ONE);
const of = (bed: Bed, hands: readonly string[]): Hazard[] => bed.state.hazards.filter((h) => hands.includes(h.own['hand'] as string) && h.phase !== 'spent');
const kill = (bed: Bed, e: Enemy): void => bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
const near = (bed: Bed, d: number): Vec => ({ x: bed.state.rider.pos.x + d, y: bed.state.rider.pos.y });
/** The wait from a warning's first tick to its clearing, in ticks. */
const wait = (bed: Bed): number => bed.ctx.ticks(proseNumber('boss_warning_field_clears_at_s'));

/** A middle boss's warning that begins on this tick, as the boss writes it; the tick its field would clear. */
function warn(bed: Bed, more: Partial<BossFight>): number {
  const tick = bed.state.clock.tick;
  bed.state.boss = {
    fight: 0, last: false, card: '', enemyId: -1, stage: 'warning', warningUntil: tick + bed.ctx.ticks(settingNumber('boss_warning_s')),
    ring: null, open: false, openUntil: 0, own: {}, ...more,
  };
  return tick + wait(bed);
}

/** One tick as the loop orders it: the enemies' move, then the clean-up. No body is taken: that is the boss's. */
function tick(bed: Bed): void {
  bed.state.clock.tick += 1;
  bed.ctx.modules.enemies.move(bed.state, bed.ctx);
  bed.ctx.modules.enemies.cleanUp(bed.state, bed.ctx);
  bed.events.push(...bed.ctx.takeEvents());
}

/** Ridden to a tick; the bound is the tick itself. */
function to(bed: Bed, at: number): void {
  for (let n = bed.state.clock.tick; n < at; n++) tick(bed);
}

/** A warning begun and ridden half of the way to its clearing: what is laid then is in its tell at it. */
function warned(bed: Bed, more: Partial<BossFight>): number {
  const clearAt = warn(bed, more);
  to(bed, clearAt - Math.floor(wait(bed) / 2));
  return clearAt;
}

/** What a case lays: the tick the clearing would fall on, and how many of its things stand. */
interface Laid { clearAt: number; still: () => number }

/** The five things, each laid so that it would outlive the tick of the clearing. */
const THINGS: { name: string; lay: (bed: Bed, more: Partial<BossFight>) => Laid }[] = [
  {
    name: 'a Toad\'s glob in flight (the shots)',
    lay: (bed, more) => {
      // The warning begins as the Toad winds up: its wind-up is shorter than the wait for the clearing, and
      // its glob's flight carries past it.
      const e = bed.put(bodyId(bed.data, 'LA3', 'Venom Toad'), 'regular', near(bed, (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2));
      const most = bed.ctx.ticks(num(BOLT, 'tell_s')) * 4;
      for (let n = 0; n < most && keysOf(e).st !== 'tell'; n++) bed.step();
      expect(keysOf(e).st, 'the Toad winds up').toBe('tell');
      const clearAt = warn(bed, more);
      for (let n = 0; n < most && of(bed, [SHOT]).length === 0; n++) bed.step();
      expect(of(bed, [SHOT]).length, 'the glob is loosed').toBe(1);
      return { clearAt, still: () => of(bed, TOAD_HANDS).length };
    },
  },
  {
    name: 'a warned Lingering Bile ring (the effects)',
    lay: (bed, more) => {
      const clearAt = warned(bed, more);
      const e = bed.put(bodyId(bed.data, 'LA3', BILE_CARRIERS[0]!), 'regular', near(bed, bileMeasures().radius * 4));
      expect(claimBile(bed.state, bed.ctx, e)).not.toBeNull();
      const ring = leaveBile(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, { ...e.pos }, 0, false);
      expect(ring, 'the ring is warned').not.toBeNull();
      expect(ring!.endAt).toBeGreaterThan(clearAt);
      return { clearAt, still: () => of(bed, [BILE_POOL]).length };
    },
  },
  {
    name: 'a Cinder Fall pulse in its tell (the effects)',
    lay: (bed, more) => {
      const clearAt = warned(bed, more);
      const e = bed.put(bodyId(bed.data, 'LA6', CINDER_CARRIERS[0]!), 'regular', near(bed, -cinderMeasures().radius * 4));
      kill(bed, e);
      const pulse = bed.state.hazards.find((h) => h.own['hand'] === PULSE && h.ownerId === e.id);
      expect(pulse, 'the pulse is warned').toBeDefined();
      expect(pulse!.liveAt).toBeGreaterThan(clearAt);
      return { clearAt, still: () => of(bed, [PULSE]).length };
    },
  },
  {
    name: 'a Splitter\'s brood that has not risen (the broods)',
    lay: (bed, more) => {
      const clearAt = warned(bed, more);
      const e = bed.put(bodyId(bed.data, 'LA2', 'Bramble Pod'), 'regular', near(bed, bileMeasures().radius * 4));
      kill(bed, e);
      expect(of(bed, BROOD_HANDS).length, 'the brood is laid').toBeGreaterThan(0);
      // The last of its circles would bear its child after the clearing.
      expect(Math.max(...of(bed, BROOD_HANDS).map((h) => h.endAt))).toBeGreaterThan(clearAt);
      return { clearAt, still: () => of(bed, BROOD_HANDS).length };
    },
  },
  {
    name: 'a dead Sapper\'s pop (the blasts)',
    lay: (bed, more) => {
      // A Sapper killed on the tick before the clearing leaves its pop, which waits with no body.
      const clearAt = warned(bed, more);
      const dead = bed.put(bodyId(bed.data, 'LA1', 'Siege Sapper'), 'regular', near(bed, num(LIT, 'range_L') * 4));
      dead.slowMult = 0;
      to(bed, clearAt - 1);
      kill(bed, dead);
      expect(of(bed, [POP]).length, 'the pop is laid').toBe(1);
      expect(of(bed, [POP])[0]!.endAt).toBeGreaterThan(clearAt);
      return { clearAt, still: () => of(bed, [POP]).length };
    },
  },
];

/** A thing laid in a warning and ridden to the tick its clearing would fall on: how many of it stand then. */
function atClearing(lay: (bed: Bed, more: Partial<BossFight>) => Laid, more: Partial<BossFight>): number {
  const bed = bed1();
  const { clearAt, still } = lay(bed, more);
  expect(bed.state.clock.tick, 'the witness: laid before the clearing').toBeLessThan(clearAt);
  to(bed, clearAt - 1);
  expect(still(), 'the witness: it stands on the tick before').toBeGreaterThan(0);
  tick(bed);
  expect(bed.state.clock.tick).toBe(clearAt);
  return still();
}

describe('O3495: the field is not cleared a second time in a warning laid anew at a take-up (exact-rules l.125, H4)', () => {
  it.each(THINGS)('1. the witness, $name: in a warning of play it goes on the clearing\'s tick', { timeout: LIMIT_MS }, ({ lay }) => {
    expect(atClearing(lay, {})).toBe(0);
  });

  it.each(THINGS)('2. $name: in a warning that says the field was cleared before, it stands through the tick the clearing would fall on', { timeout: LIMIT_MS }, ({ lay }) => {
    expect(atClearing(lay, CLEARED_BEFORE)).toBeGreaterThan(0);
  });

  it.each(THINGS)('3. $name: the same where the fight tells the tick of its clearing, which is not asked either', { timeout: LIMIT_MS }, ({ lay }) => {
    const told = (bed: Bed, more: Partial<BossFight>): Laid => {
      // The tick the fight tells is the tick the plan gives: the bed's own tick at the warning's start is not
      // known before the case lays it, so the word is laid with the warning and the tick written after.
      const laid = lay(bed, more);
      bed.state.boss!.clearAt = laid.clearAt;
      return laid;
    };
    expect(atClearing(told, {}), 'the witness: a told tick clears in a warning of play').toBe(0);
    expect(atClearing(told, CLEARED_BEFORE)).toBeGreaterThan(0);
  });

  it('4. play goes on in such a warning: the Toad\'s glob lands and its pool is laid', { timeout: LIMIT_MS }, () => {
    const bed = bed1();
    const { clearAt } = THINGS[0]!.lay(bed, CLEARED_BEFORE);
    to(bed, clearAt);
    // Through the glob's flight and the pool's tell: the bound of the wait.
    const through = bed.ctx.ticks(num(BOLT, 'shotTravel_s') + num(ACID, 'poolTell_s'));
    let pool = 0;
    for (let n = 0; n < through && pool === 0; n++) {
      tick(bed);
      pool = of(bed, [POOL]).length;
    }
    expect(pool).toBeGreaterThan(0);
  });
});
