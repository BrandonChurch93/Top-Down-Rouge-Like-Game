// The review door's one choice: the field's view at a level's start (kit/addenda/032-the-start-values-a-ride-may-carry.md;
// the lead's orders of Dec 5, 2026, 1:35 PM, 2:35 PM and 3:01 PM MT; src/app/review-door.ts pick 5).
// The addendum's rules, in its words:
// 3 "The review copy alone, by one choice on its review door. The game itself sends none";
// 4 "While a value is chosen on the door, every level started in that copy carries it: a first start, a retry and
//   the next level alike. The value 1.00 chosen is sent as 1.00. The door opens with no value chosen, and then no
//   start carries one";
// 5 "With the door's own choices, in the review copy. It is no part of the account's record";
// 7 "The door offers a value only where a test has ridden a whole level at it" (the field's rule builder's one
//   fact, src/sim/rider/field-zoom-ridden.ts);
// 8 "The door names the choice as the field's view at a level's start and shows the four values as hundredths with
//   today's marked: 67, 75, 83, 100 (today)".
// AND kit/addenda/034-the-review-copy-opens-closer.md (the lead's order of Dec 5, 2026, 5:47 PM MT), which changes
// the last sentence of rule 4:
// 034, 1 "The door opens with the working pick chosen. When the review copy opens, the row `field_zoom_review_start`
//   stands chosen on its door, so every level started in that copy carries it from the first... Where the door may
//   not offer that row (rule 7 of addendum 032: no test has ridden it) or the list does not hold it, the door opens
//   with none chosen, as before";
// 034, 2 "The chosen row pressed again is let go, and then no start carries a value: today's view. Another row
//   pressed is chosen in its place... the copy opens as rule 1 says each time it is opened";
// 034, 3 "The store build holds none of it: neither the choice, nor a reading of this setting".
// The tests of addendum 032's presses start from a door whose opening row is let go (`bare`).
// No number of the game is typed here: the rows are the data's list, read by the contract's door.
import '../ui/fit/limit-loop';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import * as doorFile from '../../src/app/review-door';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { buildData, fieldZoomChoices, fieldZoomStart, ZOOM_NONE } from '../../src/sim/contract/index';
import { withFieldZoom } from '../sim/contract/field-zoom-data';
import type { RunStart, SimData } from '../../src/sim/contract/index';
import { fieldZoomRidden } from '../../src/sim/rider/field-zoom-ridden';
import { LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import * as title from '../../src/ui/binders/title';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { designBox, textScales } from '../../src/ui/window-rule';
import rules from '../../src/data/ui/rules.json';
import showcase from '../../config/showcase.json';
import { judge } from '../ui/fit/measure';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { layoutsOf } from '../ui/fit/walk';
import { composed, makeCore, SEED, WINDOW_NAMES, windowOf } from './helpers';

beforeAll(async () => { await widths(); });

/** The door's file as this test reads it: the names of the choice are read by cast, so that the file compiles before they stand (red first). */
interface Door {
  lay(file: LayoutFile, screen: { id: string; moment?: string | null }, sibling: (moment: string) => LayoutFile | null): LayoutFile;
  fieldZoom(): number | null;
  atStart(start: RunStart): void;
}
const file = doorFile as unknown as {
  reviewDoor(packs?: readonly string[], data?: SimData): Door;
  zoomControl(row: number): string;
  zoomName(row: number): string;
  zoomLabel(value: number, today: number): string;
  zoomCaption(chosen: number | null): string;
  ZOOM_CAPTION_NAME: string;
  ZOOM_CAPTION: string;
  ZOOM_TODAY: string;
};
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const DATA = buildData();
const ROWS = fieldZoomChoices(DATA);
/** The row a start that carries none takes: the setting's. */
const TODAY = fieldZoomStart({} as RunStart, DATA);
const CLOSER = ROWS.filter((row) => row !== ZOOM_NONE);
const PER_CENT = 100; // a unit, not a number of the game
const made = (window = 'wide', data?: SimData): { core: Core; door: Door } => {
  const door = file.reviewDoor(undefined, data);
  return { core: createCore({ window: windowOf(window), seed: SEED, review: door as never }), door };
};
/** The door with the row it opened at let go (addendum 034, rule 2): the door of addendum 032's rule 4 as it was written, none chosen. */
const bare = (window = 'wide', data?: SimData): { core: Core; door: Door } => {
  const out = made(window, data);
  letGo(out.core, out.door);
  return out;
};
function letGo(core: Core, door: Door): void {
  const stands = door.fieldZoom();
  if (stands === null) return;
  expect(core.act(rowOf(stands))).toBe('screen');
  expect(door.fieldZoom()).toBeNull();
}
/** The setting of addendum 034, by its name; the row as the made data holds it. */
const REVIEW_START = 'field_zoom_review_start';
const SETTINGS = DATA.tables.settings as unknown as Record<string, { kind: string; value: unknown } | undefined>;
const PICKED = SETTINGS[REVIEW_START]?.value as number;
/** The game's data with some settings laid over it and some left out. */
// The field zoom's two settings go through the contract's own helper (tests/sim/contract/field-zoom-data.ts
// `withFieldZoom`: both of the data's doors, the readers `number` and `numbers` and the table itself), since the
// contract reads them plain by the readers from the guard's end on (agent/contract-t50) and refuses a data that
// lacks one. The review door's own setting is read from the table alone (src/app/review-door.ts) and is laid there.
const ZOOM_LIST = 'field_zoom_start_choices';
const dataWith = (over: Record<string, unknown>, without: readonly string[] = []): SimData => {
  const zoom = withFieldZoom({
    ...(ZOOM_LIST in over ? { choices: (over[ZOOM_LIST] as { value: unknown }).value } : {}),
    lacking: without.includes(ZOOM_LIST) ? [ZOOM_LIST] : [],
  }, DATA);
  const rows: Record<string, unknown> = { ...(zoom.tables.settings as unknown as Record<string, unknown>) };
  for (const [name, row] of Object.entries(over)) if (name !== ZOOM_LIST) rows[name] = row;
  for (const name of without) delete rows[name];
  return { ...zoom, tables: { ...zoom.tables, settings: rows as never } };
};
const startOf = (core: Core): RunStart => core.state()!.meta.start;
const control = (core: Core, id: string) => composed(core).controls.find((c) => c.id === id);
const rowOf = (value: number): string => file.zoomControl(ROWS.indexOf(value));
type Rect = { x: number; y: number; width: number; height: number };
const hitsRect = (a: Rect, b: Rect): boolean => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

describe('the review door\'s choice: the list is the data\'s, and each row is shown as hundredths with today\'s marked (rule 8)', () => {
  it('the data holds a list, its last row is the window itself, today\'s is a row of it, and every row is ridden', () => {
    expect(ROWS.length).toBeGreaterThan(1);
    expect(ROWS.at(-1)).toBe(ZOOM_NONE);
    expect(ROWS).toContain(TODAY);
    expect(CLOSER.length).toBe(ROWS.length - 1);
    expect(fieldZoomRidden(DATA)).toEqual(ROWS);
  }, READS_FILES_MS);

  it('a row reads as its hundredths, and the row of today bears the mark after them; the caption names the choice and says what is chosen', () => {
    expect(typeof file.zoomLabel).toBe('function');
    for (const row of ROWS) {
      const hundredths = String(Math.round(row * PER_CENT));
      expect(file.zoomLabel(row, TODAY)).toBe(row === TODAY ? `${hundredths} ${file.ZOOM_TODAY}` : hundredths);
      expect(file.zoomCaption(row)).toContain(hundredths);
      expect(file.zoomCaption(row).startsWith(file.ZOOM_CAPTION)).toBe(true);
    }
    expect(file.ZOOM_TODAY).toBe('(today)');
    expect(file.ZOOM_CAPTION).toBe('Field view at a level start');
    expect(file.zoomCaption(null).startsWith(file.ZOOM_CAPTION)).toBe(true);
    expect(new Set([null, ...ROWS].map((row) => file.zoomCaption(row))).size).toBe(ROWS.length + 1);
  }, READS_FILES_MS);

  it.each(WINDOWS)('%s: the fresh Title of the review copy shows every row as a control that takes a press at the Text size a fresh save has; at a larger one, every row or none', (window) => {
    const without: number[] = [];
    for (const scale of textScales()) {
      const { core } = made(window);
      core.setTextSize(scale * PER_CENT);
      const shown = composed(core);
      const rows = ROWS.map((_, i) => shown.controls.find((x) => x.id === file.zoomControl(i)));
      // RIDE keeps its press whatever the door lays.
      expect(shown.controls.some((c) => c.id === title.RIDE && c.enabled), `${scale}: RIDE`).toBe(true);
      if (scale !== textScales()[0] && rows.every((c) => c === undefined)) { without.push(scale); continue; }
      for (const [i, c] of rows.entries()) {
        expect(c, `${scale}: the row ${ROWS[i]}`).toBeDefined();
        expect(c!.enabled, `${scale}: the row ${ROWS[i]} takes a press`).toBe(true);
        for (const other of rows.slice(i + 1)) expect(hitsRect(c!.hit, other!.hit), `${scale}: the hit boxes of two rows`).toBe(false);
      }
    }
    console.log(`review door's choice: ${window}: the fresh Title holds no band for it at the Text sizes ${without.join(', ') || 'none'}`);
  }, RIDES_LOOP_MS);

  it.each(WINDOWS)('%s: the plain game shows no row and takes no press of one', (window) => {
    const core = makeCore(window);
    for (const [i] of ROWS.entries()) {
      expect(control(core, file.zoomControl(i))).toBeUndefined();
      expect(core.act(file.zoomControl(i))).toBe('none');
    }
    expect(core.act(title.RIDE)).toBe('screen');
    expect('fieldZoomStart' in startOf(core)).toBe(false);
  }, RIDES_LOOP_MS);
});

describe('the review door\'s choice: what a start carries (rules 3, 4 and 5)', () => {
  it('addendum 034, the setting: the data holds it, a number, a row of the list and a row a test has ridden', () => {
    expect(SETTINGS[REVIEW_START]?.kind).toBe('number');
    expect(ROWS).toContain(PICKED);
    expect(fieldZoomRidden(DATA)).toContain(PICKED);
  }, READS_FILES_MS);

  it('addendum 034, rule 1: the door opens with that row chosen; the first start carries it, the field of tick 0 stands at it, and a level started by another road carries it too', () => {
    const { core, door } = made();
    expect(door.fieldZoom()).toBe(PICKED);
    expect(core.act(title.RIDE)).toBe('screen');
    expect(startOf(core).fieldZoomStart).toBe(PICKED);
    expect(core.state()!.view.zoom).toBe(PICKED);
    core.rideAt(String(startOfFirst().level));
    expect(startOf(core).fieldZoomStart).toBe(PICKED);
  }, RIDES_LOOP_MS);

  it('addendum 034, rule 1: on the fresh Title the row of the pick alone is laid as the chosen one, and the caption says it', () => {
    const door = file.reviewDoor();
    const held = layoutsOf('title').find((h) => /^first_ride_computer\.json$/.test(h.name))!;
    const out = door.lay(held.file, { id: 'title', moment: 'first_ride' }, () => null);
    const els = ROWS.map((_, i) => out.elements.find((el) => el.name === file.zoomName(i)));
    expect(els.every((el) => el !== undefined)).toBe(true);
    const at = ROWS.indexOf(PICKED);
    expect(new Set(els.filter((_, i) => i !== at).map((el) => el!.style)).size).toBe(1);
    expect(els[at]!.style).not.toBe(els.find((_, i) => i !== at)!.style);
    expect(out.elements.find((el) => el.name === file.ZOOM_CAPTION_NAME)?.text).toBe(file.zoomCaption(PICKED));
  }, READS_FILES_MS);

  it('addendum 034, rule 2: the chosen row pressed again is let go, and then no start carries one: the ride is the plain game\'s ride', () => {
    const { core, door } = made();
    expect(core.act(rowOf(PICKED))).toBe('screen');
    expect(core.screen().id).toBe('title');
    expect(door.fieldZoom()).toBeNull();
    expect(core.act(title.RIDE)).toBe('screen');
    expect('fieldZoomStart' in startOf(core)).toBe(false);
    expect(core.state()!.view.zoom).toBe(TODAY);
    const plain = makeCore();
    expect(plain.act(title.RIDE)).toBe('screen');
    expect(JSON.stringify(core.state())).toBe(JSON.stringify(plain.state()));
  }, RIDES_LOOP_MS);

  it('addendum 034, rule 2: another row pressed is chosen in the pick\'s place, and a copy opened anew stands at the pick again', () => {
    const { core, door } = made();
    const other = ROWS.find((row) => row !== PICKED)!;
    expect(core.act(rowOf(other))).toBe('screen');
    expect(door.fieldZoom()).toBe(other);
    expect(made().door.fieldZoom()).toBe(PICKED);
  }, RIDES_LOOP_MS);

  it('addendum 034, rule 1, as before: the door opens with none chosen where the list does not hold the row, where no test has ridden it, where the data holds no such setting; a data with no list is refused', () => {
    const HALF = 2; // a midpoint, not a number of the game
    const unridden = (ROWS.at(-1)! + ROWS.at(-2)!) / HALF;
    const list = SETTINGS['field_zoom_start_choices']!;
    const row = SETTINGS[REVIEW_START];
    const cases: Record<string, SimData> = {
      'the list does not hold the row': dataWith({ field_zoom_start_choices: { ...list, value: ROWS.filter((r) => r !== PICKED) } }),
      'no test has ridden the row': dataWith({ field_zoom_start_choices: { ...list, value: [...ROWS.slice(0, -1), unridden, ROWS.at(-1)!] }, [REVIEW_START]: { ...row, value: unridden } }),
      'the data holds no such setting': dataWith({}, [REVIEW_START]),
    };
    // The list itself left out: the contract refuses such a data where it is read, and the door with it.
    expect(() => file.reviewDoor(undefined, dataWith({}, [ZOOM_LIST]))).toThrow();
    expect(fieldZoomChoices(cases['no test has ridden the row']!)).toContain(unridden);
    expect(fieldZoomRidden(cases['no test has ridden the row']!)).not.toContain(unridden);
    for (const [name, data] of Object.entries(cases)) {
      const door = file.reviewDoor(undefined, data);
      expect(door.fieldZoom(), name).toBeNull();
      const start = structuredClone(startOfFirst());
      door.atStart(start);
      expect('fieldZoomStart' in start, name).toBe(false);
    }
  }, RIDES_LOOP_MS);

  it('addendum 034, rule 3: no file of src reads the setting but the review door\'s own, which the page asks for only in the review copy', () => {
    const root = fileURLToPath(new URL('../../src', import.meta.url));
    const DATA_DIR = 'data'; // the made data holds the row and its name's type; that is no reading of it
    const names: string[] = [];
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) { if (relative(root, path) !== DATA_DIR) walk(path); continue; }
        if (/\.(ts|tsx|js|mjs|json)$/.test(entry.name) && readFileSync(path, 'utf8').includes(REVIEW_START)) names.push(relative(root, path).split('\\').join('/'));
      }
    };
    walk(root);
    expect(names).toEqual(['app/review-door.ts']);
  }, READS_FILES_MS);

  it.each(ROWS.map((row) => ({ row })))('the row $row pressed is chosen, the Title stays, and the first start carries it; the field of tick 0 stands at it', ({ row }) => {
    const { core, door } = bare();
    expect(core.act(rowOf(row))).toBe('screen');
    expect(core.screen().id).toBe('title');
    expect(door.fieldZoom()).toBe(row);
    expect(core.act(title.RIDE)).toBe('screen');
    expect(startOf(core).fieldZoomStart).toBe(row);
    expect(core.state()!.view.zoom).toBe(row);
  }, RIDES_LOOP_MS);

  it('the last row, the window itself, chosen is sent as itself and not left out', () => {
    const { core } = bare();
    expect(core.act(rowOf(ZOOM_NONE))).toBe('screen');
    expect(core.act(title.RIDE)).toBe('screen');
    expect('fieldZoomStart' in startOf(core)).toBe(true);
    expect(startOf(core).fieldZoomStart).toBe(ZOOM_NONE);
  }, RIDES_LOOP_MS);

  it('the row chosen pressed again is let go, and another row pressed takes its place: one value at the most is chosen', () => {
    const { core, door } = bare();
    const [a, b] = [CLOSER[0]!, CLOSER.at(-1)!];
    expect(core.act(rowOf(a))).toBe('screen');
    expect(core.act(rowOf(b))).toBe('screen');
    expect(door.fieldZoom()).toBe(b);
    expect(core.act(rowOf(b))).toBe('screen');
    expect(door.fieldZoom()).toBeNull();
    expect(core.act(title.RIDE)).toBe('screen');
    expect('fieldZoomStart' in startOf(core)).toBe(false);
  }, RIDES_LOOP_MS);

  it('every start the door is given carries the row chosen, and none once it is let go: a start made anew, and one that carried another row', () => {
    const { core, door } = bare();
    const [a, b] = [CLOSER[0]!, CLOSER.at(-1)!];
    expect(core.act(rowOf(a))).toBe('screen');
    // A level started by another road of the app (the tool's door of a level, which a retry and the next level share with RIDE OUT: src/app/core.ts `ride`).
    core.rideAt(String(startOfFirst().level));
    expect(startOf(core).fieldZoomStart).toBe(a);
    // The start of the ride that stands, handed to the door as a Restart hands it (a copy): it carries what the door says now.
    const again = structuredClone(startOf(core));
    door.atStart(again);
    expect(again.fieldZoomStart).toBe(a);
    const { core: other, door: second } = bare();
    expect(other.act(rowOf(b))).toBe('screen');
    second.atStart(again);
    expect(again.fieldZoomStart).toBe(b);
    expect(other.act(rowOf(b))).toBe('screen');
    second.atStart(again);
    expect('fieldZoomStart' in again).toBe(false);
    // Nothing else of the start is touched.
    const before = structuredClone(startOf(core));
    const after = structuredClone(before);
    door.atStart(after);
    expect(after).toEqual(before);
  }, RIDES_LOOP_MS);

  it('Main holds the choice as the Title does, and what was chosen on the Title stands there', () => {
    const { core, door } = bare();
    const row = CLOSER[0]!;
    expect(core.act(rowOf(row))).toBe('screen');
    expect(core.act(title.MAIN_MENU)).toBe('screen');
    expect(core.screen().id).toBe('main_menu');
    expect(door.fieldZoom()).toBe(row);
    expect(core.act(rowOf(row))).toBe('screen');
    expect(core.screen().id).toBe('main_menu');
    expect(door.fieldZoom()).toBeNull();
    // Main's own presses are Main's still.
    expect(core.act(LEVEL_SELECT)).toBe('screen');
    expect(core.screen().id).toBe('world_map');
  }, RIDES_LOOP_MS);

  it('the choice is no part of the account\'s record: a save reads the same before and after a row is chosen', async () => {
    const saves = createSaves({ door: memoryDoor() });
    await saves.open();
    const door = file.reviewDoor();
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves, review: door as never });
    letGo(core, door);
    const before = JSON.stringify(saves.account());
    expect(core.act(rowOf(CLOSER[0]!))).toBe('screen');
    expect(door.fieldZoom()).toBe(CLOSER[0]!);
    expect(JSON.stringify(saves.account())).toBe(before);
  }, RIDES_LOOP_MS);
});

