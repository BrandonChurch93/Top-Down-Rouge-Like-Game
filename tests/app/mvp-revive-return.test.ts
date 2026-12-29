import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { CONFIRM } from '../../src/ui/binders/buy_confirm';
import { START } from '../../src/ui/binders/land_view';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { LEVEL_SELECT, RESUME_CARD, UPGRADES } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { FALL, RISE } from '../../src/ui/binders/revive_prompt';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { BUY, rowControl, singlePrice } from '../../src/ui/binders/upgrades';
import { ENTER } from '../../src/ui/binders/world_map';
import { composed, handLimit, presentHand, SEED, windowOf } from './helpers';
import { reviveSingle } from './save/review-codes';
import { browser, turn } from './save/web';

it.each(['live', 'blur', 'hide', 'before-step'] as const)('keeps the Revive purchase and spends one charge across Rise Again (%s)', async exit => {
  const web = browser(), shop = web.tab();
  const wallet = new Map<string, string>();
  const account = createSaves({ door: memoryDoor(wallet), tabs: shop.tabs });
  await account.open();
  const revive = reviveSingle();
  await account.changeAccount(a => { a.rides = 1; a.gold = singlePrice(revive); });
  const forge = createCore({ window: windowOf('wide'), seed: SEED, saves: account });
  for (const id of [MAIN_MENU, UPGRADES, rowControl(revive), BUY, CONFIRM]) {
    expect(composed(forge).controls.some(c => c.id === id && c.enabled), id).toBe(true);
    expect(forge.act(id)).toBe('screen');
  }
  shop.freeze();
  await turn();
  const store = new Map(wallet);
  shop.end();
  const tab = web.tab();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  expect(saves.account()).toMatchObject({ gold: 0, purchases: [revive] });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  for (const id of [MAIN_MENU, LEVEL_SELECT, ENTER, START, RIDE_OUT]) {
    expect(core.act(id), id).not.toBe('none');
  }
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
  if (exit === 'before-step') {
    core.act(FALL); // A second contact must not supersede the Rise already accepted.
    expect(core.riseOwed()).toBe(true);
    expect(state.stats.rises).toBe(0);
    expect(state.rider.reviveLeft).toBe(charges);
  } else if (exit === 'hide') {
    const away = core.away()!;
    void saves.leave(away.state, away.why);
  } else {
    if (exit === 'blur') core.focusLost();
    core.step();
  }
  if (exit !== 'before-step') {
    expect(state.rider.hp).toBeGreaterThan(0);
    expect(state.stats.rises).toBe(1);
  }
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();
  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  expect(fresh.account()).toMatchObject({ gold: 0, purchases: [revive] });
  expect(fresh.canResume()).toBe(true);
  const page = createCore({ window: windowOf('wide'), seed: SEED, saves: fresh });
  page.act(MAIN_MENU);
  page.act(RESUME_CARD);
  expect(page.act(RESUME)).toBe('screen');
  const back = page.state()!;
  expect(back.run.overlay?.kind).not.toBe('revive');
  if (exit === 'before-step') {
    expect(back.rider.hp).toBe(back.rider.maxHp * core.data.number('revive_health'));
    expect(back.rider.reviveSafetyUntil).toBeGreaterThan(back.clock.tick);
  } else expect(back.rider.hp).toBe(state.rider.hp);
  expect(back.rider.reviveLeft).toBe(charges - 1);
  expect(back.stats.rises).toBe(1);
  const before = back.clock.wave;
  const startX = back.rider.pos.x;
  if (exit === 'live') {
    page.steer(1000, 0);
    page.face(-1, -1000, 0);
  }
  if (back.run.pause) page.act('run.pause.resume');
  for (let i = 0; i < handLimit() && back.clock.wave === before; ++i) page.step();
  expect(back.clock.wave).toBeGreaterThan(before);
  if (exit === 'live') {
    expect(back.rider.pos.x).toBeGreaterThan(startX);
    expect(back.rider.faceTold).toBe(-1);
  }
  expect(back.stats.rises).toBe(1);
  expect(back.rider.reviveLeft).toBe(charges - 1);
});
