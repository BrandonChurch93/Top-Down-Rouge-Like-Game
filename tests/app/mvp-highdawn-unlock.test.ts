import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { buildModules, ticksOf, type Modules } from '../../src/sim/index';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { START } from '../../src/ui/binders/land_view';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { CONTINUE as REVEAL } from '../../src/ui/binders/mount_won';
import { CONTINUE } from '../../src/ui/binders/results';
import { ENTER, LANDS, isOpen, landControl, viewOf, type MapView } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, SEED, windowOf } from './helpers';

// Skip the approach and accelerate hits, not the Queen's death, settlement or map unlock.
function queenFight(): Modules {
  const modules = buildModules();
  const boss = modules.boss;
  return { ...modules, boss: { ...boss, move(state, ctx) {
    boss.move(state, ctx);
    const fight = state.boss;
    if (fight?.stage !== 'fight') return;
    const body = state.enemies.find(e => e.id === fight.enemyId && e.targetable && !e.gone);
    if (body) boss.damage(state, ctx, body, { enemyId: body.id, amount: body.maxHp, weapon: state.meta.start.loadout.starter, crit: false });
  } } };
}

it('the Gloaming Queen awards her mount, opens Highdawn and lets the player ride LA8.1', async () => {
  const store = new Map<string, string>();
  const open = async () => {
    const saves = createSaves({ door: memoryDoor(store) });
    await saves.open();
    return saves;
  };
  const seed = await open();
  await seed.changeAccount(draft => {
    for (const land of LANDS.filter(l => l.number <= 7)) {
      draft.clears[land.code] = land.levels.map(row => row.level).filter(n => land.number !== 7 || n < 10);
    }
  });
  const saves = await open();
  expect(isOpen(viewOf(saves.account()), 8)).toBe(false);
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: queenFight });
  const press = (control: string) => {
    expect(composed(core).controls.some(c => c.id === control && c.enabled), core.screen().id + ': ' + control).toBe(true);
    expect(core.act(control)).not.toBe('none');
  };
  core.rideAt('LA7.10', true);
  const state = core.state()!;
  const data = core.data.level('LA7.10');
  const index = data.fights.findIndex(f => f.row.lord);
  state.fightsDone = data.fights.slice(0, index).map((_, i) => i);
  state.clock.wave = ticksOf(data.fights[index]!.atS) - 1;
  for (let i = 0; !state.run.end && i < ticksOf(data.lengthS); ++i) if (!core.step()) break;
  const queen = lordSection(core.data, 7);
  expect(state.stats.lordKilled?.card).toBe(queen.name);
  expect(core.screen().id).toBe('victory');
  await saves.retry();
  expect(saves.account().pending).toMatchObject([{ mount: queen.mount, land: 'LA8', ending: false }]);
  // Interrupt the reveal. Level Select should still lead to the level Main advertises.
  const reopened = createSaves({ door: memoryDoor(new Map(store)) });
  await reopened.open();
  const page = createCore({ window: windowOf('wide'), seed: SEED, saves: reopened });
  for (const id of ['menu.title.main_menu', 'menu.main.view_victory', 'back', 'level_select']) {
    expect(page.act(id), id).toBe('screen');
  }
  expect(page.view()).toMatchObject({ knight: 7, picked: 8, lifting: null });
  page.act(ENTER);
  page.act(START);
  expect(page.view()).toMatchObject({ level: 'LA8.1' });
  expect(reopened.account().pending).toEqual(saves.account().pending);

  press(CONTINUE);
  expect(core.screen().id).toBe('mount_won');
  press(REVEAL);
  expect(core.screen()).toEqual({ id: 'world_map', moment: 'fog_lifting' });
  expect((core.view() as MapView).lifting).toBe(8);
  await saves.retry();
  const kept = (await open()).account();
  expect(kept.pending).toEqual([]);
  expect(kept.unlocks.mounts).toContain(queen.mount);
  expect(isOpen(viewOf(kept), 8)).toBe(true);
  press(landControl('LA8'));
  expect((core.view() as MapView).picked).toBe(8);
  press(ENTER);
  press(START);
  press(RIDE_OUT);
  expect(core.state()!.meta.level).toEqual({ land: 8, level: 1 });
  core.step();
  expect(core.state()!.clock.tick).toBeGreaterThan(0);
}, RIDES_LOOP_MS);
