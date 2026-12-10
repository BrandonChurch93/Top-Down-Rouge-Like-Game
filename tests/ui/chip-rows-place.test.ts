// THE ROWS OF CHIPS THAT SCROLL SIDEWAYS (rows O2645 and O2646 of work/OWED.md; the screens app builder's YES of
// Dec 10, 2026, 5:45 AM MT: "tests alone, tests/ui/chip-rows-place.test.ts as you lay it out; the red is a sha
// of proof in no head; say in it what is owed and whose").
//
// THE PLAN'S LINES:
//   - game-plan/LEAD-RULINGS.md l.391 (LR304): "(Read with LR511 (8)(c) and (13)(a) of Dec 1, 2026: on the two
//     phones the row of chips scrolls sideways as written and gains the fade of LR511 (11) and (12); on the iPad
//     and the computer LR511 (8)(c) stands: where one row of chips does not hold at a larger Text size the chips
//     flow onto rows, with no sideways scroll.)"; "Tabs are not a list of this rule: every group of tabs is in
//     view at once and no row of tabs scrolls sideways (LR244). The Bestiary's land row is chips, not tabs, and
//     scrolls sideways where its nine chips do not fit (LR247 (19))."
//   - the same file l.331 (LR244 (3)): "Every group is in view at once; no row of tabs scrolls sideways."
//   - the same file l.334 (LR247 (19)): "The Bestiary land row is one row of chips. Where the nine do not fit,
//     the row scrolls sideways with the cut chip showing at the edge, and the chosen chip is brought into view."
//   - the same file l.666 (LR507 (1)): "The arrangement of each of these screens on the four shapes at the three
//     Text sizes is that of its composed layouts"; (3): "at 125% and 150% the chips are one row that scrolls
//     sideways on the two phones, the lit chip whole in view, and flow onto rows on the iPad and the computer".
//   - game-plan/rulings/LR511.md l.63, (8)(c): "where one row of chips does not hold at a larger Text size the
//     chips flow onto rows (104 pt at 125%, 160 at 150% for the Armoury's four); no sideways scroll"; l.98,
//     (13)(a): "Chips at a larger Text size. On the two phones P2C-116 (b) and P2C-120 govern: one row that
//     scrolls sideways, with the fade. On the iPad and the computer P2C-103 (c), which is (8)(c), stands".
//   - game-plan/rulings/LR489.md l.452 to l.458, (107) P2C-120: (a) "Every row of controls that scrolls sideways
//     (chips, tabs) fades out at each side where more of it lies. ... It is about 24 pt wide on the phones; the
//     library names the width on each shape. A side whose end is reached has no fade. The fade takes no press.";
//     (b) "The lit chip is brought whole into view and clear of the fade. P2C-116 (b)'s first condition stands,
//     with the fade's width added."; (d) "This is for rows of chips and tabs. The World map's row of lands, which
//     pans, keeps its own bar."
//   - research/round7/compose/SCHEMA.md l.156: "`content_w`, `scroll_x` | the same sideways (no bar is drawn
//     sideways; `LR-K7` (3) forbids a row of tabs that scrolls)"; l.627: "`\"fade\": [left, right]` on a window
//     whose row scrolls sideways ... Two widths in pt (px on the computer), 0 or more: how far in from the
//     window's left and right edge the row fades out. 0 = no fade at that side".
//   - research/round7/compose/look/codex_bestiary/RULES.md l.75, rule 29: "The widths are 24, 24, 28 and 38,
//     `S.fade_w` (P2C-128 (a)). The lit chip is brought whole into view and clear of the fade (P2C-120 (b))."
//
// WHAT THE TWO ROWS NAMED, AND WHAT THIS FILE MEASURES OF THEM (the first three tests, which stand green):
//   - O2646, "SCHEMA l.156 and LR244 against the Armoury's `sections`". Both lines speak of TABS. The Armoury's
//     `sections` are chips (the files' own `role`), as the Bestiary's `land chips` are, and no tab of any carried
//     file stands in a window that pans; the composer lays no bar on such a row. Nothing parts from the plan.
//   - O2645, "LR304 against the Bestiary's sideways `land chips` on the computer". The note at the head of LR304
//     says "on the iPad and the computer ... the chips flow onto rows, with no sideways scroll", and the carried
//     files lay the Bestiary's nine chips as one row that pans on the iPad and on the computer, at every Text
//     size, with a fade of its own width there. The note's own words are of a row that "does not hold at a larger
//     Text size" (LR511 (8)(c), which names "the Armoury's four"), and the Bestiary's row does not hold at the
//     least Text size either; LR304's body, LR247 (19) and LR507 (1) rule that row by itself. So the files are
//     the plan's, and what is asked here is the reading under which the lines agree: on the iPad and the
//     computer no row of chips pans at a larger Text size that holds at the least.
//
// WHAT STOOD RED AT 213f548f (the last two tests) AND IS BUILT OVER IT: LR489 (107)(b). The carried files are
// the witnesses: each file that names its row's own place (`scroll_x`) stands its lit chip whole in the window
// and clear of the fades it names, flush on one of them: the least move that clears the fade (the third test
// measures that of the files alone). BEFORE THE GREEN the game moved a row of chips the least that showed the
// chip whole in the WINDOW (src/ui/compose.ts, a control's `reach`), so the chip it brought stood flush on the
// window's edge, under the fade, by the fade's whole width: in all 10 witnesses, and in 1,177 of the 2,264
// places of the last test. THE GREEN is src/ui/compose.ts `clearOfFade` (the builder's YES of 5:54 AM MT).
// EVERY CHIP MAY BE THE LIT ONE (the binders move the lit look among the file's chips: src/ui/binders/
// codex_armoury.ts, codex_bestiary.ts), and a chip's `reach` is the one road by which the game brings it: as
// its screen opens (src/app/inputs/lists.ts `openedAt`, the chip PICKED) and under the keys' focus (`placesFor`).
// So the last test asks it of every chip, by that `reach`, from the row's rest and from its end.
//
// WHAT IS OWED AND WHOSE (said by a lent hand; the builder decides):
//   - O2646: NOTHING of the game and nothing of the plan, by this file's first and second test.
//   - O2645, as the row names it: NOTHING of the game (the files are carried, the plan's own, LR507 (1)). Whether
//     the note at the head of LR304 is to say in words that it speaks of a row that holds at the least Text size
//     is THE LEAD'S, a word of the plan; no file of the game waits on it.
//   - (107)(b), met under the two rows: A CURE OF THE GAME, the screens app builder's: a chip's `reach` in
//     src/ui/compose.ts, lent to this hand by his YES of 5:54 AM MT and built. No binder is owed a change by
//     this measure (src/ui/binders/codex_armoury.ts and codex_bestiary.ts, the screens helpers', move the lit
//     look among the file's chips and name no place), and no layout (carried).
//   - NOT ASKED HERE, printed alone by the last test: which sides the composer TELLS the painter to fade once a
//     row has been moved ((107)(a): "at each side where more of it lies"; the composer tells the file's own two
//     widths wherever the row stands). A thing met, the builder's to rule.
//   - NOT ASKED HERE and not measured, READ in src/app/game.ts (`showScreen`): the places of a screen are stood
//     for the chip PICKED once, as the screen comes, and after it the keys' focus alone moves a row; a chip lit
//     by a finger's press on a screen that stands is brought by nothing (LR247 (19): "the chosen chip is brought
//     into view"). The page's road, the builder's to rule.
//
// PICK (the files name a width at a side where more lies and 0 at a side whose end is reached, so a file at
// rest names no width at its left; (107)(a): "the library names the width on each shape"; RULES.md rule 29: one
// width a shape): the fade's width at a side where a file names 0 is the width the same file names at its other
// side. To undo: ask a moved row's clearance in the files that name both widths alone.
// PICK (no line of the plan says what a row of chips is to a file): a window that names `content_w` and holds,
// laid straight in it, things of the role `chip`.
//
// No number of the game is typed here: every place and every length is read from a carried file.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Composed, Control, Scroll } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { openedAt, placesFor } from '../../src/app/inputs/lists';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';
import type { Held } from './fit/walk';

