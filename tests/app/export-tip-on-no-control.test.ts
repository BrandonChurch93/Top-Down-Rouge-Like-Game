// THE TIP `Save code copied.` LIES ON NO CONTROL BUT EXPORT, AND NOT ON EXPORT'S WORDS (row O2773: "whether it
// may cover the status words above it; no test holds it").
//
// THE PLAN: game-plan/rulings/LR508.md l.21 (g): "`Save code copied.` (`menu.save.export_done`) keeps no room
// of its own: it shows in the `tooltip` part over Export after the code is copied, and a tap or 3 seconds put
// it away"; game-plan/rulings/LR511.md l.155 (m): "For every tip: it never lies on a control other than the one
// it speaks of, nor on that control's own words; it may lie on words that are no control"; l.195 (az): "`Save
// code copied.` is held to (m)'s rule for every tip: on no control but its own, and not on its own control's
// words".
// So the row's question is answered by the plan: the tip MAY lie on the words of the save's status, which are no
// control. What the plan forbids is asked here, in the four windows at the three Text sizes, on the screen as
// the app composes it after an Export whose copy the page made:
//  - at the list's top, where the press of Export leaves it (src/app/game.ts: "A list begins at its top on
//    every screen moment"), no part of the tip (its plate, its pointer, its words) meets a control other than
//    Export, and none meets Export's own words;
//  - the same WHEREVER THE LIST STANDS, where the Save group's rows are a list that moves: the tip is no row of
//    the list and stays, and nothing on main puts it away but the group's own tab (tests/app/no-dead-control
//    .test.ts: Export "is pressed again and the line stays"), so a player moves the rows under it.
// EXPORT'S WORDS are asked at their least: as wide as the widths' table measures them at the size they are
// drawn, as high as that size and no line's lead more, standing in their button as the item says (`align`,
// `valign`). A tip that meets that box lies on the letters.
//
// RED AT ITS MAKING, on main caf5e0f3 (the second line above, in one form): a FAILING TEST, tests alone, no
// file of src. The control at the foot says the second line is not the first over again: a list moves.
// MENDED Dec 11 for row O2943 (the same file, laid over main 567ee9a4): Export's words are found by the box they
// share with their button and asked as far as the button is drawn, so the question is asked where a list's
// window cuts the button (see `exportWords`). Red on main 567ee9a4 in one form, and over the app's builder's
// 09993de1 in four, where the line `No saved run.` makes the Save group a list that moves in more forms.
// NOT MEASURED HERE: the built page (what a drag or a wheel does to the list with the tip standing is read in
// src/app/game.ts, not ridden); the 3 seconds and the tap of LR508 (g).
// No number of the game is typed: the windows are the showcase's, the sizes the window rule's, every box the
// composer's own.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { EARNED } from '../../src/ui/binders/main_menu';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed, Item } from '../../src/ui/compose';
import type { LayoutElement } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { textScales } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, layoutFile, SEED, toDefeat, windowOf } from './helpers';

const EXPORT = 'menu.settings.export';
const EXPORT_DONE = 'menu.save.export_done';
const SETTINGS_GEAR = 'settings';
/** The parts of the kit a tip is drawn with: its plate and its pointer. */
const TIP_PART = /^tooltip(\.|$)/;
/** The places of a list asked, as shares of the way it can move: its top, its foot and three between. */
const PLACES = [0, 1 / 4, 1 / 2, 3 / 4, 1] as const;

const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
type Text = Extract<Item, { kind: 'text' }>;
const isText = (item: Item): item is Text => item.kind === 'text';

/** A store that holds a profile that has ridden once and ended its ride, with Main's earned doors (as tests/app/no-dead-control.test.ts makes one). */
async function profile(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, saves });
  core.act('menu.title.ride');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  toDefeat(core);
  expect(core.state()!.run.end).not.toBeNull();
  await saves.changeAccount((draft) => { Object.assign(draft, { doors: [...EARNED] }); });
  await saves.retry();
  return map;
}

