// OWED O354, THE LORD'S BEST OF A LOST FIGHT: the record the save holds for it (`records.lord_best`, by land)
// is written by the settlement of the ride that lost, each clause its own test, red before its line.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.105 (G7: "On a terminal loss while inside a formed boss or
// lord ring, store the fight identity, remaining health and maximum health from the last live state or paused
// checkpoint. ... On voluntary loss routes also include that fight state in the terminal receipt. Update the
// level's lord record only if the remaining health share is lower than the saved best, or there was no
// previous lord loss. A tie keeps the previous record. ... Nothing is paid for this fight record."); l.103
// (G6, a saved ride abandoned is settled); l.127 (H5: the receipt and the tallies are one commit).
//
// The fight a loss ended in is the rules' (src/sim/field/index.ts, `Receipt.fight`; tests/sim/field/
// settle-held.test.ts holds it). Here the fight is laid by hand in a field with no boss of its own, as that
// file lays it, on the level whose row names the lord: the record is the page's and the save's.
//
// The store is the save's own door of memory. No number of the game is typed here: the two shares are this
// file's own, and the health the lord is laid with is a number of the data, read.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { settingNumber } from '../../src/data/index';
import { buildData, levelId } from '../../src/sim/contract/data';
import { addEnemy } from '../../src/sim/contract/state';
import type { State } from '../../src/sim/contract/index';
import { receiptOf } from '../../src/sim/field/index';
import { ACTION } from '../../src/ui/binders/abandon_confirm';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { ABANDON } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU as TO_MAIN } from '../../src/ui/binders/title';
import { LANDS } from '../../src/ui/binders/world_map';
import { quietField, SEED, toDefeat, windowOf } from './helpers';

const PAUSE = 'pause';
const LEAVE = 'run.pause.leave';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const END = 'run.pause.leave_end_btn';

/** This file's own: two shares of a lord's health that differ, the lesser second. No number of the game. */
const MORE = 0.5;
const LESS = 0.25;

const DATA = buildData();
type Stage = NonNullable<State['boss']>['stage'];

/** The first land, the level of it whose row names the lord, and the place of his fight in that row. */
const LAND = LANDS[0]!;
const LORD_LEVEL = LAND.levels.map((l) => levelId({ land: LAND.number, level: l.level })).find((id) => DATA.level(id).fights.some((f) => f.row.lord === true))!;
const LORD_FIGHT = DATA.level(LORD_LEVEL).fights.findIndex((f) => f.row.lord === true);
/** A level of the same land whose first fight is a boss's, no lord's. */
const BOSS_LEVEL = LAND.levels.map((l) => levelId({ land: LAND.number, level: l.level })).find((id) => DATA.level(id).fights.length > 0 && DATA.level(id).fights[0]!.row.lord !== true)!;

interface Page { saves: Saves; core: Core; map: Map<string, string> }
/** A page on a store, its field quiet: no enemy, no wave and no boss of the rules moves what is laid here. */
async function page(map: Map<string, string> = new Map()): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField });
  return { saves, core, map };
}
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const best = (saves: Saves): Record<string, number> => saves.account().records.lord_best;

/** A ride of a level, one step in. */
function ride(at: Page, level: string): State {
  at.core.rideAt(level);
  at.core.step();
  const state = at.core.state()!;
  expect(state.run.end, 'the ride stands').toBeNull();
  return state;
}
/**
 * A fight of the level's row laid by hand, its ring locked about the knight, its body left with `share` of its
 * health and out of every weapon's reach (tests/sim/field/settle-held.test.ts lays a lord so).
 */
