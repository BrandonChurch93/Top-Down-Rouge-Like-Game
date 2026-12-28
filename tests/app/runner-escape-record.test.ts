import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { ticksOf } from '../../src/sim/index';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { fightOf } from '../sim/boss/role-helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, toDefeat, windowOf } from './helpers';

it('keeps a Runner escape through Resume and banks it once without a kill (G4, J11)', async () => {
  const disk = new Map<string, string>();
  async function open() {
    const saves = createSaves({ door: memoryDoor(disk) });
    await saves.open();
    return { saves, core: createCore({ window: windowOf('wide'), seed: SEED, saves }) };
  }
  const { saves, core } = await open();
  const { level, fight } = fightOf('Runner', false);
  const row = core.data.level(level);
  core.rideAt(level);
  const state = core.state()!;
  state.fightsDone = row.fights.map((_, i) => i).slice(0, fight);
  state.clock.wave = ticksOf(row.fights[fight]!.atS) - 1;
  let escaped = false, body = '';
  core.onStep = (_, events) => { if (events.some(e => e.type === 'bossEscaped')) escaped = true; };
  // Keep both alive; the Runner still has to finish its move and cross the gate.
  for (let n = 0; n < ticksOf(row.lengthS) && !escaped; n++) {
    state.rider.hp = state.rider.maxHp;
    const runner = state.enemies.find(e => e.form === 'boss');
    if (runner) { body = runner.body; runner.hp = runner.maxHp; }
    core.step();
  }
  expect(escaped).toBe(true);
  expect(body).not.toBe('');
  const away = core.away()!;
  await saves.leave(away.state, away.why);
  await saves.retry();

  const back = await open();
  expect(back.saves.account().records.escaped?.[body]).toBeUndefined();
  expect(back.saves.run()).toMatchObject({ kind: 'ready', tallies: { escaped: { [body]: 1 } } });
  for (const id of [MAIN_MENU, RESUME_CARD, RESUME]) expect(back.core.act(id)).toBe('screen');
  toDefeat(back.core);
  await back.saves.retry();

  const account = (await open()).saves.account();
  expect(Object.keys(account.receipts)).toHaveLength(1);
  expect(account.records.escaped).toEqual({ [body]: 1 });
  expect(account.records.bestiary[body]).toBeUndefined();
  expect(account.records.achievements.achievement_slayer_of_hosts ?? 0).toBe(0);
}, RIDES_LOOP_MS);
