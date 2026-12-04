// A word beside an icon is broken by the record's breaker too (the lead's ruling of Dec 4, 2026, 6:22 AM MT;
// G3's ask of 6:56 AM MT): the composer tells the breaker the room the icon and its gap take of the word's
// room (src/ui/line-break.ts `linesTold`, its `taken`), asking the page how wide the icon is drawn
// (ComposeOptions.iconWidth, answered by src/ui/beside.ts `iconWidth` on the kit's register). Before this the
// words beside an icon were told no lines and the canvas wrapped them, a name over two lines among them.
// Every word is a carried layout's own; every width is the register's; no number of the game is typed.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { iconWidth } from '../../src/ui/beside';
import { compose } from '../../src/ui/compose';
import type { ComposeOptions, Item } from '../../src/ui/compose';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { linesTold } from '../../src/ui/line-break';
import { widths } from '../../src/ui/own-words';
import { layoutWindow } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { WINDOW_NAMES, windowOf } from '../app/helpers';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

/** The time limit of a test here, which reads and composes the carried layouts, in ms (the lead's rule of Dec 4, 2026, 1:22 AM MT). Its own, named. */
const COMPOSES_FILES_MS = 240_000;
type Word = Extract<Item, { kind: 'text' }>;
type Hook = NonNullable<ComposeOptions['iconWidth']>;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The window of a file's shape: the reference window whose family is the file's. */
const windowFor = (file: LayoutFile) => WINDOWS.map(windowOf).find((win) => layoutWindow(win).family === file.shape)!;
/** The page's own answer: the painter's sum on the committed register. */
const pages: Hook = (piece, h) => iconWidth(COMMITTED, piece, h);
/** The words of a file that stand beside an icon, composed with a hook or with none. */
function besideIcons(file: LayoutFile, hook?: Hook): Word[] {
  const win = windowFor(file);
  const made = compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, ...(hook === undefined ? {} : { iconWidth: hook }) });
  return made.items.filter((item): item is Word => item.kind === 'text' && item.icon !== undefined);
}
/** An element with an icon and words of its own: its text, its text key or the name of an item of the catalogue. */
const worded = (el: LayoutElement): boolean => el.icon !== undefined && (el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined);
/** Every carried file that holds an element with words and an icon. */
const held = (): { screen: string; name: string; file: LayoutFile }[] =>
  screenFolders().flatMap((screen) => layoutsOf(screen)).filter(({ file }) => everyElement(file).some(({ el }) => worded(el)));
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

describe('a word beside an icon is told its lines by the record\'s breaker', () => {
  it('with no answer for an icon\'s width (a compose with no page under it) no word beside an icon is told lines, as before', async () => {
    await widths();
    const files = held();
    expect(files.length).toBeGreaterThan(0);
    const told = files.flatMap(({ name, file }) => besideIcons(file).filter((word) => word.told !== undefined).map((word) => `${name}: ${word.text}`));
    expect(told).toEqual([]);
  }, COMPOSES_FILES_MS);

  it('with the page\'s answer: each such word is told the lines the breaker gives it in the room the icon and its gap leave; words of more than one line are among them, on more than one screen', async () => {
    await widths();
    const off: string[] = [];
    const broken = new Set<string>();
    let seen = 0;
    for (const { screen, name, file } of held()) {
      const els = everyElement(file).map(({ el }) => el).filter(worded);
      for (const word of besideIcons(file, pages)) {
        seen += 1;
        // The room taken, summed here from the item's own icon: its width by the register, its gap, in the layout's units; none of it where the icon stands over the words.
        const taken = word.icon!.side === 'top' ? 0 : (iconWidth(COMMITTED, word.icon!.piece, word.icon!.h) + word.icon!.gap) / word.unit!;
        // The item's element: one of the file's with an icon whose lines for these words are the item's.
        const want = els.map((el) => linesTold(el, file, word.text, taken));
        if (!want.some((lines) => same(lines ?? undefined, word.told))) off.push(`${name}: ${word.text}: told ${JSON.stringify(word.told)}, the breaker ${JSON.stringify(want)}`);
        if (word.told !== undefined && word.told.length > 1) broken.add(screen);
        // The lines hold the words, whole and in order.
        if (word.told !== undefined) expect(word.told.join(' ').replace(/\s+/g, ' ').trim()).toBe(word.text.replace(/\s+/g, ' ').trim());
      }
    }
    expect(off).toEqual([]);
    expect(seen).toBeGreaterThan(0);
    expect(broken.size).toBeGreaterThan(1);
  }, COMPOSES_FILES_MS);

  it('RED CONTROL: the answer is read: an icon as wide as the word\'s whole room breaks some word otherwise than the page\'s icon', async () => {
    await widths();
    let moved = 0;
    for (const { file } of held()) {
      const plain = besideIcons(file, pages);
      const wide = besideIcons(file, (piece, h) => Math.max(...plain.map((word) => word.rect.width), iconWidth(COMMITTED, piece, h)));
      plain.forEach((word, i) => { if (!same(wide[i]!.told, word.told)) moved += 1; });
    }
    expect(moved).toBeGreaterThan(0);
  }, COMPOSES_FILES_MS);

  it('an icon over its words takes none of their room and is not asked its width (no carried layout sets one so: each file\'s icons are set over their words here)', async () => {
    await widths();
    let seen = 0;
    let broken = 0;
    for (const { name, file } of held()) {
      const over = structuredClone(file);
      const els = everyElement(over).map(({ el }) => el).filter(worded);
      for (const el of els) el.icon_side = 'top';
      let asked = 0;
      for (const word of besideIcons(over, (piece, h) => { asked += 1; return iconWidth(COMMITTED, piece, h); })) {
        seen += 1;
        expect(word.icon!.side).toBe('top');
        const want = els.map((el) => linesTold(el, over, word.text, 0));
        expect(want.some((lines) => same(lines ?? undefined, word.told)), `${name}: ${word.text}`).toBe(true);
        if (word.told !== undefined && word.told.length > 1) broken += 1;
      }
      expect(asked, name).toBe(0);
    }
    expect(seen).toBeGreaterThan(0);
    expect(broken).toBeGreaterThan(0);
  }, COMPOSES_FILES_MS);
});
