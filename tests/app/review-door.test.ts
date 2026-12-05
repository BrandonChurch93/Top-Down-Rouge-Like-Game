// The review door of the play copy (the lead's order of Dec 5, 2026, 12:07 AM MT; row O1357; src/app/review-door.ts).
// The order's own three tests, in its words:
// "(1) the word absent, a fresh save opens level 1 of land 1 alone; (2) the word given, Level Select lets every
// level of the loaded lands START and a land not loaded still answers LAND NOT LOADED; (3) the word given,
// nothing of the save's body differs from a fresh save's."
// And: "the first press of RIDE still rides level 1 with its lessons"; "THE TITLE AND THE MAIN MENU say it in one
// plain line while the word is given"; the main menu is reached from a fresh save's Title, MAIN MENU beside RIDE.
// No number of the game is typed here: the lands are the data's, the loaded ones the list `npm run art` wrote.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { BACK, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus } from '../../src/app/inputs/intents';
import * as doorFile from '../../src/app/review-door';
import { REVIEW_LINE, REVIEW_MAIN, REVIEW_NAME, reviewDoor } from '../../src/app/review-door';
import { ROADS } from '../../src/app/roads';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { firstRideStart } from '../../src/sim/index';
import { emptyKept, levelName } from '../../src/ui/binders/g2/account';
import * as land from '../../src/ui/binders/land_view';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import * as title from '../../src/ui/binders/title';
import * as map from '../../src/ui/binders/world_map';
import { LAND_REFUSED } from '../../src/ui/land-refused';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { designBox, textScales } from '../../src/ui/window-rule';
import { hasWords, words } from '../../src/ui/words';
import { packOf } from '../../src/world/index';
import { PACKS } from '../../src/world/sheets/load';
import rules from '../../src/data/ui/rules.json';
import showcase from '../../config/showcase.json';
import { judge } from '../ui/fit/measure';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { layoutsOf } from '../ui/fit/walk';
import { composed, laidFile, makeCore, SEED, WINDOW_NAMES, windowOf } from './helpers';

beforeAll(async () => { await widths(); });

/** The four windows of the game (config/showcase.json names one more thing under `windows`, a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const LOADED = map.LANDS.filter((l) => PACKS.includes(packOf(l.code)));
const NOT_LOADED = map.LANDS.filter((l) => !PACKS.includes(packOf(l.code)));
const FIRST_LAND = map.LANDS[0]!;
const door = (window = 'wide', packs?: readonly string[]): Core => createCore({ window: windowOf(window), seed: SEED, review: reviewDoor(packs) });
/** A core whose page asks the land's door: the levels asked for are kept, and the test answers. */
function gated(core: Core): { core: Core; asked: string[] } {
  const asked: string[] = [];
  core.onLandAsk = (level) => { asked.push(level); };
  return { core, asked };
}
const takes = (core: Core, id: string): boolean => composed(core).controls.some((c) => c.id === id && c.enabled);
/** From a fresh save's Title to the Land view of a land, by the screens' own controls. */
function toLand(core: Core, code: string): void {
  expect(core.act(title.MAIN_MENU), 'MAIN MENU').toBe('screen');
  expect(core.screen().id).toBe('main_menu');
  expect(core.act(LEVEL_SELECT), 'LEVEL SELECT').toBe('screen');
  expect(core.screen().id).toBe('world_map');
  expect(core.act(map.landControl(code)), `the plaque of ${code}`).toBe('screen');
  expect(takes(core, map.ENTER), `ENTER of ${code} takes a press`).toBe(true);
  expect(core.act(map.ENTER), `ENTER of ${code}`).toBe('screen');
  expect(core.screen().id).toBe('land_view');
}

