import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { composed, SEED, windowOf } from './helpers';
import { lastingStore } from './save/kit';
import { browser, openPage, until } from './save/web';

it('does not settle a replacement ride through an older Abandon prompt after Take over', async () => {
  const store = lastingStore(), web = browser();
  const a = await openPage(store.door(), web.tab());
  await a.begin();
  a.sim = null; // The saved ride is not playing in the menu tab.
  const old = a.saves.run();
  if (old.kind !== 'ready') throw new Error('Missing initial checkpoint');
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves: a.saves });
  const press = (id: string) => {
    expect(composed(core).controls.filter(c => c.enabled).map(c => c.id), core.screen().id).toContain(id);
    expect(core.act(id), id).not.toBe('none');
  };
  for (const id of ['menu.title.main_menu', 'resume_card', 'menu.resume.abandon']) press(id);
  expect(core.screen().id).toBe('abandon_confirm');
  const b = await openPage(store.door(), web.tab());
  expect((await b.saves.takeOver()).status).toBe('saved');
  await b.begin();
  await b.ride(50);
  const tick = b.sim!.state.clock.tick;
  b.sim!.step([{ type: 'background' }]);
  expect((await b.saves.checkpoint(b.sim!.saved(), 'background')).saved).toBe(true);
  b.sim = null;
  const replacement = b.saves.run();
  if (replacement.kind !== 'ready') throw new Error('Missing replacement checkpoint');
  expect(replacement.runId).not.toBe(old.runId);
  expect(replacement.state.clock.tick).toBe(tick);
  const { gold, receipts } = b.saves.account();
  press('menu.save.take_over');
  await until(() => {
    const current = a.saves.run();
    return a.saves.status() === 'saved' && current.kind === 'ready' && current.runId === replacement.runId;
  }, 'replacement checkpoint');
  core.act('menu.abandon.action');
  expect(a.saves.canResume()).toBe(true);
  await until(() => core.screen().id === 'resume_panel', 'refreshed Resume panel');
  expect(a.saves.account().gold).toBe(gold);
  expect(a.saves.account().receipts).toEqual(receipts);
  press('menu.resume.resume');
  expect(core.state()!.clock.tick).toBe(tick);
});