/** This file's own time limit: it reads every carried file from the disk and composes each row of chips many times over. */
const CHIP_ROWS_MS = READS_FILES_MS;
/** Less than this of a layout unit is the arithmetic's own. */
const NEAR = 1e-6;
/** The roles the carried files give a chip and a tab (research/round7/compose/SCHEMA.md, `role`). */
const CHIP = 'chip';
const TAB = 'tab';
/** The two shapes on which LR511 (8)(c) lets no row of chips pan that holds at the least Text size. */
const WIDE: readonly Family[] = ['ipad', 'computer'];

function composedIn(file: LayoutFile, scroll: Record<string, number> = {}): Composed {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, scroll });
}

/** Every carried file, read once. */
let carried: Held[] | null = null;
const everyFile = (): Held[] => (carried ??= screenFolders().flatMap((screen) => layoutsOf(screen)));

const startOf = (el: LayoutElement): number => el.box![0]!;
const widthOf = (el: LayoutElement): number => el.box![2]!;
/** A thing of the role: it, or the part it is drawn by, carries the word. */
const isOf = (el: LayoutElement, role: string): boolean => el.role === role || el.part === role;

/**
 * A row of chips that pans, in one carried file (this file's second PICK), as the composer laid it at rest.
 * `units`: how far the row can move; `room`: what its window shows; `own`: the file's own place, 0 where it
 * names none; `width`: the fade's width on the file's shape (this file's first PICK); all in the file's units.
 * `key`, `keyUnit`: the name the game keeps the row's place under, and the pixels of a unit there.
 */
