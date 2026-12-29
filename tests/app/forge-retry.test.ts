import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { UPGRADES } from '../../src/ui/binders/main_menu';
import { rankPrice, rowControl, valueOf } from '../../src/ui/binders/upgrades';
import { count } from '../../src/ui/bind';
import { words } from '../../src/ui/words';
import { composed, SEED, windowOf } from './helpers';
import { faultyDoor } from './save/kit';

it('Retry restores the paid Forge row without buying another rank', async () => {
  const disk = new Map<string, string>();
  const door = faultyDoor(memoryDoor(disk));
  const saves = createSaves({ door });
  await saves.open();
  const kind = 'up_health', row = rowControl(kind);
  const next = rankPrice(kind, 2);
  const bank = next + 137;
  await saves.changeAccount(a => { a.rides = 1; a.gold = rankPrice(kind, 1) + bank; });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  const focus = new Focus();
  const controls = () => composed(core).controls;
  const current = () => focus.on(core.screen(), controls());
  const enter = () => takeIntent(core, focus, controls(), { kind: 'confirm' });
  const go = (id: string) => {
    for (let i = 0; i < controls().length && current() !== id; i++) {
      takeIntent(core, focus, controls(), { kind: 'focus', step: 1, tab: true });
    }
    expect(current()).toBe(id);
    enter();
  };
  core.act('menu.title.main_menu');
  go(UPGRADES);
  go(row);
  expect(core.screen().id).toBe('buy_confirm');
  door.failWrites = true;
  enter();
  await vi.waitFor(() => expect(saves.status()).toBe('cannotSave'));
  expect(current()).toBe('menu.save.retry');
  door.failWrites = false;
  enter();
  await vi.waitFor(() => expect(saves.status()).toBe('saved'));
  expect(current()).toBe(row);
  expect(core.view()).toMatchObject({ selected: kind, gold: bank, ranks: { [kind]: 1 } });
  const lines = composed(core).items.flatMap(i => i.kind === 'text' ? [i.text] : []);
  for (const rank of [1, 2]) {
    const effect = valueOf(kind, rank);
    expect(lines).toContain(words(effect.key, effect.vars));
  }
  expect(lines).toContain(count(bank));
  expect(lines.filter(line => line === count(next))).toHaveLength(2);
  core.act('back');
  expect(core.screen().id).toBe('main_menu');
  expect(composed(core).items.some(i => i.kind === 'text' && i.text === count(bank))).toBe(true);
  const reopened = createSaves({ door: memoryDoor(disk) });
  await reopened.open();
  expect(reopened.account().gold).toBe(bank);
  expect(reopened.account().ranks[kind]).toBe(1);
});
