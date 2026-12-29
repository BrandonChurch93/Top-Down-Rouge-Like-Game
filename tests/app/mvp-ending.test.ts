import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { recorder } from '../world/marks/raster';
import { hazard } from '../../src/world/marks/paint';
import { shapeTouchesRider } from '../../src/sim/rider/geometry';
import { expect, it } from 'vitest';
import { createCore, SETTINGS } from '../../src/app/core';
import { endingSeen, SETTINGS_OPENS } from '../../src/app/roads';
import { CONTINUE as PREVIEW, IMPORT } from '../../src/ui/binders/import_save';
import { CANCEL, GO_ON } from '../../src/ui/binders/delete_save';
import { words } from '../../src/ui/words';
import { createSaves, memoryDoor, type SavesOptions } from '../../src/app/save/index';
import { browser, turn } from './save/web';
import { buildModules, levelId, ticksOf, type Modules } from '../../src/sim/index';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { CONTINUE as END } from '../../src/ui/binders/campaign_ending';
import { TO_MAP } from '../../src/ui/binders/credits';
import { settledOf } from '../../src/ui/binders/g2/settled';
import { LEVEL_SELECT, VIEW_VICTORY } from '../../src/ui/binders/main_menu';
import { OUTFITTER, RIDE_OUT, tileControl } from '../../src/ui/binders/loadout';
import { EQUIP } from '../../src/ui/binders/outfitter';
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

async function lordWin(tabs?: SavesOptions['tabs'], last = LANDS.at(-1)!, modules = finalFight,
  afterStep?: (state: Parameters<Modules['weapons']['fire']>[0]) => void,
  { resultLeftOpen = false, keptAlive = true } = {}) {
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
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules, resultLeftOpen });
  core.rideAt(id, keptAlive);
  if (tabs) await saves.retry(); // Only the ride start; no storage wait after the win.
  const state = core.state()!;
  const data = core.data.level(id);
  const index = data.fights.findIndex((fight) => fight.row.lord);
  state.fightsDone = data.fights.slice(0, index).map((_, i) => i);
  state.clock.wave = ticksOf(data.fights[index]!.atS) - 1;
  for (let i = 0; !state.run.end && i < ticksOf(data.lengthS); ++i) {
    if (!core.step()) break;
    afterStep?.(state);
  }
  const lord = lordSection(core.data, last.number);
  expect(state.stats.lordKilled?.card).toBe(lord.name);
  expect(core.screen().id).toBe('victory');
  return { core, saves, store, last, level, id, lord };
}

it('offers the Unscathed helm for Equip after the same victory reveals the Giant Boar', async () => {
  const { core, saves, lord } = await lordWin(undefined, LANDS[0]!);
  const helm = 'armour_winged_helm';
  expect(saves.account().fresh).toContain(helm);
  for (const id of [CONTINUE, REVEAL, 'menu.map.enter', 'menu.land.start', tileControl('mount', lord.mount!), OUTFITTER]) {
    expect(core.act(id), id).not.toBe('none');
  }
  expect(core.view()).toMatchObject({ tab: 'armour', picked: helm });
  expect(saves.account().look.Armour).not.toBe(helm);
  expect(composed(core).controls).toContainEqual(expect.objectContaining({ id: EQUIP, enabled: true }));
  expect(core.act(EQUIP)).not.toBe('none');
  expect(saves.account().fresh).not.toContain(helm);
  core.act('back');
  expect(core.view()).toMatchObject({ mount: lord.mount, look: { Armour: helm } });
  core.act(RIDE_OUT);
  expect(core.state()!.meta.start.loadout.mount).toBe(lord.mount);
}, RIDES_LOOP_MS);

