// The save behind the app (src/app/core.ts with `saves`; src/app/saved-store.ts; src/app/settle.ts): a ride
// begun from a screen is the profile's, kept where the rules checkpoint and settled once at its end
// (game-plan/GAME-PLAN-exact-rules.md l.121, H2; l.127, H5); a deed and a setting reach the store at once; a
// page opened again on the same store is the returning profile's (l.141, I1). The store is the save's own
// door of memory: what a second save reads from it is what a page loaded again would read.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { GAME_QUERY, parseGameAsk } from '../../src/app/mode';
import { createSaves, landCode, memoryDoor, settingRules } from '../../src/app/save/index';
import type { Saves, SettingValue } from '../../src/app/save/index';
import { savedStore } from '../../src/app/saved-store';
import { CLEAR, settlementOf } from '../../src/app/settle';
import { firstRideStart } from '../../src/sim/index';
import type { State } from '../../src/sim/index';
import { emptyKept, levelName } from '../../src/ui/binders/g2/account';
import { deleteMoment, GO_ON, STEPS } from '../../src/ui/binders/delete_save';
import { OPENS } from '../../src/ui/binders/g2/deeds';
import { choiceValue, flagWords, settingRows } from '../../src/ui/settings-rows';
import { composed, quietField, SEED, toDefeat, windowOf } from './helpers';

/** A page on a store: the save opened, and the app's core over it. */
async function page(map: Map<string, string>, quiet = false): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, core: createCore({ window: windowOf('wide'), seed: SEED, saves, ...(quiet ? { modules: quietField } : {}) }) };
}
/** Everything asked of the store so far has been answered: the save answers its asks in their order. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);

/**
 * End the run by Pause's own prompts (Leave, End the run, its confirm). It goes to the Main menu (the lead's
 * order of Dec 9, 2026, 12:53 AM MT, sa8 (3); exact-rules l.113): no ride stands after it, so the state the
 * ride ended in is heard at the ending step and handed back.
 */
