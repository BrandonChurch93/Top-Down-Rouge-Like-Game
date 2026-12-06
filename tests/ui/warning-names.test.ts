// THE NAME IN THE BOSS WARNING'S BANNER (the lead's order of Dec 5, 2026, 6:56 PM MT; seen by the prober on the
// built page of trial/t49 06dea629, upright phone, level 3 of land 1: "SIEGE-BREAKER reaches out over the top
// edge of the banner and OGRE lies under the kind word BOSS, which is drawn over it").
// "for every boss name and giant name of the levels rows of all eight lands (read from src/data), in each of
// the four windows and three Text sizes, both warning files: the name stands whole inside the plate of the
// banner, on the lines clear of the kind word, and no ink of the name meets the kind word".
// The names, the kind words and the files are read by name; no word and no number of the game is typed.
// HOW IT IS JUDGED: the composer's own items (src/ui/compose.ts), the painter's own word of how a word's lines
// are made (src/ui/paint.ts `layingOf`), the widths of the game's own table (src/ui/own-words.ts), and the
// painter's rule of fitting, written again here in `blockOf` (Node has no canvas to lay a word on): a word is
// made smaller until its widest line is as wide as its room, and stands in the middle of its room.
// A line is judged by its whole line box, which is more than its ink: where the boxes do not meet, no ink does.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { levels } from '../../src/data/index';
import { buildData, levelId } from '../../src/sim/contract/index';
import type { State } from '../../src/sim/contract/index';
import { byKey } from '../../src/ui/bind';
import { bind, fightName, kindKey } from '../../src/ui/binders/boss_warning';
import { clearLines, compose, type Item } from '../../src/ui/compose';
import { freshRunUi } from '../../src/ui/flow';
import { COMMITTED, wellOf, type Piece } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { linesFallen } from '../../src/ui/line-break';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { runState, warn } from './binders/boss_helpers';
import { everyElement, layoutsOf, screenFolders, type Held } from './fit/walk';

/** The time the walk may take, in ms: every name is composed in every carried file of the warning. A test's patience, not a number of the game. */
const NAMES_MS = 240_000;
/** What two drawn places may differ by, in px: a word is laid on whole pixels. */
const WHOLE_PX = 1;
const SCREEN = 'boss_warning';
/** The text key of the banner's name (the binder's own, src/ui/binders/boss_warning.ts). */
const NAME_KEY = 'run.boss.name_banner';
/**
 * The smallest share of its size a name may be set at (the lead's word of Dec 5, 2026, 7:00 PM MT: "no name falls
 * under four fifths of its size: if one does, do not shrink further, name it and I rule"). The lead's bound on
 * this test, no number of the game.
 */
const LEAST_SHARE = 4 / 5;

type Paint = typeof import('../../src/ui/paint');
let layingOf: Paint['layingOf'];

type Word = Item & { kind: 'text' };
const right = (r: Rect): number => r.x + r.width;
const bottom = (r: Rect): number => r.y + r.height;
const within = (inner: Rect, outer: Rect): boolean => inner.x >= outer.x - WHOLE_PX && inner.y >= outer.y - WHOLE_PX && right(inner) <= right(outer) + WHOLE_PX && bottom(inner) <= bottom(outer) + WHOLE_PX;
const meets = (a: Rect, b: Rect): boolean => a.x < right(b) && b.x < right(a) && a.y < bottom(b) && b.y < bottom(a);
const holds = (outer: Rect, inner: Rect): boolean => { const x = inner.x + inner.width / 2; const y = inner.y + inner.height / 2; return x >= outer.x && x <= right(outer) && y >= outer.y && y <= bottom(outer); };

/** The lines a word is drawn on: the lines it is told, the lines the page breaks it in where the page wraps it, else its one line. */
function linesOf(item: Word, el: LayoutElement, file: LayoutFile): string[] {
  const laying = layingOf(item);
  if (laying.wrap) return linesFallen(el, file, item.text) ?? [item.text];
  return laying.drawn.split('\n');
}

/** The box of a word's lines as the painter lays them: made smaller to its room's width (and, on many lines, its height), in the middle of its room. */
function blockOf(item: Word, el: LayoutElement, lines: readonly string[]): { rect: Rect; fit: number } {
  const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  if (measure === null) throw new Error(`no measure of the style ${el.style}`);
  const widest = Math.max(...lines.map((line) => measure(line, item.sizePx)));
  const line = item.sizePx * Math.max(item.lineHeight, 1);
  const tall = line * lines.length;
  const fit = Math.min(1, item.rect.width > 0 && widest > 0 ? item.rect.width / widest : 1, item.lines > 1 && item.rect.height > 0 ? Math.max(item.rect.height, item.sizePx * item.lines) / tall : 1);
  const width = widest * fit;
  const height = tall * fit;
  const x = item.align === 'left' ? item.rect.x : item.align === 'right' ? right(item.rect) - width : item.rect.x + (item.rect.width - width) / 2;
  const y = item.valign === 'top' ? item.rect.y : item.valign === 'bottom' ? bottom(item.rect) - height : item.rect.y + (item.rect.height - height) / 2;
  return { rect: { x, y, width, height }, fit };
}

