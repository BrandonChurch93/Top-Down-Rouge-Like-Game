import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { handLimit, presentHand, SEED, toHand, windowOf } from './helpers';
import { browser, turn } from './save/web';

it('closing on the first confirmed Level Up pick keeps the card instead of reopening the hand', async () => {
  const web = browser(), tab = web.tab();
  const store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  const options = { window: windowOf('wide'), seed: SEED, handMoment: true };
  const core = createCore({ ...options, saves });
  toHand(core);
  const state = core.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected the first Level Up hand');
  for (let i = 0; i < handLimit() && core.ui().handMoment?.name === 'entrance'; ++i) core.step();
  const row = presentHand(core).controls.find(c => c.id === 'card:0' && c.enabled && !c.unseen)!;
  const item = hand.cards[0]!.item;
  expect(item).not.toBeNull();
  await saves.retry(); // Finish only the checkpoint for the open hand.
  expect(core.handRest(row)).toBe(true);
  expect(core.handLift()).toBe('tap');
  expect(core.act(row.id)).toBe('input');
  for (let i = 0; i < handLimit() && !state.stats.cards; ++i) core.step();
  expect(state.stats.cards).toBe(1);
  expect(state.run.overlay).toBeNull();
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();

  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  expect(fresh.canResume()).toBe(true);
  const page = createCore({ ...options, saves: fresh });
  page.act(MAIN_MENU);
  page.act(RESUME_CARD);
  expect(page.act(RESUME)).toBe('screen');
  const back = page.state()!;
  expect(back.run.overlay?.kind).not.toBe('hand');
  expect(back.stats.cards).toBe(1);
  const picked = [...state.build.weapons, ...state.build.relics].find(slot => slot.item === item)!;
  expect([...back.build.weapons, ...back.build.relics]).toContainEqual(expect.objectContaining({ item, rank: picked.rank }));
});
