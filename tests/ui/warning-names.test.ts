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
import { catalogue, levels, strings } from '../../src/data/index';
import { buildData, levelId } from '../../src/sim/contract/index';
import type { State } from '../../src/sim/contract/index';
import { byKey } from '../../src/ui/bind';
import { bind, fightName, kindKey } from '../../src/ui/binders/boss_warning';
import { clearLines, compose, type Item } from '../../src/ui/compose';
import { freshRunUi } from '../../src/ui/flow';
import { COMMITTED, wellOf, type Piece } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { linesFallen, linesTold } from '../../src/ui/line-break';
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
/** What two line boxes that only touch may share, in px: a sum's rounding, far under a pixel. */
const TOUCH_PX = 0.01;
const meetsBy = (a: Rect, b: Rect): boolean => Math.min(right(a), right(b)) - Math.max(a.x, b.x) > TOUCH_PX && Math.min(bottom(a), bottom(b)) - Math.max(a.y, b.y) > TOUCH_PX;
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

  // THE LEAD'S RULE of Dec 5, 2026, 7:04 PM MT: "a word that stood whole and clear of its neighbours before the
  // cure is NOT set smaller by it; only a word whose told lines met the piece under it (ink on ink, or out over
  // its plates edge) is moved", "by their boxes", and to be printed: "every word of every screen whose laying
  // changes between c95ca204 and your child: screen, window, Text size, lines before and after, share of its
  // size before and after". Every carried file of every screen is walked for a word given fewer lines than its
  // own; each is tried with every word it can show: every shown name of the catalogue where it shows a name,
  // every fight's name where it shows a boss, every text of its key's own family where it shows a fixed text.
  // BEFORE is the breaker's lines of the element's own count (what c95ca204 told the painter), laid by the
  // painter's rule; AFTER is the composer's own item.
  it('only a word whose told lines met the word under it is taken off them, and none that met it is left on them: every word given fewer lines than its own, with every word it can show', () => {
    const textOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null);
    const shownNames = [...new Set(Object.values(catalogue).flatMap((group) => Object.values(group.items as Record<string, Record<string, { raw?: string } | undefined>>).map((row) => row['Shown name']?.raw).filter((name): name is string => name !== undefined)))];
    const fightNames = [...new Set(everyName().names.map((one) => one.name))];
    const keys = Object.keys(strings as Record<string, string>);
    expect(shownNames.length).toBeGreaterThan(1);
    const lower = (said: string): string => said.toLowerCase();
    /** Every word the element can show, each as a change to make to the element. */
    function canShow(el: LayoutElement): ((el: LayoutElement) => void)[] {
      if (el.name_id !== undefined) return shownNames.map((name) => (one: LayoutElement): void => { one.name_id = name; });
      const vars = Object.entries(el.vars ?? {}).filter(([, value]) => typeof value === 'string') as [string, string][];
      for (const [blank, value] of vars) {
        const pool = fightNames.some((name) => lower(name) === lower(value)) ? fightNames : shownNames.some((name) => lower(name) === lower(value)) ? shownNames : null;
        if (pool === null) continue;
        const caps = value === value.toUpperCase();
        return pool.map((name) => (one: LayoutElement): void => { one.vars = { ...one.vars, [blank]: caps ? name.toUpperCase() : name }; });
      }
      if (el.text_key !== undefined && vars.length === 0) {
        // The key's own family: the keys that begin as it does up to the first joint of its last part (the tabs of a store, the upgrades of a tree).
        const last = el.text_key.lastIndexOf('.') + 1;
        const joint = el.text_key.indexOf('_', last);
        if (joint > 0) return keys.filter((key) => key.startsWith(el.text_key!.slice(0, joint + 1))).map((key) => (one: LayoutElement): void => { one.text_key = key; });
      }
      return [(): void => {}];
    }
    const all: Held[] = screenFolders().flatMap((folder) => layoutsOf(folder));
    const faults: string[] = [];
    /** By screen, window, Text size and element: the words tried, the words moved, and the shares before and after. */
    const rows = new Map<string, { tried: Set<string>; moved: Map<string, { before: number; after: number; from: number; to: number }>; left: number }>();
    let files = 0;
    for (const held of all) {
      const top = everyElement(held.file).filter(({ outer }) => outer.length === 0).map(({ el }) => el);
      const fewer = top.filter((el) => el.hidden !== true && el.size !== undefined && textOf(el) !== null && clearLines(el, held.file.elements) < (el.lines ?? 1));
      if (fewer.length === 0) continue;
      files += 1;
      const at = fewer.map((el) => everyElement(held.file).findIndex((one) => one.el === el));
      const shows = fewer.map((el) => canShow(el));
      for (let turn = 0; turn < Math.max(...shows.map((list) => list.length)); turn += 1) {
        const file = structuredClone(held.file) as LayoutFile;
        const mine = at.map((index) => everyElement(file)[index]!.el);
        const tried = mine.map((el, i) => { const change = shows[i]![turn]; if (change !== undefined) change(el); return change !== undefined; });
        const items = composed(file);
        mine.forEach((el, i) => {
          if (!tried[i]) return;
          const said = textOf(el)!;
          const key = `${held.screen} | ${held.file.shape} | Text ${held.file.text_scale} | ${el.name}`;
          const row = rows.get(key) ?? { tried: new Set<string>(), moved: new Map(), left: 0 };
          rows.set(key, row);
          row.tried.add(said);
          const clear = clearLines(el, file.elements);
          const broken = linesTold(el, file, said);
          if (broken === null || broken.length <= clear) return;
          const item = items.find((one): one is Word => one.kind === 'text' && one.text === said && one.lines === clear);
          if (item === undefined) return;
          const before = blockOf({ ...item, told: broken }, el, broken);
          const [x, y, width, height] = el.box as [number, number, number, number];
          // The words under it that take lines from it (`clearLines`' own choice of them) and stand on its own
          // ground: nothing drawn between the two covers the word's whole box (a dim layer under a prompt: the
          // word behind it stands as it stood before the prompt came, and the prompt's words are not its neighbours).
          const order = file.elements.indexOf(el);
          const covers = (other: LayoutElement): boolean => other.box !== undefined && other.hidden !== true && other.box[0]! <= x && other.box[1]! <= y && other.box[0]! + other.box[2]! >= x + width && other.box[1]! + other.box[3]! >= y + height;
          const under = file.elements.filter((other, index) => other !== el && other.box !== undefined && other.size !== undefined && other.hidden !== true && textOf(other) !== null
            && other.box[1]! > y && other.box[1]! < y + height && other.box[0]! < x + width && other.box[0]! + other.box[2]! > x
            && !file.elements.slice(Math.min(order, index) + 1, Math.max(order, index)).some(covers));
          const met = under.filter((other) => items.some((one) => one.kind === 'text' && one.text === textOf(other) && meetsBy(before.rect, blockOf(one, other, linesOf(one, other, file)).rect)));
          const moved = item.told === undefined;
          if (moved && met.length === 0) faults.push(`${held.screen}/${held.name}: ${said} stood on ${broken.length} lines (${broken.join(' / ')}) clear of ${under.map((other) => textOf(other)).join(', ') || 'every word of its own ground'} at ${before.fit.toFixed(3)} of its size, and is taken off them`);
          if (!moved && met.length > 0) faults.push(`${held.screen}/${held.name}: ${said} is left on ${broken.length} lines (${broken.join(' / ')}) that meet ${met.map((other) => textOf(other)).join(', ')}`);
          if (!moved) { row.left += 1; return; }
          const after = blockOf(item, el, linesOf(item, el, file));
          const was = row.moved.get(said);
          row.moved.set(said, { before: Math.min(was?.before ?? 1, before.fit), after: Math.min(was?.after ?? 1, after.fit), from: broken.length, to: linesOf(item, el, file).length });
        });
      }
    }
    const span = (shares: number[]): string => (shares.length === 0 ? 'none' : `${Math.min(...shares).toFixed(3)} to ${Math.max(...shares).toFixed(3)}`);
    console.log(`the laying that changes: ${files} carried files of ${all.length} hold a word given fewer lines than its own; by screen, window, Text size and word (the words it can show; of them moved; lines before to after; share of its size before; after):`);
    for (const [key, row] of [...rows].sort()) {
      const moved = [...row.moved.values()];
      console.log(`the laying that changes: ${key}: ${row.tried.size} words, ${moved.length} moved${moved.length > 0 ? `, ${[...new Set(moved.map((one) => `${one.from} to ${one.to}`))].join(' and ')} lines, share ${span(moved.map((one) => one.before))} before, ${span(moved.map((one) => one.after))} after` : ''}${row.left > 0 ? `; ${row.left} left on more told lines than stand clear, that meet no word under them` : ''}`);
    }
    for (const [key, row] of [...rows].sort()) for (const [said, one] of [...row.moved].sort()) console.log(`the laying that changes, a word: ${key}: ${said}: ${one.from} to ${one.to} lines, ${one.before.toFixed(3)} to ${one.after.toFixed(3)} of its size`);
    expect(files).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, NAMES_MS);
});
