// The parts of tools/walk.mjs with no browser in them: what the walk walks, read from the folders of
// src/ui/layouts/ as they stand. The whole walk runs in the machine's Chromium (`npm run walk`), not here.
import { mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { LAYOUTS, NOT_IN_PLAN, againstPlan, composedCounts, composedScreens, layoutNames, planScreens, readLayoutName, stillName, walkSteps } from '../../tools/lib/walk-list.mjs';
import { pngSize, windowNames, windowsAsked } from '../../tools/lib/game-page.mjs';
import { contactSheet, main, textAsked, wordsAsked } from '../../tools/walk.mjs';
import { at } from '../../tools/lib.mjs';
import uiRules from '../../src/data/ui/rules.json';
import showcase from '../../config/showcase.json';
import packageJson from '../../package.json';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests read files of the tree (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for such a
 * test, none on the runner's own limit; the gate's red of Dec 6, 2026, 7:46 PM MT on walk-holds.test.ts,
 * 10,943 ms in the whole run and 1,540 ms alone).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

const names = layoutNames();
const [firstPct, ...otherPcts] = names.textPcts;
const [familyA, familyB] = names.families;
const made: string[] = [];

/** A folder of layouts made for a test, under the repo's ignored out/work/, given as the walk takes it: from the repo's root. */
function folderOf(files: Record<string, string[]>): string {
  mkdirSync(at('out/work'), { recursive: true });
  const dir = mkdtempSync(join(at('out/work'), 'walk-test-'));
  made.push(dir);
  for (const [screen, list] of Object.entries(files)) {
    mkdirSync(join(dir, screen), { recursive: true });
    for (const file of list) writeFileSync(join(dir, screen, file), '{}');
  }
  return relative(at('.'), dir);
}

afterAll(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });

describe('the names the walk reads', () => {
  it('takes the families and the text sizes from the data, the first size the one a file leaves out of its name', () => {
    expect(names.families).toEqual(Object.keys(uiRules.shapes));
    expect(names.textPcts).toEqual(uiRules.text_scales.map((s) => Math.round(s * 100)));
    expect(names.textPcts.length).toBeGreaterThan(1);
  });

  it('reads a layout file by its name as src/ui/layouts.ts writes it', () => {
    expect(readLayoutName(`a_moment_${familyA}.json`, names)).toEqual({ moment: 'a_moment', family: familyA, textPct: firstPct });
    expect(readLayoutName(`a_moment_${familyB}_t${otherPcts[0]}.json`, names)).toEqual({ moment: 'a_moment', family: familyB, textPct: otherPcts[0] });
    // A text size the data does not hold is part of the moment's name, so no family follows it: no layout.
    expect(readLayoutName(`a_moment_${familyA}_t999.json`, names)).toBeNull();
    expect(readLayoutName('MANIFEST.json', names)).toBeNull();
    expect(readLayoutName(`_${familyA}.json`, names)).toBeNull();
    expect(readLayoutName(`a_moment_${familyA}.txt`, names)).toBeNull();
  });

  it('never takes a family for another whose name it ends', () => {
    const twins = { families: ['phone', 'upright_phone'], textPcts: names.textPcts };
    expect(readLayoutName('m_upright_phone.json', twins)).toEqual({ moment: 'm', family: 'upright_phone', textPct: firstPct });
    expect(readLayoutName('m_phone.json', twins)).toEqual({ moment: 'm', family: 'phone', textPct: firstPct });
  });
});

describe('a screen joins the walk by its folder alone', () => {
  it('walks a folder made a moment ago, with no list touched', () => {
    const dir = folderOf({
      old_screen: [`first_${familyA}.json`, `first_${familyB}.json`],
    });
    const before = composedScreens(dir, names);
    expect(before.screens.map((s) => s.id)).toEqual(['old_screen']);
    mkdirSync(at(dir, 'new_screen'));
    for (const file of [`open_${familyA}.json`, `open_${familyA}_t${otherPcts[0]}.json`, `shut_${familyA}.json`, 'notes.md']) writeFileSync(at(dir, 'new_screen', file), '{}');
    writeFileSync(at(dir, 'MANIFEST.json'), '{}');
    const after = composedScreens(dir, names);
    expect(after.screens.map((s) => s.id)).toEqual(['new_screen', 'old_screen']);
    expect(after.screens[0]!.moments).toEqual([
      { id: 'open', families: { [familyA!]: [firstPct, otherPcts[0]] } },
      { id: 'shut', families: { [familyA!]: [firstPct] } },
    ]);
    // A file that is no layout is named and not walked; a file beside the folders is no screen.
    expect(after.unread).toEqual([`${dir}/new_screen/notes.md`]);
    expect(composedCounts(after)).toEqual({ screens: 2, moments: 3, files: 5 });

    const a = walkSteps(after, familyA!, [firstPct!]);
    expect(a.steps).toEqual([
      { screen: 'new_screen', moment: 'open', textPct: firstPct },
      { screen: 'new_screen', moment: 'shut', textPct: firstPct },
      { screen: 'old_screen', moment: 'first', textPct: firstPct },
    ]);
    expect(a.absent).toEqual([]);
    // The other family has the old screen alone: the new one's moments are named as not composed for it.
    const b = walkSteps(after, familyB!, [firstPct!]);
    expect(b.steps).toEqual([{ screen: 'old_screen', moment: 'first', textPct: firstPct }]);
    expect(b.absent.map((s) => `${s.screen}/${s.moment}`)).toEqual(['new_screen/open', 'new_screen/shut']);
    // Every text size: only the moment composed at the second size is walked there.
    const sizes = walkSteps(after, familyA!, [...names.textPcts], ['new_screen']);
    expect(sizes.steps.filter((s) => s.textPct === otherPcts[0]).map((s) => s.moment)).toEqual(['open']);
    expect(sizes.steps.some((s) => s.screen === 'old_screen')).toBe(false);
  });

  it('names a folder with no layout in it and walks nothing of it', () => {
    const dir = folderOf({ bare: [] });
    const composed = composedScreens(dir, names);
    expect(composed.screens).toEqual([{ id: 'bare', moments: [] }]);
    expect(walkSteps(composed, familyA!, [firstPct!])).toEqual({ steps: [], absent: [], empty: ['bare'] });
  });

  it('says so when there is no folder of layouts', () => {
    expect(() => composedScreens('out/work/no-such-folder-of-layouts', names)).toThrow(/no screen is composed/);
  });
});

