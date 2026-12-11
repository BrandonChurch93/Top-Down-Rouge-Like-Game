// Row O2999 (owner: the second screens' helper), on the DRIVEN core: the notice of EXPORT SAVE CODE and what its
// plate may lie on. The helper's own test (tests/ui/binders/g2-tip-clear.test.ts, on his head) judges the binder's
// files; this one walks the road a player walks (Title, Settings, the Save tab, EXPORT SAVE CODE) and judges what
// the page composes.
//
// THE PLAN'S LINES HELD HERE:
//   game-plan/rulings/LR511.md l.155, (m): "For every tip: it never lies on a control other than the one it speaks
//     of, nor on that control's own words; it may lie on words that are no control." and l.195, (az): "`Save code
//     copied.` is held to (m)'s rule for every tip".
//   game-plan/rulings/LR508.md l.21, (g): the notice "keeps no room of its own: it shows in the `tooltip` part over
//     Export"; game-plan/PACKS.md l.183; game-plan/GAME-PLAN-text.md l.383 (`menu.save.export_done`, "After Export").
//
// WHAT IS NOT HELD HERE, and why (the lead's ruling of Dec 11, 2026, 5:28 AM MT, STATED by mail): a clause that keeps
// the plate off a line of words that is no control. (m) lets a tip lie on such words, so this file asks nothing of
// them. For the record, MEASURED on main caf5e0f3 before that ruling: the plate lies over the ink of the line
// `menu.settings.save_scope` in every window at every Text size but one (the sideways phone at Text 100, where it
// stands between two lines), and that line is no control. The plate comes from the carried layouts,
// src/ui/layouts/settings/save_export_done_<family>[_t125|_t150].json, the element "tip over export".
//
// HOW A WORD'S INK IS FOUND: a composed word's box is its whole row (as wide as its room), so box against box
// would call a plate over an empty end of a row a fault. The ink is the word's own lines instead, broken in its room
// and measured by the plan's widths (tests/ui/fit/measure.ts, src/ui/face-widths.json), each line set across by the
// word's own `align` and down by its own `valign`, and one em high: the row less its leading.
//
// No number of the game is typed here: windows, Text sizes, keys and sizes come from the data and the composed page.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed, Item } from '../../src/ui/compose';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { everyElement } from '../ui/fit/walk';
import { unknownChars, wrap } from '../ui/fit/measure';
import { composed, layoutFile, SEED, WINDOW_NAMES, windowOf } from './helpers';

/** Each test reads carried layouts and the table of widths: a minute, named. */
const READS_CARRIED_FILES_MS = 60_000;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const EXPORT = 'menu.settings.export';
const NOTICE = 'menu.save.export_done';
const PLATE = 'tooltip';
const SCREEN = 'settings';
const BEFORE = 'group_save';
const AFTER = 'save_export_done';

type TextItem = Extract<Item, { kind: 'text' }>;
interface Box { x: number; y: number; width: number; height: number }
const meet = (a: Box, b: Box): Box | null => {
  const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y);
  const width = Math.min(a.x + a.width, b.x + b.width) - x, height = Math.min(a.y + a.height, b.y + b.height) - y;
  return width > 0 && height > 0 ? { x, y, width, height } : null;
};
const said = (b: Box): string => [b.x, b.y, b.width, b.height].map((n) => Math.round(n)).join(',');

/** The core on the Save tab of Settings, as a player comes there, at one Text size. */
async function onSaveTab(window: string, scale: number): Promise<Core> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  core.store.setSetting('text_size_pct', pctOf(scale));
  core.act('menu.title.main_menu');
  expect(core.act(SCREEN), 'Settings opens').toBe('screen');
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(`${core.screen().id}/${core.screen().moment}`, 'the Save tab stands').toBe(`${SCREEN}/${BEFORE}`);
  return core;
}

/** The same, EXPORT SAVE CODE pressed and the code copied. */
async function afterExport(window: string, scale: number): Promise<Core> {
  const core = await onSaveTab(window, scale);
  core.onExport = () => core.exported(true);
  expect(core.act(EXPORT), 'EXPORT SAVE CODE is taken').toBe('screen');
  expect(`${core.screen().id}/${core.screen().moment}`, 'the after pane stands').toBe(`${SCREEN}/${AFTER}`);
  return core;
}

