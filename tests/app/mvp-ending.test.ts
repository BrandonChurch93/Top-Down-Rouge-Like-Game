import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { endingSeen } from '../../src/app/roads';
import { createSaves, memoryDoor, type SavesOptions } from '../../src/app/save/index';
import { browser, turn } from './save/web';
import { buildModules, levelId, ticksOf, type Modules } from '../../src/sim/index';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { CONTINUE as END } from '../../src/ui/binders/campaign_ending';
import { TO_MAP } from '../../src/ui/binders/credits';
import { VIEW_VICTORY } from '../../src/ui/binders/main_menu';
import { RIDE_OUT, tileControl } from '../../src/ui/binders/loadout';
import { CONTINUE as REVEAL } from '../../src/ui/binders/mount_won';
import { CONTINUE } from '../../src/ui/binders/results';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { LANDS } from '../../src/ui/binders/world_map';
import { COMMITTED } from '../../src/ui/kit-register';
import { composedOf } from '../ui/binders/g2-kit';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, layoutFile, presentHand, quietField, SEED, windowOf } from './helpers';

// Accelerate only the blows. The real boss module owns the phase gates, death,
// lordKilled event and award. Do not inject a win, a receipt or a pending ending.
function finalFight(): Modules {
  const modules = buildModules();
  const boss = modules.boss;
  return { ...modules, boss: { ...boss, move(state, ctx) {
    boss.move(state, ctx);
    const fight = state.boss;
    if (fight?.stage !== 'fight') return;
    const body = state.enemies.find((e) => e.id === fight.enemyId && e.targetable && !e.gone);
    if (body) boss.damage(state, ctx, body, { enemyId: body.id, amount: body.maxHp, weapon: state.meta.start.loadout.starter, crit: false });
  } } };
}

async function lordWin(tabs?: SavesOptions['tabs'], last = LANDS.at(-1)!) {
  const store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), ...(tabs ? { tabs } : {}) });
  await saves.open();
  const level = last.levels.at(-1)!.level;
  const id = levelId({ land: last.number, level });
  await saves.changeAccount((draft) => {
    for (const land of LANDS) {
      draft.clears[land.code] = land.levels.map((row) => row.level).filter((n) => land !== last || n !== level);
      if (land === last) break;
    }
  });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: finalFight });
  core.rideAt(id, true);
  if (tabs) await saves.retry(); // Only the ride start; no storage wait after the win.
  const state = core.state()!;
  const data = core.data.level(id);
  const index = data.fights.findIndex((fight) => fight.row.lord);
  state.fightsDone = data.fights.slice(0, index).map((_, i) => i);
  state.clock.wave = ticksOf(data.fights[index]!.atS) - 1;
  for (let i = 0; !state.run.end && i < ticksOf(data.lengthS); ++i) if (!core.step()) break;
  const lord = lordSection(core.data, last.number);
  expect(state.stats.lordKilled?.card).toBe(lord.name);
  expect(core.screen().id).toBe('victory');
  return { core, saves, store, last, level, id, lord };
}

it('Pharaoh reward survives reopening Mount Won and closing on the first Frostpeak step', async () => {
  const web = browser(), first = web.tab();
  const { core, store, lord } = await lordWin(first.tabs, LANDS[3]!);
  expect(core.act(CONTINUE)).toBe('screen');
  expect(core.screen().id).toBe('mount_won');
  first.freeze();
  await turn();
  const disk = new Map(store);
  first.end();
  const second = web.tab();
  const fresh = createSaves({ door: memoryDoor(disk), tabs: second.tabs });
  await fresh.open();
  const mount = lord.mount!;
  expect(fresh.account().pending).toMatchObject([{ mount, land: 'LA5' }]);
  expect(fresh.canResume()).toBe(false);
  const page = createCore({ window: windowOf('wide'), seed: SEED, saves: fresh, modules: buildModules });
  expect(page.act(MAIN_MENU)).toBe('screen');
  expect(page.act(VIEW_VICTORY)).toBe('screen');
  expect(page.screen().id).toBe('mount_won');
  expect(page.act(REVEAL)).toBe('screen');
  expect(page.screen()).toEqual({ id: 'world_map', moment: 'fog_lifting' });
  for (const control of ['menu.map.enter', 'menu.land.start', tileControl('mount', mount)]) {
    expect(page.act(control), control).not.toBe('none');
  }
  await fresh.retry();
  page.act(RIDE_OUT);
  const start = { level: 'LA5.1', loadout: { mount } };
  expect(page.state()?.meta.start).toMatchObject(start);
  page.step();
  expect(page.state()!.clock.tick).toBeGreaterThan(0);
  // Page hide writes the checkpoint before another lock reply can arrive.
  const away = page.away()!;
  void fresh.leave(away.state, away.why);
  second.freeze();
  await turn();
  const ride = new Map(disk);
  second.end();
  const last = createSaves({ door: memoryDoor(ride), tabs: web.tab().tabs });
  const { run } = await last.open();
  expect(last.account().pending).toEqual([]);
  expect(last.account().unlocks.mounts.filter(m => m === mount)).toHaveLength(1);
  expect(Object.values(last.account().receipts)).toMatchObject([{ level: 'LA4.10', mount_awarded_id: mount }]);
  expect(run).toMatchObject({ kind: 'ready', state: { meta: { start } } });
}, RIDES_LOOP_MS);

