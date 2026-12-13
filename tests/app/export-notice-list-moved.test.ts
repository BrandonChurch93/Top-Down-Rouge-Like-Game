// Row O3106 (the keeper's, dealt Dec 11, 2026, 5:44 AM MT; the owner of the cure not yet named), on the DRIVEN core:
// the notice of EXPORT SAVE CODE while the list under it is moved.
//
// THE FAULT. After EXPORT SAVE CODE the tip `Save code copied.` stands over the button until the next press. The
// tip is no part of the button's list: it is an element of the screen's own (src/ui/layouts/settings/
// save_export_done_<family>[_t125|_t150].json, "tip over export", beside the list "save rows"). Where the list is
// longer than its window a drag or a wheel moves it, and the tip stays where it was laid, so the button's words
// ride up under the plate: on the sideways phone at Text 150 `EXPORT SAVE CODE` goes under `Save code copied.`.
//
// THE PLAN'S LINES HELD HERE: game-plan/rulings/LR511.md l.155, (m): "For every tip: it never lies on a control
// other than the one it speaks of, nor on that control's own words; it may lie on words that are no control." and
// l.195, (az): "`Save code copied.` is held to (m)'s rule for every tip".
//
// WHERE IT COMES FROM (READ on main 567ee9a4, not run): a drag and a wheel change the list's place alone
// (src/app/game.ts l.1196 `scrollBy`; l.1933, l.1934 the drag; l.1951 the wheel), the picture is composed with that
// place (l.1157, `scroll: scrollAt`), and nothing there ends the moment `save_export_done`.
//
// WHAT IS JUDGED: the picture the composer gives for the driven core with the list stood at a place, as the page
// hands it one (tests/app/helpers.ts `composed(core, scroll)`). THE PAGE ITSELF IS NOT DRIVEN HERE: no finger and
// no wheel. A cure that keeps the tip with its button, or lays it clear at every place, turns the OWED test; a cure
// that ends the moment in the page when the list moves leaves this picture as it is, and then this file is to be
// written anew against the page.
//
// HOW A WORD'S INK IS FOUND: as tests/app/export-notice-over-words.test.ts finds it (floor reader 8's): the word's
// own lines, broken in its room and measured by the plan's widths (tests/ui/fit/measure.ts), one em high, set by the
// word's own `align` and `valign`; here cut to the list's window, since a letter outside it is not drawn.
//
// MEASURED on main 567ee9a4 (Dec 11, 2026): red on the sideways phone at Text 150 alone; the other three windows
// and the other Text sizes hold. Its row stood in tests/tools/skips.list.ts.
// MEASURED on the screens' line joined with main (5ba1fedb, Dec 11, 2026, 11:03 PM MT), the rig asking both ways a
// save stands: the walk finds NO fault on the sideways phone at any Text size, with no ride kept and with a ride
// kept. The fault of main stood on a page the app no longer shows: a save with no ride on the form composed for a
// save with its ride (row O2812 gives such a save its own forms). So the `it.fails` is turned to `it` and its row
// is taken out, by the tools builder's yes of 11:03 PM. NOT MEASURED: the page under a trouble's banner, which
// this rig never brings.
//
// No number of the game is typed here: windows, Text sizes, keys, sizes and the lists' reaches come from the data
// and the composed page.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { saveForm } from '../../src/ui/binders/g2/save-forms';
import { RIDE } from '../../src/ui/binders/title';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed, Item } from '../../src/ui/compose';
import { layoutMoments } from '../../src/ui/layouts';
import { SCOPE_MOMENT } from '../../src/ui/save-status-row';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { everyElement } from '../ui/fit/walk';
import { unknownChars, wrap } from '../ui/fit/measure';
import { composed, layoutFile, makeCore, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';

/** Each test reads carried layouts and the table of widths, and composes the screen once a pixel of a list's reach: two minutes, named. */
const WALKS_A_LIST_MS = 120_000;
/** The step of a list's walk: a pixel of the screen, the least a finger moves it by. A unit of the screen, not of the game. */
const ONE_PX = 1;
/** A middle lies half way: geometry, not a number of the game. */
const HALF = 2;
/** Of the faults found, how many a red test tells. */
const TOLD = 6;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The family whose after pane is red on main (its name as the layouts' files bear it). */
const RED_FAMILY = 'sideways_phone';
const RED = WINDOWS.filter((name) => makeCore(name).layout().family === RED_FAMILY);
const HOLD = WINDOWS.filter((name) => !RED.includes(name));
const EXPORT = 'menu.settings.export';
const NOTICE = 'menu.save.export_done';
const PLATE = 'tooltip';
const SCREEN = 'settings';
// THE FORMS OF THE SAVE GROUP ARE NAMED BY THE FILES THAT NAME THEM FOR THE APP, AND BOTH WAYS A SAVE STANDS ARE
// ASKED (Dec 11, 2026, the join of the screens' line with main). Until then this rig opened a new save, never
// ridden, and typed the two forms of a save with its ride kept (`group_save`, `save_export_done`). Since row O2812
// the app shows a save with no ride kept the forms that hold the line of no ride (src/ui/binders/g2/save-forms.ts;
// game-plan/SCREENS-menus.md l.544), before the code is copied and after, so every clause fell at the rig's own
// line "the Save tab stands" (MEASURED on 5ba1fedb: 20 failed in the two files of this notice). Now each clause is
// asked of a save with NO RIDE KEPT and of one with A RIDE KEPT (begun, paused, saved and left, the way of
// tests/app/save-form-call.test.ts `page`), each on the forms the app itself names for it. What each clause asks
// of the plate is unchanged.
const WAYS = [false, true] as const;
const told = (kept: boolean): string => (kept ? 'a ride kept' : 'no ride kept');
const cases = (): { scale: number; kept: boolean }[] => textScales().flatMap((scale) => WAYS.map((kept) => ({ scale, kept })));
const held = (core: Core): string[] => layoutMoments(core.layout().family).filter((m) => m.startsWith(`${SCREEN}/`)).map((m) => m.slice(SCREEN.length + 1));
/** The Save group before the code is copied: with a ride kept the plain group as composed for a page that saves (src/ui/save-status-row.ts), with none the form of no ride. */
const before = (core: Core, kept: boolean): string | null => (kept ? SCOPE_MOMENT.browser : saveForm({ kept, copied: false }, held(core)));
/** The Save group with the tip of the code copied. */
const after = (core: Core, kept: boolean): string | null => saveForm({ kept, copied: true }, held(core));
/** The steps that keep a ride: Pause's way out with the ride saved. */
const LEAVE = 'run.pause.leave', SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
async function keepRide(core: Core, saves: ReturnType<typeof createSaves>): Promise<void> {
  await saves.retry();
  expect(core.act(RIDE), 'Ride is taken').toBe('screen');
  core.step();
  core.act('pause');
  core.step();
  await saves.retry();
  core.act(LEAVE);
  core.step();
  expect(core.act(SAVE_AND_LEAVE), 'Save and leave takes the press').not.toBe('none');
  await saves.retry();
  core.step();
  expect(core.state(), 'the ride is left').toBeNull();
  expect(saves.hasRun(), 'the ride is kept').toBe(true);
}

type TextItem = Extract<Item, { kind: 'text' }>;
type Control = Composed['controls'][number];
interface Box { x: number; y: number; width: number; height: number }
const meet = (a: Box, b: Box): Box | null => {
  const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y);
  const width = Math.min(a.x + a.width, b.x + b.width) - x, height = Math.min(a.y + a.height, b.y + b.height) - y;
  return width > 0 && height > 0 ? { x, y, width, height } : null;
};
const said = (b: Box): string => [b.x, b.y, b.width, b.height].map((n) => Math.round(n)).join(',');

/** The core on the Save tab of Settings, as a player comes there, at one Text size, EXPORT SAVE CODE pressed and the code copied. */
async function afterExport(window: string, scale: number, kept: boolean): Promise<Core> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  core.store.setSetting('text_size_pct', pctOf(scale));
  if (kept) await keepRide(core, saves);
  core.act('menu.title.main_menu');
  expect(core.act(SCREEN), 'Settings opens').toBe('screen');
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(`${core.screen().id}/${core.screen().moment}`, `${told(kept)}: the Save tab stands`).toBe(`${SCREEN}/${String(before(core, kept))}`);
  core.onExport = () => core.exported(true);
  expect(core.act(EXPORT), 'EXPORT SAVE CODE is taken').toBe('screen');
  expect(`${core.screen().id}/${core.screen().moment}`, `${told(kept)}: the after pane stands`).toBe(`${SCREEN}/${String(after(core, kept))}`);
  return core;
}