function endByPause(core: Core): State {
  expect(core.act('pause')).toBe('input');
  core.step();
  const heard = core.onStep;
  let ended: State | null = null;
  core.onStep = (state, events) => { heard?.(state, events); if (events.some((e) => e.type === 'runEnded')) ended = structuredClone(state); };
  for (const id of ['run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) {
    expect(core.act(id), id).toBe('input');
    core.step();
  }
  core.onStep = heard;
  const state = ended as State | null;
  expect(state?.run.end?.route).toBe('endRun');
  expect(core.screen().id).toBe('main_menu');
  return state!;
}

describe('a ride of the profile', () => {
  it('captures live play before the next step even while the checkpoint write is queued', async () => {
    const map = new Map<string, string>();
    const { core, saves } = await page(map, true);
    core.act('menu.title.ride');
    await settled(saves);
    const state = core.state()!;
    const limit = core.data.number('run_checkpoint_s') * core.data.stepHz * 2;
    for (let i = 0; i < limit && state.log.checkpoints.at(-1)?.why !== 'livePlay'; i++) core.step();
    expect(state.log.checkpoints.at(-1)?.why).toBe('livePlay');
    const atSave = JSON.stringify(state);
    core.step();
    expect(JSON.stringify(state)).not.toBe(atSave);
    await settled(saves);
    const { run } = await createSaves({ door: memoryDoor(new Map(map)) }).open();
    expect(run.kind).toBe('ready');
    if (run.kind === 'ready') {
      expect(run.why).toBe('livePlay');
      expect(JSON.stringify(run.state) === atSave).toBe(true);
    }
  });

  it('begun at the Title, it is counted and kept; a page opened on the store mid-ride finds it; the checkpoints of the rules move it on', async () => {
    const map = new Map<string, string>();
    const { saves, core } = await page(map);
    expect(core.screen()).toEqual({ id: 'title', moment: 'first_ride' });
    expect(saves.rides()).toBe(emptyKept().rides);
    core.act('menu.title.ride');
    expect(saves.rides()).toBe(emptyKept().rides + 1);
    expect(saves.hasRun()).toBe(true);
    await settled(saves);
    const first = await createSaves({ door: memoryDoor(new Map(map)) }).open();
    expect(first.run.kind).toBe('ready');
    if (first.run.kind !== 'ready') return;
    expect(first.run.state.meta.seed).toBe(SEED);
    const before = first.run.state.clock.tick;
    // To a Pause: the rules checkpoint there (H2), and the store then holds the ride as it stood.
    while (core.screen().id !== 'hud') core.step();
    core.step();
    expect(core.act('pause')).toBe('input');
    core.step();
    await settled(saves);
    const later = await createSaves({ door: memoryDoor(new Map(map)) }).open();
    expect(later.run.kind).toBe('ready');
    if (later.run.kind !== 'ready') return;
    expect(later.run.state.clock.tick).toBeGreaterThan(before);
    expect(later.run.state.clock.tick).toBe(core.state()!.clock.tick);
  });

  it('ended, it is settled once: one receipt of the level, the route and the mount ridden, the wallet the gold banked, no ride left; the page opened again is the returning profile\'s', async () => {
    const map = new Map<string, string>();
    const { saves, core } = await page(map);
    core.act('menu.title.ride');
    const start = structuredClone(core.state()!.meta.start);
    while (core.screen().id !== 'hud') core.step();
    core.step();
    const end = endByPause(core).run.end!;
    expect(saves.hasRun()).toBe(false);
    const receipts = Object.values(saves.account().receipts);
    expect(receipts).toHaveLength(1);
    expect(receipts[0]).toMatchObject({ level: String(start.level), route: end.route, gold: end.bankedGold, mount_used_id: start.loadout.mount, end });
    expect(saves.account().gold).toBe(emptyKept().gold + end.bankedGold);
    // Main stands: nothing more is paid.
    expect(core.screen().id).toBe('main_menu');
    expect(Object.values(saves.account().receipts)).toHaveLength(1);
    await settled(saves);
    const again = await page(new Map(map));
    expect(again.saves.run().kind).toBe('none');
    expect(again.saves.account().receipts).toEqual(saves.account().receipts);
    expect(again.core.screen()).toEqual({ id: 'title', moment: 'returning_main' });
    // The second ride's seed is not the first's: the count of rides is the profile's.
    expect(again.saves.rides()).toBe(saves.rides());
  });

  it('Retry and Restart settle the ride that ended and begin another of the profile', async () => {
    const { saves, core } = await page(new Map());
    core.act('menu.title.ride');
    while (core.screen().id !== 'hud') core.step();
    core.step();
    // Retry is Defeat's: the ride ends by a death (tests/app/helpers.ts `toDefeat`).
    toDefeat(core);
    expect(core.act('run.result.retry')).toBe('screen');
    expect(saves.hasRun()).toBe(false);
    expect(core.act('menu.loadout.ride_out')).toBe('screen');
    expect(saves.hasRun()).toBe(true);
    expect(saves.rides()).toBe(emptyKept().rides + 2);
    expect(Object.keys(saves.account().receipts)).toHaveLength(1);
    expect(core.state()!.meta.seed).not.toBe(SEED);
    // Restart from Pause: the ride is ended by the route `restart` and another begins.
    while (core.screen().id !== 'hud') core.step();
    core.step();
    expect(core.act('pause')).toBe('input');
    core.step();
    expect(core.act('run.pause.restart')).toBe('input');
    core.step();
    const confirm = live(core).find((id) => id !== 'run.pause.leave_cancel')!;
    expect(core.act(confirm)).toBe('input');
    core.step();
    expect(core.state()!.run.end).toBeNull();
    expect(saves.rides()).toBe(emptyKept().rides + 3);
    expect(saves.hasRun()).toBe(true);
    expect(Object.values(saves.account().receipts).map((r) => r.route)).toEqual(['death', 'restart']);
  });

  describe('a level won', () => {
    let saves: Saves;
    let core: Core;
    beforeAll(async () => {
      ({ saves, core } = await page(new Map(), true));
      core.act('menu.title.ride');
      const level = core.data.level(firstRideStart().level);
      const limit = level.lengthS * core.data.stepHz * 2;
      for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
    }, RIDES_LOOP_MS);
    it('is cleared in the account, once, and its gold is in the wallet', () => {
      const state = core.state()!;
      expect(state.run.end?.route).toBe(CLEAR);
      expect(state.run.end!.bankedGold).toBeGreaterThan(0);
      expect(saves.account().gold).toBe(state.run.end!.bankedGold);
      expect(saves.account().clears).toEqual({ [landCode(state.meta.level.land)!]: [state.meta.level.level] });
      expect(saves.hasRun()).toBe(false);
      // The same end settled again by hand names the level once.
      const draft = structuredClone(saves.account()) as Parameters<NonNullable<ReturnType<typeof settlementOf>['also']>>[0];
      settlementOf(state, state.run.end!).also!(draft, Object.values(saves.account().receipts)[0]!);
      expect(draft.clears).toEqual(saves.account().clears);
    });
    it('the next ride of that level is told it was cleared before, and a level not cleared is not', async () => {
      expect(core.state()!.meta.start.clearedBefore).toBe(false);
      expect(core.act('run.result.retry')).toBe('screen');
      expect(core.act('menu.loadout.ride_out')).toBe('screen');
      expect(String(core.state()!.meta.start.level)).toBe(levelName(landCode(core.state()!.meta.level.land)!, core.state()!.meta.level.level));
      expect(core.state()!.meta.start.clearedBefore).toBe(true);
    });
  });

  it('a ride that did not end the level names no clear', async () => {
    const { saves, core } = await page(new Map());
    core.act('menu.title.ride');
    while (core.screen().id !== 'hud') core.step();
    core.step();
    const ended = endByPause(core);
    expect(saves.account().clears).toEqual(emptyKept().clears);
    // What its settlement adds to the account beside the receipt (O354: its tallies, on every terminal route)
    // names no clear, no mount and no Victory owed: all else of the account stands as it stood.
    const before = saves.account();
    const draft = structuredClone(before);
    const receipt = Object.values(draft.receipts)[0]!;
    settlementOf(ended, ended.run.end!).also?.(draft, receipt);
    expect({ ...draft, records: before.records }).toEqual(before);
    expect(draft.clears).toEqual(emptyKept().clears);
    expect(draft.pending).toEqual([]);
    expect(draft.unlocks.mounts).toEqual(before.unlocks.mounts);
    expect({ ...draft.records, longest: before.records.longest, bestiary: before.records.bestiary }, 'of the records, the tallies alone').toEqual(before.records);
  });

  it('a run given from outside (a replay, a capture) is none of the profile\'s: nothing is counted, kept or settled', async () => {
    const { saves, core } = await page(new Map());
    core.startRun(firstRideStart(), SEED, core.capRow());
    for (let n = 0; n < core.data.stepHz; n += 1) core.step();
    endByPause(core);
    expect(saves.rides()).toBe(emptyKept().rides);
    expect(saves.hasRun()).toBe(false);
    expect(saves.account().receipts).toEqual({});
  });
});

describe('the account and the settings of the profile', () => {
  /** A purse a test can buy from: more than the wallet may hold, so the save lays it on its bound. Not a number of the game. */
  const RICH = Number.MAX_SAFE_INTEGER;
  it('a thing bought is paid for and owned in the store at once, and a page opened again holds it', async () => {
    const map = new Map<string, string>();
    const { saves, core } = await page(map);
    await saves.changeAccount((draft) => { draft.gold = RICH; });
    const purse = saves.account().gold;
    // A profile that has ridden: the Title points to Main.
    core.act('menu.title.ride');
    while (core.screen().id !== 'hud') core.step();
    core.step();
    endByPause(core);
    expect(core.act('menu.main.store')).toBe('screen');
    const before = structuredClone(saves.account());
    // The first thing of the Store that can be bought: its Buy opens the prompt, the prompt's own Buy is the deed.
    const item = live(core).filter((id) => id.startsWith('menu.store.item.')).find((id) => core.act(id) !== 'none' && live(core).includes('menu.store.buy'));
    expect(item, 'a thing of the Store can be bought').toBeDefined();
    expect(core.act('menu.store.buy')).toBe('screen');
    expect(core.screen().id).toBe(OPENS.buy);
    expect(core.act('menu.store.buy.confirm')).toBe('screen');
    const after = saves.account();
    expect(after.gold).toBeLessThan(purse);
    expect(after.unlocks).not.toEqual(before.unlocks);
    expect(after.rides).toBe(before.rides);
    expect(after.receipts).toEqual(before.receipts);
    await settled(saves);
    const again = await page(new Map(map));
    expect(again.saves.account().gold).toBe(after.gold);
    expect(again.saves.account().unlocks).toEqual(after.unlocks);
  });

  it('Delete Save leaves a new profile: the Title is a first launch\'s, and the page opened again is too', async () => {
    const map = new Map<string, string>();
    const { saves, core } = await page(map);
    core.act('menu.title.ride');
    while (core.screen().id !== 'hud') core.step();
    core.step();
    endByPause(core);
    await settled(saves);
    expect(saves.rides()).toBeGreaterThan(emptyKept().rides);
    // A setting of the account moved off its default, and one of the device: Delete returns the first and leaves the second.
    const rules = settingRules();
    const moved = (portable: boolean): { name: string; initial: string | number; to: string | number } => {
      for (const rule of rules) {
        const row = settingRows().find((r) => r.setting === rule.name);
        if (rule.portable !== portable || row === undefined || row.kind !== 'choice') continue;
        const to = row.choices.map(choiceValue).find((choice) => choice !== core.store.setting(rule.name));
        if (to !== undefined) return { name: rule.name, initial: core.store.setting(rule.name), to };
      }
      throw new Error(`No setting with choices is ${portable ? 'the account\'s' : 'the device\'s'}.`);
    };
    const ofAccount = moved(true), ofDevice = moved(false);
    core.store.setSetting(ofAccount.name, ofAccount.to);
    core.store.setSetting(ofDevice.name, ofDevice.to);
    // The two prompts of Delete Save, pressed as the Settings open them.
    core.openLive('delete_save', deleteMoment(STEPS[0]));
    for (const step of STEPS) expect(core.act(GO_ON[step]), GO_ON[step]).toBe('screen');
    expect(core.screen()).toEqual({ id: 'title', moment: 'first_ride' });
    expect(saves.rides()).toBe(emptyKept().rides);
    expect(saves.account().receipts).toEqual({});
    expect(core.store.setting(ofAccount.name)).toBe(ofAccount.initial);
    expect(core.store.setting(ofDevice.name)).toBe(ofDevice.to);
    await settled(saves);
    const again = await page(new Map(map));
    expect(again.saves.rides()).toBe(emptyKept().rides);
    expect(again.core.screen()).toEqual({ id: 'title', moment: 'first_ride' });
  });

  it('a setting changed is the store\'s at once: a page opened again reads it, a switch as a switch', async () => {
    const map = new Map<string, string>();
    const { saves, core } = await page(map);
    const rules = new Map(settingRules().map((rule) => [rule.name, rule]));
    const changed: [string, string | number][] = [];
    for (const row of settingRows()) {
      if (row.kind !== 'choice' || !rules.has(row.setting)) continue;
      const other = row.choices.map(choiceValue).find((choice) => choice !== core.store.setting(row.setting));
      if (other === undefined) continue;
      core.store.setSetting(row.setting, other);
      changed.push([row.setting, other]);
    }
    expect(changed.length).toBeGreaterThan(0);
    for (const [name, value] of changed) {
      const kept = saves.setting(name);
      expect(typeof kept === 'boolean' ? flagWords()[kept ? 0 : 1] : kept, name).toBe(value);
    }
    await settled(saves);
    const again = await page(new Map(map));
    for (const [name, value] of changed) expect(again.core.store.setting(name), name).toBe(value);
    // The app's own setters write through too: Quick Chests by its switch.
    const quick = again.core.store.quickChests();
    again.core.setQuickChests(!quick);
    expect(again.saves.setting('quick_chests')).toBe(!quick);
  });

  it('every value a row of the Settings can hold is one the save takes: none is dropped on its way to the store', () => {
    const rules = new Map(settingRules().map((rule) => [rule.name, rule]));
    const refused: string[] = [];
    for (const row of settingRows()) {
      const rule = rules.get(row.setting);
      if (rule === undefined || row.kind === 'other') continue;
      const asSaved = (value: string | number): SettingValue => (typeof rule.initial === 'boolean' ? value === flagWords()[0] : value);
      const values = row.kind === 'choice' ? row.choices.map(choiceValue) : [row.least, row.most, row.default];
      for (const value of values) if (!rule.allows(asSaved(value))) refused.push(`${row.setting}=${String(value)}`);
    }
    expect(refused).toEqual([]);
  });

  it('the store over a save starts on the save\'s values and the plan\'s defaults elsewhere', async () => {
    const saves = createSaves({ door: memoryDoor() });
    await saves.open();
    const store = savedStore(saves);
    for (const rule of settingRules()) {
      const row = settingRows().find((r) => r.setting === rule.name);
      if (row === undefined || row.kind === 'other') continue;
      const kept = saves.setting(rule.name);
      expect(store.setting(rule.name), rule.name).toBe(typeof kept === 'boolean' ? flagWords()[kept ? 0 : 1] : kept);
    }
  });
});

describe('which page keeps a save', () => {
  const ask = (search: string, mode: Parameters<typeof parseGameAsk>[1]) => parseGameAsk(search, mode);
  const game = `?${GAME_QUERY.word}=${GAME_QUERY.value}`;
  it('live always; the capture\'s and the probe\'s page only where the address asks; a replay never', () => {
    expect(ask('', 'live').save).toBe(true);
    for (const mode of ['capture', 'probe'] as const) {
      expect(ask(game, mode).save, mode).toBeUndefined();
      expect(ask(`${game}&${GAME_QUERY.save}=${GAME_QUERY.page}`, mode).save, mode).toBe(true);
      expect(ask(`?${GAME_QUERY.save}=${GAME_QUERY.page}`, mode).save, mode).toBeUndefined();
    }
    expect(ask(`${game}&${GAME_QUERY.replay}=a.json&${GAME_QUERY.save}=${GAME_QUERY.page}`, 'autopilot').save).toBeUndefined();
  });
});