/** The first ride's start, as the plain game makes it. */
function startOfFirst(): RunStart {
  const core = makeCore();
  core.act(title.RIDE);
  return startOf(core);
}

describe('the review door\'s choice: a row no test has ridden is dim and takes no press (rule 7)', () => {
  /** The game's data with one row more in its list, a row between two of its own: no test has ridden it. */
  const HALF = 2; // a midpoint, not a number of the game
  const NEW_ROW = (ROWS.at(-1)! + ROWS.at(-2)!) / HALF;
  const WIDER: SimData = withFieldZoom({ choices: [...ROWS.slice(0, -1), NEW_ROW, ROWS.at(-1)!] }, DATA);
  const NONE: SimData = withFieldZoom({ lacking: [ZOOM_LIST] }, DATA);

  it('the fact gives the game\'s rows of that data and not the new one', () => {
    expect(fieldZoomChoices(WIDER)).toContain(NEW_ROW);
    expect(fieldZoomRidden(WIDER)).toEqual(ROWS);
    expect(() => fieldZoomChoices(NONE)).toThrow();
  }, READS_FILES_MS);

  it('the row not ridden is laid turned off in the dim style, takes no press and is never chosen; the ridden rows beside it take theirs', () => {
    const door = file.reviewDoor(undefined, WIDER);
    const held = layoutsOf('title').find((h) => /^first_ride_computer\.json$/.test(h.name))!;
    // Laid from a door whose opening row is let go, so that the ridden rows read in one style.
    letGo(createCore({ window: windowOf('wide'), seed: SEED, review: door as never }), door);
    const out = door.lay(held.file, { id: 'title', moment: 'first_ride' }, () => null);
    const at = fieldZoomChoices(WIDER).indexOf(NEW_ROW);
    const els = fieldZoomChoices(WIDER).map((_, i) => out.elements.find((el) => el.name === file.zoomName(i)));
    expect(els.every((el) => el !== undefined)).toBe(true);
    expect(els.map((el) => el!.off === true)).toEqual(fieldZoomChoices(WIDER).map((_, i) => i === at));
    expect(new Set(els.filter((_, i) => i !== at).map((el) => el!.style)).size).toBe(1);
    expect(els[at]!.style).not.toBe(els[0]!.style);
    const core = createCore({ window: windowOf('wide'), seed: SEED, review: door as never });
    letGo(core, door);
    expect(core.act(file.zoomControl(at))).toBe('none');
    expect(door.fieldZoom()).toBeNull();
    expect(core.act(file.zoomControl(0))).toBe('screen');
    expect(door.fieldZoom()).toBe(ROWS[0]);
  }, RIDES_LOOP_MS);

  it('a data with no list is refused where the contract reads it, and the door with it (the guard\'s end, agent/contract-t50)', () => {
    expect(() => file.reviewDoor(undefined, NONE)).toThrow();
  }, READS_FILES_MS);
});

