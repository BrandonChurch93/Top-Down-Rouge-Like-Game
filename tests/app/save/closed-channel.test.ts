import { expect, it } from 'vitest';
import { webLine } from '../../../src/app/save/claim';
import { lastingStore } from './kit';
import { browser, openPage, unanswered } from './web';

it('a closed broadcast channel still requires the timed writer handoff before Take Over can save', async () => {
  const store = lastingStore();
  const web = browser();
  const old = await openPage(store.door(), web.tab());
  await old.saves.changeAccount(a => { a.gold = 37; });
  const tab = web.tab();
  const channel = new BroadcastChannel('closed-takeover-test');
  tab.tabs.line = webLine(channel);
  const next = await openPage(store.door(), tab);
  channel.close();
  old.tab.freeze();

  const taking = next.saves.takeOver();
  expect(next.saves.status()).toBe('elsewhere');
  expect(await tab.tabs.claim.holds()).toBe(false);
  expect((await unanswered(web, taking)).status).toBe('saved');
  expect(next.saves.account().gold).toBe(37);
  expect((await next.saves.changeAccount(a => { a.gold++; })).saved).toBe(true);
  await old.tab.wake();
  expect((await old.saves.changeAccount(a => { a.gold = 0; })).saved).toBe(false);
  expect((await openPage(store.door(), web.tab())).saves.account().gold).toBe(38);
});
