import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { strings } from '../../src/data/text';
import { each } from '../../src/ui/bind';
import { show, type LandView } from '../../src/ui/binders/land_view';
import { ENTER } from '../../src/ui/binders/world_map';
import { LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import { composed, handLimit, layoutFile, SEED, windowOf } from './helpers';

it('End the Run keeps the paused lord in one receipt and shows the same share on Level Select', async () => {
  const disk = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(disk) });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  const wallet = saves.account().gold;
  await saves.changeAccount(a => {
    for (const land of core.data.tables.levels) {
      a.clears[land.code!] = land.levels.map(l => l.level).filter(n => land.number < 8 || n < 10);
    }
  });
  core.rideAt('LA8.10');
  core.step();
  const state = core.state()!;
  const fights = core.data.level(state.meta.start.level).fights;
  const fight = fights.findIndex(f => f.row.lord);
  state.fightsDone = fights.map((_, i) => i).slice(0, fight);
  state.due.bossWarning = fight;
  for (let i = 0; i < handLimit() && !state.boss?.ring?.locked; i++) core.step();
  expect(state.boss?.ring?.locked).toBe(true);
  const lord = state.enemies.find(e => e.id === state.boss!.enemyId)!;
  lord.hp = Math.floor(lord.maxHp * 0.37);
  state.gold.collected = 100;
  state.gold.quarters = 1;
  const kept = Math.floor(state.gold.collected * core.data.number('gold_kept_on_death'));
  core.act('pause');
  core.step();
  const snapshot = { fight, card: state.boss!.card, hp: lord.hp, maxHp: lord.maxHp };
  for (const button of ['run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) {
    core.act(button);
    core.step();
  }
  await saves.retry();
  expect(core.screen().id).toBe('main_menu');
  expect(saves.account().gold).toBe(wallet + kept);
  expect(saves.account().clears.LA8).not.toContain(10);
  expect(composed(core).items.flatMap(i => i.kind === 'text' && i.alpha > 0 ? [i.text] : []))
    .toContain(strings['menu.end_run.receipt'].replace('{amount}', String(kept)));
  core.act(LEVEL_SELECT);
  core.act(ENTER);
  const view = core.view() as LandView;
  const share = snapshot.hp / snapshot.maxHp;
  expect(view).toMatchObject({ land: 'LA8', level: 10, lordBest: share });
  const file = layoutFile('land_view', core.screen().moment!, core.layout().family);
  show(file.elements, view);
  expect([...each(file.elements)].find(el => el.name === 'best lord fight bar fill')?.amount).toBe(share);

  const fresh = createSaves({ door: memoryDoor(disk) });
  await fresh.open();
  const receipts = Object.values(fresh.account().receipts);
  expect(receipts).toHaveLength(1);
  expect(receipts[0]).toMatchObject({ level: 'LA8.10', route: 'endRun', end: { fight: snapshot } });
});
