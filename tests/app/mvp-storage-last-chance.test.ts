import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { composed, SEED, windowOf } from './helpers';
import { lastingStore } from './save/kit';
import { browser, openPage, until } from './save/web';

it('protects a ride saved in another tab while Loadout was open before Take over', async () => {
  const store = lastingStore(), web = browser();
  const a = await openPage(store.door(), web.tab());
  await a.saves.changeAccount(draft => { draft.rides = 1; });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves: a.saves });
  const press = (id: string) => {
    expect(composed(core).controls.filter(c => c.enabled).map(c => c.id), core.screen().id).toContain(id);
    expect(core.act(id), id).not.toBe('none');
  };
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start']) press(id);
  expect(core.view()).toMatchObject({ run: false });
  const b = await openPage(store.door(), web.tab());
  expect((await b.saves.takeOver()).status).toBe('saved');
  expect(a.saves.status()).toBe('elsewhere');
  await b.begin();
  await b.ride(40);
  const tick = b.sim!.state.clock.tick;
  expect(tick).toBeGreaterThan(0);
  press('menu.save.take_over');
  await until(() => a.saves.status() === 'saved' && a.saves.canResume(), 'checkpoint from the other tab');
  const rides = a.saves.rides();
  press(RIDE_OUT);
  expect(core.screen().id).toBe('abandon_confirm');
  press('menu.common.cancel');
  expect(core.screen().id).toBe('loadout');
  for (const id of ['back', 'back', 'back', 'resume_card', 'menu.resume.resume']) press(id);
  expect(core.state()!.clock.tick).toBe(tick);
  expect(a.saves.rides()).toBe(rides);
  expect(a.saves.account().receipts).toEqual({});
});
