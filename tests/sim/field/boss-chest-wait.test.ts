// A BOSS'S CHEST IS NOT TAKEN BEFORE IT IS SHOWN (the scene's builder's line of Dec 10, 2026, 9:29 AM MT, by
// the lead's sc173 of that day: "a chest that the knight can take must be seen; if the rules let it be taken
// before it is shown, say so and send the owner of the rules one line"; MEASURED by the floors' builder,
// tests/world/floors/giant-chest-after-fall.test.ts of e645f3c4: a knight on the giant's place at the kill
// drops and opens its chest in one step, in no picture).
//
// THE PLAN names the drop and no tick of a touch: game-plan/GAME-PLAN-systems.md l.68, "each drops a chest
// when killed"; game-plan/BALANCE-feel.md l.193, the touch radius of "direct floor pickups (food, chests,
// magnet orb, bomb)"; game-plan/BALANCE-build.md l.118, "Drops stay until taken". THE DEATH,
// game-plan/ENEMIES-bosses.md l.223: "A boss's death plays 0.12 s of hitstop (a tiny freeze) and a shockwave
// of dust, then the body falls and fades in 1.0 s"; l.231: "after the 0.12 s hitstop the four keys take
// 0.25 s each of the 1.0 s fall and fade". THE SCENE (the lead's sc173: "the chest is shown from the fade of
// the last death picture; the rules own moment of the drop unchanged") lists the chest of a boss or a war
// chest from the death's tick and the hitstop, the fall less one key, and the tick after, each in whole
// ticks (src/scenes/level/bodies.ts, deadFightLastKeyTicks, of 13f722a8).
// THE RULE HELD HERE (the field's, src/sim/field/index.ts, collect; its PICK there): a chest of source boss
// or war is touched from that same tick and not before; the death's tick is the boss's own record
// (state.stats.bossKillTicks); the drop is not moved. An elite's chest is touched at once, as before.
// One clause a test. No number of the game is typed: the times are the data's three names, the touch radius
// is the data's, and the counts are of the ticks the tests rode.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { bossChestWaitTicks } from '../../../src/sim/field/chest-wait';
import { field } from '../../../src/sim/field/index';
import { NO_TICK, ticksOf } from '../../../src/sim/index';
import type { ChestSource, Fixture } from '../../../src/sim/contract/index';
import { bossBody, bossFixture, enter, hit, rideTo } from '../boss/helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';
import { fieldFixture, tick } from './helpers';

vi.setConfig({ testTimeout: TEST_LIMIT_MS });

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/**
 * THE WAIT, in ticks of the world from the death's tick: the hitstop, the fall less one key, and the tick
 * after (l.223, l.231; at the tick the fade begins the last picture is still whole), each in whole ticks,
 * as the scene counts them: computed here from the data's three names, and asked below of the one place of
 * the figure (src/sim/field/chest-wait.ts).
 */
const WAIT = ticksOf(settingNumber('boss_death_hitstop_s'))
  + Math.max(NONE, ticksOf(settingNumber('boss_death_fall_s')) - ticksOf(settingNumber('boss_death_key_s'))) + ONCE;
/** The chests of a fight: a middle boss's, and a caught Runner's war chest. */
const OF_A_FIGHT: readonly ChestSource[] = ['boss', 'war'];

/** A chest of a source laid at a place; its id is the count of the chests laid before it. */
function lay(f: Fixture, source: ChestSource, pos: { x: number; y: number }): number {
  const id = f.state.field.chests.length;
  f.state.field.chests.push({ id, pos: { x: pos.x, y: pos.y }, source, baseGold: f.ctx.data.numbers('chest_gold')[NONE]!, opened: false, touched: false });
  return id;
}

/** A boss dies on this tick: the boss's own record of it (src/sim/boss/index.ts, die). */
function dies(f: Fixture): number {
  f.state.stats.bossKillTicks.push(f.state.clock.tick);
  return f.state.clock.tick;
}

/** A place out of his touch: twice the touch radius off him. */
function far(f: Fixture): { x: number; y: number } {
  return { x: f.state.rider.pos.x + TWO * settingNumber('pickup_collect_radius_L'), y: f.state.rider.pos.y };
}

/** The ticks of the world that pass, from now, before the field notes a touch of the chest `id`; the tick it is noted on. */
function touchedAt(f: Fixture, id: number): number {
  // Step 9 of the tick in hand, then tick after tick; a bound of the test: twice the wait.
  field.collect(f.state, f.ctx);
  for (let i = NONE; i < TWO * WAIT && !f.state.field.touchedChests.includes(id); i++) tick(f);
  expect(f.state.field.touchedChests, `the chest ${id} is touched within twice the wait`).toContain(id);
  expect(f.state.field.chests.find((c) => c.id === id)!.touched).toBe(true);
  return f.state.clock.tick;
}