describe('the review door: (1) the word absent, a fresh save opens level 1 of land 1 alone', () => {
  it('a core is made with no door unless one is given, and the road is the road', () => {
    expect(makeCore().review).toBeNull();
    expect(door().review).not.toBeNull();
  }, RIDES_LOOP_MS);

  it('the views of a fresh account hold the first level of the first land open and no other', () => {
    const fresh = emptyKept();
    const world = map.viewOf(fresh);
    expect(map.LANDS.filter((l) => map.isOpen(world, l.number)).map((l) => l.code)).toEqual([FIRST_LAND.code]);
    for (const l of map.LANDS) {
      const view = land.viewOf(fresh, { land: l.code });
      const open = l.levels.map((v) => v.level).filter((n) => land.isOpenLevel(view, n));
      expect(open, l.code).toEqual([l.levels[0]!.level]);
    }
  }, READS_FILES_MS);

  it.each(WINDOWS)('%s: a fresh Title holds RIDE and no MAIN MENU, and says no line', (window) => {
    const core = makeCore(window);
    const shown = composed(core);
    expect(shown.controls.some((c) => c.id === title.RIDE && c.enabled)).toBe(true);
    expect(shown.controls.some((c) => c.id === title.MAIN_MENU)).toBe(false);
    expect(core.act(title.MAIN_MENU)).toBe('none');
    expect(core.screen().id).toBe('title');
  }, RIDES_LOOP_MS);

  it('a save that has ridden and won nothing: every land but the first takes no ENTER, every level but the first no START', () => {
    // A profile that returns (the store says a save is kept: src/app/core.ts `account`), with nothing won.
    const core = makeCore();
    core.store.setHasSave(true);
    expect(core.act(title.MAIN_MENU)).toBe('screen');
    expect(core.act(LEVEL_SELECT)).toBe('screen');
    for (const l of map.LANDS.slice(1)) {
      expect(core.act(map.landControl(l.code)), l.code).toBe('screen');
      expect(takes(core, map.ENTER), `ENTER of ${l.code}`).toBe(false);
      expect(core.act(map.ENTER), `ENTER of ${l.code}`).toBe('none');
    }
    expect(core.act(map.landControl(FIRST_LAND.code))).toBe('screen');
    expect(core.act(map.ENTER)).toBe('screen');
    for (const v of FIRST_LAND.levels.slice(1)) {
      expect(core.act(land.sealControl(v.level)), `seal ${v.level}`).toBe('screen');
      expect(takes(core, land.START), `START of level ${v.level}`).toBe(false);
      expect(core.act(land.START), `START of level ${v.level}`).toBe('none');
    }
  }, RIDES_LOOP_MS);
});

