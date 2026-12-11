// THE LEGEND OF REMAP KEYS NAMES NO TAB WHERE THE VIEW BEARS NONE (the lead's order fr7m of Dec 10, 2026,
// 7:00 PM MT: "go on reading the Settings screens as a player meets them, a failing test for each fault").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He has a controller alone (a tablet, a phone). Remap keys opens
// on the controller's list and bears no tab, as the plan has it. Under the list the legend still says
// `Previous Tab` beside one shoulder and `Next Tab` beside the other: he presses them and nothing happens,
// for there is no tab to go to.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.309: "with one of the two the view holds that one list and no
// tabs, with both the two tabs".
// A PICK, MARKED: the plan has no line of the legend of a view without tabs. This file reads "no tabs" as no
// word of them either: a legend names what a button does on the screen that stands. UNDO: this file out.
//
// WHY, by reading (the tree of 78fc87fa). The carried files of the controller's list name both tabs and, in
// their legend, the two shoulders with the names of the rows `Previous Tab` and `Next Tab`
// (src/ui/layouts/remap_keys, `controller_caps*`, `capture_pad*`). Where one device is attached the binder
// takes the tabs' element out and refuses a tab's press (src/ui/binders/remap_keys.ts, `untab`, `press`); the
// legend it leaves as the file has it.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone, and on
// each window with touch with a controller alone: the road to the view by presses on controls that take a
// press; the composed screen; the words of the two rows that turn the tabs, wherever they are drawn; the
// window of the list that holds those rows.
// HELD BESIDE IT, on the carried files themselves, bound as the road binds them (every file of the view that
// names a row that turns the tabs outside its list: the controller's list at rest and its capture prompt, each
// family of caps, each Text size): where the view says the tabs are NOT due, the two words are out and the cap
// beside each with them, and what stays of the legend is what the file has, where the file has it (THE GAP IS
// A PICK, the screens app builder's of Dec 10, 2026, 8:51 PM MT: "the legend's two pairs out with the tabs in
// `untab`, the gap a PICK with its undo"; UNDO: the block of the legend's pairs out of `untab`); where the
// tabs ARE due, or the app did not say, the legend names them as the file does; the rows of the list keep
// their names either way.
// NOT HELD HERE: a keyboard and a controller together on the composed screen (the tabs are due there, and the
// legend with them: tests/app/remap-tabs-by-attached.test.ts has what is owed of it, four cells that no press
// reaches yet); how the legend looks with the gap in it (no picture is compared).
//
// No number of the game is typed here. The two rows are the inputs' own table (src/app/inputs/keyboard.ts,
// `ROW`); what is typed is the head of a row's text key, as the binder's own head says it
// (src/ui/binders/remap_keys.ts: "A row is found by its name's text key (`menu.remap.<action>`)").
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { ROW as ROWS_PLAYED } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { kids } from '../../src/ui/bind';
import type { BindContext } from '../../src/ui/bind';
import { DEVICES, bind, rowsOn, screens, slotControl, viewOn } from '../../src/ui/binders/remap_keys';
import type { Device, RemapView } from '../../src/ui/binders/remap_keys';
import { freshRunUi } from '../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { words } from '../../src/ui/words';
import { carried } from '../ui/binders/g2-kit';
import type { Carried } from '../ui/binders/g2-kit';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore, windowOf } from './helpers';

/** The limit of a test of this file: it reads the carried files of one window's list. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The windows with touch, where a controller can be alone (src/app/core.ts, `padAlone`). */
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
const REMAP = 'remap_keys';
/** The Controls group's tab and the row that opens the view (tests/app/remap-key-played.test.ts has the same). */
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const [KEYBOARD, CONTROLLER] = DEVICES;
/** The head of a row's text key (src/ui/binders/remap_keys.ts, its head). */
const ACTION = 'menu.remap.';
/** The two rows that turn the tabs. */
const TURNS: readonly string[] = [ROWS_PLAYED.previousTab, ROWS_PLAYED.nextTab];