async function firstClear() {
  const win = await lordWin();
  const { core, saves, lord } = win;
  await saves.retry();
  expect(saves.account().pending).toMatchObject([{ mount: lord.mount, ending: true }]);
  expect(core.act(CONTINUE)).toBe('screen');
  expect(core.screen().id).toBe('mount_won');
  expect(core.act(REVEAL)).toBe('screen');
  return win;
}

it('LA1.1: closing at ordinary Victory saves the receipt without a pending lord reveal', async () => {
  const web = browser(), tab = web.tab();
  const store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField, resultLeftOpen: true });
  core.act('menu.title.ride');
  await saves.retry(); // Finish the start checkpoint only.
  const state = core.state()!;
  const level = core.data.level(state.meta.start.level);
  for (let i = 0; !state.run.end && i < ticksOf(level.lengthS) * 2; ++i) if (!core.step()) break;
  expect(core.screen().id).toBe('victory');
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();
  const second = web.tab();
  const fresh = createSaves({ door: memoryDoor(disk), tabs: second.tabs });
  await fresh.open();
  const saved = fresh.account();
  expect(Object.values(saved.receipts)).toMatchObject([{
    level: 'LA1.1', route: 'clear', mount_awarded_id: '', gold: state.run.end!.bankedGold,
  }]);
  expect(saved.gold).toBe(saves.account().gold);
  expect(saved.clears[LANDS[0]!.code]).toContain(1);
  expect(saved.pending).toEqual([]);
  expect(fresh.canResume()).toBe(false);
  const reopened = createCore({ window: windowOf('wide'), seed: SEED, saves: fresh, modules: quietField, resultLeftOpen: true });
  expect(reopened.screen().id).toBe('victory');
  expect(reopened.state()!.run.end).toEqual(state.run.end);
  reopened.step();
  expect(fresh.account().receipts).toEqual(saved.receipts);
  expect(fresh.account().gold).toBe(saved.gold);

  const main = 'run.result.main_menu';
  expect(presentHand(reopened).controls).toContainEqual(expect.objectContaining({ id: main, enabled: true }));
  reopened.act(main);
  expect(reopened.screen().id).toBe('main_menu');
  second.freeze();
  await turn();
  const dismissed = new Map(disk);
  second.end();
  const next = createSaves({ door: memoryDoor(dismissed), tabs: web.tab().tabs });
  await next.open();
  expect(next.result()).toBeNull();
  expect(createCore({ window: windowOf('wide'), seed: SEED, saves: next, resultLeftOpen: true }).screen().id).toBe('title');
  expect(next.account().receipts).toEqual(saved.receipts);
  expect(next.account().gold).toBe(saved.gold);
}, RIDES_LOOP_MS);