describe('the folders of this tree', () => {
  const composed = composedScreens();
  const folders = readdirSync(at(LAYOUTS)).filter((n) => statSync(at(LAYOUTS, n)).isDirectory()).sort();

  it('holds every folder of src/ui/layouts/ as a screen, each with a moment to open', () => {
    expect(composed.screens.map((s) => s.id)).toEqual(folders);
    expect(composed.screens.length).toBeGreaterThan(0);
    for (const screen of composed.screens) expect(screen.moments.length, screen.id).toBeGreaterThan(0);
    expect(composed.unread).toEqual([]);
  });

  it('walks every layout file once over the families and the text sizes', () => {
    const files = folders.reduce((n, f) => n + readdirSync(at(LAYOUTS, f)).length, 0);
    const walked = names.families.reduce((n, family) => n + walkSteps(composed, family, [...names.textPcts]).steps.length, 0);
    expect(walked).toBe(files);
    expect(composedCounts(composed).files).toBe(files);
  });

  it('sets the composed screens against the plan\'s two lists', () => {
    const plan = planScreens();
    const against = againstPlan(composed, plan);
    expect(against.planned).toBe(plan.length);
    expect(against.composed.length + against.waiting.length).toBe(plan.length);
    expect(against.composed.length + against.unplanned.length).toBe(composed.screens.length);
    // A moment a folder holds that the plan's list does not name for its screen is said, by screen and moment,
    // and is walked like any other: exactly those, no more and no fewer.
    const notNamed = composed.screens.flatMap((screen) => {
      const planned = plan.find((s) => s.id === screen.id);
      return planned ? screen.moments.filter((m) => !planned.moments.includes(m.id)).map((m) => `${screen.id}/${m.id}`) : [];
    }).sort();
    expect(against.unplannedMoments).toEqual(notNamed);
  });

  it('holds every moment a folder holds as a row of the walk, listed by the plan or marked as composed and not in its lists; nothing is dropped', () => {
    const plan = planScreens();
    const against = againstPlan(composed, plan);
    const listed = new Set(plan.flatMap((s) => s.moments.map((m: string) => `${s.id}/${m}`)));
    const rows = new Map<string, string | undefined>();
    for (const family of names.families) {
      const walk = walkSteps(composed, family, [...names.textPcts], null, against.unplannedMoments);
      for (const row of [...walk.steps, ...walk.absent] as { screen: string; moment: string; mark?: string }[]) rows.set(`${row.screen}/${row.moment}`, row.mark);
    }
    const held = composed.screens.flatMap((s) => s.moments.map((m) => `${s.id}/${m.id}`));
    expect([...rows.keys()].sort()).toEqual([...held].sort());
    for (const [row, mark] of rows) {
      const screen = row.slice(0, row.indexOf('/'));
      // A folder that is no screen of the plan is said as a folder (`unplanned`); its rows carry no moment's mark.
      if (against.unplanned.includes(screen)) { expect(mark, row).toBeUndefined(); continue; }
      expect(mark, row).toBe(listed.has(row) ? undefined : NOT_IN_PLAN);
    }
    // With no list of such moments given, no row is marked: the walk of a moment is the same either way.
    for (const family of names.families) expect(walkSteps(composed, family, [...names.textPcts]).steps.some((r: { mark?: string }) => r.mark !== undefined), family).toBe(false);
  });

  it('names a moment the plan does not hold for its screen and a folder that is no screen of the plan, and fails neither', () => {
    const made = { screens: [
      { id: 'one', moments: [{ id: 'a', families: {} }, { id: 'extra', families: {} }] },
      { id: 'stray', moments: [{ id: 'x', families: {} }] },
    ], unread: [] };
    const plan = [{ id: 'one', half: null, moments: ['a', 'b'], from: 'a list' }, { id: 'two', half: null, moments: ['c'], from: 'a list' }];
    expect(againstPlan(made, plan)).toEqual({ planned: 2, composed: ['one'], waiting: ['two'], unplanned: ['stray'], unplannedMoments: ['one/extra'] });
    const [family] = names.families as [string];
    const pct = names.textPcts[0]!;
    for (const screen of made.screens) for (const moment of screen.moments) (moment.families as Record<string, number[]>)[family] = [pct];
    expect(walkSteps(made, family, [pct], null, againstPlan(made, plan).unplannedMoments).steps).toEqual([
      { screen: 'one', moment: 'a', textPct: pct },
      { screen: 'one', moment: 'extra', textPct: pct, mark: NOT_IN_PLAN },
      { screen: 'stray', moment: 'x', textPct: pct },
    ]);
  });
});

