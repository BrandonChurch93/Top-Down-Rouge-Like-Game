// A turn with no time (the manager's BUILD-38 of Dec 3, 2026, 10:55 PM MT, on Brandon's own words; the lead's
// order of 10:57 PM MT): "A turn narrows the rider by nothing. On the tick his facing changes he is laid
// mirrored, whole, whatever he rides." `facing_flip_s` goes to no time by one row of the pipeline's overrides.
// Here the setting is handed as no time whatever the data holds, so that the scene's readers of it are held at
// 0 ticks before and after the data moves: the rider's item says no turn to a painter (the form a painter lays
// whole and mirrored at once: tests/world/rider/reduce-motion.test.ts), every other body turns on the tick its
// way crosses the dead zone, and nothing of an item is not a number. Every other number is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { facingDeadShare, facingHoldS } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { devMarkTicks } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The setting, and no time: the turn's length under the ruling (hoisted: the mock below is laid before the imports). */
const { FLIP, NO_TIME } = vi.hoisted(() => ({ FLIP: 'facing_flip_s', NO_TIME: 0 }));

vi.mock('../../../src/data/index', async (theirs) => {
  const real = await theirs<typeof import('../../../src/data/index')>();
  return { ...real, settingNumber: (name: string) => (name === FLIP ? NO_TIME : real.settingNumber(name as never)) };
});

function begin(): { model: SceneModel; state: State } {
  return { model: new SceneModel(), state: demoScene(aspectOf(PHASE_1_WINDOWS[0])).state };
}
const NONE: SimEvent[] = [];
function step(model: SceneModel, state: State, alpha: number): DrawItem {
  state.clock.tick++;
  model.tick(state, NONE);
  return copy(model.list(state, alpha)).find((it) => it.kind === 'rider')!;
}
const SHARES = [0, 1 / 2, 1];
/** Every number of an item is a number. */
function whole(item: DrawItem): void {
  for (const [name, value] of Object.entries(item)) if (typeof value === 'number') expect(Number.isFinite(value), name).toBe(true);
}

describe('a turn with no time (facing_flip_s at 0 ticks)', () => {
  it('reads the setting as no time here', () => {
    expect(settingNumber(FLIP as 'facing_flip_s')).toBe(NO_TIME);
    expect(facingHoldS()).toBe(NO_TIME);
    expect(ticksOf(facingHoldS())).toBe(NO_TIME);
  });

  it('lists the rider on the tick his facing changes with his new facing and no turn for a painter to narrow, at every share of the tick and through a row of turns', () => {
    for (const alpha of SHARES) {
      const { model, state } = begin();
      const r = state.rider;
      const before = step(model, state, alpha);
      expect(before.facing).toBe(r.facing);
      // A turn on every tick, then one after a rest: each is whole on its own tick.
      const rests = [1, 1, 1, ticksOf(settingNumber('arrival_grace_s')), 1];
      for (const rest of rests) {
        for (let k = 1; k < rest; k++) step(model, state, alpha);
        r.facing = r.facing === 1 ? -1 : 1;
        const item = step(model, state, alpha);
        expect(item.facing).toBe(r.facing);
        expect([item.since, item.sinceBefore, item.turnFrom]).toEqual([undefined, undefined, undefined]);
        whole(item);
      }
    }
  });

  it('turns every other body on the tick its way leaves the dead zone to the other side, tick after tick, and keeps its side inside the dead zone', () => {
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
    // From side to side on every tick: it turns on every tick.
    const ride = ticksOf(settingNumber('arrival_grace_s'));
    for (let n = 0; n < ride; n++) expect(go(n % 2 === 0 ? -1 : 1, 0)).toBe(n % 2 === 0 ? -1 : 1);
    // Inside the dead zone it keeps the side it had.
    const kept = facing();
    for (let n = 0; n < ride; n++) expect(go((n % 2 === 0 ? -1 : 1) * share / 2, 1)).toBe(kept);
    // No body but the knight carries a turn for a painter to narrow, at this value as at any (the plan narrows
    // no other body: game-plan/ENEMIES-bosses.md l.220, ENEMIES-behaviours.md l.618): a body's `since` is the
    // tick it came on screen, and it has no turn before and no turn's beginning.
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
    expect(devMarkTicks()).toBe(ticksOf(settingNumber('arrival_grace_s')) * 2);
  });
});
