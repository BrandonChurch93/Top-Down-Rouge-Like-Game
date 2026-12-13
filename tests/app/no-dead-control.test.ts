// No control looks live and does nothing (the lead's order of Dec 3, 2026, on the stores' finding; game-plan/
// GAME-PLAN-exact-rules.md l.129, H6: a page beside the one that writes "can view the last saved menu and
// settings read-only; starting, resuming, buying, importing, exporting new progress or deleting is disabled
// there"; l.131, H7: under `Progress cannot be saved` the game plays on in memory and "Settings ... can export
// the in-memory account snapshot").
// The road of the menus is walked on a page that saves, on a page whose storage refuses and on a page that
// reads only, each over the real save: a control that takes a press on the page that saves, and is drawn live
// on another, takes the press there too. The one rule is src/app/core.ts `shut`, which the composer draws
// dead (ComposeOptions.shut). What the walks reached is printed, not typed. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { CODE_SCREEN } from '../../src/app/code-in';
import { createCore, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOT_IN_RUN } from '../../src/app/roads';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { SaveStatus, Saves } from '../../src/app/save/index';
import { CANCEL } from '../../src/ui/binders/import_save';
import { EARNED } from '../../src/ui/binders/main_menu';
import { OFFERS } from '../../src/ui/binders/save_notices';
import { settingControl } from '../../src/ui/binders/settings';
import { settingRows } from '../../src/ui/settings-rows';
import { words } from '../../src/ui/words';
import { composed, makeCore, SEED, windowOf, toDefeat } from './helpers';
import { browser, shutDoor } from './stand-ins';

/** The time a walk may take, in ms: a test's patience, not a number of the game. */
const WALK_MS = 240_000;
/** More gold than any price: a purse a test can buy from, not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;
const WINDOW = 'wide';
const EXPORT = 'menu.settings.export';
const EXPORT_DONE = 'menu.save.export_done';
const SETTINGS_GEAR = 'settings';
const STANDINGS: readonly SaveStatus[] = ['saved', 'cannotSave', 'elsewhere'];
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const at = (core: Core): string => `${core.screen().id}/${core.screen().moment}`;
const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];
/** The ends of a slider's groove, as shares of it: a slider is pressed along it. */
const ALONG = [undefined, 0, 1] as const;
/** The press is taken: by itself, or somewhere along a groove. */
const answers = (core: Core, id: string): boolean => ALONG.some((along) => core.act(id, along) !== 'none');

/** A store that holds a profile that has ridden once and ended its ride, with gold and Main's earned doors. */
async function profile(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves });
  core.act('menu.title.ride');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  toDefeat(core);
  expect(core.state()!.run.end).not.toBeNull();
  await saves.changeAccount((draft) => { Object.assign(draft, { gold: RICH, doors: [...EARNED] }); });
  await settled(saves);
  return map;
}

/** A page on a copy of the store, its save standing as asked. */
async function page(kept: Map<string, string>, standing: SaveStatus): Promise<{ saves: Saves; core: Core }> {
  const map = new Map(kept);
  let saves: Saves;
  if (standing === 'elsewhere') {
    const web = browser();
    const writer = createSaves({ door: memoryDoor(map), tabs: web.tab() });
    await writer.open();
    saves = createSaves({ door: memoryDoor(map), tabs: web.tab() });
    await saves.open();
  } else if (standing === 'cannotSave') {
    const box = shutDoor(map);
    box.shut = false;
    saves = createSaves({ door: box.door });
    await saves.open();
    // A write that fails: the store refuses from here on.
    box.shut = true;
    await saves.changeAccount((draft) => { Object.assign(draft, { gold: RICH }); });
    await settled(saves);
  } else {
    saves = createSaves({ door: memoryDoor(map) });
    await saves.open();
  }
  expect(saves.status()).toBe(standing);
  return { saves, core: createCore({ window: windowOf(WINDOW), seed: SEED, saves }) };
}

interface Walked { places: string[]; taken: Set<string>; dead: string[]; presses: number; dim: number }
/** The screen of a place. */
const screenOf = (place: string): string => place.split('/')[0]!;
/**
 * Walk the menus from the Title: every control drawn live at every place reached is pressed, each from the
 * place as it first stood. `taken` holds the controls that took a press, by their place and by their screen;
 * `dead` those drawn live that took none though the page that saves (`known`) takes them at that place (at
 * any place of that screen, where it never stood at this one: a banner's moment), and a banner's own offers.
 */
