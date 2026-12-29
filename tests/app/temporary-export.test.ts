// OWED O2531, THE EXPORT OF TEMPORARY PROGRESS: a page that could not save, and whose profile then went to
// another page, holds progress the store lacks. The save keeps it as a code (src/app/save/saves.ts,
// `temporaryExport`; row O1131), and no control of the page reached that code.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.131 (H7: "If shared progress changed while blocked, do not
// overwrite it automatically; offer export of temporary progress or return to the existing saved profile";
// "Settings says what is available and can export the in-memory account snapshot"); l.129 (H6: on a page that
// reads only "exporting new progress ... is disabled"); the lead's ruling of 11:44 PM MT, Dec 9, 2026 ("the
// stored wallet shows").
//
// PICK (H7 names the offer and no control; the other tab's notice composes Take over alone): the offer is the
// Settings' own Export. On the page that holds temporary progress it is live and hands the page that
// progress, as a code; on every other page that reads only it is dead, as it was (nothing there is new).
//
// The gold is a number of the data; no number of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { words } from '../../src/ui/words';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, until, within } from './save/web';
import type { Page } from './save/web';
import { composed, quietField, SEED, windowOf } from './helpers';

const EXPORT = 'menu.settings.export';
const SETTINGS_GEAR = 'settings';
const TO_MAIN = 'menu.title.main_menu';
const KEPT = settingNumber('first_clear_bonus');
const UNSAVED = KEPT + KEPT;

/** The Settings' group that holds Export, from the Title. */
function toExport(core: Core): void {
  core.act(TO_MAIN);
  expect(core.act(SETTINGS_GEAR)).toBe('screen');
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) { if (composed(core).controls.some((c) => c.id === EXPORT)) break; core.act(tab); }
  expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
}
/** Whether the Settings as the page composes them lay Export live. */
const drawnLive = (core: Core): boolean | undefined => composed(core).controls.find((c) => c.id === EXPORT)?.enabled;
const coreOf = (page: Page): { core: Core; given: string[] } => {
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves: page.saves, modules: quietField });
  const given: string[] = [];
  core.onExport = (code) => given.push(code);
  return { core, given };
};

/** A page that held gold the store refused, and then lost the profile to another page: it reads only, and holds temporary progress. */
async function blockedThenTaken() {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  const a = await openPage(door, web.tab());
  await a.saves.changeAccount((draft) => { draft.gold = KEPT; });
  door.failWrites = true;
  expect((await a.saves.changeAccount((draft) => { draft.gold = UNSAVED; })).saved).toBe(false);
  const b = await openPage(store.door(), web.tab());
  expect((await within(b.saves.takeOver())).status).toBe('saved');
  expect(a.saves.status()).toBe('elsewhere');
  return { a, b, door, web, store };
}

