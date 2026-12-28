import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { addHazard, buildModules, levelId, ticksOf, type Modules } from '../../src/sim/index';
import { lordOwn } from '../../src/sim/boss/lords/frame';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { SEED, windowOf } from './helpers';
import { browser, turn } from './save/web';

it('closing on the Dawn Archon’s lethal exchange keeps the win before the ring pays', async () => {
  const web = browser(), tab = web.tab(), store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  const before = saves.account().gold;
  const id = levelId({ land: 8, level: 10 });
  let awards = 0, piles = 0;
  function counted(): Modules {
    const m = buildModules();
    return { ...m,
      cards: { ...m.cards, gainXp(state, ctx, amount, source) {
        if (source === 'boss') awards++;
        m.cards.gainXp(state, ctx, amount, source);
      } },
      field: { ...m.field, place(state, ctx, thing) {
        if (thing.kind === 'coin' && thing.line === 'boss_gold_pile') piles++;
        m.field.place(state, ctx, thing);
      } },
    };
  }
  function exchange(): Modules {
    const m = counted();
    return { ...m, weapons: { ...m.weapons, fire(state, ctx) {
      const fight = state.boss;
      if (fight?.stage !== 'fight') return;
      const body = state.enemies.find(e => e.id === fight.enemyId && e.targetable && !e.gone);
      if (!body) return;
      if (lordOwn(fight).phase === ctx.data.number('lord_phases')) {
        state.rider.hp = 1;
        const tick = state.clock.tick;
        addHazard(state, { ownerId: body.id, owner: 'boss', attack: 'last blow', class: 'Hit',
          phase: 'live', raw: 100, once: true, shape: { kind: 'circle', ...state.rider.pos, r: 1 },
          liveAt: tick, endAt: tick + 1, own: {} });
        // Resolve the hit without the winning blow on a copy, not in the ride's event stream.
        const control = structuredClone(state);
        m.rider.takeHits(control, Object.assign(Object.create(ctx), { emit: () => {} }));
        expect(control.rider.hp).toBeLessThanOrEqual(0);
      }
      m.boss.damage(state, ctx, body, { enemyId: body.id, amount: body.maxHp,
        weapon: state.meta.start.loadout.starter, crit: false });
    } } };
  }
  const opts = { window: windowOf('wide'), seed: SEED };
  const core = createCore({ ...opts, saves, modules: exchange });
  core.rideAt(id);
  await saves.retry();
  const state = core.state()!, level = core.data.level(id);
  const index = level.fights.findIndex(f => f.row.lord);
  state.fightsDone = level.fights.slice(0, index).map((_, i) => i);
  state.clock.wave = ticksOf(level.fights[index]!.atS) - 1;
  for (let i = 0; !state.stats.lordKilled && i < ticksOf(level.lengthS); i++) core.step();
  expect(state.stats.lordKilled).toBeDefined();
  expect(state.rider.hp).toBeGreaterThan(0);
  expect([awards, piles]).toEqual([0, 0]);
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();

  const next = web.tab(), fresh = createSaves({ door: memoryDoor(disk), tabs: next.tabs });
  await fresh.open();
  const page = createCore({ ...opts, saves: fresh, modules: counted });
  page.act(MAIN_MENU);
  page.act(RESUME_CARD);
  expect(page.act(RESUME)).toBe('screen');
  const back = page.state()!;
  expect(back.clock.tick).toBe(state.clock.tick);
  expect(back.stats.lordKilled).toEqual(state.stats.lordKilled);
  for (let i = 0; !back.run.end && i < ticksOf(level.lengthS); i++) page.step();
  expect(page.screen().id).toBe('victory');
  expect(back.fightsDone.filter(f => f === index)).toHaveLength(1);
  expect([awards, piles]).toEqual([1, 1]);
  next.freeze();
  await turn();
  const done = new Map(disk);
  next.end();
  const final = createSaves({ door: memoryDoor(done), tabs: web.tab().tabs });
  await final.open();
  expect(final.canResume()).toBe(false);
  expect(Object.values(final.account().receipts)).toMatchObject([{ level: id, route: 'clear' }]);
  expect(final.account().gold - before).toBe(back.run.end!.bankedGold);
});