/** The style of EXPORT SAVE CODE's words in the screen's carried layout. */
function styleOfExport(core: Core, scale: number): string | undefined {
  const file = layoutFile(core.screen().id, core.screen().moment ?? core.screen().id, core.layout().family, scale);
  for (const { el } of everyElement(file)) if (el.text_key === EXPORT && el.style !== undefined) return el.style;
  return undefined;
}

/** The ink of a composed word: its lines, each as wide as its letters and one em high, set as the word is set. */
function inkOf(item: TextItem, style: string): Box[] {
  const lines = wrap(item.text, style, item.sizePx, item.rect.width);
  const row = item.lineHeight * item.sizePx;
  const all = row * lines.length;
  const top = item.valign === 'top' ? item.rect.y : item.valign === 'bottom' ? item.rect.y + item.rect.height - all : item.rect.y + (item.rect.height - all) / HALF;
  return lines.map(({ width }, i) => ({
    x: item.align === 'left' ? item.rect.x : item.align === 'right' ? item.rect.x + item.rect.width - width : item.rect.x + (item.rect.width - width) / HALF,
    y: top + row * i + (row - item.sizePx) / HALF,
    width,
    height: item.sizePx,
  }));
}
/** A box of a control, or of a word of it, as far as it is seen: one of a list is cut to its list's window. */
function seen(now: Composed, c: Control, box: Box): Box | null {
  const window = c.list === undefined ? undefined : now.scrolls.find((sc) => sc.name === c.list)?.rect;
  return window === undefined ? box : meet(box, window);
}