describe('the review door: (2) the word given, Level Select lets every level of the loaded lands START', () => {
  it('the loaded lands are the lands whose pack lies beside the page, and there is one to open and one that is not', () => {
    expect(reviewDoor().lands).toEqual(LOADED.map((l) => l.number));
    expect(LOADED.length).toBeGreaterThan(1);
    expect(NOT_LOADED.length).toBeGreaterThan(0);
    expect(reviewDoor(PACKS.filter((p) => p !== packOf(LOADED.at(-1)!.code))).lands).toEqual(LOADED.slice(0, -1).map((l) => l.number));
  }, READS_FILES_MS);

  for (const l of LOADED) {
    it(`${l.code}: every level takes START from a fresh save, opens the Loadout of that level, and RIDE OUT rides it when its land stands`, () => {
      for (const v of l.levels) {
        const { core, asked } = gated(door());
        toLand(core, l.code);
        expect(core.act(land.sealControl(v.level)), `seal ${v.level}`).toBe('screen');
        expect(takes(core, land.START), `START of level ${v.level} takes a press`).toBe(true);
        expect(core.act(land.START), `START of level ${v.level}`).toBe('screen');
        expect(core.screen().id).toBe('loadout');
        expect(core.act(RIDE_OUT)).toBe('screen');
        expect(asked).toEqual([levelName(l.code, v.level)]);
        // A land not loaded still answers LAND NOT LOADED: the door of the land is asked as without the word.
        core.landAnswer(false);
        expect(core.screen().id).toBe(LAND_REFUSED);
        expect(core.state()).toBeNull();
        expect(core.act(BACK)).toBe('screen');
        expect(core.screen().id).toBe('loadout');
        expect(core.act(RIDE_OUT)).toBe('screen');
        core.landAnswer(true);
        expect(String(core.state()!.meta.start.level)).toBe(levelName(l.code, v.level));
      }
    }, RIDES_LOOP_MS);
  }

  it('a land with no pack beside the page stays shut: its ENTER takes no press', () => {
    const core = door();
    expect(core.act(title.MAIN_MENU)).toBe('screen');
    expect(core.act(LEVEL_SELECT)).toBe('screen');
    for (const l of NOT_LOADED) {
      expect(core.act(map.landControl(l.code)), l.code).toBe('screen');
      expect(takes(core, map.ENTER), `ENTER of ${l.code}`).toBe(false);
      expect(core.act(map.ENTER), `ENTER of ${l.code}`).toBe('none');
    }
  }, RIDES_LOOP_MS);

  it.each(WINDOWS)('%s: ENTER and START take a press in the window, on the last loaded land and its last level', (window) => {
    const core = door(window);
    const l = LOADED.at(-1)!;
    toLand(core, l.code);
    expect(core.act(land.sealControl(l.levels.at(-1)!.level))).toBe('screen');
    expect(takes(core, land.START)).toBe(true);
  }, RIDES_LOOP_MS);
});

describe('the review door: (3) the word given, nothing of the save differs from a fresh save\'s', () => {
  async function page(review: boolean): Promise<{ saves: Saves; core: Core; map: Map<string, string> }> {
    const store = new Map<string, string>();
    const saves = createSaves({ door: memoryDoor(store) });
    await saves.open();
    return { saves, map: store, core: createCore({ window: windowOf('wide'), seed: SEED, saves, ...(review ? { review: reviewDoor() } : {}) }) };
  }
  /** Every byte the store holds, when all that was asked of it is written. */
  async function bytes(saves: Saves, store: Map<string, string>): Promise<string> {
    await saves.retry();
    return JSON.stringify([...store.entries()]);
  }

  it('walked to the Loadout of the last level of every loaded land and back, the store is byte for byte a page\'s that never pressed', async () => {
    const never = await page(false);
    const fresh = await bytes(never.saves, never.map);
    for (const l of LOADED) {
      const at = await page(true);
      toLand(at.core, l.code);
      expect(at.core.act(land.sealControl(l.levels.at(-1)!.level))).toBe('screen');
      expect(at.core.act(land.START)).toBe('screen');
      expect(await bytes(at.saves, at.map), `${l.code}: at the Loadout`).toBe(fresh);
      while (at.core.screen().id !== 'title') expect(at.core.act(BACK)).toBe('screen');
      expect(await bytes(at.saves, at.map), `${l.code}: back on the Title`).toBe(fresh);
      expect(at.saves.rides()).toBe(never.saves.rides());
      expect(at.saves.hasRun()).toBe(never.saves.hasRun());
      // And the Title is a fresh save's still: RIDE leads.
      expect(takes(at.core, title.RIDE)).toBe(true);
    }
  }, RIDES_LOOP_MS);

  it('the first press of RIDE rides level 1 as without the word: the same start, the same state, the same bytes kept', async () => {
    const [plain, review] = [await page(false), await page(true)];
    expect(plain.core.act(title.RIDE)).toBe('screen');
    expect(review.core.act(title.RIDE)).toBe('screen');
    expect(String(review.core.state()!.meta.start.level)).toBe(String(firstRideStart().level));
    expect(JSON.stringify(review.core.state())).toBe(JSON.stringify(plain.core.state()));
    expect(review.core.screen()).toEqual(plain.core.screen());
    expect(await bytes(review.saves, review.map)).toBe(await bytes(plain.saves, plain.map));
  }, RIDES_LOOP_MS);
});