// ---- where the choice is laid --------------------------------------------------------------------------------------

const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = readonly [number, number, number, number];
const hits = (a: Box, b: Box): boolean => a[X] < b[X] + b[W] && b[X] < a[X] + a[W] && a[Y] < b[Y] + b[H] && b[Y] < a[Y] + a[H];
const FLOATS = rules.floating_parts as readonly string[];
const floats = (el: LayoutElement): boolean => (el.part !== undefined && FLOATS.includes(el.part)) || (el.children ?? []).some(floats);
const momentOfName = (name: string): { moment: string; family: string } | null => {
  const m = /^(.*)_(computer|ipad|sideways_phone|upright_phone)(_t\d+)?\.json$/.exec(name);
  return m === null ? null : { moment: m[1]!, family: m[2]! };
};
const siblingOf = (screen: string, held: { name: string; file: LayoutFile }) => (moment: string): LayoutFile | null => {
  const tail = held.name.slice(momentOfName(held.name)!.moment.length);
  return layoutsOf(screen).find((h) => h.name === `${moment}${tail}`)?.file ?? null;
};
/** Every box of a file that holds words or takes a press, with its name; a picture is not one (the door's line may lie over the rider's). */
function worded(out: LayoutFile): { who: string; box: Box }[] {
  const found: { who: string; box: Box }[] = [];
  const walk = (el: LayoutElement, left: number, top: number): void => {
    if (el.box === undefined || el.hidden === true || floats(el)) return;
    const box: Box = [left + el.box[X]!, top + el.box[Y]!, el.box[W]!, el.box[H]!];
    if (el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined || el.role !== undefined) found.push({ who: el.name, box });
    for (const kid of el.children ?? []) walk(kid, box[X], box[Y]);
  };
  for (const el of out.elements) walk(el, 0, 0);
  return found;
}