it.each([
  { code: 'LA8.10', land: LANDS.at(-1)!, ending: true, next: '' },
  { code: 'LA1.10', land: LANDS[0]!, ending: false, next: LANDS[1]!.code },
])('$code: closing at Victory before Continue or another lock reply keeps the first clear', async ({ code, land, ending, next }) => {
  const web = browser();
  const tab = web.tab();
  const { store, last, level, lord, id } = await lordWin(tab.tabs, land);
  expect(id).toBe(code);
  // The browser answers a lock query in a later task. Snapshot at the first
  // boundary, without waiting on the settlement queue or asking for a retry.
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();
  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  const saved = fresh.account();
  expect(saved.clears[last.code]).toContain(level);
  expect(saved.unlocks.mounts.filter(m => m === lord.mount)).toHaveLength(1);
  expect(Object.values(saved.receipts)).toMatchObject([{ level: id, mount_awarded_id: lord.mount }]);
  expect(saved.pending).toMatchObject([{ mount: lord.mount, ending, land: next }]);
  expect(fresh.canResume()).toBe(false);
  const page = createCore({ window: windowOf('wide'), seed: SEED, saves: fresh, modules: finalFight });
  expect(page.act(MAIN_MENU)).toBe('screen');
  expect(page.act(VIEW_VICTORY)).toBe('screen');
  expect(page.screen().id).toBe('mount_won');
  expect(page.act(REVEAL)).toBe('screen');
  expect(page.screen().id).toBe(ending ? 'campaign_ending' : 'world_map');
}, RIDES_LOOP_MS);

it('LA8.10: the last lord grants the mount, shows the painted finale and saves campaign credit after Credits', async () => {
  const { core, saves, store, last, level, id, lord } = await firstClear();
  for (const [screen, action] of [['campaign_ending', END], ['credits', TO_MAP]] as const) {
    expect(core.screen().id).toBe(screen);
    const file = layoutFile(screen, core.screen().moment!, core.layout().family);
    const page = composedOf(file, file.elements, { overScene: core.state() !== null, cut: (part) => Object.hasOwn(COMMITTED.parts, part) });
    const art = page.items.flatMap((item) => item.kind !== 'text' && item.piece?.part.startsWith('art.ending.') ? [item.piece.part] : []);
    expect(art, screen).toEqual([`art.ending.${file.shape}`]);
    expect(page.controls.some((c) => c.id === action && c.enabled)).toBe(true);
    expect(core.act(action)).toBe('screen');
  }
  expect(core.screen().id).toBe('world_map');
  await saves.retry();
  const reopened = createSaves({ door: memoryDoor(store) });
  await reopened.open();
  const account = reopened.account();
  expect(endingSeen(account)).toBe(true);
  expect(account.pending).toEqual([]);
  expect(account.clears[last.code]).toContain(level);
  expect(account.unlocks.mounts).toContain(lord.mount);
  expect(Object.values(account.receipts)).toMatchObject([{ level: id, mount_awarded_id: lord.mount }]);
}, RIDES_LOOP_MS);

it('LA8.10: closing on the ending keeps one Gryphon payout and a finishable, one-time continuation', async () => {
  const { core, store, saves, lord, id, last, level } = await firstClear();
  expect(core.screen().id).toBe('campaign_ending');
  // Freeze only durable records. No unload handler, save retry or shared in-memory account.
  const disk = new Map(store);
  const gold = saves.account().gold;
  const receipts = structuredClone(saves.account().receipts);
  expect(Object.values(receipts)).toMatchObject([{ level: id, mount_awarded_id: lord.mount }]);
  async function launch() {
    const fresh = createSaves({ door: memoryDoor(disk) });
    await fresh.open();
    const account = fresh.account();
    expect(account.gold).toBe(gold);
    expect(account.receipts).toEqual(receipts);
    expect(account.clears[last.code]).toContain(level);
    expect(account.unlocks.mounts.filter(m => m === lord.mount)).toHaveLength(1);
    const page = createCore({ window: windowOf('wide'), seed: SEED, saves: fresh, modules: finalFight });
    expect(page.act(MAIN_MENU)).toBe('screen');
    expect(page.screen().id).toBe('main_menu');
    const offered = composed(page).controls.some(c => c.id === VIEW_VICTORY && c.enabled);
    return { fresh, page, offered };
  }
  const { fresh, page, offered } = await launch();
  expect(offered).toBe(true);
  expect(endingSeen(fresh.account())).toBe(false);
  expect(page.act(VIEW_VICTORY)).toBe('screen');
  // A forced close can precede the reveal acknowledgement reaching storage.
  if (page.screen().id === 'mount_won') expect(page.act(REVEAL)).toBe('screen');
  expect(page.screen().id).toBe('campaign_ending');
  expect(page.act(END)).toBe('screen');
  expect(page.screen().id).toBe('credits');
  expect(page.act(TO_MAP)).toBe('screen');
  expect(page.screen().id).toBe('world_map');
  await fresh.retry();
  const again = await launch();
  expect(again.offered).toBe(false);
  expect(again.fresh.account().pending).toEqual([]);
  expect(endingSeen(again.fresh.account())).toBe(true);
}, RIDES_LOOP_MS);