/** A page that saves, on a copy of the store, in a window at a Text size: the Settings' Save group after an Export whose copy the page made. */
async function exported(kept: Map<string, string>, window: string, scale: number): Promise<Core> {
  const saves = createSaves({ door: memoryDoor(new Map(kept)) });
  await saves.open();
  await saves.retry();
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  core.setTextSize(pctOf(scale));
  core.act('menu.title.main_menu');
  expect(core.act(SETTINGS_GEAR), 'the gear opens the Settings').toBe('screen');
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) { if (composed(core).controls.some((c) => c.id === EXPORT)) break; core.act(tab); }
  expect(composed(core).controls.some((c) => c.id === EXPORT && c.enabled), 'the group that holds Export, live').toBe(true);
  const group = core.screen().moment;
  core.onExport = () => core.exported(true);
  expect(core.act(EXPORT), 'the press of Export').toBe('screen');
  expect(core.screen().id).toBe('settings');
  expect(core.screen().moment, 'a copy made shows another moment of the group').not.toBe(group);
  return core;
}

/** The screen with every list of it moved a share of its way. */
function at(core: Core, share: number): Composed {
  const top = composed(core);
  return top.scrolls.length === 0 ? top : composed(core, Object.fromEntries(top.scrolls.map((list) => [list.name, list.over * share])));
}
/** The parts of the tip as they are drawn: its words, its plate, its pointer. */
function tipOf(now: Composed): { name: string; rect: Rect }[] {
  const said = now.items.filter(isText).filter((item) => item.text === words(EXPORT_DONE)).map((item) => ({ name: 'the tip\'s words', rect: item.rect }));
  const drawn = now.items.filter((item) => item.kind !== 'text' && item.piece !== undefined && TIP_PART.test(item.piece.part)).map((item) => ({ name: `the tip's ${(item as { piece: { part: string } }).piece.part}`, rect: item.rect }));
  return [...said, ...drawn];
}
/** The element of the carried file that says Export's words: its style is the words' measure. */
function exportElement(core: Core, scale: number): LayoutElement {
  const screen = core.screen();
  const found: LayoutElement[] = [];
  const walk = (elements: LayoutElement[]): void => { for (const el of elements) { if (el.text_key === EXPORT) found.push(el); walk(el.children ?? []); } };
  walk(layoutFile(screen.id, screen.moment ?? screen.id, core.layout().family, scale).elements);
  expect(found.length, 'one element of the carried file says Export\'s words').toBe(1);
  return found[0]!;
}
/**
 * Export's words at their least: the table's width of them at the size drawn, that size high, standing in their box as the item says;
 * and of that box what is SEEN, the part inside the button as it is drawn (a list's window cuts a button at its edge, and the words
 * with it). MENDED over the app's builder's 09993de1, where the line `No saved run.` puts Export half under the list's foot at the
 * list's top on the sideways phone at the largest Text size: the words' item is the button's whole box and the button drawn is the
 * part the window leaves, so the item is found by the box it shares with the button, not by lying inside what is left of it.
 */