it('clears First Light on its last live tick and reaches the ending with one Gryphon', async () => {
  const model = new SceneModel();
  const prefix = 'finale-la8/enemy_la8_the_dawn_archon_k';
  const keys = new Set<string>();
  let struck = false;
  function lastSweep(): Modules {
    const m = buildModules();
    const fire = m.weapons.fire;
    return { ...m, weapons: { ...m.weapons, fire(s, c) {
      const f = s.boss;
      const body = f && s.enemies.find(e => e.id === f.enemyId && e.targetable && !e.gone);
      if (f?.stage !== 'fight' || !body) return fire(s, c);
      // Accelerate the early gates; counter only at the end of the second sweep.
      if (f.phase === 3) {
        const mark = s.hazards.find(h => h.card === 'R6' && h.strikeBeat === 2 &&
          h.phase === 'live' && h.endAt === s.clock.tick + 1);
        if (!mark || mark.shape.kind !== 'sector') return;
        const a = mark.shape;
        const r = (a.rInner + a.rOuter) / 2;
        s.rider.hp = 1;
        s.rider.pos = { x: a.x + r * Math.cos(a.dir), y: a.y + r * Math.sin(a.dir) };
        s.rider.prev = { ...s.rider.pos };
        expect(shapeTouchesRider(a, s.rider.prev, s.rider.pos, c.data.number('rider_hurt_radius_L'))).toBe(true);
        const live = model.list(s, 1).find(row => row.id === mark.id && row.kind === 'hazard' && !row.edges && !row.line)!;
        expect(live.form).toBe('live');
        const paint = recorder(.01, s.clock.tick);
        hazard(live, paint.sink);
        expect(paint.parts.length).toBeGreaterThan(0);
        struck = true;
      }
      m.boss.damage(s, c, body, { enemyId: body.id, amount: body.maxHp, weapon: s.meta.start.loadout.starter, crit: false });
    } } };
  }
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  hold(pack);
  try {
    const { core, saves, id } = await lordWin(undefined, LANDS.at(-1)!, lastSweep, state => {
      if (!struck) return;
      model.tick(state, []);
      const list = model.list(state, 1);
      expect(state.rider.hp).toBeGreaterThan(0);
      expect(state.hazards.every(h => h.phase === 'spent')).toBe(true);
      expect(list.some(row => row.kind === 'shot' || row.kind === 'hazard' || row.card === 'R6')).toBe(false);
      const lord = list.find(row => row.kind === 'enemy' && row.look === 'enemy_la8_the_dawn_archon');
      if (lord) {
        const { sink } = recorder(.01, state.clock.tick);
        sink.picture = k => { if (k.startsWith(prefix)) keys.add(k); };
        layItem(lord, sink);
      }
    });
    expect([...keys]).toEqual([1, 2, 3, 4, 5, 6].map(n => prefix + n));
    expect(core.act(CONTINUE)).toBe('screen');
    expect(core.screen().id).toBe('mount_won');
    expect(core.act(REVEAL)).toBe('screen');
    expect(core.screen().id).toBe('campaign_ending');
    expect(core.act(END)).toBe('screen');
    expect(core.act(TO_MAP)).toBe('screen');
    await saves.retry();
    expect(endingSeen(saves.account())).toBe(true);
    expect(Object.values(saves.account().receipts)).toMatchObject([{ level: id, mount_awarded_id: 'mount_gryphon' }]);
  } finally {
    drop(pack);
  }
}, RIDES_LOOP_MS);

