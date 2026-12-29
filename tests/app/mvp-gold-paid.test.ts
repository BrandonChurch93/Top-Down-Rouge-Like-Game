import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { count } from '../../src/ui/bind';
import { BUY, rankPrice, rowControl } from '../../src/ui/binders/upgrades';
import { composed, quietField, SEED, stepTo, windowOf } from './helpers';

it('keeps the first clear award distinct from the purse after reopening and buying Speed', async () => {
  const disk = new Map<string, string>();
  const open = async () => {
    const saves = createSaves({ door: memoryDoor(disk) });
    await saves.open();
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField, resultLeftOpen: true });
    return { saves, core };
  };
  const first = await open();
  first.core.act('menu.title.ride');
  stepTo(first.core, 'victory', first.core.data.level('LA1.1').lengthS * first.core.data.stepHz * 2);
  await first.saves.retry();
  const { gold, receipts, unlocks } = structuredClone(first.saves.account());
  expect(Object.values(receipts)).toMatchObject([{ level: 'LA1.1', route: 'clear', gold }]);
  const speed = 'up_mount_speed', left = gold - rankPrice(speed, 1);
  const page = await open();
  expect(page.core.screen().id).toBe('victory');
  for (const id of ['run.result.upgrades', rowControl(speed), BUY, 'menu.store.buy.confirm', 'back']) {
    expect(composed(page.core).controls.some(c => c.id === id && c.enabled), id).toBe(true);
    expect(page.core.act(id), id).not.toBe('none');
  }
  await page.saves.retry();
  for (const { core, saves } of [page, await open()]) {
    expect(core.screen().id).toBe('victory');
    expect(saves.account()).toMatchObject({ gold: left, ranks: { [speed]: 1 }, clears: { LA1: [1] }, unlocks });
    expect(saves.account().receipts).toEqual(receipts);
    const lines = composed(core).items.flatMap(i => i.kind === 'text' ? [i.text] : []);
    expect(lines).toContain('+' + count(gold));
    expect(lines).toContain(`Purse: ${count(left)} gold`);
  }
});