interface RowOf { screen: string; name: string; file: LayoutFile; el: LayoutElement; rest: Composed; units: number; room: number; own: number; named: boolean; width: number; key: string; keyUnit: number; chips: Control[] }
const scrollOf = (out: Composed, el: LayoutElement): Scroll | undefined => out.scrolls.find((sc) => sc.place === true && sc.axis === 'x' && sc.name === el.name);
const chipsIn = (el: LayoutElement): LayoutElement[] => (el.children ?? []).filter((kid) => kid.hidden !== true && kid.box !== undefined && isOf(kid, CHIP));
/** The windows of a file that name `content_w` and hold chips. */
const windowsOf = (file: LayoutFile): LayoutElement[] => everyElement(file).map(({ el }) => el).filter((el) => el.content_w !== undefined && el.box !== undefined && chipsIn(el).length > 0);

let laid: { rows: RowOf[]; still: string[] } | null = null;
/** Every row of chips that pans in the carried files; `still`: a window that names `content_w` and that the composer does not move. */
function rowsOf(): { rows: RowOf[]; still: string[] } {
  if (laid !== null) return laid;
  const rows: RowOf[] = [];
  const still: string[] = [];
  for (const { screen, name, file } of everyFile()) {
    const windows = windowsOf(file);
    if (windows.length === 0) continue;
    const rest = composedIn(file);
    for (const el of windows) {
      const sc = scrollOf(rest, el);
      const units = el.content_w! - widthOf(el);
      if (sc === undefined || !(units > NEAR)) { still.push(`${name}: ${el.name}`); continue; }
      const key = sc.lead ?? sc.name;
      const keeper = rest.scrolls.find((other) => other.name === key)!;
      const chips = rest.controls.filter((c) => c.list === key && chipsIn(el).some((kid) => kid.name === c.name));
      rows.push({ screen, name, file, el, rest, units, room: widthOf(el), own: el.scroll_x ?? 0, named: el.scroll_x !== undefined, width: Math.max(0, ...(el.fade ?? [])), key, keyUnit: keeper.over / units, chips });
    }
  }
  return (laid = { rows, still });
}
const childOf = (row: RowOf, name: string): LayoutElement => chipsIn(row.el).find((kid) => kid.name === name)!;
/** The row's place as the game keeps it (`options.scroll`), for a place in the file's units. */
const keptAt = (row: RowOf, place: number): Record<string, number> => ({ [row.key]: place * row.keyUnit });
/** Where the row stands in a composed screen, in the file's units. */
const standsAt = (out: Composed, row: RowOf): number => { const sc = scrollOf(out, row.el)!; return sc.at / (sc.over / row.units); };
/** The fades the plan lays with the row at a place: one at each side where more of the row lies ((107)(a)), of the shape's width. */
const fadesAt = (row: RowOf, place: number): { left: number; right: number } => ({ left: place > NEAR ? row.width : 0, right: place < row.units - NEAR ? row.width : 0 });
/**
 * How a chip stands with the row at a place: `whole` in the window and clear of both fades; `faded`: whole in
 * the window and under a fade, by how much; `cut` by the window; `hidden`.
 */