function exportWords(now: Composed, el: LayoutElement): Rect {
  const button = now.controls.find((c) => c.id === EXPORT)!;
  const said = now.items.filter(isText).filter((item) => item.text === words(EXPORT) && item.rect.x === button.drawn.x && item.rect.width === button.drawn.width && meets(item.rect, button.drawn));
  expect(said.length, 'Export\'s words are drawn once, in its button').toBe(1);
  const item = said[0]!;
  expect(item.lines, 'Export\'s words stand on one line').toBe(1);
  const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  expect(measure, 'the widths\' table knows the style of Export\'s words').not.toBeNull();
  const width = Math.min(measure!(item.text, item.sizePx), item.rect.width), height = Math.min(item.sizePx, item.rect.height);
  const x = item.align === 'left' ? item.rect.x : item.align === 'right' ? item.rect.x + item.rect.width - width : item.rect.x + (item.rect.width - width) / 2;
  const y = item.valign === 'top' ? item.rect.y : item.valign === 'bottom' ? item.rect.y + item.rect.height - height : item.rect.y + (item.rect.height - height) / 2;
  const left = Math.max(x, button.drawn.x), top = Math.max(y, button.drawn.y);
  const right = Math.min(x + width, button.drawn.x + button.drawn.width), foot = Math.min(y + height, button.drawn.y + button.drawn.height);
  return { x: left, y: top, width: Math.max(0, right - left), height: Math.max(0, foot - top) };
}
/** What the plan forbids, as it stands on the screen: each part of the tip on a control other than Export, and on Export's own words. */
function forbidden(now: Composed, el: LayoutElement): string[] {
  const tip = tipOf(now);
  const ownWords = exportWords(now, el);
  const out: string[] = [];
  for (const part of tip) {
    for (const control of now.controls) if (control.id !== EXPORT && meets(part.rect, control.drawn)) out.push(`${part.name} on the control ${control.id}`);
    if (ownWords.width > 0 && ownWords.height > 0 && meets(part.rect, ownWords)) out.push(`${part.name} on Export's own words`);
  }
  return out;
}

describe('the tip `Save code copied.` lies on no control but Export and not on Export\'s words (LR508 l.21 (g); LR511 l.155 (m), l.195 (az); rows O2773, O2943)', () => {
  let kept: Map<string, string>;
  beforeAll(async () => { await widths(); kept = await profile(); }, READS_FILES_MS + RIDES_LOOP_MS);

  for (const window of WINDOWS) {
    for (const scale of textScales()) {
      const form = `${window}, Text size ${pctOf(scale)}`;

      it(`${form}, at the list's top: THE CONTROL, the tip is drawn whole (its words once, its plate, its pointer); and no part of it meets a control other than Export nor Export's own words`, async () => {
        const core = await exported(kept, window, scale);
        const now = at(core, 0);
        const tip = tipOf(now);
        expect(tip.filter((part) => part.name === 'the tip\'s words').length, 'the line is drawn once').toBe(1);
        expect(tip.length, 'a plate or a pointer is drawn with the line').toBeGreaterThan(1);
        expect(forbidden(now, exportElement(core, scale))).toEqual([]);
      });

      it(`${form}, wherever the list stands: no part of the tip meets a control other than Export nor Export's own words`, async () => {
        const core = await exported(kept, window, scale);
        const el = exportElement(core, scale);
        const found = PLACES.flatMap((share) => forbidden(at(core, share), el).map((line) => `the list ${share} of its way: ${line}`));
        expect(found).toEqual([]);
      });
    }
  }

  // TURNED with the cure of the row O2943 (the app builder, by floor reader 3's yes of Dec 11, 2026, 1:55 PM MT):
  // the tip now rides with its list (src/ui/compose.ts `tipRides`), so it no longer stays while Export moves;
  // this control still shows the forms scroll, and that the tip is laid anew where the list stands elsewhere.
  it('THE CONTROL: in one form at least the Save group\'s rows are a list that moves, and Export moves with it and the tip is laid anew', async () => {
    const moved: string[] = [];
    for (const window of WINDOWS) {
      for (const scale of textScales()) {
        const core = await exported(kept, window, scale);
        const top = at(core, 0), foot = at(core, 1);
        if (top.scrolls.every((list) => !(list.over > 0))) continue;
        const place = (now: Composed): number => now.controls.find((c) => c.id === EXPORT)!.drawn.y;
        if (place(top) !== place(foot) && JSON.stringify(tipOf(top)) !== JSON.stringify(tipOf(foot))) moved.push(`${window}, Text size ${pctOf(scale)}`);
      }
    }
    expect(moved.length, 'the forms whose list moves, and the tip with it').toBeGreaterThan(0);
  }, RIDES_LOOP_MS * WINDOWS.length);
});
