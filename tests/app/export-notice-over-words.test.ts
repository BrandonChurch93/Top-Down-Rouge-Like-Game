// Row O2999 (owner: the second screens' helper), on the DRIVEN core: the notice of EXPORT SAVE CODE and the words
// it lies on. The helper's own test (tests/ui/binders/g2-tip-clear.test.ts, on his head) judges the binder's files;
// this one walks the road a player walks (Title, Settings, the Save tab, EXPORT SAVE CODE) and judges what the page
// composes, so it stands red on main and turns on his cure.
//
// THE FAULT, measured on main caf5e0f3's driven page by floor reader 6 (Dec 11, 2026, 4:35 AM MT): after EXPORT
// SAVE CODE the notice's plate (`menu.save.export_done`, "Save code copied.") lies over the line
// `menu.settings.save_scope` in all four windows at Text 125 and 150, and on the sideways phone there over letters
// of `menu.settings.save_version` too (STATED by the keeper; at Text 100 see the note at the OWED test). The lead's finding of Dec 10, 2026, 11:40 PM MT (STATED by the
// owner, the head of his src/ui/binders/g2/tip-clear.ts): "the notice Save code copied lies over the line under the
// save status in every after pane, words over words".
//
// THE PLAN'S OWN LINES, both held here, each by its own test, so that a ruling keeps one without the other:
//   game-plan/rulings/LR511.md l.155, (m): "For every tip: it never lies on a control other than the one it speaks
//     of, nor on that control's own words; it may lie on words that are no control." and l.195, (az): "`Save code
//     copied.` is held to (m)'s rule for every tip". These are the CONTROLS below: they pass on main.
//   game-plan/rulings/LR508.md l.21, (g): the notice "keeps no room of its own: it shows in the `tooltip` part over
//     Export"; game-plan/PACKS.md l.183; game-plan/GAME-PLAN-text.md l.383 (`menu.save.export_done`, "After Export").
//   The row's clause, LATER than LR511 and not in a ruling's file I could read: the plate hides no letter of a word
//     drawn under it. (m) ALLOWS a tip on words that are no control; it does not ask for it. This is the OWED test.
//
// WHERE THE PLATE COMES FROM: the carried layouts themselves, src/ui/layouts/settings/save_export_done_<family>
// [_t125|_t150].json, the element "tip over export" laid over "Save status scope". No line of those files is ours
// to change; the cure is the binder's (the owner's: the lines the plate crosses are not drawn while it stands).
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
/** A line the table of widths calls full may stand a pixel over its room by the rounding of its sums: a unit of the screen, not of the game. */
const ONE_PX = 1;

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

/** Every word drawn before the plate whose ink the plate lies on: the word, the plate's box, the part of the ink it hides. */
function hidden(core: Core, scale: number): string[] {
  const now = composed(core);
  const plate = plateOf(now)!;
  const styles = stylesOf(core, scale);
  const out: string[] = [];
  now.items.slice(0, plate.at).forEach((item) => {
    if (item.kind !== 'text' || item.text === '') return;
    if (meet(plate.rect, item.rect) === null) return;
    const style = styles.find((s) => s.like.test(item.text))?.style;
    if (style === undefined) { out.push(`"${item.text}" (no style found for it in the carried layout: its ink is not measured)`); return; }
    for (const ink of inkOf(item, style)) {
      const over = meet(plate.rect, ink);
      if (over !== null) out.push(`"${item.text}": plate ${said(plate.rect)} over its ink ${said(ink)} by ${Math.round(over.width)} x ${Math.round(over.height)}`);
    }
  });
  return out;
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

      it('CONTROL: the measure has what it needs: the lines under the save status stand before EXPORT SAVE CODE, each with a style and a width for every letter', async () => {
        for (const scale of textScales()) {
          const core = await onSaveTab(window, scale);
          const styles = stylesOf(core, scale);
          const texts = composed(core).items.filter((item): item is TextItem => item.kind === 'text');
          for (const key of ['menu.settings.save_scope', 'menu.settings.save_version']) {
            const like = styles.find((s) => s.like.test(words(key).replace(/\{\w+\}/g, '0')));
            expect(like, `Text ${pctOf(scale)}: ${key} is in the carried layout`).toBeDefined();
            const drawn = texts.find((item) => like!.like.test(item.text));
            expect(drawn, `Text ${pctOf(scale)}: ${key} is drawn`).toBeDefined();
            expect(unknownChars(drawn!.text, like!.style), `Text ${pctOf(scale)}: ${key}`).toEqual([]);
            expect(inkOf(drawn!, like!.style).every((ink) => ink.width > 0 && ink.width <= drawn!.rect.width + ONE_PX), `Text ${pctOf(scale)}: ${key} has ink within its room`).toBe(true);
          }
        }
      }, READS_CARRIED_FILES_MS);

      // RED ON MAIN caf5e0f3 (MEASURED Dec 11, 2026): the line `menu.settings.save_scope` in every window at every
      // Text size but ONE, the sideways phone at Text 100, where the plate stands between the two lines and hides no
      // letter (that window is red by Text 125 and 150). Beside it: the foot of the save status' value on the
      // computer and the iPad at Text 100; the end of `menu.settings.save_version` on the upright phone at Text 100
      // and on the sideways phone at Text 125 and 150; the end of the save status' label on the sideways phone at
      // Text 125. GREEN on the owner's b4c9fb49 (MEASURED).
      // Its row stands in tests/tools/skips.list.ts; with the cure this `it.fails` turns to `it` and the row goes.
      it.fails(`OWED (O2999): in the window ${window} the plate hides no letter of a word drawn under it, at every Text size`, async () => {
        const out: string[] = [];
        for (const scale of textScales()) for (const line of hidden(await afterExport(window, scale), scale)) out.push(`Text ${pctOf(scale)}: ${line}`);
        expect(out).toEqual([]);
      }, READS_CARRIED_FILES_MS);
    });
  }
});