function standing(chip: LayoutElement, row: RowOf, place: number, fades: { left: number; right: number }): { how: 'whole' | 'faded' | 'cut' | 'hidden'; under: number } {
  const from = startOf(chip) - place;
  const to = from + widthOf(chip);
  if (to <= NEAR || from >= row.room - NEAR) return { how: 'hidden', under: 0 };
  if (from < -NEAR || to > row.room + NEAR) return { how: 'cut', under: 0 };
  const under = Math.max(0, fades.left - from, to - (row.room - fades.right));
  return under > NEAR ? { how: 'faded', under } : { how: 'whole', under: 0 };
}
/** A file's shape and Text size, for the printed lines. */
const textOf = (file: LayoutFile): string => `Text ${file.text_scale}`;
const tallied = (counts: Record<string, number>): string => Object.entries(counts).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, n]) => `${k}: ${n}`).join('; ');

describe('the rows that scroll sideways, as the carried files lay them (O2645, O2646: LR304, LR244, LR507, LR511 (8)(c), SCHEMA l.156)', () => {
  it('no tab of any carried file stands in a window that pans; what pans beside a map is a row of chips, each names its fade, and the composer lays no bar on it', () => {
    let tabs = 0;
    const tabsThatPan: string[] = [];
    for (const { name, file } of everyFile()) {
      for (const { el, who, outer } of everyElement(file)) {
        if (!isOf(el, TAB)) continue;
        tabs++;
        if (outer.some((home) => home.content_w !== undefined)) tabsThatPan.push(`${name}: ${who}`);
      }
    }
    const { rows, still } = rowsOf();
    const noFade = rows.filter((row) => !(row.width > 0)).map((row) => `${row.name}: ${row.el.name}`);
    const barred = rows.filter((row) => { const sc = scrollOf(row.rest, row.el)!; return sc.bar !== undefined || sc.thumb !== undefined || sc.own !== undefined; }).map((row) => `${row.name}: ${row.el.name}`);
    const mixed = rows.filter((row) => (row.el.children ?? []).some((kid) => kid.hidden !== true && isOf(kid, TAB))).map((row) => `${row.name}: ${row.el.name}`);
    console.log(`chip-rows-place: ${everyFile().length} carried files; ${tabs} tabs, in a window that pans: ${tabsThatPan.length}; rows of chips that pan: ${rows.length} (${tallied(rows.reduce<Record<string, number>>((n, row) => ({ ...n, [`${row.screen} \`${row.el.name}\``]: (n[`${row.screen} \`${row.el.name}\``] ?? 0) + 1 }), {}))}); a window of chips that names content_w and does not move: ${still.join(' | ') || 'none'}; with no fade named: ${noFade.length}; with a bar: ${barred.length}`);
    expect(tabs).toBeGreaterThan(0);
    expect(rows.length).toBeGreaterThan(0);
    expect(tabsThatPan).toEqual([]);
    expect(mixed).toEqual([]);
    expect(still).toEqual([]);
    expect(noFade).toEqual([]);
    expect(barred).toEqual([]);
  }, CHIP_ROWS_MS);

  it('on the iPad and the computer no row of chips pans at a larger Text size that holds at the least: a row that pans there pans at every Text size the screen is laid at (LR511 (8)(c), (13)(a); LR304; LR247 (19))', () => {
    const { rows } = rowsOf();
    /** The Text sizes each screen is laid at on each shape, and those at which a row of its chips pans. */
    const laidAt: Record<string, Set<number>> = {};
    for (const { screen, file } of everyFile()) if (rows.some((row) => row.screen === screen)) (laidAt[`${screen}, ${file.shape}`] ??= new Set()).add(file.text_scale);
    const pansAt: Record<string, Set<number>> = {};
    const lines: Record<string, number> = {};
    for (const row of rows) {
      (pansAt[`${row.screen} \`${row.el.name}\`, ${row.file.shape}`] ??= new Set()).add(row.file.text_scale);
      const line = `${row.screen} \`${row.el.name}\`, ${row.file.shape}, ${textOf(row.file)}, fade ${row.width}, ${row.el.content_w} in ${row.room}`;
      lines[line] = (lines[line] ?? 0) + 1;
    }
    const wrong: string[] = [];
    const onWide: string[] = [];
    for (const [where, sizes] of Object.entries(pansAt)) {
      const shape = where.slice(where.lastIndexOf(' ') + 1) as Family;
      if (!WIDE.includes(shape)) continue;
      const all = [...laidAt[`${where.slice(0, where.indexOf(' `'))}, ${shape}`]!].sort((a, b) => a - b);
      onWide.push(`${where}: pans at Text ${[...sizes].sort((a, b) => a - b).join(', ')} of ${all.join(', ')}`);
      if (!sizes.has(all[0]!)) wrong.push(`${where}: pans at Text ${[...sizes].join(', ')} and holds at the least, ${all[0]}`);
    }
    console.log(`chip-rows-place: the rows of chips that pan, by screen, shape and Text size (files): ${tallied(lines)}`);
    console.log(`chip-rows-place: on the iPad and the computer: ${onWide.join(' | ') || 'no row of chips pans'}; against LR511 (8)(c): ${wrong.join(' | ') || 'none'}`);
    expect(wrong).toEqual([]);
  }, CHIP_ROWS_MS);
});