describe('a boss\'s chest is not taken before it is shown (the lead\'s sc173; ENEMIES-bosses.md l.223, l.231)', () => {
  it('the wait is of the plan\'s death: more than the hitstop, less than the hitstop and the whole fall', () => {
    expect(bossChestWaitTicks()).toBeGreaterThan(ticksOf(settingNumber('boss_death_hitstop_s')) + ONCE);
    expect(WAIT).toBeLessThanOrEqual(ticksOf(settingNumber('boss_death_hitstop_s')) + ticksOf(settingNumber('boss_death_fall_s')));
  });

  it('the one place of the figure (the lead\'s word of 9:53 AM MT: the rules and the scene read it from one place) gives the sum of the data\'s three names, and counts by the readers it is given', () => {
    expect(bossChestWaitTicks()).toBe(WAIT);
    const f = fieldFixture();
    expect(bossChestWaitTicks((name) => f.ctx.data.number(name), (seconds) => f.ctx.ticks(seconds))).toBe(WAIT);
    // Readers of its own: every length a whole tick more than the build's.
    const longer = (seconds: number): number => ticksOf(seconds) + ONCE;
    expect(bossChestWaitTicks(settingNumber, longer)).toBe(WAIT + ONCE);
  });

  it.each(OF_A_FIGHT)('a %s chest under the knight on the tick its boss dies is not touched on that tick, nor on any tick of the wait, and is touched on the first tick it is shown', (source) => {
    const f = fieldFixture();
    tick(f, WAIT);
    const died = dies(f);
    const id = lay(f, source, f.state.rider.pos);
    // The kill's own tick, and every tick of the wait but the last.
    field.collect(f.state, f.ctx);
    expect(f.state.field.touchedChests).toEqual([]);
    for (let i = ONCE; i < WAIT; i++) {
      tick(f);
      expect([f.state.clock.tick - died, f.state.field.touchedChests, f.state.field.chests[NONE]!.touched]).toEqual([i, [], false]);
    }
    tick(f);
    expect(f.state.clock.tick).toBe(died + WAIT);
    expect(f.state.field.touchedChests).toEqual([id]);
    expect(f.state.field.chests[NONE]!.touched).toBe(true);
  });

  it('an elite\'s chest under the knight is touched on the tick it drops, as before, though a boss died on that tick', () => {
    const f = fieldFixture();
    tick(f, WAIT);
    const died = dies(f);
    const id = lay(f, 'elite', f.state.rider.pos);
    expect(touchedAt(f, id)).toBe(died);
  });

  it('an elite\'s chest that drops under the knight while a boss\'s chest waits is touched on the tick it drops, and the boss\'s chest still waits', () => {
    const f = fieldFixture();
    tick(f, WAIT);
    const died = dies(f);
    const fight = lay(f, 'boss', f.state.rider.pos);
    tick(f);
    const elite = lay(f, 'elite', f.state.rider.pos);
    field.collect(f.state, f.ctx);
    expect(f.state.field.touchedChests).toEqual([elite]);
    expect(touchedAt(f, fight)).toBe(died + WAIT);
  });

  it.each(OF_A_FIGHT)('a %s chest with no death of a boss on record is touched at once (a chest a test or a save lays: nothing waits on a death that is not told)', (source) => {
    const f = fieldFixture();
    tick(f, WAIT);
    const now = f.state.clock.tick;
    expect(touchedAt(f, lay(f, source, f.state.rider.pos))).toBe(now);
  });

  it('a knight who comes to the chest inside the wait touches it on the first tick it is shown; one who comes after touches it as he comes', () => {
    for (const late of [WAIT - ONCE, WAIT, WAIT + ONCE, TWO * WAIT]) {
      const f = fieldFixture();
      tick(f, WAIT);
      const died = dies(f);
      const id = lay(f, 'boss', far(f));
      field.collect(f.state, f.ctx);
      tick(f, late);
      expect(f.state.field.touchedChests, `out of his touch for ${late} ticks`).toEqual([]);
      // He comes: the chest's place is his.
      f.state.field.chests[NONE]!.pos = { ...f.state.rider.pos };
      expect(touchedAt(f, id), `he comes ${late} ticks after the death`).toBe(died + Math.max(late, WAIT));
    }
  });

  it('the chest of an earlier boss, still on the ground, does not wait again when a later boss dies: it is touched at once, and the later boss\'s own chest waits', () => {
    const f = fieldFixture();
    tick(f, WAIT);
    dies(f);
    const old = lay(f, 'boss', far(f));
    tick(f, TWO * WAIT);
    const died = dies(f);
    const young = lay(f, 'war', f.state.rider.pos);
    f.state.field.chests[old]!.pos = { ...f.state.rider.pos };
    field.collect(f.state, f.ctx);
    expect(f.state.field.touchedChests).toEqual([old]);
    expect(touchedAt(f, young)).toBe(died + WAIT);
    expect(f.state.field.touchedChests).toEqual([old, young]);
  });

  it('a Runner that got away leaves no tick of a death on record (src/sim/boss/index.ts, GOT_AWAY): the chest of an earlier boss is touched at once after it', () => {
    const f = fieldFixture();
    tick(f, WAIT);
    dies(f);
    const old = lay(f, 'boss', far(f));
    tick(f, TWO * WAIT);
    f.state.stats.bossKillTicks.push(NO_TICK);
    const now = f.state.clock.tick;
    f.state.field.chests[old]!.pos = { ...f.state.rider.pos };
    expect(touchedAt(f, old)).toBe(now);
  });

  it('the boss that ends a level drops no chest (ENEMIES-bosses.md l.185) and clears the clock: the chest of an earlier boss is touched at once after its death', () => {
    const f = fieldFixture();
    tick(f, WAIT);
    dies(f);
    const old = lay(f, 'boss', far(f));
    tick(f, TWO * WAIT);
    const now = dies(f);
    f.state.clock.held = 'cleared';
    f.state.field.chests[old]!.pos = { ...f.state.rider.pos };
    expect(touchedAt(f, old)).toBe(now);
  });

  it('with the real boss: the middle boss of the first level, killed with the knight on its place, drops its chest on that tick, and the field notes the touch on the first tick it is shown', () => {
    const f = bossFixture();
    const body = enter(f, NONE);
    rideTo(f, body.pos);
    const died = f.state.clock.tick;
    expect(hit(f, bossBody(f).maxHp).killed).toBe(true);
    // The boss's own record of the tick, and its chest where it fell, under him.
    expect(f.state.stats.bossKillTicks).toEqual([died]);
    expect(f.state.field.chests.map((c) => [c.source, c.pos.x, c.pos.y, c.touched])).toEqual([['boss', f.state.rider.pos.x, f.state.rider.pos.y, false]]);
    const id = f.state.field.chests[NONE]!.id;
    // The fixture's field is the stub's: what the real field keeps of its own is laid by its own init.
    field.init(f.state, f.ctx);
    for (let i = NONE; i < WAIT; i++) {
      field.collect(f.state, f.ctx);
      expect([f.state.clock.tick - died, f.state.field.touchedChests]).toEqual([i, []]);
      f.state.clock.tick += ONCE;
    }
    field.collect(f.state, f.ctx);
    expect(f.state.clock.tick).toBe(died + WAIT);
    expect(f.state.field.touchedChests).toEqual([id]);
  });

  // THE THREE LACKS OF THE KEEPER'S ROW O4214 (the sweep of this file, Dec 15, 2026: three cuts of the src, each
  // ONE line, rode green under every case above), one clause a test. TESTS ALONE: no line of src moves.
  //
  // THE READER OF NUMBERS (the row's first clause). Above, the place is handed the data's own reader or a
  // Ctx's that reads the same, so nothing told a length read by the reader given from one read off the data.
  it.each(['boss_death_hitstop_s', 'boss_death_fall_s', 'boss_death_key_s'] as const)('the one place of the figure reads the %s by the reader of numbers it is given: with that one length twice the data\'s and the others as the data has them, the sum is of the lengths as that reader gives them', (one) => {
    const read = (name: Parameters<typeof settingNumber>[0]): number => (name === one ? TWO : ONCE) * settingNumber(name);
    const own = ticksOf(read('boss_death_hitstop_s')) + Math.max(NONE, ticksOf(read('boss_death_fall_s')) - ticksOf(read('boss_death_key_s'))) + ONCE;
    expect(bossChestWaitTicks(read, ticksOf)).toBe(own);
  });

  // THE READER OF TICKS (the row's third clause). Above, the longer reader adds one tick to the fall and one
  // to the key, and the one is taken from the other: only the hitstop told. Twice over does not cancel.
  it('the one place of the figure counts the hitstop, the fall and the key by the reader of ticks it is given: with every count twice the build\'s, the sum is of the doubled counts', () => {
    const twice = (seconds: number): number => TWO * ticksOf(seconds);
    const own = twice(settingNumber('boss_death_hitstop_s')) + Math.max(NONE, twice(settingNumber('boss_death_fall_s')) - twice(settingNumber('boss_death_key_s'))) + ONCE;
    expect(bossChestWaitTicks(settingNumber, twice)).toBe(own);
  });

  // NO DEATH TOLD (the row's second clause). Above, the cases with no tick of a death on record ride a wait
  // and more before the chest is laid, so nothing told no death from a death at no tick, its wait long over.
  // Here the chest is laid on the first tick of a run (a fixture begins at tick 0: src/sim/contract/fixture.ts,
  // makeFixture), inside what the wait of a death at no tick would be.
  it.each(OF_A_FIGHT)('a %s chest with no death of a boss on record is touched at once on the first tick of a run too', (source) => {
    const f = fieldFixture();
    const now = f.state.clock.tick;
    expect(now).toBeLessThan(NO_TICK + WAIT);
    expect(touchedAt(f, lay(f, source, f.state.rider.pos))).toBe(now);
  });

  it('a Runner that got away with no boss dead before it (NO_TICK alone on record) holds no chest either: a chest of a fight under the knight on the first tick of a run is touched at once', () => {
    const f = fieldFixture();
    f.state.stats.bossKillTicks.push(NO_TICK);
    const now = f.state.clock.tick;
    expect(now).toBeLessThan(NO_TICK + WAIT);
    expect(touchedAt(f, lay(f, 'boss', f.state.rider.pos))).toBe(now);
  });
});
