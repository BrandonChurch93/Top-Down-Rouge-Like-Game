import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { fusions, settingNumber } from '../../src/data/index';
import { ALWAYS_OPEN } from '../../src/sim/cards/pool';
import { buildModules, type Modules } from '../../src/sim/index';
import { factsOf } from '../../src/sim/weapons/recipes';
import { KEY_COLLECT } from '../../src/ui/binders/chest';
import { CONTINUE } from '../../src/ui/binders/fusion';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU, RIDE } from '../../src/ui/binders/title';
import { handLimit, SEED, windowOf } from './helpers';
import { browser, turn } from './save/web';

function chooseRecipe(core: Core) {
  // An early tap restarts the choice delay rather than selecting the recipe.
  for (let i = 0; i < handLimit(); i++) {
    const state = core.state()!, open = state.run.overlay;
    if (open?.kind === 'chest' && open.stage === 'choice' && state.run.gateTick >= open.inputFrom) break;
    core.step();
  }
  expect(core.act('card:0')).toBe('input');
  core.step();
}

it('keeps a mixed Collect when the tab closes between the tap and the next field step', async () => {
  const web = browser(), tab = web.tab(), store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  const weapon = 'greatsword', cap = settingNumber('rank_cap');
  const { relic, evolvedId } = factsOf(weapon)!;
  function modules(): Modules {
    const base = buildModules();
    return { ...base, enemies: { ...base.enemies, move(state, ctx) {
      base.enemies.move(state, ctx);
      if (state.clock.tick !== 1) return;
      // Leave one relic rank open so the third place overflows into gold.
      for (let i = 1; i < cap; i++) {
        ctx.modules.cards.grant(state, ctx, weapon);
        ctx.modules.cards.grant(state, ctx, relic);
      }
      ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    } } };
  }
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules });
  core.act(RIDE);
  const state = core.state()!;
  chooseRecipe(core);
  for (let i = 0; i < handLimit() && core.ui().reveal?.step !== 3; i++) core.step();
  expect(core.act(CONTINUE)).toBe('screen');
  const chest = state.run.overlay;
  if (chest?.kind !== 'chest') throw new Error('Missing mixed chest');
  expect(chest.places).toMatchObject([{ kind: 'evolve', item: evolvedId }, { kind: 'rank', item: relic, rank: cap }, { kind: 'gold' }]);
  const gold = state.gold.collected + state.field.chests.find(c => c.id === chest.chestId)!.baseGold + chest.places[2]!.gold;
  const charges = structuredClone(state.charges), tick = state.clock.tick;
  await saves.retry();
  expect(core.act(KEY_COLLECT)).toBe('input');
  expect(core.closeOwed()).toBe(true);
  expect(core.act(KEY_COLLECT)).toBe('none');
  expect(state.run.overlay).toBe(chest);
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();
  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  const saved = fresh.run();
  if (saved.kind !== 'ready') throw new Error('Missing Collect checkpoint');
  expect(saved.tallies.evolved).toEqual([weapon]);
  const page = createCore({ window: windowOf('wide'), seed: SEED, saves: fresh });
  for (const id of [MAIN_MENU, RESUME_CARD, RESUME]) page.act(id);
  const back = page.state()!;
  expect(back.run.overlay?.kind).not.toBe('chest');
  expect(back.clock.tick).toBe(tick);
  expect(back.build.weapons.filter(w => w.item === weapon)).toMatchObject([{ form: 'evolved' }]);
  expect(back.build.relics.filter(r => r.item === relic)).toMatchObject([{ rank: cap }]);
  expect(back.gold.collected).toBe(gold);
  expect(back.charges).toEqual(charges);
  expect(page.act(KEY_COLLECT)).toBe('none');
  if (back.run.pause) page.act('run.pause.resume');
  for (let i = 0; i < handLimit() && back.clock.tick === tick; i++) page.step();
  expect(back.clock.tick).toBeGreaterThan(tick);
  expect(back.gold.collected).toBe(gold);
});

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
  chooseRecipe(core);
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