interface Read { plate: Box | null; own: Control | null; label: TextItem | null; onOthers: string[]; onOwnWords: string[] }
/** What one picture says of (m)'s two clauses: the controls other than Export the plate lies on, and the ink of Export's words under it. */
function read(now: Composed, style: string | undefined): Read {
  const plate = now.items.find((item) => item.kind !== 'text' && item.piece?.part === PLATE)?.rect ?? null;
  const own = now.controls.find((c) => c.id === EXPORT) ?? null;
  if (plate === null || own === null) return { plate, own, label: null, onOthers: [], onOwnWords: [] };
  const onOthers = now.controls.filter((c) => c.id !== EXPORT).flatMap((c) => {
    const drawn = seen(now, c, c.drawn), hit = seen(now, c, c.hit);
    return (drawn !== null && meet(plate, drawn) !== null) || (hit !== null && meet(plate, hit) !== null) ? [`${c.id} drawn ${said(c.drawn)} hit ${said(c.hit)}`] : [];
  });
  const label = now.items.find((item): item is TextItem => item.kind === 'text' && item.text === words(EXPORT) && meet(item.rect, own.drawn) !== null) ?? null;
  const onOwnWords = label === null || style === undefined ? [] : inkOf(label, style).flatMap((ink) => {
    const shown = seen(now, own, ink);
    const over = shown === null ? null : meet(plate, shown);
    return over === null ? [] : [`its ink ${said(shown!)} by ${Math.round(over.width)} x ${Math.round(over.height)}`];
  });
  return { plate, own, label, onOthers, onOwnWords };
}

/** Every place a list of the picture can stand at, a pixel apart, from its top to its foot; none where no list moves. */
function places(now: Composed): { list: string; at: number }[] {
  const out: { list: string; at: number }[] = [];
  for (const sc of now.scrolls) {
    if (sc.axis !== undefined || !(sc.over > 0)) continue;
    expect(Number.isFinite(sc.over), `the reach of ${sc.name}`).toBe(true);
    for (let at = 0; at < sc.over; at += ONE_PX) out.push({ list: sc.name, at });
    out.push({ list: sc.name, at: sc.over });
  }
  return out;
}

/** In one window, at every Text size and every place of every list that moves: what breaks a clause of (m). */
async function faults(window: string, clause: (r: Read) => string[]): Promise<{ faults: string[]; places: number }> {
  const out: string[] = [];
  let walked = 0;
  for (const { scale, kept } of cases()) {
    const core = await afterExport(window, scale, kept);
    const style = styleOfExport(core, scale);
    for (const { list, at } of places(composed(core))) {
      walked += 1;
      const r = read(composed(core, { [list]: at }), style);
      if (r.plate === null) continue;
      for (const line of clause(r)) out.push(`${told(kept)}, Text ${pctOf(scale)}, ${list} moved ${Math.round(at)} px: plate ${said(r.plate)} over ${line}`);
    }
  }
  return { faults: out, places: walked };
}