function fightIn(state: State, index: number, share: number, stage: Stage = 'fight'): void {
  const fight = DATA.level(state.meta.start.level).fights[index]!;
  const maxHp = settingNumber('knight_health');
  const at = { x: state.rider.pos.x + state.view.w, y: state.rider.pos.y };
  const body = addEnemy(state, {
    body: fight.card, role: 'Boss', hpClass: 'Lord', form: 'boss', owner: 'boss', pos: { ...at }, prev: { ...at }, vel: { x: 0, y: 0 },
    radius: 0, hurtRadius: 0, hp: maxHp * share, maxHp, spawnTick: state.clock.tick, onScreenTick: state.clock.tick,
    targetable: false, contact: false, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
  state.boss = {
    fight: index, last: fight.last, card: fight.card, enemyId: body.id, stage, warningUntil: state.clock.tick,
    ring: { x: state.rider.pos.x, y: state.rider.pos.y, r: state.view.w + state.view.h, locked: true }, open: false, openUntil: state.clock.tick, own: {},
  };
}
/** Pause, where none stands. */
function pause(core: Core): void {
  if (core.screen().id === PAUSE) return;
  expect(core.act(PAUSE)).toBe('input');
  core.step();
  expect(core.screen().id).toBe(PAUSE);
}
/** The ride ended from its Pause by End the run (a voluntary loss): the settlement is in the store. */
async function endRun(at: Page): Promise<void> {
  const state = at.core.state()!;
  pause(at.core);
  for (const id of [LEAVE, END, END]) { expect(at.core.act(id), id).toBe('input'); at.core.step(); }
  expect(state.run.end, 'the ride ended').not.toBeNull();
  await settled(at.saves);
}
/** A ride of the lord's level lost by End the run inside his ring, with `share` of his health left. */
async function lostToLord(at: Page, share: number): Promise<State> {
  const state = ride(at, LORD_LEVEL);
  fightIn(state, LORD_FIGHT, share);
  await endRun(at);
  expect(receiptOf(state)?.fight, 'the rules name the fight of the loss').toMatchObject({ fight: LORD_FIGHT, maxHp: settingNumber('knight_health') });
  return state;
}

describe('OWED O354, G7 l.105: the lord\'s best of a lost fight is kept by the settlement', () => {
  it('the bed: the first land has a level whose row names the lord, and a level whose first fight is a boss\'s', () => {
    expect(LORD_LEVEL).toBeDefined();
    expect(LORD_FIGHT).toBeGreaterThanOrEqual(0);
    expect(BOSS_LEVEL).toBeDefined();
    expect(MORE).toBeGreaterThan(LESS);
  });

  it('"or there was no previous lord loss": a first loss inside his ring writes the share of his health left, by his land, in the receipt\'s commit', async () => {
    const at = await page();
    expect(best(at.saves)).toEqual({});
    await lostToLord(at, MORE);
    expect(Object.keys(at.saves.account().receipts), 'the ride is settled, once').toHaveLength(1);
    expect(best(at.saves)).toEqual({ [LAND.code]: MORE });
    // What a page loaded again reads from the store.
    const again = createSaves({ door: memoryDoor(at.map) });
    await again.open();
    expect(best(again)).toEqual({ [LAND.code]: MORE });
  });

  it('"only if the remaining health share is lower than the saved best": a later loss with less of him left takes the record', async () => {
    const at = await page();
    await lostToLord(at, MORE);
    await lostToLord(at, LESS);
    expect(Object.keys(at.saves.account().receipts)).toHaveLength(2);
    expect(best(at.saves)).toEqual({ [LAND.code]: LESS });
  });

  it('a later loss with more of him left keeps the record', async () => {
    const at = await page();
    await lostToLord(at, LESS);
    await lostToLord(at, MORE);
    expect(Object.keys(at.saves.account().receipts)).toHaveLength(2);
    expect(best(at.saves)).toEqual({ [LAND.code]: LESS });
  });

  it('"A tie keeps the previous record": a loss with as much of him left leaves the record as it stood', async () => {
    const at = await page();
    await lostToLord(at, LESS);
    const before = JSON.stringify(at.saves.account().records);
    await lostToLord(at, LESS);
    expect(JSON.stringify({ ...at.saves.account().records, longest: JSON.parse(before).longest })).toBe(before);
    expect(best(at.saves)).toEqual({ [LAND.code]: LESS });
  });

  it('a death inside his ring writes it too', async () => {
    const at = await page();
    const state = ride(at, LORD_LEVEL);
    fightIn(state, LORD_FIGHT, LESS);
    toDefeat(at.core);
    expect(state.run.end?.route).toBe('death');
    await settled(at.saves);
    expect(best(at.saves)).toEqual({ [LAND.code]: LESS });
  });

  it('"Nothing is paid for this fight record": the wallet has what the receipt of the same loss outside his ring has', async () => {
    const inside = await page();
    await lostToLord(inside, LESS);
    const outside = await page();
    ride(outside, LORD_LEVEL);
    await endRun(outside);
    expect(inside.saves.account().gold).toBe(outside.saves.account().gold);
  });
});

describe('OWED O354, G7 l.105: what is no loss inside a lord\'s ring writes no lord\'s best', () => {
  it('a loss on the lord\'s level with no fight on hand writes none', async () => {
    const at = await page();
    const state = ride(at, LORD_LEVEL);
    await endRun(at);
    expect(receiptOf(state)?.fight).toBeNull();
    expect(Object.keys(at.saves.account().receipts)).toHaveLength(1);
    expect(best(at.saves)).toEqual({});
  });

  it('a loss inside a boss\'s ring writes none: the record is the lord\'s', async () => {
    const at = await page();
    const state = ride(at, BOSS_LEVEL);
    fightIn(state, 0, LESS);
    await endRun(at);
    expect(receiptOf(state)?.fight, 'the rules name the boss\'s fight of the loss').not.toBeNull();
    expect(Object.keys(at.saves.account().receipts)).toHaveLength(1);
    expect(best(at.saves)).toEqual({});
  });

  it('a loss in the lord\'s warning, before his ring is the fight\'s, writes none', async () => {
    const at = await page();
    const state = ride(at, LORD_LEVEL);
    fightIn(state, LORD_FIGHT, LESS, 'warning');
    await endRun(at);
    expect(receiptOf(state)?.fight).toBeNull();
    expect(best(at.saves)).toEqual({});
  });
});

describe('OWED O354, G7 l.105, G6 l.103, "or paused checkpoint": a ride saved inside his ring and abandoned', () => {
  it('the saved ride abandoned from the panel by a page loaded again writes the lord\'s best of the fight it was saved in', async () => {
    const first = await page();
    const state = ride(first, LORD_LEVEL);
    fightIn(state, LORD_FIGHT, LESS);
    pause(first.core);
    expect(first.core.act(LEAVE)).toBe('input');
    first.core.step();
    expect(first.core.act(SAVE_AND_LEAVE)).not.toBe('none');
    await settled(first.saves);
    first.core.step();
    expect(first.core.screen().id).toBe('main_menu');
    expect(best(first.saves), 'nothing is recorded by leaving').toEqual({});
    const again = await page(new Map(first.map));
    expect(again.core.act(TO_MAIN)).toBe('screen');
    expect(again.core.act(RESUME_CARD)).toBe('screen');
    expect(again.core.act(ABANDON)).toBe('screen');
    expect(again.core.act(ACTION)).toBe('screen');
    await settled(again.saves);
    expect(Object.keys(again.saves.account().receipts), 'the ride is settled, once').toHaveLength(1);
    expect(best(again.saves)).toEqual({ [LAND.code]: LESS });
  });
});