/** A press on a control: only on one that takes a press on the screen that stands. */
function tap(core: Core, id: string, at: string): void {
  const on = core.screen();
  expect(composed(core).controls.some((c) => c.id === id && c.enabled), `${at}: ${id} takes a press on ${on.id}/${on.moment}`).toBe(true);
  expect(core.act(id), `${at}: ${id}`).toBe('screen');
}
/** The view opened from the Controls group, with one device attached. */
function opened(window: string, device: Device, at: string): Core {
  const core = makeCore(window);
  core.setAttached({ keyboard: device === KEYBOARD, controller: device === CONTROLLER });
  tap(core, SETTINGS, at);
  tap(core, CONTROLS, at);
  tap(core, ROW, at);
  expect(core.screen().id, at).toBe(REMAP);
  expect((core.view() as RemapView).device, `${at}: the list the view opens on`).toBe(device);
  return core;
}

/** The cells: a keyboard alone on every window, a controller alone on every window with touch. */
const CELLS: readonly { window: string; device: Device }[] = [
  ...WINDOWS.map((window) => ({ window, device: KEYBOARD })),
  ...TOUCH.map((window) => ({ window, device: CONTROLLER })),
];

describe('the legend of Remap keys names no tab where the view bears none (l.309)', () => {
  it('there is a window with touch, and the two rows that turn the tabs have their words', () => {
    expect(TOUCH.length).toBeGreaterThan(0);
    for (const action of TURNS) expect(words(`${ACTION}${action}`).trim(), `the words of ${ACTION}${action}`).not.toBe('');
  }, TEST_MS);

  for (const { window, device } of CELLS) {
    const at = `${window}, a ${device} alone`;

    it(`${at}: the words of the rows that turn the tabs are drawn in the list alone`, () => {
      const core = opened(window, device, at);
      const now = composed(core);
      // The view bears no tab (tests/app/remap-tabs-by-attached.test.ts holds it; here it is the ground).
      expect(now.controls.filter((c) => c.role === 'tab').map((c) => c.id), `${at}: the tabs of the view`).toEqual([]);
      // The window of the list that holds the rows, by the list the first row's slot names.
      const list = now.controls.find((c) => c.id === slotControl(TURNS[0]!, 0))?.list;
      expect(list, `${at}: the list that holds the row of ${TURNS[0]!}`).toBeDefined();
      const frame = now.scrolls.find((s) => s.name === list)?.rect;
      expect(frame, `${at}: the window of the list ${String(list)}`).toBeDefined();
      for (const action of TURNS) {
        const word = words(`${ACTION}${action}`).toLowerCase();
        const outside = now.items
          .filter((item) => item.kind === 'text' && item.text.toLowerCase() === word)
          .map((item) => item.rect)
          .filter((r) => r.y + r.height <= frame!.y || r.y >= frame!.y + frame!.height || r.x + r.width <= frame!.x || r.x >= frame!.x + frame!.width);
        expect(outside, `${at}: the places where "${word}" is drawn outside the list, on a view with no tab`).toEqual([]);
      }
    }, TEST_MS);
  }
});