describe('O3106: the notice of EXPORT SAVE CODE while its list is moved, on the driven core', () => {
  for (const window of WINDOWS) {
    it(`CONTROL: in the window ${window}, the list at its top, the plate stands after EXPORT SAVE CODE, the button's words are found with a width for every letter, and the plate lies on none of them, at every Text size`, async () => {
      for (const { scale, kept } of cases()) {
        const core = await afterExport(window, scale, kept);
        const style = styleOfExport(core, scale);
        const now = composed(core);
        const r = read(now, style);
        expect(r.plate, `${told(kept)}, Text ${pctOf(scale)}: the plate`).not.toBeNull();
        expect(now.items.some((item) => item.kind === 'text' && item.text === words(NOTICE)), `${told(kept)}, Text ${pctOf(scale)}: the notice's words`).toBe(true);
        expect(r.label, `${told(kept)}, Text ${pctOf(scale)}: the words of EXPORT SAVE CODE are drawn on their button`).not.toBeNull();
        expect(style, `${told(kept)}, Text ${pctOf(scale)}: the style of EXPORT SAVE CODE`).toBeDefined();
        expect(unknownChars(r.label!.text, style!), `${told(kept)}, Text ${pctOf(scale)}: every letter has a width`).toEqual([]);
        expect(inkOf(r.label!, style!).length, `${told(kept)}, Text ${pctOf(scale)}: the words have ink`).toBeGreaterThan(0);
        expect(r.onOwnWords, `${told(kept)}, Text ${pctOf(scale)}: plate ${said(r.plate!)}`).toEqual([]);
        expect(r.onOthers, `${told(kept)}, Text ${pctOf(scale)}: plate ${said(r.plate!)}`).toEqual([]);
      }
    }, WALKS_A_LIST_MS);

    it(`KEPT (LR511 (m), its first clause): in the window ${window}, wherever a list is moved to, the plate lies on no control but EXPORT SAVE CODE, at every Text size`, async () => {
      const found = await faults(window, (r) => r.onOthers);
      expect(found.faults.slice(0, TOLD), `${found.faults.length} faults at ${found.places} places`).toEqual([]);
    }, WALKS_A_LIST_MS);
  }

  for (const window of HOLD) {
    it(`KEPT (LR511 (m), its second clause): in the window ${window}, wherever a list is moved to, the plate lies on no ink of EXPORT SAVE CODE's own words, at every Text size`, async () => {
      const found = await faults(window, (r) => r.onOwnWords);
      expect(found.faults.slice(0, TOLD), `${found.faults.length} faults at ${found.places} places`).toEqual([]);
    }, WALKS_A_LIST_MS);
  }

  for (const window of RED) {
    it(`CONTROL: the ground of the fault stands: in the window ${window} a list of the after pane moves under the tip at some Text size, and the button's words are found at every place of it`, async () => {
      let walked = 0;
      for (const { scale, kept } of cases()) {
        const core = await afterExport(window, scale, kept);
        const style = styleOfExport(core, scale);
        for (const { list, at } of places(composed(core))) {
          walked += 1;
          const r = read(composed(core, { [list]: at }), style);
          expect(r.plate, `${told(kept)}, Text ${pctOf(scale)}, ${list} moved ${Math.round(at)} px: the plate`).not.toBeNull();
          expect(r.label, `${told(kept)}, Text ${pctOf(scale)}, ${list} moved ${Math.round(at)} px: the words of EXPORT SAVE CODE`).not.toBeNull();
        }
      }
      expect(walked).toBeGreaterThan(0);
    }, WALKS_A_LIST_MS);

    // WAS RED ON MAIN 567ee9a4 (MEASURED Dec 11, 2026): at Text 150 the list "save rows" moved and the plate lay on
    // the ink of EXPORT SAVE CODE from a place part way down to the list's foot. On the joined line it holds, both
    // ways a save stands (the head of this file), and is held here from now on.
    it(`HELD SINCE THE JOIN (O3106; LR511 (m), its second clause): in the window ${window}, wherever a list is moved to, the plate lies on no ink of EXPORT SAVE CODE's own words, at every Text size`, async () => {
      const found = await faults(window, (r) => r.onOwnWords);
      expect(found.faults.slice(0, TOLD), `${found.faults.length} faults at ${found.places} places`).toEqual([]);
    }, WALKS_A_LIST_MS);
  }
});