describe('the walk\'s words and files', () => {
  it('names a still by window, screen and moment, with the text size where it is not the first', () => {
    expect(stillName('wide', 'chest', 'chest_lands', firstPct!, names)).toBe('wide/chest--chest_lands.png');
    expect(stillName('ipad', 'chest', 'chest_lands', otherPcts[0]!, names)).toBe(`ipad/chest--chest_lands--t${otherPcts[0]}.png`);
  });

  it('takes the text sizes asked for', () => {
    expect(textAsked(undefined, names)).toEqual([firstPct]);
    expect(textAsked('all', names)).toEqual(names.textPcts);
    expect(textAsked(String(otherPcts[0]), names)).toEqual([otherPcts[0]]);
    expect(() => textAsked('999', names)).toThrow(/text sizes of the data/);
  });

  it('walks the windows of the config, by name', () => {
    expect(windowNames()).toEqual(showcase.formats.game);
    const all = windowsAsked();
    expect(all.map((w) => w.name)).toEqual(showcase.formats.game);
    const windows = showcase.windows as unknown as Record<string, { width: number; height: number }>;
    for (const w of all) expect({ width: w.width, height: w.height }).toEqual({ width: windows[w.name]!.width, height: windows[w.name]!.height });
    expect(windowsAsked([all[1]!.name]).map((w) => w.name)).toEqual([all[1]!.name]);
    expect(() => windowsAsked(['no-such-window'])).toThrow(/There is no window "no-such-window"/);
  });

  it('reads a picture\'s size from its PNG and refuses what is no PNG', () => {
    const head = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
    const size = Buffer.alloc(8);
    size.writeUInt32BE(640, 0);
    size.writeUInt32BE(360, 4);
    expect(pngSize(Buffer.concat([head, Buffer.from('IHDR', 'latin1'), size]))).toEqual({ width: 640, height: 360 });
    expect(() => pngSize(Buffer.from('not a picture at all, only words'))).toThrow(/no PNG/);
  });

  it('writes one page of every still by relative paths, the failed steps named', () => {
    const page = contactSheet({
      made: 'now', commit: 'abc', dirty: false, textPcts: [firstPct],
      windows: [{ window: 'wide', width: 4, height: 3, family: familyA, stills: [{ screen: 'a<b', moment: 'm', textPct: firstPct, file: 'wide/a--m.png' }], failed: [{ screen: 's', moment: 'n', why: 'it did not open' }] }],
    });
    expect(page).toContain('src="wide/a--m.png"');
    expect(page).toContain('a&lt;b / m');
    expect(page).toContain('s / n: it did not open');
    expect(page).not.toMatch(/https?:/);
  });

  // Seen Dec 5, 2026, 9:33 AM MT: `node tools/walk.mjs --help` walked every screen (101 stills, 215 MB, before
  // it was stopped), for the walk took every word it did not know as nothing said.
  it('refuses a word it does not know, a bare word and a word left without its value, before anything is walked', async () => {
    expect(() => wordsAsked({ _: [], help: true })).toThrow(/--help.*--window.*--screen.*--text.*--list.*--out.*--gpu/s);
    expect(() => wordsAsked({ _: ['title'] })).toThrow(/"title"/);
    for (const word of ['window', 'screen', 'out']) expect(() => wordsAsked({ _: [], [word]: true })).toThrow(new RegExp(`--${word} takes`));
    for (const word of ['list', 'gpu']) expect(() => wordsAsked({ _: [], [word]: 'title' })).toThrow(new RegExp(`--${word} takes no`));
    expect(() => wordsAsked({ _: [] })).not.toThrow();
    expect(() => wordsAsked({ _: [], list: true, gpu: true, text: 'all', screen: 'title', window: showcase.formats.game[0]!, out: 'out/work/x' })).not.toThrow();
    expect(() => wordsAsked({ _: [], text: true })).not.toThrow();
    // The command itself: red before a folder is read, a site built or a browser opened.
    await expect(main({ _: [], help: true })).rejects.toThrow(/--help/);
    await expect(main({ _: ['title'], list: true })).rejects.toThrow(/"title"/);
  });

  it('is the command of npm run walk', () => {
    expect((packageJson.scripts as Record<string, string>).walk).toBe('node tools/walk.mjs');
  });
});