// ---- what the door lays: the way to Main on a fresh Title, and the line -------------------------------------------

const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = readonly [number, number, number, number];
const hits = (a: Box, b: Box): boolean => a[X] < b[X] + b[W] && b[X] < a[X] + a[W] && a[Y] < b[Y] + b[H] && b[Y] < a[Y] + a[H];
const FLOATS = rules.floating_parts as readonly string[];
const floats = (el: LayoutElement): boolean => (el.part !== undefined && FLOATS.includes(el.part)) || (el.children ?? []).some(floats);
const shapes = rules.shapes as unknown as Record<string, { gap_min: number; label_min: number }>;
const said = words(REVIEW_LINE);
/** Every box of a file that holds words or takes a press, in the file's own units, with the name that leads to it; but the two the door laid. */
function worded(file: LayoutFile): { who: string; box: Box }[] {
  const out: { who: string; box: Box }[] = [];
  const walk = (el: LayoutElement, left: number, top: number, hidden: boolean): void => {
    if (el.box === undefined || hidden || el.hidden === true || floats(el)) return;
    const box: Box = [left + el.box[X]!, top + el.box[Y]!, el.box[W]!, el.box[H]!];
    if (el.name !== REVIEW_NAME && (el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined || el.role !== undefined || el.part !== undefined)) out.push({ who: el.name, box });
    for (const kid of el.children ?? []) walk(kid, box[X], box[Y], false);
  };
  for (const el of file.elements) walk(el, 0, 0, false);
  return out;
}
const TITLE_MOMENTS = ['first_ride', 'first_ride_cannot_save', 'first_ride_other_tab_not_approved', 'returning_main', 'returning_cannot_save_not_approved', 'returning_other_tab_not_approved'].filter((m) => {
  // Every moment the Title's own reducer names (src/ui/binders/title.ts `momentOf`), read off it.
  const views: title.TitleView[] = [true, false].flatMap((fresh) => [undefined, title.STORAGE, title.HELD].map((trouble) => ({ fresh, run: false, ...(trouble === undefined ? {} : { trouble }) })));
  return views.some((v) => title.momentOf(v) === m);
});
const momentOfName = (name: string): { moment: string; family: string } | null => {
  const m = /^(.*)_(computer|ipad|sideways_phone|upright_phone)(_t\d+)?\.json$/.exec(name);
  return m === null ? null : { moment: m[1]!, family: m[2]! };
};
const siblingOf = (screen: string, held: { name: string; file: LayoutFile }) => (moment: string): LayoutFile | null => {
  const tail = held.name.slice(momentOfName(held.name)!.moment.length);
  return layoutsOf(screen).find((h) => h.name === `${moment}${tail}`)?.file ?? null;
};

