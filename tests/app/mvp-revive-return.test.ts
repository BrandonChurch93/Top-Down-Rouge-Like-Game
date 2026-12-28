import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { RISE } from '../../src/ui/binders/revive_prompt';
import { MAIN_MENU, RIDE } from '../../src/ui/binders/title';
import { handLimit, presentHand, SEED, windowOf } from './helpers';
import { reviveSingle } from './save/review-codes';
import { browser, turn } from './save/web';

it('a close on the first live beat after Rise Again keeps the spent charge and the ride', async () => {
  const web = browser(), tab = web.tab();
  const store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  await saves.changeAccount(draft => { draft.purchases.push(reviveSingle()); });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  core.act(RIDE);
  core.step();
  const state = core.state()!;
  const charges = state.rider.reviveLeft;
  expect(charges).toBeGreaterThan(0);
  state.rider.hp = 0;
  for (let i = 0; i < handLimit(); ++i) {
    const prompt = state.run.overlay;
    if (prompt?.kind === 'revive' && state.run.gateTick >= prompt.inputFrom) break;
    core.step();
  }
  await saves.retry(); // The last durable checkpoint is the unanswered prompt.
  expect(presentHand(core).controls.some(c => c.id === RISE && c.enabled)).toBe(true);
  expect(core.act(RISE)).toBe('input');
  core.step();
  expect(state.rider.hp).toBeGreaterThan(0);
  expect(state.stats.rises).toBe(1);
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();
  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  expect(fresh.canResume()).toBe(true);
  const page = createCore({ window: windowOf('wide'), seed: SEED, saves: fresh });
  page.act(MAIN_MENU);
  page.act(RESUME_CARD);
  expect(page.act(RESUME)).toBe('screen');
  const back = page.state()!;
  expect(back.run.overlay?.kind).not.toBe('revive');
  expect(back.rider.hp).toBe(state.rider.hp);
  expect(back.rider.reviveLeft).toBe(charges - 1);
  expect(back.stats.rises).toBe(1);
  const before = back.clock.wave;
  page.step();
  expect(back.clock.wave).toBeGreaterThan(before);
});