/** The style of each word of the screen's carried layout, by the words its key gives (a blank stands for any filling). */
function stylesOf(core: Core, scale: number): { like: RegExp; style: string }[] {
  const file = layoutFile(core.screen().id, core.screen().moment ?? core.screen().id, core.layout().family, scale);
  const out: { like: RegExp; style: string }[] = [];
  for (const { el } of everyElement(file)) {
    if (el.text_key === undefined || el.style === undefined) continue;
    const pattern = words(el.text_key).split(/\{\w+\}/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.+');
    out.push({ like: new RegExp(`^${pattern}$`), style: el.style });
  }
  return out;
}

/** The ink of a composed word: its lines, each as wide as its letters and one em high, set as the word is set. */
function inkOf(item: TextItem, style: string): Box[] {
  const lines = wrap(item.text, style, item.sizePx, item.rect.width);
  const row = item.lineHeight * item.sizePx;
  const all = row * lines.length;
  const top = item.valign === 'top' ? item.rect.y : item.valign === 'bottom' ? item.rect.y + item.rect.height - all : item.rect.y + (item.rect.height - all) / 2;
  return lines.map(({ width }, i) => ({
    x: item.align === 'left' ? item.rect.x : item.align === 'right' ? item.rect.x + item.rect.width - width : item.rect.x + (item.rect.width - width) / 2,
    y: top + row * i + (row - item.sizePx) / 2,
    width,
    height: item.sizePx,
  }));
}

/** The notice's plate, and where it stands among the composed items. */
function plateOf(now: Composed): { at: number; rect: Box } | null {
  const at = now.items.findIndex((item) => item.kind !== 'text' && item.piece?.part === PLATE);
  return at < 0 ? null : { at, rect: now.items[at]!.rect };
}

describe('O2999: the notice of EXPORT SAVE CODE, on the driven core', () => {
  for (const window of WINDOWS) {
    describe(`in the window ${window}`, () => {
      it('CONTROL: before EXPORT SAVE CODE no notice stands, and after it the plate and its own words stand, at every Text size', async () => {
        for (const scale of textScales()) {
          const before = composed(await onSaveTab(window, scale));
          expect(plateOf(before), `Text ${pctOf(scale)}: no plate before`).toBeNull();
          expect(before.items.some((item) => item.kind === 'text' && item.text === words(NOTICE)), `Text ${pctOf(scale)}: no notice before`).toBe(false);
          const after = composed(await afterExport(window, scale));
          const plate = plateOf(after);
          expect(plate, `Text ${pctOf(scale)}: the plate after`).not.toBeNull();
          const own = after.items.findIndex((item) => item.kind === 'text' && item.text === words(NOTICE));
          expect(own, `Text ${pctOf(scale)}: the notice's words are drawn over its plate`).toBeGreaterThan(plate!.at);
          expect(meet(plate!.rect, after.items[own]!.rect), `Text ${pctOf(scale)}: the notice's words are on its plate`).not.toBeNull();
        }
      }, READS_CARRIED_FILES_MS);

      it('CONTROL (LR511 (m), (az)): the plate lies on no control but EXPORT SAVE CODE, and not on that control\'s own words, at every Text size', async () => {
        for (const scale of textScales()) {
          const core = await afterExport(window, scale);
          const now = composed(core);
          const plate = plateOf(now)!;
          const on = now.controls.filter((c) => c.id !== EXPORT && meet(plate.rect, c.drawn) !== null).map((c) => `${c.id} ${said(c.drawn)}`);
          expect(on, `Text ${pctOf(scale)}: plate ${said(plate.rect)}`).toEqual([]);
          const label = now.items.find((item): item is TextItem => item.kind === 'text' && item.text === words(EXPORT));
          expect(label, `Text ${pctOf(scale)}: the words of EXPORT SAVE CODE are drawn`).toBeDefined();
          const style = stylesOf(core, scale).find((s) => s.like.test(label!.text))?.style;
          expect(style, `Text ${pctOf(scale)}: the style of EXPORT SAVE CODE`).toBeDefined();
          expect(unknownChars(label!.text, style!), `Text ${pctOf(scale)}: every letter has a width`).toEqual([]);
          expect(inkOf(label!, style!).filter((ink) => meet(plate.rect, ink) !== null).map(said), `Text ${pctOf(scale)}: plate ${said(plate.rect)}`).toEqual([]);
        }
      }, READS_CARRIED_FILES_MS);
    });
  }
});