describe('the review door: the Title and Main say it in one plain line, and a fresh Title leads to Main', () => {
  const laid = reviewDoor();

  it('the Title: in every file of its moments the line stands inside the design box, fits its box, and lies on no word and no control', () => {
    expect(TITLE_MOMENTS).toHaveLength([true, false].length * [undefined, title.STORAGE, title.HELD].length);
    let files = 0;
    for (const held of layoutsOf('title')) {
      const at = momentOfName(held.name);
      if (at === null || !TITLE_MOMENTS.includes(at.moment)) continue;
      files += 1;
      const out = laid.lay(held.file, { id: 'title', moment: at.moment }, siblingOf('title', held));
      const line = out.elements.find((el) => el.name === REVIEW_NAME);
      expect(line, `${held.name}: the line`).toBeDefined();
      const box = line!.box as unknown as Box;
      const d = designBox(held.file.shape);
      expect(box[X] >= d.x && box[Y] >= d.y && box[X] + box[W] <= d.x + d.width && box[Y] + box[H] <= d.y + d.height, `${held.name}: inside the design box`).toBe(true);
      expect(judge(line!, out, said).fits, `${held.name}: the words fit`).toBe(true);
      expect(line!.size).toBe(shapes[held.file.shape]!.label_min);
      expect(worded(out).filter((w) => hits(box, w.box)).map((w) => w.who), `${held.name}: under the line`).toEqual([]);
      // The file itself is not changed.
      expect(held.file.elements.some((el) => el.name === REVIEW_NAME || el.name === REVIEW_MAIN)).toBe(false);
    }
    expect(files).toBe(TITLE_MOMENTS.length * WINDOWS.length * textScales().length);
  }, READS_FILES_MS);

  it('a fresh Title: MAIN MENU stands beside RIDE by the kit\'s least gap, the returning Title\'s own button, RIDE where it stood; a returning Title is as it was', () => {
    for (const held of layoutsOf('title')) {
      const at = momentOfName(held.name);
      if (at === null || !TITLE_MOMENTS.includes(at.moment)) continue;
      const out = laid.lay(held.file, { id: 'title', moment: at.moment }, siblingOf('title', held));
      const ride = out.elements.find((el) => el.text_key === title.RIDE);
      const mains = out.elements.filter((el) => el.text_key === title.MAIN_MENU);
      expect(mains, held.name).toHaveLength(1);
      const main = mains[0]!;
      if (ride === undefined) { expect(main.name, held.name).not.toBe(REVIEW_MAIN); continue; }
      expect(main.name, held.name).toBe(REVIEW_MAIN);
      expect(ride.box, `${held.name}: RIDE stands where it stood`).toEqual(held.file.elements.find((el) => el.text_key === title.RIDE)!.box);
      const [r, m] = [ride.box as unknown as Box, main.box as unknown as Box];
      const gap = shapes[held.file.shape]!.gap_min;
      expect([m[X], m[W], m[H]], held.name).toEqual([r[X], r[W], r[H]]);
      expect([r[Y] + r[H] + gap, r[Y] - gap - m[H]], `${held.name}: the least gap from RIDE`).toContain(m[Y]);
      const d = designBox(held.file.shape);
      expect(m[Y] >= d.y && m[Y] + m[H] <= d.y + d.height, `${held.name}: inside the design box`).toBe(true);
      expect(worded(out).filter((w) => w.who !== REVIEW_MAIN && hits(m, w.box) && !/^rider layer/.test(w.who)).map((w) => w.who), `${held.name}: under MAIN MENU`).toEqual([]);
      expect(judge(main, out, words(title.MAIN_MENU)).fits, `${held.name}: MAIN MENU fits`).toBe(true);
    }
  }, READS_FILES_MS);

  it('Main: the line stands in every file that has a band for it, and where it stands it fits and lies on nothing', () => {
    let stands = 0;
    const none: string[] = [];
    for (const held of layoutsOf('main_menu')) {
      const at = momentOfName(held.name);
      if (at === null) continue;
      const out = laid.lay(held.file, { id: 'main_menu', moment: at.moment }, siblingOf('main_menu', held));
      const line = out.elements.find((el) => el.name === REVIEW_NAME);
      if (line === undefined) { none.push(held.name); continue; }
      stands += 1;
      const box = line.box as unknown as Box;
      const d = designBox(held.file.shape);
      expect(box[X] >= d.x && box[Y] >= d.y && box[X] + box[W] <= d.x + d.width && box[Y] + box[H] <= d.y + d.height, `${held.name}: inside the design box`).toBe(true);
      expect(judge(line, out, said).fits, `${held.name}: the words fit`).toBe(true);
      expect(worded(out).filter((w) => hits(box, w.box)).map((w) => w.who), `${held.name}: under the line`).toEqual([]);
    }
    // The line stands on the Main a fresh save meets, in every window and at every Text size, under each banner and under none.
    const fresh = [undefined, 'storage', 'other_tab'].map((trouble) => ROADS['main_menu']!.moment({ ...(ROADS['main_menu']!.view(emptyKept(), undefined, WHERE) as object), ...(trouble === undefined ? {} : { trouble }) }, WHERE));
    for (const moment of fresh) expect(none.filter((n) => momentOfName(n)!.moment === moment), `${moment}`).toEqual([]);
    console.log(`review door: Main: the line stands in ${stands} files; no band holds it in ${none.length}: ${none.join(', ')}`);
    expect(stands).toBeGreaterThan(none.length);
  }, READS_FILES_MS);

  it.each(WINDOWS)('%s: on the page\'s own composing the fresh Title holds RIDE and MAIN MENU apart, the focus opens on RIDE, and Main is reached', (window) => {
    for (const scale of textScales()) {
      const core = door(window);
      core.setTextSize(scale * PER_CENT);
      const shown = composed(core);
      const ride = shown.controls.find((c) => c.id === title.RIDE)!;
      const main = shown.controls.find((c) => c.id === title.MAIN_MENU)!;
      expect(ride.enabled && main.enabled, `${scale}`).toBe(true);
      const rect = (r: { x: number; y: number; width: number; height: number }): Box => [r.x, r.y, r.width, r.height];
      expect(hits(rect(ride.hit), rect(main.hit)), `${scale}: the two hit boxes`).toBe(false);
      expect(new Focus().on(core.screen(), shown.controls), `${scale}: the focus`).toBe(title.RIDE);
      expect(core.act(title.MAIN_MENU)).toBe('screen');
      expect(core.screen().id).toBe('main_menu');
      expect(core.act(BACK)).toBe('screen');
      expect(core.screen().id).toBe('title');
    }
  }, RIDES_LOOP_MS);
});