describe('the lit chip is brought whole into view and clear of the fade (LR489 (107)(b), P2C-120)', () => {
  it('the plan\'s own files: each names a fade at each side where more of its row lies and none at an end reached; its lit chip stands whole in the window and clear of them; and a file that names its row\'s own place stands the chip flush on a fade, the least move that clears it', () => {
    const { rows } = rowsOf();
    const wrong: string[] = [];
    const byHand: string[] = [];
    let lit = 0;
    let witnesses = 0;
    for (const row of rows) {
      const fade = row.el.fade!;
      const plan = fadesAt(row, row.own);
      if (Math.abs(fade[0] - plan.left) > NEAR || Math.abs(fade[1] - plan.right) > NEAR) wrong.push(`${row.name}: the row at ${row.own} of ${row.units} names the fade [${fade.join(', ')}], and more lies ${plan.left > 0 ? 'at its left' : ''}${plan.left > 0 && plan.right > 0 ? ' and ' : ''}${plan.right > 0 ? 'at its right' : ''}`);
      for (const c of row.chips.filter((chip) => chip.picked === true)) {
        const chip = childOf(row, c.name);
        const there = standing(chip, row, row.own, { left: fade[0], right: fade[1] });
        if (there.how === 'cut' || there.how === 'hidden') { byHand.push(`${row.name} (${c.name} ${there.how})`); continue; }
        lit++;
        if (there.how !== 'whole') wrong.push(`${row.name}: ${c.name} lies ${there.under} under a fade at the file's own place ${row.own}`);
        if (!row.named) continue;
        witnesses++;
        const from = startOf(chip) - row.own;
        const flush = Math.abs(from - fade[0]) <= NEAR || Math.abs(from + widthOf(chip) - (row.room - fade[1])) <= NEAR;
        if (!flush) wrong.push(`${row.name}: ${c.name} stands from ${from} to ${from + widthOf(chip)} in ${row.room} at the file's own place ${row.own}, flush on neither fade [${fade.join(', ')}]`);
      }
    }
    console.log(`chip-rows-place: ${rows.length} rows; ${lit} lit chips whole in view at the file's own place; ${witnesses} in a file that names its row's own place (the witnesses); a lit chip out of view at the file's own place, no witness: ${byHand.join('; ') || 'none'}; wrong: ${wrong.join(' | ') || 'none'}`);
    expect(witnesses).toBeGreaterThan(0);
    expect(wrong).toEqual([]);
  }, CHIP_ROWS_MS);

  it('a file that names its row\'s own place with the lit chip whole and clear there: the game, opening it, stands the row at that place', () => {
    const { rows } = rowsOf();
    const wrong: string[] = [];
    let witnesses = 0;
    let stood = 0;
    for (const row of rows.filter((r) => r.named)) {
      const picked = row.chips.filter((c) => c.picked === true);
      const fade = row.el.fade!;
      if (picked.length === 0 || picked.some((c) => standing(childOf(row, c.name), row, row.own, { left: fade[0], right: fade[1] }).how !== 'whole')) continue;
      witnesses++;
      const game = composedIn(row.file, openedAt(row.rest.controls, row.rest.scrolls, {}) ?? {});
      const here = standsAt(game, row);
      if (Math.abs(here - row.own) <= NEAR) { stood++; continue; }
      const there = picked.map((c) => { const s = standing(childOf(row, c.name), row, here, fadesAt(row, here)); return `${c.name} ${s.how}${s.how === 'faded' ? ` by ${s.under} of the fade's ${row.width}` : ''}`; });
      wrong.push(`${row.name}: the file ${row.own}, the game ${here} (${there.join(', ')})`);
    }
    console.log(`chip-rows-place: ${witnesses} witnesses; the game at the file's own place: ${stood}; wrong: ${wrong.join(' | ') || 'none'}`);
    expect(witnesses).toBeGreaterThan(0);
    expect(wrong).toEqual([]);
  }, CHIP_ROWS_MS);

  it('every chip of every row that pans, were it the lit one, with the row stood where the chip\'s own `reach` asks, from the row\'s rest and from its end: whole in the window and clear of the fade at each side where more of the row lies; no chip is too wide to stand so; and the chip once there moves the row no further', () => {
    const { rows } = rowsOf();
    const tooWide: string[] = [];
    const wrong: Record<string, number> = {};
    const firstOf: Record<string, string> = {};
    const told: Record<string, number> = {};
    let brought = 0;
    let moved = 0;
    for (const row of rows) {
      for (const from of [0, row.units]) {
        const before = from === 0 ? row.rest : composedIn(row.file, keptAt(row, from));
        const kept = from === 0 ? {} : keptAt(row, from);
        for (const kid of chipsIn(row.el)) {
          const c = before.controls.find((control) => control.name === kid.name && control.list === row.key);
          if (c === undefined) continue;
          if (widthOf(kid) > row.room - row.width - row.width + NEAR) { if (from === 0) tooWide.push(`${row.name}: ${kid.name}, ${widthOf(kid)} wide in ${row.room} less two fades of ${row.width}`); continue; }
          const places = placesFor(c, kept);
          const there = places === null ? before : composedIn(row.file, places);
          const at = standsAt(there, row);
          brought++;
          if (Math.abs(at - from) > NEAR) moved++;
          const plan = fadesAt(row, at);
          const s = standing(kid, row, at, plan);
          const where = `${row.screen} \`${row.el.name}\`, ${row.file.shape}, ${textOf(row.file)}`;
          const note = (what: string, line: string): void => { const k = `${where}: ${what}`; wrong[k] = (wrong[k] ?? 0) + 1; firstOf[k] ??= line; };
          if (s.how !== 'whole') note(s.how === 'faded' ? `under a fade by ${s.under} of ${row.width}` : s.how, `${row.name}, ${kid.name}, from ${from} to ${at}`);
          const again = there.controls.find((control) => control.name === kid.name && control.list === row.key);
          if (again?.reach !== undefined) note('the chip in hand moves the row on', `${row.name}, ${kid.name}, at ${at} on to ${again.reach / row.keyUnit}`);
          // NOT ASKED (this file's head): the sides the composer tells the painter to fade with the row there, beside the plan's.
          const sc = scrollOf(there, row.el)!;
          const fade = there.items.find((item) => item.fade !== undefined && item.fade.rect === sc.rect)?.fade;
          const sides = (left: boolean, right: boolean): string => `${left ? 'left' : ''}${left && right ? ' and ' : ''}${right ? 'right' : ''}` || 'neither side';
          const pair = `the composer tells ${fade === undefined ? 'no fade' : sides(fade.left > 0, fade.right > 0)}, more lies at ${sides(plan.left > 0, plan.right > 0)}`;
          told[pair] = (told[pair] ?? 0) + 1;
        }
      }
    }
    console.log(`chip-rows-place: ${rows.length} rows, ${brought} chips brought (from the row's rest and from its end), ${moved} of them move the row; too wide to stand whole between two fades: ${tooWide.join(' | ') || 'none'}`);
    console.log(`chip-rows-place: NOT ASKED, the fade told at the brought place (places): ${tallied(told)}`);
    console.log(`chip-rows-place: wrong (places; the first of each): ${Object.entries(wrong).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, n]) => `${k}: ${n} (${firstOf[k]})`).join(' | ') || 'none'}`);
    expect(brought).toBeGreaterThan(0);
    expect(moved).toBeGreaterThan(0);
    expect(tooWide).toEqual([]);
    expect(wrong).toEqual({});
  }, CHIP_ROWS_MS);
});