describe('OWED O2531, H7: "offer export of temporary progress"', () => {
  it.each(['wide', 'phoneUpright'])('%s: after a failed takeover read, Title and Settings export the displaced campaign without another takeover', async screen => {
    const { a, b, door, web, store } = await blockedThenTaken();
    const temporary = a.saves.temporaryExport();
    let prompts = 0;
    const core = createCore({
      window: windowOf(screen), seed: SEED, saves: a.saves, modules: quietField,
      confirmLoadSaved: async () => { prompts++; return true; },
    });
    const given: string[] = [];
    core.onExport = code => given.push(code);
    door.failReads = true;
    expect(core.act('menu.save.take_over')).toBe('screen');
    await until(() => a.saves.local() === 'unreachable', 'failed takeover read');
    core.step();
    expect(core.screen().id).toBe('title');
    const titleText = () => composed(core).items.flatMap(item => item.kind === 'text' ? [item.text] : []).join(' ');
    expect(titleText()).toContain(words('menu.save.export_then_retry'));
    const ride = 'menu.title.ride';
    expect(composed(core).controls.some(c => c.id === ride && c.enabled)).toBe(false);
    expect(core.act(ride)).toBe('none');
    expect(core.state()).toBeNull();
    expect(a.saves.rides()).toBe(0);
    expect(composed(core).controls.some(c => c.id === 'menu.save.export_btn' && c.enabled)).toBe(true);
    expect(core.act('menu.save.export_btn')).toBe('screen');
    core.act(SETTINGS_GEAR);
    core.act('menu.settings.group_save');
    expect(drawnLive(core)).toBe(true);
    expect(core.act(EXPORT)).toBe('screen');
    expect(prompts).toBe(1);
    expect(given.map(code => code === temporary)).toEqual([true, true]);
    expect(b.saves.previewCode(given[0]!)).toMatchObject({ ok: true, preview: { gold: UNSAVED } });
    core.act('back');
    door.failReads = door.failWrites = false;
    expect(core.act('menu.save.retry')).toBe('screen');
    await until(() => a.saves.changed() || a.saves.status() !== 'cannotSave', 'Retry response');
    core.step();
    expect(titleText()).toContain(words('menu.save.export_before_load'));
    expect(core.act('menu.save.export_btn')).toBe('screen');
    expect(given.length).toBe(3);
    expect(given[2] === temporary).toBe(true);
    const reader = await openPage(store.door(), web.tab());
    expect(reader.saves.account().gold).toBe(KEPT);
    expect(prompts).toBe(1);
    reader.tab.end();
    expect(core.act(ride)).toBe('none');
    expect(core.act('menu.save.load_saved')).toBe('screen');
    await until(() => a.saves.status() === 'saved', 'confirmed return to the stored campaign');
    core.step();
    expect(prompts).toBe(2);
    expect(a.saves.account().gold).toBe(KEPT);
    expect(a.saves.temporaryExport()).toBeNull();
    expect(core.act(ride)).toBe('screen');
    expect(core.state()).not.toBeNull();
  });

  it('the page that reads only and holds temporary progress: the Settings\' Export is live and hands that progress, not the stored profile', async () => {
    const { a, b } = await blockedThenTaken();
    const temporary = a.saves.temporaryExport();
    expect(temporary).not.toBeNull();
    expect(temporary).not.toBe(a.saves.exportCode());
    const { core, given } = coreOf(a);
    toExport(core);
    expect(core.shut(EXPORT), 'Export is drawn live').toBe(false);
    // AS THE PLAYER MEETS IT (floor reader 6's finding of 2:10 PM MT, Dec 10, 2026): a form that composes Export
    // dead is dead to a pointer whatever `shut` answers, so the form that stands here is asked what it lays.
    expect(drawnLive(core), 'the form that stands composes Export live').toBe(true);
    expect(core.act(EXPORT)).toBe('screen');
    expect(given).toEqual([temporary]);
    expect(core.screen().id).toBe('settings');
    // The code holds what the store lacks: the other page reads the gold that was not saved.
    expect(b.saves.previewCode(temporary!)).toMatchObject({ ok: true, preview: { gold: UNSAVED } });
    // "the stored wallet shows": the page itself still holds the stored profile, and changed nothing.
    expect(a.saves.account().gold).toBe(KEPT);
    expect(b.saves.account().gold).toBe(KEPT);
  });

  it('H6: a page that reads only and holds nothing beyond the store exports nothing: Export is drawn dead and takes no press', async () => {
    const store = lastingStore();
    const web = browser();
    const writer = await openPage(store.door(), web.tab());
    await writer.saves.changeAccount((draft) => { draft.gold = KEPT; });
    const reader = await openPage(store.door(), web.tab());
    expect(reader.saves.status()).toBe('elsewhere');
    expect(reader.saves.temporaryExport()).toBeNull();
    const { core, given } = coreOf(reader);
    toExport(core);
    expect(core.shut(EXPORT)).toBe(true);
    expect(drawnLive(core), 'Export is composed dead').toBe(false);
    expect(core.act(EXPORT)).toBe('none');
    expect(given).toEqual([]);
  });

  it('the page that saves hands the account as it holds it, as before', async () => {
    const store = lastingStore();
    const page = await openPage(store.door(), browser().tab());
    await page.saves.changeAccount((draft) => { draft.gold = KEPT; });
    const { core, given } = coreOf(page);
    toExport(core);
    expect(core.shut(EXPORT)).toBe(false);
    expect(core.act(EXPORT)).toBe('screen');
    expect(given).toEqual([page.saves.exportCode()]);
  });
});