/** Every fight of every level of every land: its shown name in capitals and its kind word's key, each pair once, with a level and a fight of it. */
interface Named { name: string; kind: string; level: State['meta']['start']['level']; fight: number }
function everyName(): { names: Named[]; lands: number; fights: number } {
  const data = buildData();
  const names = new Map<string, Named>();
  let fights = 0;
  for (const land of levels) {
    for (const row of land.levels) {
      const id = levelId({ land: land.number, level: row.level });
      data.level(id).fights.forEach((fight, index) => {
        fights += 1;
        const name = fightName(fight, land.number).toUpperCase();
        const kind = kindKey(fight);
        if (!names.has(`${name}\n${kind}`)) names.set(`${name}\n${kind}`, { name, kind, level: id, fight: index });
      });
    }
  }
  return { names: [...names.values()], lands: levels.length, fights };
}

describe('the name in the boss warning\'s banner, for every fight of every land', () => {
  /** By window, a line for each that sets a name under the least share: made by the first test, judged by the one after it. */
  let under: string[] | null = null;

  beforeAll(async () => {
    await widths();
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    layingOf = (await import('../../src/ui/paint')).layingOf;
  }, NAMES_MS);

  /** A carried file as the app composes it in its family's own window, over the field. */
  function composed(file: LayoutFile): Item[] {
    const family = file.shape as Family;
    const ref = referenceSize(family);
    const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
    return compose(file, layoutWindow(win), {
      overScene: true, words, nameOf, deviceScale: win.deviceScale,
      cut: (part: string): boolean => COMMITTED.parts[part] !== undefined,
      well: (piece: Piece, rect: Rect): Rect => wellOf(COMMITTED, piece, rect),
    }).items;
  }

  it('stands whole inside the banner\'s plate, on the lines clear of the kind word, and its lines do not meet the kind word: every name, the four windows, the three Text sizes, both files', () => {
    const { names, lands, fights } = everyName();
    expect(lands).toBeGreaterThan(1);
    expect(names.length).toBeGreaterThan(lands);
    const files = layoutsOf(SCREEN);
    const families = [...new Set(files.map((held) => held.file.shape))].sort();
    const state = runState();
    const faults: string[] = [];
    const failing = new Map<string, Set<string>>(families.map((family) => [family, new Set<string>()]));
    const least = new Map<string, { fit: number; name: string; file: string }>();
    /** By window, the smallest share each name is set at in any file of it. */
    const shares = new Map<string, Map<string, number>>(families.map((family) => [family, new Map<string, number>()]));
    let judged = 0;
    for (const held of files) {
      const family = held.file.shape as Family;
      for (const one of names) {
        state.meta.start.level = one.level;
        warn(state, one.fight);
        const file = structuredClone(held.file) as LayoutFile;
        bind(file.elements, { screen: SCREEN, state, ui: freshRunUi(), file });
        const nameEl = byKey(file.elements, NAME_KEY)[0];
        const kindEl = byKey(file.elements, one.kind)[0];
        expect(nameEl, `${held.name}: the name's element`).toBeDefined();
        expect(kindEl, `${held.name}: the kind word's element`).toBeDefined();
        const made = { items: composed(file) };
        const at = made.items.findIndex((item) => item.kind === 'text' && item.text === one.name);
        const name = made.items[at] as Word | undefined;
        const kind = made.items.find((item): item is Word => item.kind === 'text' && item.text === words(one.kind));
        expect(name, `${held.name}: ${one.name} is drawn`).toBeDefined();
        expect(kind, `${held.name}: the kind word of ${one.name} is drawn`).toBeDefined();
        // The banner's plate: the last piece drawn before the name that holds the name's room's middle.
        let plate: Rect | null = null;
        for (let i = at - 1; i >= 0 && plate === null; i -= 1) {
          const item = made.items[i]!;
          if (item.kind !== 'text' && item.piece !== undefined && holds(item.rect, name!.rect)) plate = item.rect;
        }
        expect(plate, `${held.name}: the banner's plate under ${one.name}`).not.toBeNull();
        judged += 1;
        const lines = linesOf(name!, nameEl!, file);
        const clear = clearLines(nameEl!, file.elements);
        const block = blockOf(name!, nameEl!, lines);
        const kindBlock = blockOf(kind!, kindEl!, linesOf(kind!, kindEl!, file));
        const said: string[] = [];
        if (lines.length > clear) said.push(`is drawn on ${lines.length} lines (${lines.join(' / ')}), ${clear} stand clear of the kind word`);
        if (!within(block.rect, plate!)) said.push(`reaches out of the banner's plate (its lines ${Math.round(block.rect.y)} to ${Math.round(bottom(block.rect))} px down, the plate ${Math.round(plate!.y)} to ${Math.round(bottom(plate!))}; ${Math.round(block.rect.x)} to ${Math.round(right(block.rect))} across, the plate ${Math.round(plate!.x)} to ${Math.round(right(plate!))})`);
        if (meets(block.rect, kindBlock.rect)) said.push(`meets the kind word (its lines end ${Math.round(bottom(block.rect))} px down, the kind word's line starts ${Math.round(kindBlock.rect.y)})`);
        if (said.length > 0) {
          failing.get(family)!.add(one.name);
          faults.push(`${held.name}: ${one.name} ${said.join('; ')}`);
        }
        shares.get(family)!.set(one.name, Math.min(shares.get(family)!.get(one.name) ?? 1, block.fit));
        const was = least.get(family);
        if (was === undefined || block.fit < was.fit) least.set(family, { fit: block.fit, name: one.name, file: held.name });
      }
    }
    console.log(`the banner's name: ${names.length} names of ${fights} fights of ${lands} lands, in ${files.length} files of ${families.length} windows: ${judged} judged, ${faults.length} at fault`);
    for (const family of families) console.log(`the banner's name: ${family}: ${failing.get(family)!.size} of ${names.length} names fail${failing.get(family)!.size > 0 ? ` (${[...failing.get(family)!].sort().join(', ')})` : ''}; the smallest a name is set: ${least.get(family)!.fit.toFixed(3)} of its size (${least.get(family)!.name}, ${least.get(family)!.file})`);
    expect(judged).toBe(names.length * files.length);
    expect(families.length).toBeGreaterThan(1);
    expect(faults).toEqual([]);
    under = families.map((family) => {
      const small = [...shares.get(family)!].filter(([, share]) => share < LEAST_SHARE).sort((a, b) => a[1] - b[1]);
      console.log(`the banner's name: ${family}: ${small.length} of ${names.length} names are set under ${LEAST_SHARE} of their size${small.length > 0 ? `: ${small.map(([name, share]) => `${name} ${share.toFixed(3)}`).join(', ')}` : ''}`);
      return `${family}: ${small.length} of ${names.length} names under ${LEAST_SHARE} of their size, the smallest ${least.get(family)!.name} at ${least.get(family)!.fit.toFixed(3)} (${least.get(family)!.file})`;
    }).filter((line) => !line.includes(': 0 of '));
  }, NAMES_MS);

  // (b) the lead's bound of 7:00 PM MT: "no name falls under four fifths of its size: if one does, do not shrink
  // further, name it and I rule (a wider plate is the composers)". Judged on what the test above measured.
  // EXPECTED FAIL until the lead rules (G3's mail of Dec 5, 2026, 7:04 PM MT): on one clear line of the plate the
  // longest names are set under four fifths in every window; the cure does not shrink further than one line by
  // width. This turns red the hour the plate is wider or the kind word clears two lines: take `.fails` off then.
  it.fails('no name is set under four fifths of its size, in any window', () => {
    expect(under, 'the test above ran').not.toBeNull();
    expect(under).toEqual([]);
  }, NAMES_MS);

  // The same way round `clearLines` on any screen: a word of a screen's own that is given fewer lines than its
  // own (a word under it starts inside its box) was still told the breaker's lines of its own count. Each such
  // word is tried as the file has it and said twice over (a longer word than the sample's, none typed).
  it('no word of any carried screen that is given fewer lines than its own is told more lines than stand clear, as the file has it and said twice over', () => {
    const textOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null);
    const all: Held[] = screenFolders().flatMap((folder) => layoutsOf(folder));
    const cut = new Map<string, number>();
    const over = new Map<string, number>();
    const faults: string[] = [];
    for (const held of all) {
      const top = everyElement(held.file).filter(({ outer }) => outer.length === 0).map(({ el }) => el);
      const fewer = top.filter((el) => el.hidden !== true && el.size !== undefined && textOf(el) !== null && clearLines(el, held.file.elements) < (el.lines ?? 1));
      if (fewer.length === 0) continue;
      cut.set(held.screen, (cut.get(held.screen) ?? 0) + fewer.length);
      const at = fewer.map((el) => everyElement(held.file).findIndex((one) => one.el === el));
      for (const twice of [false, true]) {
        const file = structuredClone(held.file) as LayoutFile;
        const mine = at.map((index) => everyElement(file)[index]!.el);
        if (twice) for (const el of mine) { const said = textOf(el)!; delete el.text_key; delete el.name_id; delete el.vars; el.text = `${said} ${said}`; }
        const items = composed(file);
        for (const el of mine) {
          const clear = clearLines(el, file.elements);
          const told = items.filter((item): item is Word => item.kind === 'text' && item.text === textOf(el) && item.lines === clear && (item.told?.length ?? 0) > clear);
          if (told.length === 0) continue;
          over.set(held.screen, (over.get(held.screen) ?? 0) + 1);
          faults.push(`${held.screen}/${held.name}: ${textOf(el)} is told ${told[0]!.told!.length} lines (${told[0]!.told!.join(' / ')}), ${clear} of its ${el.lines} stand clear`);
        }
      }
    }
    console.log(`round clearLines: ${all.length} carried files; words given fewer lines than their own, by screen: ${[...cut].map(([screen, n]) => `${screen} ${n}`).join(', ') || 'none'}; of them told more lines than stand clear, as the file has them or said twice over: ${[...over].map(([screen, n]) => `${screen} ${n}`).join(', ') || 'none'}`);
    expect([...cut.keys()].length).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, NAMES_MS);
});
