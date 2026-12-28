import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { ticksOf } from '../../src/sim/index';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU, RIDE } from '../../src/ui/binders/title';
import { handLimit, SEED, windowOf } from './helpers';
import { browser, turn } from './save/web';

it('closing on a middle boss death keeps the cleared fight and its chest', async () => {
  const web = browser(), tab = web.tab();
  const store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  core.act(RIDE);
  core.step();
  const state = core.state()!;
  // Skip the approach and leave one hit to the starter. The game drops the chest.
  state.clock.wave = ticksOf(core.data.level(state.meta.start.level).fights[0]!.atS) - 1;
  core.step();
  await saves.retry();
  expect(saves.run()?.why).toBe('bossWarning');
  for (let i = 0; i < handLimit() && !state.fightsDone.length; ++i) {
    const body = state.enemies.find(e => e.id === state.boss?.enemyId);
    if (body?.targetable && body.hp > 1) body.hp = 1;
    core.step();
  }
  expect(state.fightsDone).toEqual([0]);
  expect(state.field.chests).toMatchObject([{ source: 'boss' }]);
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();
  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  const page = createCore({ window: windowOf('wide'), seed: SEED, saves: fresh });
  page.act(MAIN_MENU);
  page.act(RESUME_CARD);
  expect(page.act(RESUME)).toBe('screen');
  const back = page.state()!;
  expect.soft(back.boss?.card ?? null).toBeNull();
  expect.soft(back.fightsDone).toEqual([0]);
  expect(back.field.chests).toEqual(state.field.chests);
});
