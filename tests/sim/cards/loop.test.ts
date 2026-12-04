// The cards and the chests under the loop of the rules (src/sim/loop/): a short ride in which a small field of
// the test hands out XP and drops chests, every hand and every chest is answered through the loop's inputs, and
// the replay of the ride is equal at every checkpoint. No number of the game is typed: the lengths below are
// sizes of the test, in settings of the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildModules, checkReplay, createSim, firstRideStart } from '../../../src/sim/index';
import type { InputBody, Modules, SimEvent } from '../../../src/sim/index';
import { cards } from '../../../src/sim/cards/index';
import { chests } from '../../../src/sim/chests/index';
import { REAL_RIDE_MS } from './helpers';

/** Every test of this file rides the real rules: its time limit is the ride's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The modules of the game with the cards and the chests real, and a field that pays XP and drops chests by the clock. */
function modules(): Modules {
  const base = buildModules();
  return {
    ...base,
    cards,
    chests,
    field: {
      ...base.field,
      collect(state, ctx) {
        const every = ctx.ticks(settingNumber('card_input_delay_s'));
        if (state.clock.tick % every !== 0) return;
        // XP by the need of the level: now a part of a level, now two levels at once (two hands in a chain).
        const need = ctx.modules.cards.xpForNextLevel(state, ctx);
        const turn = state.clock.tick / every;
        ctx.modules.cards.gainXp(state, ctx, turn % settingNumber('hand_size') === 0 ? need + need : Math.ceil(need / settingNumber('hand_size')), 'gem');
        if (turn % settingNumber('rank_cap') === 0) {
          const chest = ctx.modules.chests.drop(state, ctx, { x: 0, y: 0 }, 'elite');
          chest.touched = true;
          state.field.touchedChests.push(chest.id);
        }
      },
    },
  };
}

/** The answer of the open overlay: turn by turn another answer, so that picks, tools and Skip all come up. */
function answerOf(state: ReturnType<typeof createSim>['state'], turn: number): InputBody[] {
  const overlay = state.run.overlay;
  if (overlay === null || state.run.gateTick < overlay.inputFrom) return [];
  if (overlay.kind === 'chest') {
    if (overlay.stage === 'choice') return [{ type: 'prompt', prompt: 'chestChoice', choice: null }];
    return [{ type: 'prompt', prompt: turn % overlay.count === 0 ? 'chestRedraw' : 'chestCollect' }];
  }
  if (overlay.kind !== 'hand') return [];
  const position = turn % overlay.cards.length;
  const tools: InputBody[] = [{ type: 'reroll' }, { type: 'hold', position }, { type: 'skip' }, { type: 'banish', position }, { type: 'confirm' }];
  return turn % tools.length === position ? [tools[turn % tools.length]!] : [{ type: 'pick', position }];
}

function ride(seed: number) {
  const sim = createSim({ ...firstRideStart(), purchases: { ...firstRideStart().purchases, chestRedraw: true } }, seed, 'computer', modules());
  const events: SimEvent[] = [];
  const steps = sim.ctx.ticks(settingNumber('card_input_delay_s')) * settingNumber('hand_size') * settingNumber('rank_cap') * settingNumber('rank_cap');
  for (let i = 0; i < steps; i++) events.push(...sim.step(answerOf(sim.state, i)).events);
  return { sim, events };
}

describe('the cards and the chests under the loop', () => {
  it('hands and chests open, are answered and close; the build grows; the replay is equal at every checkpoint', () => {
    const { sim, events } = ride(settingNumber('hand_size'));
    const count = (type: SimEvent['type']) => events.filter((e) => e.type === type).length;
    expect(count('handOpened')).toBeGreaterThan(settingNumber('early_new_weapon_hands'));
    expect(count('handPicked')).toBeGreaterThan(0);
    expect(count('chestOpened')).toBeGreaterThan(0);
    expect(count('chestCollected')).toBeGreaterThan(0);
    expect(count('handOpened')).toBe(sim.state.xp.handsShown);
    expect(count('handPicked') + count('handSkipped')).toBe(sim.state.xp.handsShown - (sim.state.run.overlay?.kind === 'hand' ? 1 : 0));
    expect(count('chestOpened')).toBe(sim.state.stats.chests);
    expect(sim.state.build.weapons.length + sim.state.build.relics.length).toBeGreaterThan(0);
    expect([...sim.state.build.weapons, ...sim.state.build.relics].every((s) => s.rank <= settingNumber('rank_cap'))).toBe(true);
    // Every hand is one draw by its number, with its Rerolls and refills after it.
    expect(new Set(sim.state.draws.levelUp.map((d) => d.object)).size).toBe(sim.state.xp.handsShown);
    const why = sim.state.log.checkpoints.map((c) => c.why);
    for (const w of ['beforeHand', 'afterPick', 'beforeChest', 'afterCollect'] as const) expect(why).toContain(w);
    const check = checkReplay(sim.replay(), modules());
    expect(check.difference).toBeNull();
    expect(check.equal).toBe(true);
    expect(check.matched).toBe(sim.state.log.checkpoints.length);
  });

  it('the same seed gives the same ride; another seed another', () => {
    const a = ride(settingNumber('hand_size'));
    const b = ride(settingNumber('hand_size'));
    const c = ride(settingNumber('rank_cap'));
    expect(a.sim.hash()).toBe(b.sim.hash());
    expect(a.sim.hash()).not.toBe(c.sim.hash());
  });
});
