import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { handLimit, presentHand, SEED, toHand, windowOf } from './helpers';
import { browser, turn } from './save/web';

it.each(['before', 'after'])('closing %s the Level Up reroll step keeps the new cards and the spent charge', async timing => {
  const web = browser(), tab = web.tab();
  const store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  const options = { window: windowOf('wide'), seed: SEED, handMoment: true };
  const core = createCore({ ...options, saves });
  toHand(core);
  const state = core.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected a Level Up hand');
  for (let i = 0; i < handLimit() && core.ui().handMoment?.name === 'entrance'; ++i) core.step();
  const reroll = 'run.card.tool_reroll';
  expect(presentHand(core).controls.some(c => c.id === reroll && c.enabled)).toBe(true);
  await saves.retry(); // Finish only the original hand's checkpoint.
  const original = structuredClone(hand.cards), before = state.charges.reroll;
  expect(core.act(reroll)).toBe('input');
  const deal = () => {
    for (let i = 0; i < handLimit() && state.charges.reroll === before; ++i) core.step();
  };
  if (timing === 'after') deal();
  else expect(state.charges.reroll).toBe(before);
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();

  // For an immediate close, obtain the expected deal only after isolating the snapshot.
  if (timing === 'before') deal();
  expect(state.charges.reroll).toBe(before - 1);
  expect(hand.cards).not.toEqual(original);
  const cards = structuredClone(hand.cards);

  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  const page = createCore({ ...options, saves: fresh });
  page.act(MAIN_MENU);
  page.act(RESUME_CARD);
  expect(page.act(RESUME)).toBe('screen');
  const back = page.state()!, resumed = back.run.overlay;
  if (resumed?.kind !== 'hand') throw new Error('Expected Resume to restore the rerolled hand');
  expect({ cards: resumed.cards, remaining: back.charges.reroll }).toEqual({ cards, remaining: before - 1 });
});
