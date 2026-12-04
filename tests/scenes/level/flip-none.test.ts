// A turn with no time (the manager's BUILD-38 of Dec 3, 2026, 10:55 PM MT, on Brandon's own words; the lead's
// ruling of 11:20 PM MT): "A turn narrows the rider by nothing. On the tick his facing changes he is laid
// mirrored, whole, whatever he rides." `facing_flip_s` goes to no time by one row of the pipeline's overrides.
// Here the setting is handed as no time whatever the data holds, so that the scene is held at 0 ticks before
// and after the data moves:
//  - the RIDER's turn reads the data's setting by a name of its own (riderFlipS): the beginning of a turn
//    (turnFrom) is the turn itself, on every turn, and every number of his item is a number;
//  - an ENEMY's turn stays as it was: its hold between two turns is the scene's own (enemyTurnHoldS), the
//    plan's 0.10 s of the day of the ruling, and no reader of `facing_flip_s`;
//  - the dev sheets' marks have a length of their own.
// The turn at a flip above no time is held in seam-rider.test.ts, by a flip of that file's own hand.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import settingsProvenance from '../../../src/data/provenance/settings.json';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { isKnight } from '../../../src/scenes/level/kinds';
import { enemyTurnHoldS, facingDeadShare, riderFlipS } from '../../../src/scenes/level/bodies';
import { demoScene, devMarkTicks } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The setting, and no time: the turn's length under the ruling (hoisted: the mock below is laid before the imports). */
const { FLIP, NO_TIME } = vi.hoisted(() => ({ FLIP: 'facing_flip_s', NO_TIME: 0 }));

vi.mock('../../../src/data/index', async (theirs) => {
  const real = await theirs<typeof import('../../../src/data/index')>();
  return { ...real, settingNumber: (name: string) => (name === FLIP ? NO_TIME : real.settingNumber(name as never)) };
});

/**
 * The plan's own `facing_flip_s` (game-plan/BALANCE-feel.md l.520): where a row of the pipeline's overrides
 * moved it, the value the plan gives, kept in the data's provenance; else the data's value as it stands.
 */
async function planFlipS(): Promise<number> {
  const record = (settingsProvenance as unknown as Record<string, { overridden?: { plan_value: string } } | undefined>)[FLIP];
  if (record?.overridden) return Number(record.overridden.plan_value);
  return (await vi.importActual<typeof import('../../../src/data/index')>('../../../src/data/index')).settingNumber('facing_flip_s');
}

function begin(): { model: SceneModel; state: State } {
  return { model: new SceneModel(), state: demoScene(aspectOf(PHASE_1_WINDOWS[0])).state };
}
const NONE: SimEvent[] = [];
function step(model: SceneModel, state: State, alpha: number): DrawItem {
  state.clock.tick++;
  model.tick(state, NONE);
  return copy(model.list(state, alpha)).find(isKnight)!;
}
const SHARES = [0, 1 / 2, 1];
/** Every number of an item is a number. */
function whole(item: DrawItem): void {
  for (const [name, value] of Object.entries(item)) if (typeof value === 'number') expect(Number.isFinite(value), name).toBe(true);
}

describe('a turn with no time (facing_flip_s at 0 ticks)', () => {
  it('reads the setting as no time here: the rider\'s flip is no ticks, and an enemy\'s hold is not', () => {
    expect(settingNumber(FLIP as 'facing_flip_s')).toBe(NO_TIME);
    expect(riderFlipS()).toBe(NO_TIME);
    expect(ticksOf(riderFlipS())).toBe(NO_TIME);
    expect(ticksOf(enemyTurnHoldS())).toBeGreaterThan(NO_TIME);
  });

  it('lists the rider on the tick his facing changes with his new facing, the turn\'s beginning the turn itself, at every share of the tick and through a row of turns', () => {
    for (const alpha of SHARES) {
      const { model, state } = begin();
      const r = state.rider;
      const before = step(model, state, alpha);
      expect(before.facing).toBe(r.facing);
      expect([before.since, before.sinceBefore, before.turnFrom]).toEqual([undefined, undefined, undefined]);
      // A turn on every tick, then one after a rest: each is whole on its own tick, and begins at its own tick.
      const rests = [1, 1, 1, ticksOf(settingNumber('arrival_grace_s')), 1];
      let last: number | undefined;
      for (const rest of rests) {
        for (let k = 1; k < rest; k++) {
          const held = step(model, state, alpha);
          // Between two turns nothing of the turn moves.
          expect([held.facing, held.since, held.turnFrom]).toEqual([r.facing, last, last]);
        }
        r.facing = r.facing === 1 ? -1 : 1;
        const item = step(model, state, alpha);
        const now = state.clock.tick;
        expect(item.facing).toBe(r.facing);
        expect([item.since, item.turnFrom, item.sinceBefore]).toEqual([now, now, last]);
        whole(item);
        last = now;
      }
    }
  });

  it('turns an enemy as before the ruling: by the dead zone, and once a hold of the scene\'s own, the plan\'s flip of the day of the ruling', async () => {
    // The hold is the plan's own value of the mount's flip, and no reader of the setting that went to no time.
    expect(enemyTurnHoldS()).toBe(await planFlipS());
    const hold = ticksOf(enemyTurnHoldS());
    expect(hold).toBeGreaterThan(1);
    const { model, state } = begin();
    const body: Enemy = state.enemies[0]!;
    const share = facingDeadShare();
    const facing = (): number => model.list(state, 0).find((it) => it.kind === 'enemy' && it.id === body.id)!.facing;
    const go = (vx: number, vy: number): number => {
      state.clock.tick++;
      body.vel = { x: vx, y: vy };
      model.tick(state, NONE);
      return facing();
    };
    expect(go(1, 0)).toBe(1);
    // Inside the dead zone it keeps the side it had.
    for (let n = 0; n < hold * 2; n++) expect(go((n % 2 === 0 ? -1 : 1) * share / 2, 1)).toBe(1);
    // Clearly to the left: it turns on that tick. Clearly to the right from the next tick: held for the
    // hold's ticks, then it turns. RED CONTROL: with the hold read from the setting at no time it turned at once.
    expect(go(-1, 1)).toBe(-1);
    for (let n = 1; n < hold; n++) expect(go(1, 0), `tick ${n} of the hold`).toBe(-1);
    expect(go(1, 0)).toBe(1);
    // No body but the knight carries a turn for a painter to narrow (the plan narrows no other body:
    // game-plan/ENEMIES-bosses.md l.220, ENEMIES-behaviours.md l.618): a body's `since` is the tick it came on
    // screen, and it has no turn before and no turn's beginning.
    const bodies = copy(model.list(state, 1 / 2)).filter((it) => it.kind === 'enemy');
    expect(bodies.length).toBeGreaterThan(0);
    for (const it of bodies) {
      whole(it);
      const e = state.enemies.find((b) => b.id === it.id);
      if (e) expect(it.since).toBe(e.onScreenTick >= 0 ? e.onScreenTick : undefined);
      expect([it.sinceBefore, it.turnFrom]).toEqual([undefined, undefined]);
    }
  });

  it('gives the dev sheets a length of their own for a mark, longer than no time', () => {
    expect(devMarkTicks()).toBeGreaterThan(NO_TIME);
    expect(Number.isInteger(devMarkTicks())).toBe(true);
    // No reader of the setting that went to no time: the length is that of the first elite's grace, twice.
    expect(devMarkTicks() % ticksOf(settingNumber('arrival_grace_s'))).toBe(NO_TIME);
  });
});