describe('the review door\'s choice: where it is laid, it stands inside the design box, on no word and no control, and its words fit', () => {
  const laid = file.reviewDoor();
  for (const screen of ['title', 'main_menu']) {
    it(`${screen}: every file`, () => {
      let stands = 0;
      const none: string[] = [];
      for (const held of layoutsOf(screen)) {
        const at = momentOfName(held.name);
        if (at === null) continue;
        const out = laid.lay(held.file, { id: screen, moment: at.moment }, siblingOf(screen, held));
        const caption = out.elements.find((el) => el.name === file.ZOOM_CAPTION_NAME);
        const rows = ROWS.map((_, i) => out.elements.find((el) => el.name === file.zoomName(i)));
        if (caption === undefined) { expect(rows.every((r) => r === undefined), held.name).toBe(true); none.push(held.name); continue; }
        stands += 1;
        expect(rows.every((r) => r !== undefined), `${held.name}: every row`).toBe(true);
        const d = designBox(held.file.shape);
        const others = worded(out).filter((w) => w.who !== file.ZOOM_CAPTION_NAME && !ROWS.some((_, i) => w.who === file.zoomName(i)));
        for (const [i, el] of [caption, ...rows].entries()) {
          const box = el!.box as unknown as Box;
          expect(box[X] >= d.x && box[Y] >= d.y && box[X] + box[W] <= d.x + d.width && box[Y] + box[H] <= d.y + d.height, `${held.name}: ${el!.name} inside the design box`).toBe(true);
          expect(others.filter((w) => hits(box, w.box)).map((w) => w.who), `${held.name}: under ${el!.name}`).toEqual([]);
          const said = i === 0 ? file.zoomCaption(laid.fieldZoom()) : file.zoomLabel(ROWS[i - 1]!, TODAY);
          expect(el!.text, held.name).toBe(said);
          expect(judge(el!, out, said).fits, `${held.name}: ${el!.name}: the words fit`).toBe(true);
        }
        // The rows stand side by side and apart.
        for (const [i, a] of rows.entries()) for (const b of rows.slice(i + 1)) expect(hits(a!.box as unknown as Box, b!.box as unknown as Box), held.name).toBe(false);
        expect(held.file.elements.some((el) => el.name === file.ZOOM_CAPTION_NAME)).toBe(false);
      }
      console.log(`review door's choice: ${screen}: laid in ${stands} files; no band holds it in ${none.length}: ${none.join(', ')}`);
      expect(stands).toBeGreaterThan(0);
    }, READS_FILES_MS);
  }
});