it('closing at Delete Save keeps the ride on Cancel but not after the second confirmation', async () => {
  const web = browser();
  const earned = await lordWin(undefined, LANDS[0]!);
  earned.core.act('run.result.main_menu');
  earned.core.rideAt('LA2.1');
  earned.core.step();
  const away = earned.core.away()!;
  await earned.saves.leave(away.state, away.why);
  await earned.saves.retry();

  const row = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === 'delete_save')![0];
  async function open(disk: Map<string, string>) {
    const tab = web.tab();
    const saves = createSaves({ door: memoryDoor(disk), tabs: tab.tabs });
    await saves.open();
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
    return { core, saves, tab };
  }
  async function closeAfterChoice(disk: Map<string, string>, choice: string) {
    const { core, saves, tab } = await open(disk);
    expect(saves.run()).toMatchObject({ kind: 'ready', state: { meta: { start: { level: 'LA2.1' } } } });
    expect(saves.account()).toEqual(earned.saves.account());
    for (const id of [SETTINGS, 'menu.settings.group_save', row, GO_ON.first, choice]) {
      expect(core.act(id), id).toBe('screen');
    }
    expect(core.screen().id).toBe(choice === CANCEL ? 'delete_save' : 'title');
    tab.freeze();
    await turn();
    const snapshot = new Map(disk);
    tab.end();
    return snapshot;
  }
  const cancelled = await closeAfterChoice(new Map(earned.store), CANCEL);
  const deleted = await closeAfterChoice(cancelled, GO_ON.second);
  const { saves, core } = await open(deleted);
  expect(saves.canResume()).toBe(false);
  expect(saves.account()).toMatchObject({ rides: 0, gold: 0, receipts: {}, pending: [], unlocks: { mounts: [] } });
  expect(Object.keys(saves.account().receipts)).toHaveLength(0);
  expect(core.screen()).toEqual({ id: 'title', moment: 'first_ride' });
}, RIDES_LOOP_MS);

it('PC transfer keeps an earned lord award but neither ride after closing on the imported Title', async () => {
  const source = await lordWin(undefined, LANDS[0]!);
  source.core.act('run.result.main_menu');
  source.core.rideAt('LA2.1');
  source.core.step();
  const away = source.core.away()!;
  await source.saves.leave(away.state, away.why);
  await source.saves.retry();
  expect(source.saves.canResume()).toBe(true);
  const earned = source.saves.account();
  expect(earned.pending).toMatchObject([{ mount: source.lord.mount, land: 'LA2' }]);
  const code = source.saves.exportCode();

  const web = browser(), tab = web.tab(), disk = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(disk), tabs: tab.tabs });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  core.act('menu.title.ride');
  core.step();
  for (const id of ['pause', 'run.pause.leave', 'run.pause.leave_save_btn']) {
    core.act(id);
    core.step();
  }
  await saves.retry();
  core.step();
  expect(core.screen().id).toBe('main_menu');
  expect(saves.canResume()).toBe(true);
  core.act(SETTINGS);
  core.act(Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === 'import_save')![0]);
  expect(core.paste(code)).toBe(true);
  core.act(PREVIEW);
  expect(core.screen().moment).toBe('preview_valid');
  expect(composed(core).items.some(i => i.kind === 'text' && i.text === words('menu.save.import_warning'))).toBe(true);
  expect(saves.canResume()).toBe(true);
  core.act(IMPORT);
  expect(core.screen().id).toBe('title');
  tab.freeze();
  await turn();
  const fresh = createSaves({ door: memoryDoor(new Map(disk)), tabs: web.tab().tabs });
  tab.end();
  await fresh.open();
  expect(fresh.canResume()).toBe(false);
  expect(fresh.account()).toEqual(earned);
  expect(source.saves.canResume()).toBe(true);
}, RIDES_LOOP_MS);

