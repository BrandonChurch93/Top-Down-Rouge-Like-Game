import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { settingNumbers } from '../../src/data/index';
import type { Modules } from '../../src/sim/index';
import { ACTION } from '../../src/ui/binders/abandon_confirm';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { ABANDON } from '../../src/ui/binders/resume_panel';
import { FALL, RISE } from '../../src/ui/binders/revive_prompt';
import { handLimit, presentHand, quietField, SEED, windowOf } from './helpers';
import { reviveSingle } from './save/review-codes';
import { browser, turn, until } from './save/web';

// A coin on the first tick. The normal field and pause controls decide the payout.
function withGold(): Modules {
  const m = quietField();
  const [, amount] = settingNumbers('chest_gold');
  return { ...m, field: { ...m.field, collect(state, ctx) {
    if (!state.gold.collected) m.field.addGold(state, ctx, amount!, 'coin');
    m.field.collect(state, ctx);
  } } };
}

it.each(['before-step', 'hide', 'live', 'rapid taps'])('Fall banks one death payout even on an immediate exit (%s)', async exit => {
  const web = browser(), tab = web.tab(), store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  await saves.changeAccount(a => { a.purchases.push(reviveSingle()); });
  const before = saves.account().gold;
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: withGold, resultLeftOpen: true });
  expect(core.act('menu.title.ride')).toBe('screen');
  core.step();
  const s = core.state()!;
  s.rider.hp = 0;
  for (let i = 0; i < handLimit(); ++i) {
    const prompt = s.run.overlay;
    if (prompt?.kind === 'revive' && s.run.gateTick >= prompt.inputFrom) break;
    core.step();
  }
  await saves.retry(); // Start with the unanswered prompt on disk.
  const run = saves.run();
  if (run.kind !== 'ready') throw Error('Missing ride before Fall');
  expect(run.state.run.overlay?.kind).toBe('revive');
  expect(presentHand(core).controls.some(c => c.id === FALL && c.enabled)).toBe(true);
  const kept = Math.floor(s.gold.collected * core.data.number('gold_kept_on_death'));
  expect(kept).toBeGreaterThan(0);
  const gold = kept + Math.floor(core.data.number('defeat_floor'));
  expect(core.act(FALL)).toBe('input');
  if (exit === 'rapid taps') {
    core.act(FALL);
    core.act(RISE);
    expect(core.riseOwed()).toBe(false);
  }
  if (exit === 'hide') {
    const away = core.away();
    if (away) void saves.leave(away.state, away.why);
  } else if (exit === 'before-step') expect(s.run.end).toBeNull();
  else core.step();
  if (exit !== 'before-step') expect(s.run.end).toMatchObject({ route: 'death', bankedGold: gold });
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();

  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  expect(fresh.account().gold).toBe(before + gold);
  expect(Object.values(fresh.account().receipts)).toMatchObject([{ run_id: run.runId, route: 'death', gold }]);
  expect(fresh.canResume()).toBe(false);
  expect(fresh.run().kind).toBe('none');
  expect(fresh.result()).toMatchObject({ runId: run.runId, state: {
    run: { end: { route: 'death', bankedGold: gold }, overlay: null }, stats: { rises: 0 },
  } });
});

it.each(['End Run', 'Restart', 'Abandon', 'Abandon and ride'])(
  '%s: closing at confirmation banks once and never reopens the retired ride', async (choice) => {
    const web = browser(), tab = web.tab(), store = new Map<string, string>();
    const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
    await saves.open();
    const before = saves.account().gold;
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: withGold, resultLeftOpen: true });
    expect(core.act('menu.title.ride')).toBe('screen');
    await until(() => saves.canResume(), 'ride-start checkpoint');
    const original = saves.run();
    if (original.kind !== 'ready') throw Error('Missing starting ride');
    core.step();
    const gold = Math.floor(core.state()!.gold.collected * core.data.number('gold_kept_on_death'));
    expect(gold).toBeGreaterThan(0);
    for (const id of ['pause', choice === 'Restart' ? 'run.pause.restart' : 'run.pause.leave']) {
      expect(core.act(id), id).toBe('input');
      core.step();
    }
    const freshRide = choice === 'Restart' || choice === 'Abandon and ride';
    if (choice.startsWith('Abandon')) {
      core.act('run.pause.leave_save_btn');
      await saves.retry();
      core.step();
      expect(core.screen().id).toBe('main_menu');
      const path = freshRide ? ['level_select', 'menu.map.enter', 'menu.land.start', RIDE_OUT] : [RESUME_CARD, ABANDON];
      for (const id of path) expect(core.act(id), id).toBe('screen');
      expect(core.act(ACTION)).toBe('screen');
    } else {
      const end = 'run.pause.leave_end_btn';
      for (const id of choice === 'Restart' ? ['run.pause.restart_btn'] : [end, end]) {
        expect(core.act(id), id).toBe('input');
        core.step();
      }
    }
    tab.freeze();
    await turn();
    const disk = new Map(store);
    tab.end();
    const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
    await fresh.open();
    expect(fresh.account().gold).toBe(before + gold);
    expect(Object.values(fresh.account().receipts)).toMatchObject([{
      run_id: original.runId, route: choice === 'Restart' ? 'restart' : 'endRun', gold,
    }]);
    expect(fresh.result()).toBeNull();
    const ride = fresh.run();
    if (freshRide && ride.kind === 'ready') {
      expect(ride.runId).not.toBe(original.runId);
      expect(ride.state.meta.seed).toBe(core.state()!.meta.seed);
    } else expect(ride.kind).toBe('none');
  },
);
