// Addendum 037, rule 9: a ride restored into a hand shows it at rest. The fresh guard is still the rules'.
import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { ticksOf } from '../../src/sim/contract/index';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { SEED, handLimit, stepTo, windowOf } from './helpers';

async function page(map: Map<string, string>) {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, core: createCore({ window: windowOf('wide'), seed: SEED, saves, handMoment: true }) };
}

function hand(core: Core) {
  const overlay = core.state()!.run.overlay;
  if (overlay?.kind !== 'hand') throw new Error('No hand stands open');
  return overlay;
}

async function witness(): Promise<void> {
  const map = new Map<string, string>();
  const first = await page(map);
  expect(first.core.act(RIDE)).toBe('screen');
  stepTo(first.core, 'level_up');
  expect(first.core.ui().handMoment).toMatchObject({ name: 'entrance', step: 0 });
  const limit = handLimit();
  for (let n = 0; n < limit && first.core.ui().handMoment?.name !== 'rest'; n++) first.core.step();
  expect(first.core.ui().handMoment?.name).toBe('rest');
  const saved = structuredClone(hand(first.core));
  const charges = structuredClone(first.core.state()!.charges);
  const tick = first.core.state()!.clock.tick;
  expect(first.core.state()!.run.gateTick).toBeGreaterThanOrEqual(saved.inputFrom);
  const gone = first.core.away();
  expect(gone).not.toBeNull();
  await first.saves.leave(gone!.state, gone!.why);
  await first.saves.retry();

  const { core } = await page(new Map(map));
  expect(core.act(TO_MAIN)).toBe('screen');
  expect(core.act(RESUME_CARD)).toBe('screen');
  expect(core.act(RESUME)).toBe('screen');
  expect(core.screen().id).toBe('pause');
  const delay = ticksOf(core.data.number('card_input_delay_s'));
  for (let n = 0; n <= delay; n++) core.step();
  const from = core.state()!.run.gateTick;
  const inputFrom = from + delay;
  expect(core.act('run.pause.resume')).not.toBe('none');
  core.step();
  expect(core.screen().id).toBe('level_up');
  expect(hand(core)).toEqual({ ...saved, inputFrom });
  expect(core.state()!.charges).toEqual(charges);
  expect(core.state()!.clock.tick).toBe(tick);
  expect(core.ui().handMoment?.name).toBe('rest');

  // No replayed entrance, no early pick, and no additional hold beyond the fresh guard.
  for (let gate = from + 1; gate < inputFrom; gate++) {
    expect(core.state()!.run.gateTick).toBe(gate);
    expect(core.ui().handMoment).toMatchObject({ name: 'rest', step: null, steps: null, before: null });
    expect(core.act('card:0')).toBe('none');
    core.step();
  }
  expect(core.state()!.run.gateTick).toBe(inputFrom);
  expect(core.ui().handMoment?.name).toBe('rest');
  expect(core.act('card:0')).toBe('input');
  core.step();
  expect(core.ui().handMoment).toMatchObject({ name: 'choice', step: 0, by: 'pick', chosen: 0 });
  expect(core.ui().handMoment!.before).toEqual(saved.cards);
  expect(hand(core)).toEqual({ ...saved, inputFrom });
  expect(core.state()!.charges).toEqual(charges);
  expect(core.state()!.clock.tick).toBe(tick);
  expect(core.state()!.run.gateTick).toBe(inputFrom);
}

it('a saved hand returns at rest and takes its first pick exactly when the fresh guard opens', () => {
  return witness();
});
