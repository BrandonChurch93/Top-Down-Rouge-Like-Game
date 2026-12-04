// The Skip of a chest's reveal (the manager's ruling of Dec 2, point 12: "the screen sends its `skip` when the
// guard is over, or again until it is taken"). The rules drop a skip inside card_input_delay_s
// (src/sim/chests/index.ts); a press inside the guard must still end the reveal. The chest is
// laid on the state of a ride of the app, as the chests module lays it.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { ChestOverlay } from '../../src/sim/contract/index';
import { makeCore } from './helpers';

/** A core with an open chest under its reveal: the overlay laid on the state as the chests module lays it, the guard counted from now. */
function atReveal() {
  const core = makeCore();
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const delay = Math.ceil(core.data.number('card_input_delay_s') * core.data.stepHz);
  const overlay: ChestOverlay = { kind: 'chest', chestId: 0, stage: 'reveal', count: 1, choices: [], places: [{ kind: 'gold', item: null, rank: 0, gold: state.gold.collected }], redraws: 0, inputFrom: state.run.gateTick + delay };
  state.run.overlay = overlay;
  return { core, state, overlay, delay };
}
const skips = (core: ReturnType<typeof makeCore>): number => core.replay()!.inputs.filter((e) => e.type === 'skip').length;

describe('the Skip of a chest\'s reveal', () => {
  it('pressed inside the guard, is sent when the guard is over and ends the reveal; one skip is logged', () => {
    const { core, state, overlay, delay } = atReveal();
    expect(core.screen()).toEqual({ id: 'chest', moment: 'chest_lands' });
    expect(state.run.gateTick).toBeLessThan(overlay.inputFrom);
    expect(core.act('run.chest.skip')).toBe('input');
    // Inside the guard nothing is sent and the reveal stands.
    core.step();
    expect(overlay.stage).toBe('reveal');
    expect(skips(core)).toBe(0);
    for (let i = 0; i <= delay && overlay.stage === 'reveal'; i++) core.step();
    expect(overlay.stage).toBe('summary');
    expect(skips(core)).toBe(1);
    // Taken: no other skip follows.
    core.step();
    core.step();
    expect(skips(core)).toBe(1);
  });

  it('pressed after the guard, ends the reveal at the next step', () => {
    const { core, overlay, delay } = atReveal();
    for (let i = 0; i <= delay; i++) core.step();
    expect(overlay.stage).toBe('reveal');
    expect(core.act('run.chest.skip')).toBe('input');
    core.step();
    expect(overlay.stage).toBe('summary');
    expect(skips(core)).toBe(1);
  });

  it('not pressed, the reveal stands and no skip is sent', () => {
    const { core, overlay, delay } = atReveal();
    for (let i = 0; i <= delay + delay; i++) core.step();
    expect(overlay.stage).toBe('reveal');
    expect(skips(core)).toBe(0);
  });
});