it('reopening Vane’s Mount Won lifts Blackwood fog once, not again on Back', async () => {
  const web = browser(), first = web.tab();
  const { core, saves, store, lord } = await lordWin(first.tabs, LANDS[0]!, finalFight, state => {
    if (!state.run.end) state.rider.hp = 1;
  }, { resultLeftOpen: true, keptAlive: false });
  expect(core.state()!.rider.hp).toBe(1);
  const gold = saves.account().gold;
  core.act(CONTINUE);
  expect(core.screen().id).toBe('mount_won');
  first.freeze();
  await turn();
  const disk = new Map(store);
  first.end();

  const second = web.tab();
  const fresh = createSaves({ door: memoryDoor(disk), tabs: second.tabs });
  await fresh.open();
  const page = createCore({ window: windowOf('wide'), seed: SEED, saves: fresh, resultLeftOpen: true });
  expect(page.screen().id).toBe('victory');
  page.act(CONTINUE);
  expect(page.screen().id).toBe('mount_won');
  page.act(REVEAL);
  expect(page.view()).toMatchObject({ picked: 2, lifting: 2 });
  const lifts = () => composed(page).items.filter(i => i.kind !== 'text' && i.art?.address.includes('world-map/lift.'));
  expect(lifts()).toHaveLength(1);
  page.act('menu.map.enter');
  expect(page.view()).toMatchObject({ land: 'LA2', level: 1 });
  page.act('back');
  expect(lifts()).toHaveLength(0);
  expect(page.view()).toMatchObject({ picked: 2, lifting: null });
  second.freeze();
  await turn();
  const last = createSaves({ door: memoryDoor(new Map(disk)), tabs: web.tab().tabs });
  second.end();
  await last.open();
  expect(last.result()).toBeNull();
  expect(last.account()).toMatchObject({ pending: [], gold });
  expect(last.account().unlocks.mounts.filter(m => m === lord.mount)).toHaveLength(1);
  expect(Object.values(last.account().receipts)).toMatchObject([{ level: 'LA1.10', mount_awarded_id: lord.mount }]);
}, RIDES_LOOP_MS);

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
  const earned = settledOf(core.ui());
  expect(earned?.deeds).toContainEqual({ deed: 'achievement_unscathed', done: 1 });
  expect(earned?.looks).toContain('armour_winged_helm');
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
  expect(settledOf(reopened.ui())).toEqual(earned);
  reopened.step();
  expect(fresh.account().receipts).toEqual(saved.receipts);
  expect(fresh.account().gold).toBe(saved.gold);
  expect(fresh.account().unlocks.cosmetics.filter(id => id === 'armour_winged_helm')).toHaveLength(1);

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

it('LA8.10: closing between the Credits acknowledgement and result removal never restores the paid finale', async () => {
  const web = browser(), first = web.tab();
  const { store, saves, lord } = await lordWin(first.tabs, LANDS.at(-1)!, finalFight, undefined,
    { resultLeftOpen: true, keptAlive: false });
  first.freeze();
  await turn();
  const disk = new Map(store), door = memoryDoor(disk);
  first.end();
  const second = web.tab();
  const resumed = createSaves({ door, tabs: second.tabs });
  await resumed.open();
  const options = { window: windowOf('wide'), seed: SEED, resultLeftOpen: true };
  const page = createCore({ ...options, saves: resumed });
  expect(page.screen().id).toBe('victory');
  for (const control of [CONTINUE, REVEAL, END]) expect(page.act(control)).toBe('screen');
  expect(page.screen().id).toBe('credits');
  await turn();
  // Let the account write land, but stop the browser before it removes the ride.
  const remove = door.remove;
  let release!: () => void;
  const blocked = new Promise<void>(resolve => { release = resolve; });
  door.remove = async key => { await blocked; await remove(key); };
  expect(page.act(TO_MAP)).toBe('screen');
  second.freeze();
  await turn();
  const cut = new Map(disk);
  second.end();
  release();
  const fresh = createSaves({ door: memoryDoor(cut), tabs: web.tab().tabs });
  await fresh.open();
  expect(fresh.account().pending).toEqual([]);
  expect(fresh.account().receipts).toEqual(saves.account().receipts);
  expect(fresh.account().gold).toBe(saves.account().gold);
  const next = createCore({ ...options, saves: fresh });
  expect(next.screen().id).toBe('title');
  for (const control of [MAIN_MENU, LEVEL_SELECT, 'menu.map.enter', 'menu.land.start',
    tileControl('mount', lord.mount!), RIDE_OUT]) expect(next.act(control), control).not.toBe('none');
  next.step();
  expect(next.state()!.meta.start.loadout.mount).toBe(lord.mount);
  expect(next.state()!.clock.tick).toBeGreaterThan(0);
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