async function walk(kept: Map<string, string>, standing: SaveStatus, known: Walked | null): Promise<Walked> {
  const reach = async (path: readonly string[]): Promise<Core> => {
    const { core } = await page(kept, standing);
    for (const id of path) core.act(id);
    return core;
  };
  const first = await reach([]);
  const paths = new Map<string, string[]>([[at(first), []]]);
  const queue = [...paths.keys()];
  const taken = new Set<string>();
  const dead: string[] = [];
  let presses = 0, dim = 0;
  while (queue.length > 0) {
    const place = queue.shift()!;
    const path = paths.get(place)!;
    const here = await reach(path);
    const shown = composed(here);
    dim += shown.controls.filter((c) => !c.enabled && here.shut(c.id)).length;
    for (const id of live(here)) {
      const core = await reach(path);
      const screen = core.screen().id;
      const took = answers(core, id);
      presses += 1;
      if (!took) {
        const owed = known !== null && known.taken.has(known.places.includes(place) ? `${place} ${id}` : `${screen} ${id}`);
        if (owed || id.startsWith('menu.save.')) dead.push(`${place} ${id}`);
        continue;
      }
      taken.add(`${place} ${id}`);
      taken.add(`${screen} ${id}`);
      // A press that starts a run leaves the road.
      if (core.state() !== null) continue;
      const now = at(core);
      if (paths.has(now)) continue;
      paths.set(now, [...path, id]);
      queue.push(now);
    }
  }
  return { places: [...paths.keys()], taken, dead, presses, dim };
}

describe('no control looks live and does nothing', () => {
  it('the road walked on a page that saves, on one whose storage refuses and on one that reads only: every control drawn live that the saving page answers is answered', async () => {
    const kept = await profile();
    const saved = await walk(kept, 'saved', null);
    const screensOf = (w: Walked): string[] => [...new Set(w.places.map(screenOf))].sort();
    console.log(`no-dead-control: saved: ${saved.places.length} places of ${screensOf(saved).length} screens; ${saved.presses} presses`);
    // The walk left the Title and reached the screens a page that reads only must not change.
    for (const screen of ['main_menu', 'settings', 'store']) expect(screensOf(saved), screen).toContain(screen);
    for (const standing of STANDINGS.filter((s) => s !== 'saved')) {
      const walked = await walk(kept, standing, saved);
      console.log(`no-dead-control: ${standing}: ${walked.places.length} places of ${screensOf(walked).length} screens (${screensOf(walked).join(', ')}); ${walked.presses} presses; ${walked.dim} controls drawn dead by the app's rule; dead: ${JSON.stringify(walked.dead)}`);
      expect(walked.dead, standing).toEqual([]);
      expect(screensOf(walked), standing).toContain('settings');
      // The rule is at work on the page that reads only, and asks nothing of a page whose storage refuses but its Export.
      if (standing === 'elsewhere') expect(walked.dim).toBeGreaterThan(0);
    }
  }, WALK_MS);
});

describe('the Settings of a page that reads only (H6)', () => {
  it('show every row and change none: each row is drawn dead and refuses its press; Import, Delete and Export are shut; the rail, Back and the banner\'s offer stay', async () => {
    const kept = await profile();
    const { core } = await page(kept, 'elsewhere');
    expect(core.act('menu.title.main_menu')).toBe('screen');
    expect(core.act(SETTINGS_GEAR)).toBe('screen');
    expect(core.screen().id).toBe('settings');
    const tabs = composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id));
    let rows = 0;
    const groups = new Set<string>();
    for (const tab of ['', ...tabs]) {
      if (tab !== '' && core.act(tab) === 'none') continue;
      groups.add(core.screen().moment ?? '');
      const shown = composed(core);
      for (const row of settingRows()) {
        const mine = shown.controls.filter((c) => c.id === settingControl(row.setting) || c.id.startsWith(`${settingControl(row.setting)}:`));
        for (const control of mine) {
          rows += 1;
          const before = core.store.setting(row.setting);
          expect(control.enabled, `${core.screen().moment} ${control.id}`).toBe(false);
          expect(answers(core, control.id), control.id).toBe(false);
          expect(core.store.setting(row.setting)).toEqual(before);
        }
      }
      for (const id of [...NOT_IN_RUN, EXPORT]) {
        for (const control of shown.controls.filter((c) => c.id === id)) expect(control.enabled, id).toBe(false);
        expect(core.act(id), id).toBe('none');
      }
    }
    console.log(`no-dead-control: the Settings read only: ${rows} row controls dead on ${groups.size} groups`);
    expect(rows).toBeGreaterThan(0);
    expect(groups.size).toBeGreaterThan(1);
    expect(core.screen().id).toBe('settings');
    expect(core.act('back')).toBe('screen');
    expect(core.screen().id).toBe('main_menu');
    for (const offer of OFFERS.other_tab) expect(live(core)).toContain(offer);
  });
});