// ---- Level Select of a loaded land says it too (the lead's order of Dec 5, 2026, 6:25 AM MT) ----------------------
// "under the review word the door's one line is laid on Level Select of a loaded land too, by the same rule of
// bands as your pick 3 (inside the design box, clear of the lane, the seals, the panel and every control; where
// no band holds it, it is not laid and you say in which window), the same key".

const LAND = 'land_view';
/**
 * The things of a Land view the line stands clear of, in the file's own units: every boxed thing at the file's
 * top but the ground the whole screen stands on (a thing that bleeds and covers the whole design box: the
 * backdrop, the fog over it); a thing that bleeds with no look of its own (the lane's dashes) by its children.
 */
function landThings(file: LayoutFile): { who: string; box: Box }[] {
  const d = designBox(file.shape);
  const whole = (b: Box): boolean => b[X] <= d.x && b[Y] <= d.y && b[X] + b[W] >= d.x + d.width && b[Y] + b[H] >= d.y + d.height;
  const out: { who: string; box: Box }[] = [];
  for (const el of file.elements) {
    if (el.box === undefined || el.hidden === true || el.name === REVIEW_NAME) continue;
    const box = el.box as unknown as Box;
    if (el.bleed === true && whole(box)) continue;
    const kids = (el.children ?? []).filter((kid) => kid.box !== undefined);
    if (el.bleed === true && el.picture === undefined && el.part === undefined && kids.length > 0) {
      for (const kid of kids) out.push({ who: `${el.name} / ${kid.name}`, box: [box[X] + kid.box![X]!, box[Y] + kid.box![Y]!, kid.box![W]!, kid.box![H]!] });
      continue;
    }
    out.push({ who: el.name, box });
  }
  return out;
}
/** The door, told the Land view of a land as the road tells it (src/app/core.ts asks the road's row for the view). */
function doorAt(code: string) {
  const laid = reviewDoor();
  laid.roads[LAND]!.view(emptyKept(), { land: code }, WHERE);
  return laid;
}

