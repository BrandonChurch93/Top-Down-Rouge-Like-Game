// Quick Chests as the player's option (the manager's point 13; GAME-PLAN-settings.md l.18, "Every setting takes
// effect immediately without restarting a run"; exact-rules D7): the chests read it from the state through the
// contract's one reader, optionOn, so it holds from the start (RunStart.options) and from a change inside a run
// (the logged input `options`), and the data's default quick_chests only when the run gave none. Rides of the
// REAL rules under the loop (createSim on buildModules()): an enemies module of the test lets a chest fall under
// the rider whenever none waits, the field notes the touch, the loop opens it. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingFlag } from '../../../src/data/index';
import { checkReplay, createSim, firstRideStart } from '../../../src/sim/index';
import type { ChestOverlay, Modules, RunStart, Sim } from '../../../src/sim/index';
import { optionOn } from '../../../src/sim/contract/index';
import { RELIC_IDS } from '../../../src/sim/cards/pool';
import { scripted } from '../cards/helpers';
import { waitGuard } from './fixtures';
import { REAL_RIDE_MS } from '../cards/helpers';

/** Every test of this file rides the real rules: its time limit is the ride's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The data's default of Quick Chests: what a run that gave no option rides on. */
const BY_DATA = settingFlag('quick_chests');
/** How many steps a chest may take to open after the one before it closed (a bound on a wait, no number of the game). */
const WAIT = 8;

/** A chest falls under the rider at every tick of the world on which none waits unopened. */
function modules(): Modules {
  const base = scripted({}, (state, ctx) => { ctx.modules.cards.grant(state, ctx, RELIC_IDS[0]!); });
  return {
    ...base,
    enemies: {
      ...base.enemies,
      move(state, ctx) {
        if (state.field.chests.every((chest) => chest.opened)) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    },
  };
}
function startWith(quickChests?: boolean): RunStart {
  const start = firstRideStart();
  if (quickChests !== undefined) start.options = { ...start.options, quickChests };
  return start;
}
const chestOf = (sim: Sim): ChestOverlay | null => (sim.state.run.overlay?.kind === 'chest' ? sim.state.run.overlay : null);
/** The stage a chest with no recipe ready opens on: its decision under Quick Chests, its reveal without. */
const stageBy = (quick: boolean) => (quick ? 'summary' : 'reveal');
/** Step with no input until a chest stands open; its stage is still the one it opened on, since no press came. */
function nextChest(sim: Sim, after: number | null = null): ChestOverlay {
  for (let i = 0; i < WAIT && (chestOf(sim) === null || chestOf(sim)!.chestId === after); i++) sim.step([]);
  const overlay = chestOf(sim);
  expect(overlay).not.toBeNull();
  expect(overlay!.chestId).not.toBe(after);
  expect(overlay!.choices).toEqual([]);
  return overlay!;
}
/** Skip the reveal if the chest stands at one, then Collect, with `beside` in the same call as the Collect. */
function collect(sim: Sim, beside: Parameters<Sim['step']>[0] = []): number {
  const id = chestOf(sim)!.chestId;
  waitGuard(sim);
  if (chestOf(sim)!.stage === 'reveal') { sim.step([{ type: 'skip' }]); waitGuard(sim); }
  expect(chestOf(sim)).toMatchObject({ chestId: id, stage: 'summary' });
  sim.step([{ type: 'prompt', prompt: 'chestCollect' }, ...beside]);
  expect(chestOf(sim)?.chestId).not.toBe(id);
  return id;
}

describe('Quick Chests from the state (GAME-PLAN-settings.md l.18; exact-rules D7)', () => {
  it('at the start: what the run gave stands, on or off; a run that gave none rides on the data\'s quick_chests', () => {
    for (const given of [true, false, undefined]) {
      const sim = createSim(startWith(given), 1, 'computer', modules());
      const quick = given ?? BY_DATA;
      expect(optionOn(sim.state, sim.ctx.data, 'quickChests')).toBe(quick);
      const first = nextChest(sim);
      expect(first.stage).toBe(stageBy(quick));
      // Under Quick Chests the decision keeps the guard of an opening, and no reveal is ever stood at.
      expect(first.inputFrom).toBeGreaterThan(sim.state.run.gateTick);
      const second = nextChest(sim, collect(sim));
      expect(second.stage).toBe(stageBy(quick));
    }
    // The two answers differ, or the test proves nothing.
    expect(stageBy(true)).not.toBe(stageBy(false));
  });

  /** A ride that changes the option twice: under an open chest, then in the call of a Collect. */
  function changed(): { sim: Sim; stages: string[] } {
    const sim = createSim(startWith(), 1, 'computer', modules());
    const stages: string[] = [];
    // The first chest opens on the data's default.
    const first = nextChest(sim);
    stages.push(first.stage);
    // The change comes while it stands open: the chest already open keeps the stage it opened on.
    waitGuard(sim);
    const tick = sim.state.clock.tick;
    sim.step([{ type: 'options', quickChests: !BY_DATA }]);
    expect(sim.state.clock.tick).toBe(tick);
    expect(optionOn(sim.state, sim.ctx.data, 'quickChests')).toBe(!BY_DATA);
    expect(chestOf(sim)).toBe(first);
    expect(first.stage).toBe(stages[0]);
    // The next chest, and the one after it, open by the change.
    const second = nextChest(sim, collect(sim));
    stages.push(second.stage);
    const third = nextChest(sim, collect(sim));
    stages.push(third.stage);
    // Changed back in the very call of the Collect: it stands from that call's world tick, so the chest that
    // falls in it opens by it.
    const fourth = nextChest(sim, collect(sim, [{ type: 'options', quickChests: BY_DATA }]));
    stages.push(fourth.stage);
    expect(optionOn(sim.state, sim.ctx.data, 'quickChests')).toBe(BY_DATA);
    collect(sim);
    return { sim, stages };
  }

  it('a change inside a run holds from the next chest on; the chest already open keeps its stage', () => {
    const { sim, stages } = changed();
    expect(stages).toEqual([stageBy(BY_DATA), stageBy(!BY_DATA), stageBy(!BY_DATA), stageBy(BY_DATA)]);
    expect(sim.state.stats.chests).toBeGreaterThanOrEqual(stages.length);
  });

  it('the replay of such a run is equal, and holds the changes: without them the same file plays another run', () => {
    const { sim } = changed();
    const file = sim.replay();
    const changes = file.inputs.filter((input) => input.type === 'options');
    expect(changes.map((input) => input.type === 'options' && input.quickChests)).toEqual([!BY_DATA, BY_DATA]);
    expect(file.start.options).toBeUndefined();
    const check = checkReplay(file, modules());
    expect(check.equal).toBe(true);
    expect(check.checkpoints).toBeGreaterThan(0);
    // The same file with the changes taken out: the chests open otherwise, and the replay is not equal.
    const without = { ...file, inputs: file.inputs.filter((input) => input.type !== 'options') };
    expect(checkReplay(without, modules()).equal).toBe(false);
  });
});
