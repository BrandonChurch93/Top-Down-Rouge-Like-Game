import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { fusions, settingNumber } from '../../src/data/index';
import { ALWAYS_OPEN } from '../../src/sim/cards/pool';
import { buildModules, type Modules } from '../../src/sim/index';
import { KEY_COLLECT } from '../../src/ui/binders/chest';
import { CONTINUE } from '../../src/ui/binders/fusion';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU, RIDE } from '../../src/ui/binders/title';
import { handLimit, SEED, windowOf } from './helpers';
import { browser, turn } from './save/web';

it('closing on the Collect frame keeps the fusion and gold instead of reopening Treasure', async () => {
  const web = browser(), tab = web.tab();
  const store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  const id = Object.keys(fusions).find(key => fusions[key]!.parents.every(p => ALWAYS_OPEN.includes(p)))!;
  // Stage only the parent ranks and a drop under the rider. The chest itself chooses its rewards.
  function modules(): Modules {
    const base = buildModules();
    return { ...base, enemies: { ...base.enemies, move(state, ctx) {
      base.enemies.move(state, ctx);
      if (state.clock.tick !== 1) return;
      for (const p of fusions[id]!.parents) {
        const rank = state.build.weapons.find(w => w.item === p)?.rank ?? 0;
        for (let i = rank; i < settingNumber('rank_cap'); i++) ctx.modules.cards.grant(state, ctx, p);
      }
      ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    } } };
  }
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules });
  core.act(RIDE);
  const state = core.state()!;
  function press(control: string) {
    for (let i = 0; i < handLimit(); i++) {
      if (core.act(control) !== 'none') return;
      core.step();
    }
    throw new Error('Not armed: ' + control);
  }
  press('card:0');
  core.step();
  expect(core.screen().id).toBe('fusion');
  press(CONTINUE);
  await saves.retry(); // The chosen recipe is durable, but nothing has been collected yet.
  const before = state.gold.collected;
  press(KEY_COLLECT);
  core.step();
  tab.freeze();
  expect(state.run.overlay).toBeNull();
  expect(state.gold.collected).toBeGreaterThan(before);
  expect(state.build.weapons.filter(w => w.item === id && w.form === 'fusion')).toHaveLength(1);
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
  expect(back.run.overlay?.kind).not.toBe('chest');
  expect(back.gold.collected).toBe(state.gold.collected);
  expect(back.build.weapons.filter(w => w.item === id && w.form === 'fusion')).toHaveLength(1);
  const wave = back.clock.wave;
  page.step();
  expect(back.clock.wave).toBeGreaterThan(wave);
});