describe('the review door: its line is the table\'s (row O1407: a name the data holds is read, and no copy of its words stands beside it)', () => {
  it('the table holds the line\'s key, and the door\'s file holds no words of its own for it: no stand-in is exported, and the table\'s words are not typed in the file', () => {
    expect(hasWords(REVIEW_LINE)).toBe(true);
    expect(Object.keys(doorFile).filter((name) => /STAND_IN/.test(name))).toEqual([]);
    const source = readFileSync(new URL('../../src/app/review-door.ts', import.meta.url), 'utf8');
    expect(source.includes(words(REVIEW_LINE))).toBe(false);
  }, READS_FILES_MS);
});

describe('the review door: Level Select of a loaded land says it in the same line', () => {
  it('in every file of the Land view, of every loaded land, the line stands inside the design box, fits its box, and lies on nothing of the lane, the seals, the header, the panel or a control', () => {
    const none: string[] = [];
    let files = 0;
    for (const l of LOADED) {
      const laid = doorAt(l.code);
      for (const held of layoutsOf(LAND)) {
        const at = momentOfName(held.name);
        if (at === null) continue;
        files += 1;
        const before = JSON.stringify(held.file);
        const out = laid.lay(held.file, { id: LAND, moment: at.moment }, siblingOf(LAND, held));
        const lines = out.elements.filter((el) => el.name === REVIEW_NAME);
        if (lines.length === 0) { none.push(`${l.code}: ${held.name}`); continue; }
        expect(lines, held.name).toHaveLength(1);
        const line = lines[0]!;
        const box = line.box as unknown as Box;
        const d = designBox(held.file.shape);
        expect(box[X] >= d.x && box[Y] >= d.y && box[X] + box[W] <= d.x + d.width && box[Y] + box[H] <= d.y + d.height, `${held.name}: inside the design box`).toBe(true);
        expect(judge(line, out, said).fits, `${held.name}: the words fit`).toBe(true);
        expect(line.text_key, held.name).toBe(REVIEW_LINE);
        expect(line.size, held.name).toBe(shapes[held.file.shape]!.label_min);
        expect(landThings(out).filter((w) => hits(box, w.box)).map((w) => w.who), `${held.name}: under the line`).toEqual([]);
        // Nothing else of the file moves, and the file itself is not changed.
        expect(out.elements.filter((el) => el.name !== REVIEW_NAME), held.name).toEqual(held.file.elements);
        expect(JSON.stringify(held.file), held.name).toBe(before);
      }
    }
    expect(files).toBe(LOADED.length * layoutsOf(LAND).length);
    console.log(`review door: Level Select: the line stands in ${files - none.length} of ${files} files; no band holds it in ${none.length}: ${none.join(', ')}`);
    expect(none, 'the files in which no band holds the line').toEqual([]);
  }, READS_FILES_MS);

  it('the Land view of a land that is not loaded says nothing, and a door that was told no Land view says nothing', () => {
    for (const held of layoutsOf(LAND)) {
      const at = momentOfName(held.name);
      if (at === null) continue;
      for (const l of NOT_LOADED) expect(doorAt(l.code).lay(held.file, { id: LAND, moment: at.moment }, siblingOf(LAND, held)), `${l.code}: ${held.name}`).toBe(held.file);
      expect(reviewDoor().lay(held.file, { id: LAND, moment: at.moment }, siblingOf(LAND, held)), held.name).toBe(held.file);
    }
  }, READS_FILES_MS);

  it.each(WINDOWS)('%s: with the knight at every level in turn (a save that has won 0 levels of the land, 1, and on to all but the last), at every Text size, the line the page lays stands inside the design box, fits, and lies on nothing; where no band holds it the place is named', (window) => {
    const none: string[] = [];
    let places = 0;
    for (const scale of textScales()) for (const l of LOADED) for (const won of l.levels.map((_, i) => i)) {
      const account = { ...emptyKept(), clears: { [l.code]: l.levels.slice(0, won).map((v) => v.level) } };
      const core = createCore({ window: windowOf(window), seed: SEED, review: reviewDoor(), account });
      core.setTextSize(scale * PER_CENT);
      toLand(core, l.code);
      places += 1;
      const file = laidFile(core);
      const lines = file.elements.filter((el) => el.name === REVIEW_NAME);
      if (lines.length === 0) { none.push(`${l.code}, ${won} won, ${scale}`); continue; }
      expect(lines).toHaveLength(1);
      const box = lines[0]!.box as unknown as Box;
      const d = designBox(file.shape);
      const at = `${l.code}, ${won} won, ${scale}`;
      expect(box[X] >= d.x && box[Y] >= d.y && box[X] + box[W] <= d.x + d.width && box[Y] + box[H] <= d.y + d.height, `${at}: inside the design box`).toBe(true);
      expect(judge(lines[0]!, file, said).fits, `${at}: the words fit`).toBe(true);
      expect(landThings(file).filter((w) => hits(box, w.box)).map((w) => w.who), `${at}: under the line`).toEqual([]);
    }
    console.log(`review door: Level Select, ${window}: the line stands in ${places - none.length} of ${places} places (a Text size, a loaded land, the levels won); no band holds it in ${none.length}: ${none.join('; ')}`);
    expect(places).toBe(textScales().length * LOADED.reduce((n, l) => n + l.levels.length, 0));
    // MEASURED Dec 5, 2026 (this clause's own line above): the computer and the iPad hold the line in every place; a
    // phone holds none in a few places of the larger Text sizes, where the knight stands over the middle of the
    // upper tier, under the header (upright 12 of 90, sideways 3 of 90). The first Text size holds it everywhere.
    const phone = door(window).layout().family.endsWith('phone');
    expect(none.filter((at) => !phone || at.endsWith(`, ${textScales()[0]}`)), 'the places in which no band holds the line, of the computer, the iPad and the first Text size').toEqual([]);
    expect(none.length, 'the places in which no band holds the line are the fewer').toBeLessThan(places - none.length);
  }, RIDES_LOOP_MS);

  it.each(WINDOWS)('%s: on the page\'s own composing Level Select of every loaded land shows the line at every Text size, over no control, on a level that is open and on one past it; the World Map shows none', (window) => {
    const shows = (core: Core) => composed(core).items.filter((item) => item.kind === 'text' && item.text === said);
    const rect = (r: { x: number; y: number; width: number; height: number }): Box => [r.x, r.y, r.width, r.height];
    for (const scale of textScales()) for (const l of LOADED) {
      const core = door(window);
      core.setTextSize(scale * PER_CENT);
      toLand(core, l.code);
      for (const level of [l.levels[0]!.level, l.levels.at(-1)!.level]) {
        expect(core.act(land.sealControl(level)), `${l.code}, ${scale}: seal ${level}`).not.toBe('none');
        const lines = shows(core);
        expect(lines, `${l.code}, ${scale}, level ${level}: the line`).toHaveLength(1);
        const at = rect(lines[0]!.rect);
        expect(composed(core).controls.filter((c) => hits(at, rect(c.hit))).map((c) => c.id), `${l.code}, ${scale}, level ${level}: controls under the line`).toEqual([]);
      }
      expect(core.act(BACK)).toBe('screen');
      expect(core.screen().id).toBe('world_map');
      expect(shows(core), `${l.code}, ${scale}: the World Map`).toHaveLength(0);
    }
  }, RIDES_LOOP_MS);
});

const PER_CENT = 100; // a unit, not a number of the game
const WHERE = { family: 'computer', moments: layoutsOf('main_menu').map((h) => momentOfName(h.name)).filter((m) => m !== null && m.family === 'computer').map((m) => m!.moment), paused: false, bindings: {} as never };
