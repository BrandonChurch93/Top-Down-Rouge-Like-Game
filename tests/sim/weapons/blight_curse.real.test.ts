// The Blight Curse inside the real loop with the real enemies, director, rider, field and boss: a ride of the
// first level through createSim in which the weapon is owned from the start (once at rank 1, once at its
// evolved form), to the first fight and one checkpoint's time into it. What is asked: no throw; the damage the
// stats count for it stands within an order of size of its check row; the replay plays again equal.
// The ride is tests/sim/weapons/real_ride.ts. No number of the game is typed here.
// Each ride and its replay are a test apiece (the ride is asked for `SPLIT`), each within the same limit: a
// ride among a crowd and its replay each take the machine about as long. Every ask stands as it was.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { buildModules } from '../../../src/sim/index';
import type { RemoveHow } from '../../../src/sim/index';
import { data, level } from '../integration/bed';
import { run, weaponFixture } from './helper';
import { ORDER, RANK_CAP, SPLIT, enemiesNoteDepartures, replayed, ride } from './real_ride';
import type { Ride } from './real_ride';

const ID = 'blight_curse';
/** A ride and its replay take seconds of the machine, not of the game: the test's own time limit, in milliseconds. */
const LIMIT = (level.lengthS + level.lengthS) * data.stepHz;

function rode(r: Ride): void {
  expect(r.threw).toBeNull();
  // It came to the first fight, at or after the fight's time on the wave clock, and rode a checkpoint's time into it.
  expect(r.route).toBeNull();
  expect(r.fightAt).toBeGreaterThanOrEqual(level.fights[0]!.atS * data.stepHz);
  expect(r.endTick).toBe(r.fightAt + settingNumber('run_checkpoint_s') * data.stepHz);
  // The damage the stats count for it is the damage the events told of it.
  expect(r.dealt).toBeGreaterThan(0);
  expect(r.dealt).toBeCloseTo(r.told);
  // In the fight the knight rides at the boss, and the weapon strikes the boss's own body.
  expect(r.dealtInFight).toBeGreaterThan(0);
  expect(r.toBoss).toBeGreaterThan(0);
  // Over the seconds in which it dealt any, its damage a second stands within an order of size of its check
  // rows: no less than the One target of the row it began at over ORDER, no more than the Crowd of the row it
  // ended at times ORDER.
  expect(r.perActiveSecond).toBeGreaterThanOrEqual(r.startRow.one / ORDER);
  expect(r.perActiveSecond).toBeLessThanOrEqual(r.endRow.crowd * ORDER);
}

/**
 * The Blight Curse reads a death from state.departed (the contract's revision 1). OWED by the enemies and the
 * boss modules: until their kill and removal note a departure there, Pestilence has no death to read inside
 * the real loop. The two tests below stand for the two states; the one that does not apply is skipped.
 */
const noted = enemiesNoteDepartures();
let kept: Ride | undefined;
/** The evolved ride, ridden once for the tests that read it. */
const evolvedRide = (): Ride => (kept ??= ride(ID, RANK_CAP, 'evolved', SPLIT));

describe('the Blight Curse in the real loop: the first level to the first fight and into it', () => {
  describe('owned at rank 1 from the start', () => {
    let r: Ride | null = null;

    it('the ride', () => {
      r = ride(ID, 1, 'base', SPLIT);
      rode(r);
      // Below its evolved form the Curse bursts into nothing.
      expect(r.curse.bursts).toBe(0);
    }, LIMIT);

    it('its replay', () => {
      replayed(r);
    }, LIMIT);
  });

  describe('owned at its evolved form from the start', () => {
    it('the ride', () => {
      const r = evolvedRide();
      rode(r);
      expect(r.rank).toBe(RANK_CAP);
      expect(r.endRow.label).toBe('Evolved');
      // (b) The Blight Curse at a boss warning: the field clearing took bodies off the field, cursed ones among
      // them, and no burst of the ride was born of a body that was neither told killed nor a boss.
      expect(r.curse.clearings).toBeGreaterThan(0);
      expect(r.curse.cleared).toBeGreaterThan(0);
      expect(r.curse.ofNeither).toBe(0);
      expect(r.curse.ofKilled + r.curse.ofBoss).toBe(r.curse.bursts);
    }, LIMIT);

    it('its replay', () => {
      replayed(evolvedRide());
    }, LIMIT);
  });

  it.runIf(noted)('Pestilence in the real loop: cursed bodies that die burst, and the cursed bodies the field clearing takes do not', () => {
    const r = evolvedRide();
    expect(r.curse.bursts).toBeGreaterThan(0);
    // Whether a cursed body stood on the field at the clearing is a chance of the ride, not a law (the
    // ride's facts tell it); the law is that no burst is born of a body that was not killed. The clearing
    // itself is made to happen below, with the real enemies' own removal.
    expect(r.curse.ofNeither).toBe(0);
  }, LIMIT);

  it.runIf(!noted)('OWED: the real enemies note no departure yet, so Pestilence reads no death in the real loop and bursts into nothing', () => {
    const r = evolvedRide();
    expect(r.curse.bursts).toBe(0);
  }, LIMIT);
});

/**
 * (b) made to happen: two bodies of the level, put on the field by the real enemies module, are cursed by the
 * evolved Curse; one of them then leaves by the real module's own hand, and the weapon fires on for a
 * checkpoint's time. Told: whether a Pestilence burst was born in that time.
 */
function burstsAfter(leave: 'kill' | RemoveHow): boolean {
  const enemies = buildModules().enemies;
  const fx = weaponFixture(ID, RANK_CAP, 'evolved', { modules: { enemies } });
  const body = taughtBodies(data, level)[0]!.id;
  const at = fx.state.rider.pos;
  const pair = [at, at].map((pos) => enemies.spawn(fx.state, fx.ctx, { body, form: 'regular', pos: { ...pos }, hpMult: 1, hp: Number.MAX_SAFE_INTEGER, slot: -1 }));
  const marked = (): number[] => ((fx.slot.own['marks'] ?? []) as unknown as { id: number }[]).map((m) => m.id);
  const pest = (): boolean => ((fx.slot.own['threads'] ?? []) as unknown as { pest: boolean }[]).some((t) => t.pest);
  const span = settingNumber('run_checkpoint_s') * data.stepHz;
  // Fire until both carry the curse's mark.
  for (let t = 0; t < span && !pair.every((e) => marked().includes(e.id)); t += 1) run(fx, 1);
  expect(pair.every((e) => marked().includes(e.id))).toBe(true);
  expect(pest()).toBe(false);
  const gone = pair[0]!;
  if (leave === 'kill') enemies.kill(fx.state, fx.ctx, gone.id, null);
  else enemies.remove(fx.state, fx.ctx, gone.id, leave);
  expect(fx.state.departed.some((d) => d.enemyId === gone.id && d.credit === (leave === 'kill'))).toBe(true);
  let born = false;
  for (let t = 0; t < span; t += 1) {
    run(fx, 1);
    born ||= pest();
  }
  return born;
}

describe.runIf(noted)('the Blight Curse and the real enemies\' removals (a boss warning, the far removal, a withdrawal, a helper fading)', () => {
  it('a cursed body the real enemies kill bursts: the test can see a burst', () => {
    expect(burstsAfter('kill')).toBe(true);
  });

  const ways: RemoveHow[] = ['clearedOnScreen', 'silent', 'withdrawn', 'faded'];
  for (const how of ways) {
    it(`a cursed body the real enemies remove as '${how}' bursts into nothing: a removal is not read as a death`, () => {
      expect(burstsAfter(how)).toBe(false);
    });
  }
});
