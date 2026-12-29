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

it.each([
  { action: 'card:0', close: 'before' },
  { action: 'card:0', close: 'after' },
  { action: 'run.chest.not_now', close: 'before' },
  { action: 'card:0', close: 'early' },
])('recipe return ($action, $close): restores the decision and permits one Collect', async ({ action, close }) => {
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
  for (let i = 0; i < handLimit(); i++) {
    const chest = state.run.overlay;
    if (chest?.kind === 'chest' && chest.stage === 'choice' && (close === 'early' || state.run.gateTick >= chest.inputFrom)) break;
    core.step();
  }
  expect(state.run.overlay).toMatchObject({ kind: 'chest', stage: 'choice', choices: [id] });
  await saves.retry();
  const choice = state.run.overlay!;
  expect(state.run.gateTick < choice.inputFrom).toBe(close === 'early');
  expect(core.act(action)).toBe('input');
  if (close === 'after') core.step();
  else expect(state.run.overlay).toMatchObject({ stage: 'choice', places: [] });
  tab.freeze();
  await turn();
  const disk = new Map(store);
  // Don't let the live step write the reference preview into the closed tab's save.
  if (close !== 'after') core.step();
  const preview = structuredClone(state.run.overlay);
  const fuse = action === 'card:0';
  if (close === 'early') expect(preview).toMatchObject({ stage: 'choice', places: [] });
  else {
    expect(preview).toMatchObject({ kind: 'chest', stage: 'summary' });
    if (fuse) expect(preview).toMatchObject({ places: expect.arrayContaining([expect.objectContaining({ kind: 'fuse', item: id })]) });
  }
  tab.end();
  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  expect(fresh.canResume()).toBe(true);
  const page = createCore({ window: windowOf('wide'), seed: SEED, saves: fresh });
  page.act(MAIN_MENU);
  page.act(RESUME_CARD);
  expect(page.act(RESUME)).toBe('screen');
  const back = page.state()!;
  if (back.run.pause) page.act('run.pause.resume');
  if (close === 'early') {
    for (let i = 0; i < handLimit() && back.run.overlay?.kind === 'chest' && back.run.overlay.stage === 'reveal'; ++i) page.step();
  }
  expect(back.run.overlay).toEqual({ ...preview, inputFrom: expect.any(Number) });
  expect(back.gold.collected).toBe(state.gold.collected);
  expect(back.build.weapons.some(w => w.item === id)).toBe(false);
  if (close === 'early') {
    for (let i = 0; i < handLimit() && (back.run.pause || back.run.gateTick < back.run.overlay!.inputFrom); ++i) page.step();
    expect(page.act(action)).toBe('input');
    page.step();
    for (let i = 0; i < handLimit() && page.ui().reveal?.step !== 3; ++i) page.step();
    expect(page.act(CONTINUE)).toBe('screen');
  }
  for (let i = 0; i < handLimit(); i++) {
    if (page.act(KEY_COLLECT) === 'input') break;
    page.step();
  }
  page.step();
  expect(back.run.overlay).toBeNull();
  const gold = back.gold.collected;
  expect(gold).toBeGreaterThan(state.gold.collected);
  expect(page.act(KEY_COLLECT)).toBe('none');
  page.step();
  expect(back.gold.collected).toBe(gold);
  expect(back.build.weapons.filter(w => w.item === id && w.form === 'fusion')).toHaveLength(fuse ? 1 : 0);
});