describe('the Settings\' own Export (H7, H8)', () => {
  const toSave = (core: Core): void => {
    core.act('menu.title.main_menu');
    expect(core.act(SETTINGS_GEAR)).toBe('screen');
    for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) { if (composed(core).controls.some((c) => c.id === EXPORT)) break; core.act(tab); }
    expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
  };
  for (const standing of ['saved', 'cannotSave'] as const) {
    it(`${standing}: it hands the page the code of the account as the page holds it`, async () => {
      const { saves, core } = await page(await profile(), standing);
      toSave(core);
      const given: string[] = [];
      core.onExport = (code) => given.push(code);
      expect(live(core)).toContain(EXPORT);
      expect(core.act(EXPORT)).toBe('screen');
      expect(given).toEqual([saves.exportCode()]);
      expect(core.screen().id).toBe('settings');
    });
  }
  // game-plan/GAME-PLAN-settings.md l.68 (Export code "copies the portable account code"); GAME-PLAN-text.md l.383
  // (`menu.save.export_done`, "After Export"). The line is shown when the page says the copy was made, and only then.
  // A CLAUSE TURNED (row O795; the lead's kp135 (10) of Dec 13, 2026, 11:34 AM MT: "where the browser refuses the
  // copy of an Export, the code is laid in the paste box of Import, selected, to be copied by hand; the line Save
  // code copied. is shown only where the copy was made; no new word"; src/app/core.ts `refused`). BEFORE: a copy
  // refused left the Save group as it stood. NOW: Import Save stands, and its CANCEL leads back to the group, bare.
  it('a copy the page made shows the line of the text plan on the Save group; a copy refused shows none and lays the code in Import\'s box; the group\'s tab clears it', async () => {
    const said = (core: Core): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === words(EXPORT_DONE));
    const { core } = await page(await profile(), 'saved');
    toSave(core);
    const group = core.screen().moment;
    core.onExport = () => core.exported(false);
    expect(core.act(EXPORT)).toBe('screen');
    expect(core.screen().id, 'a copy refused: Import Save stands').toBe(CODE_SCREEN);
    expect(said(core)).toBe(false);
    expect(core.act(CANCEL)).toBe('screen');
    expect(core.screen().moment, 'back from the box: the group as it stood').toBe(group);
    expect(said(core)).toBe(false);
    core.onExport = () => core.exported(true);
    expect(core.act(EXPORT)).toBe('screen');
    expect(core.screen().id).toBe('settings');
    expect(core.screen().moment, 'a copy made').not.toBe(group);
    expect(said(core), 'the line "Save code copied." is on the screen').toBe(true);
    // The moment keeps the group's controls: Export is pressed again and the line stays; the tab shows the group bare.
    expect(live(core)).toContain(EXPORT);
    const told = core.screen().moment;
    expect(core.act(EXPORT)).toBe('screen');
    expect(core.screen().moment).toBe(told);
    const tabs = composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id));
    const back = tabs.some((tab) => { core.act(tab); return core.screen().moment === group; });
    expect(back, 'the group\'s own tab shows it bare again').toBe(true);
    expect(said(core)).toBe(false);
  });
  it('a page with no save has no code: it is drawn dead and takes no press', () => {
    const core = makeCore(WINDOW);
    core.openScreen('title', 'returning_main');
    toSave(core);
    expect(live(core)).not.toContain(EXPORT);
    expect(core.act(EXPORT)).toBe('none');
  });
});
