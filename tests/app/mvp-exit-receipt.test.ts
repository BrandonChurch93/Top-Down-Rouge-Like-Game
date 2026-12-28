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
import { quietField, SEED, windowOf } from './helpers';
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
