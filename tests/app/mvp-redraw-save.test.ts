import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { buildModules, type Modules } from '../../src/sim/index';
import { KEY_COLLECT, KEY_REDRAW } from '../../src/ui/binders/chest';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU, RIDE } from '../../src/ui/binders/title';
import { handLimit, SEED, windowOf } from './helpers';
import { browser, turn } from './save/web';

it('restores the exact paid Treasure Redraw if the tab closes before its next step', async () => {
  const web = browser(), tab = web.tab(), store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  await saves.changeAccount(a => { a.purchases.push('single_chest_redraw'); });
  function modules(): Modules {
    const base = buildModules();
    return { ...base, enemies: { ...base.enemies, move(state, ctx) {
      base.enemies.move(state, ctx);
      if (state.clock.tick !== 1) return;
      ctx.modules.cards.grant(state, ctx, 'relic_hourglass');
      ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    } } };
  }
  const options = { window: windowOf('wide'), seed: SEED };
  const core = createCore({ ...options, saves, modules });
  core.act(RIDE);
  const state = core.state()!;
  for (let i = 0; i < handLimit(); i++) {
    const open = state.run.overlay;
    if (open?.kind === 'chest' && open.stage === 'summary' && state.run.gateTick >= open.inputFrom) break;
    core.step();
  }
  const chest = state.run.overlay;
  if (chest?.kind !== 'chest') throw new Error('Missing Treasure');
  const original = structuredClone(chest.places), charges = state.charges.redraw, gold = state.gold.collected;
  await saves.retry();
  expect(core.act(KEY_REDRAW)).toBe('input');
  expect(core.act(KEY_REDRAW)).toBe('none');
  expect(core.act(KEY_COLLECT)).toBe('none');
  tab.freeze();
  await turn();
  const disk = new Map(store);
  // Only after isolating the closed tab's disk, let the live rules produce the reference batch.
  expect(state.charges.redraw).toBe(charges);
  expect(chest.places).toEqual(original);
  core.step();
  expect(chest.places).not.toEqual(original);
  tab.end();
  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  const page = createCore({ ...options, saves: fresh });
  for (const id of [MAIN_MENU, RESUME_CARD, RESUME]) page.act(id);
  const back = page.state()!;
  expect(back.charges.redraw).toBe(charges - 1);
  expect(back.run.overlay).toMatchObject({ kind: 'chest', stage: 'summary', chestId: chest.chestId, redraws: 1, places: chest.places });
  expect(back.gold.collected).toBe(gold);
  if (back.run.pause) page.act('run.pause.resume');
  for (let i = 0; i < handLimit() && page.act(KEY_COLLECT) === 'none'; i++) page.step();
  page.step();
  expect(back.run.overlay).toBeNull();
  const paid = back.gold.collected;
  expect(paid).toBeGreaterThan(gold);
  expect(page.act(KEY_COLLECT)).toBe('none');
  page.step();
  expect(back.gold.collected).toBe(paid);
  expect(back.charges.redraw).toBe(charges - 1);
});