/** The text keys of the two rows that turn the tabs. */
const TURN_KEYS: readonly string[] = TURNS.map((action) => `${ACTION}${action}`);
/** Every carried file of the view. */
const FILES = carried(REMAP);
/** A place a file names an element: the element, the elements it stands among and where among them. */
interface Place { el: LayoutElement; among: LayoutElement[]; at: number; under: string }
/** Every element outside the rows of the list (a row's name is an action's too, and stays), with its place. */
function* outsideRows(elements: LayoutElement[], rows: ReadonlySet<LayoutElement>, under = ''): Generator<Place> {
  for (let at = 0; at < elements.length; at += 1) {
    const el = elements[at]!;
    if (rows.has(el)) continue;
    yield { el, among: elements, at, under };
    yield* outsideRows(kids(el), rows, el.name ?? under);
  }
}
/** The words of the rows that turn the tabs a file names outside its list, each with the element before it (its cap). */
function turnsOf(elements: LayoutElement[]): { key: string; cap: LayoutElement | null; under: string }[] {
  const rows = new Set(rowsOn(elements).map((r) => r.row));
  return [...outsideRows(elements, rows)]
    .filter((p) => TURN_KEYS.includes(p.el.text_key ?? ''))
    .map((p) => ({ key: p.el.text_key!, cap: p.among[p.at - 1] ?? null, under: p.under }));
}
/** The elements a named element of a file holds, in order; none where the file has no such element. */
function heldBy(elements: LayoutElement[], name: string): LayoutElement[] {
  const rows = new Set(rowsOn(elements).map((r) => r.row));
  return kids([...outsideRows(elements, rows)].find((p) => p.el.name === name)?.el ?? {} as LayoutElement);
}
/** A file bound as the road binds it: a copy of its elements, the view it shows with the word of the tabs given, its siblings at hand. */
function bound(of: Carried, tabs: boolean | undefined): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  const sibling = (moment: string): LayoutFile | null => FILES.find((c) => c.moment === moment && c.family === of.family && c.size === of.size)?.file ?? null;
  const view: RemapView = { ...viewOn(of.file.elements), ...(tabs === undefined ? {} : { tabs }) };
  bind(elements, { screen: screens[0], state: null, ui: freshRunUi(), file: { ...of.file, elements }, sibling, view } as BindContext);
  return elements;
}
/** The files that name a row that turns the tabs outside their list, by the moment their names tell. */
const LEGENDS = FILES.filter((c) => turnsOf(c.file.elements).length > 0);
const MOMENTS = [...new Set(LEGENDS.map((c) => c.moment))].sort();

describe('the carried files of Remap keys, bound: the legend names the turns of the tabs where the tabs are due, and nowhere else (l.309)', () => {
  it('there are files whose legend names both rows that turn the tabs, each with a cap before its word', () => {
    expect(MOMENTS.length).toBeGreaterThan(0);
    for (const c of LEGENDS) {
      const turns = turnsOf(c.file.elements);
      expect(turns.map((t) => t.key).sort(), `${c.name}: the turns its legend names`).toEqual([...TURN_KEYS].sort());
      for (const t of turns) {
        expect(t.cap, `${c.name}: the element before ${t.key}`).not.toBeNull();
        expect(t.cap!.text_key, `${c.name}: the element before ${t.key} is a cap, no word of the text`).toBeUndefined();
        expect((t.cap!.text ?? '').trim(), `${c.name}: the cap before ${t.key} bears a button`).not.toBe('');
      }
    }
  }, TEST_MS);

  for (const moment of MOMENTS) {
    const files = LEGENDS.filter((c) => c.moment === moment);

    it(`${moment}: with the tabs due, and where the app did not say, the legend names the turns as the file does`, () => {
      for (const c of files) for (const tabs of [true, undefined]) {
        const at = `${c.name}, tabs ${String(tabs)}`;
        const was = turnsOf(c.file.elements), now = turnsOf(bound(c, tabs));
        expect(now.map((t) => [t.under, t.key, t.cap?.box]), `${at}: the turns the legend names, each with its cap's place`).toEqual(was.map((t) => [t.under, t.key, t.cap?.box]));
      }
    }, TEST_MS);

    it(`${moment}: with the tabs not due, the two words are out of the legend and their caps with them; the rest stands where it stood`, () => {
      for (const c of files) {
        const due = bound(c, true), out = bound(c, false);
        expect(turnsOf(out).map((t) => `${t.under}: ${t.key}`), `${c.name}: the turns the legend names with no tab on the view`).toEqual([]);
        for (const under of new Set(turnsOf(due).map((t) => t.under))) {
          const held = heldBy(due, under);
          const gone = new Set(held.flatMap((el, i) => (TURN_KEYS.includes(el.text_key ?? '') ? [i - 1, i] : [])));
          expect(heldBy(out, under), `${c.name}: what "${under}" holds with no tab on the view (the file's, less each turn's word and the cap before it; nothing moved)`).toEqual(held.filter((_, i) => !gone.has(i)));
        }
        // The rows of the list are no legend: they keep their names, and the two that turn the tabs are among them still.
        expect(rowsOn(out).map((r) => r.action), `${c.name}: the rows of the list`).toEqual(rowsOn(due).map((r) => r.action));
        for (const action of TURNS) expect(rowsOn(out).map((r) => r.action), `${c.name}: the rows of the list`).toContain(action);
      }
    }, TEST_MS);
  }
});
