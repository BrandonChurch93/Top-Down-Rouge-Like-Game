import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, toDefeat, windowOf } from './helpers';
import { browser, turn, until } from './save/web';

it('keeps the death payout and retires the ride if Defeat closes before the lock reply', async () => {
  const web = browser(), tab = web.tab();
  const disk = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(disk), tabs: tab.tabs });
  await saves.open();
  const before = saves.account().gold;
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  core.act('menu.title.ride');
  await until(() => saves.canResume(), 'the automatic ride-start checkpoint');
  core.step();
  // The driven clock completes the death moment before another browser task.
  // The field, not the fixture, computes and banks the defeat payout.
  toDefeat(core);
  expect(core.screen().id).toBe('defeat');
  const gold = core.state()!.run.end!.bankedGold;
  expect(gold).toBeGreaterThan(0);
  tab.freeze();
  await turn();
  const snapshot = new Map(disk);
  tab.end();
  const fresh = createSaves({ door: memoryDoor(snapshot), tabs: web.tab().tabs });
  await fresh.open();
  expect(fresh.account().gold).toBe(before + gold);
  expect(Object.values(fresh.account().receipts)).toMatchObject([{ route: 'death', gold }]);
  expect(fresh.canResume()).toBe(false);
}, RIDES_LOOP_MS);
