// The rows of Damage by weapon of a Victory and of a defeat outside a ring, laid about their own words as the
// rows of a defeat inside a ring are (the lead's ruling of Dec 6, 2026, 5:30 AM MT: "YOUR FINDING (Defeat
// outside a ring, a long name on two lines in rows that cannot grow): a T52 row of its own"; of 5:45 AM MT: "the
// standard's rows laid about their own words as the ring's (the iPad's name box narrower than "Cinder
// Hatchets")"; LR363: rows and text never shrink; game-plan/GAME-PLAN-text.md l.34: "never smaller type", "a row
// or card grows in height").
// THE FAULT: a carried file whose rows hold a picture and a damage a second gives a weapon's name a box of its
// sample's words, on one line, in a row of one height. A weapon of the data whose name asks more (on the iPad
// the box is narrower than the longest name of the data on one line), or whose damage asks the name's room, has
// its name told more lines than its box is high: the words stand over the row under it, in a list no row of
// which grows and which does not scroll.
// Held here, on the binder as the page calls it, in every carried file of Victory and of Defeat whose rows hold
// a picture and a damage a second, with every weapon of the data in the rows, at one digit of damage up to
// seven, each with the plan's longest damage a second:
//   the picture, the rule, the name, the damage and the damage a second stand inside their row and none meets
//   another; no row meets another;
//   no word of the damage or of the damage a second is wider than its box; every name stands on the lines its
//   box holds, in a box as high as they ask, and no word of it is wider than the box;
//   the rows shown stand whole in the box of their list, or the list is a window that scrolls, its rows clear of
//   the bar and its last row at rest showing a third or nothing; a window the file composes is never gone;
//   AS THE RING'S: in a family and Text size whose two files compose no window, the rows of the defeat inside a
//   ring and of the defeat outside one, with the same weapons and the same damage, are of one width, their
//   names, their damage and their damage a second at the same left edge and of the same width, their names on
//   as many lines (the height of a row is its file's: the ring's rows are composed the lower).
//   ONE COLUMN (the lead's condition of Dec 6, 2026, 6:06 AM MT: "within one list the totals share ONE right
//   edge and the damage a second shares one right edge (the widest figure of that list sets the column), in
//   every file of Victory and of Defeat; no row's figures stand ragged against its neighbours"): in every
//   carried file of the two screens, the ring's with its form at hand, with a list whose rows hold figures of
//   different lengths: the damage a second of every row ends at one right edge, in a box that holds the widest
//   of the list; the totals end at one right edge where they stand beside the name, and begin at one left edge
//   where they stand under it (there they are aligned left, as the composed files of the larger Text sizes lay
//   them).
// No number of the game is typed: the damage is the test's own digits (one to seven of the widest digit of the
// figure's face), the damage a second the longest the plan lays for, read by its name.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { weapons } from '../../../src/data/index';
import { placeholders } from '../../../src/data/text';
import rules from '../../../src/data/ui/rules.json';
import { stepHz } from '../../../src/sim/contract/ticks';
import { count, each, kids } from '../../../src/ui/bind';
import { LAST_ROW_SHOWS } from '../../../src/ui/binders/chest';
import { bind as bindResults, screens } from '../../../src/ui/binders/results';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, over, panesOf, widestPiece, widths, wordWidth } from '../../../src/ui/own-words';
import type { State } from '../../../src/sim/contract/index';
import { carried, G2_READS_FILES_MS, plain } from './g2-kit';

/** The moment of a defeat inside a boss's or a giant's ring, and of a defeat outside one, the form of its rows (src/ui/flow.ts). */
const RING = 'defeat_boss_ring';
const ROWS_FORM = 'defeat_standard';
const RATE = 'run.result.damage_dps';
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const NEAR = 1e-6;
const DIGITS = '0123456789';
/**
 * The test's own counts: a damage of the digits a sample of the files holds, and of the most the figures' test
 * gives it (tests/ui/binders/results-figures.test.ts, MOST.damage). The damage a second is the longest the plan
 * lays for (game-plan/GAME-PLAN-text.md, `{dps}`, read by its name).
 */
const MOST_DIGITS = 7;
const RATE_MOST = plain(placeholders.dps!.longest);
/** The figure of `digits` digits made of the widest digit of an element's face at a file's size. */
function figure(el: LayoutElement, file: LayoutFile, digits: number): number {
  const wide = [...DIGITS].sort((a, b) => wordWidth(el, file, b)! - wordWidth(el, file, a)!)[0]!;
  return Number(wide === DIGITS[0] ? DIGITS[1] + wide.repeat(digits - 1) : wide.repeat(digits));
}

/** A ride ended by End the run: a state with its end, for the binder. */
function ended(): { state: State; ui: ReturnType<ReturnType<typeof makeCore>['ui']> } {
  const core = makeCore(WINDOW_NAMES[0]!);
  core.act('menu.title.ride');
  core.step();
  for (const id of END) { core.act(id); core.step(); }
  const state = core.state()!;
  expect(state.run.end).not.toBeNull();
  return { state: structuredClone(state), ui: core.ui() };
}

const isRow = (el: LayoutElement): boolean => /^damage row [^,]*$/.test(el.name) && kids(el).length > 0;
const rowsOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter(isRow);
const artIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage art /.test(k.name) && k.picture !== undefined);
const ruleIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage rule /.test(k.name));
const nameIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage name /.test(k.name));
const damageIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage (?!art |row |name |rule |per second )/.test(k.name) && k.text !== undefined);
const rateIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => k.text_key === RATE);
const lapsAcross = (a: number[], b: number[]): boolean => a[X]! < b[X]! + b[W]! - NEAR && b[X]! < a[X]! + a[W]! - NEAR;
const lapsDown = (a: number[], b: number[]): boolean => a[Y]! < b[Y]! + b[H]! - NEAR && b[Y]! < a[Y]! + a[H]! - NEAR;
const meets = (a: number[], b: number[]): boolean => lapsAcross(a, b) && lapsDown(a, b);
const holds = (list: LayoutElement[], el: LayoutElement): boolean => list.some((k) => k === el || holds(kids(k), el));

const IDS = Object.keys(weapons).sort();
type Screen = (typeof screens)[number];
interface Own { screen: Screen; name: string; moment: string; family: string; size: string; file: LayoutFile }
/** Every carried file of the two screens whose rows hold a picture and a damage a second. */
const ownFiles = (): Own[] => screens.flatMap((screen) => carried(screen).filter((c) => rowsOf(c.file.elements).some((row) => artIn(row) !== undefined && rateIn(row) !== undefined)).map((c) => ({ screen, ...c })));
const fileOf = (moment: string, family: string, size: string): LayoutFile | null => carried('defeat').find((c) => c.moment === moment && c.family === family && c.size === size)?.file ?? null;

interface Laid { at: string; name: string; moment: string; family: string; size: string; elements: LayoutElement[]; rows: LayoutElement[]; ids: string[]; file: LayoutFile; digits: number }
/** A file bound with a list of weapons, each dealt the same damage of `digits` digits and held as long as gives the plan's longest damage a second. */
function bound(state: State, ui: ReturnType<typeof ended>['ui'], screen: Screen, file: LayoutFile, ids: string[], digits: number, sibling?: (moment: string) => LayoutFile | null): { elements: LayoutElement[]; damage: number } {
  const end = state.run.end!;
  const slot = state.build.weapons[0]!;
  const damage = figure(damageIn(rowsOf(file.elements)[0]!)!, file, digits);
  state.stats.damageByWeapon = Object.fromEntries(ids.map((id) => [id, damage]));
  state.build.weapons = ids.map((id) => ({ ...structuredClone(slot), item: id, since: end.tick - (damage / RATE_MOST) * stepHz() }));
  const elements = structuredClone(file.elements);
  bindResults(elements, { screen, state, ui, file, ...(sibling === undefined ? {} : { sibling }) });
  return { elements, damage };
}
/**
 * Every file bound with every weapon of the data, a list's worth at a time, at every count of digits. Every
 * weapon of a list dealt the same, so the rows stand in the order of their ids (the binder's own rule of equal
 * damage).
 */
function laid(): Laid[] {
  const { state, ui } = ended();
  const out: Laid[] = [];
  for (const { screen, name, moment, family, size, file } of ownFiles()) {
    const places = rowsOf(file.elements).length;
    for (let digits = 1; digits <= MOST_DIGITS; digits++) for (let from = 0; from < IDS.length; from += places) {
      const ids = IDS.slice(from, from + places);
      const { elements, damage } = bound(state, ui, screen, file, ids, digits);
      out.push({ at: `${name} from ${ids[0]}, ${count(damage)}`, name, moment, family, size, elements, rows: rowsOf(elements).filter((row) => row.hidden !== true), ids, file, digits });
    }
  }
  return out;
}
/** The digits of the plan's longest damage a second. */
const RATE_DIGITS = String(RATE_MOST).length;
/**
 * A file bound with a list of weapons whose figures differ in length: the first row's damage of the most
 * digits and a damage a second of one digit, each row under it a digit less of damage (to one) and a digit more
 * a second (to the plan's longest).
 */
function mixed(state: State, ui: ReturnType<typeof ended>['ui'], screen: Screen, file: LayoutFile, ids: string[], sibling?: (moment: string) => LayoutFile | null): LayoutElement[] {
  const end = state.run.end!;
  const slot = state.build.weapons[0]!;
  const sample = rowsOf(file.elements)[0]!;
  const rateEl = rateIn(sample) ?? damageIn(sample)!;
  const damages = ids.map((_, i) => figure(damageIn(sample)!, file, Math.max(1, MOST_DIGITS - i)));
  const rates = ids.map((_, i) => figure(rateEl, file, Math.min(RATE_DIGITS, i + 1)));
  state.stats.damageByWeapon = Object.fromEntries(ids.map((id, i) => [id, damages[i]!]));
  state.build.weapons = ids.map((id, i) => ({ ...structuredClone(slot), item: id, since: end.tick - (damages[i]! / rates[i]!) * stepHz() }));
  const elements = structuredClone(file.elements);
  bindResults(elements, { screen, state, ui, file, ...(sibling === undefined ? {} : { sibling }) });
  return elements;
}
const tell = (faults: string[]): string => `${faults.length} faults${faults.length > 0 ? ` in ${new Set(faults.map((f) => f.split(' from ')[0])).size} files; the first: ${faults.slice(0, 3).join(' | ')}` : ''}`;

describe('Victory and Defeat outside a ring: the rows of Damage by weapon laid about their own words', () => {
  let all: Laid[] = [];
  beforeAll(async () => { await widths(); all = laid(); }, G2_READS_FILES_MS);

  it('files of both screens hold rows with a picture and a damage a second, and every list of weapons is shown whole in them', () => {
    const files = ownFiles();
    expect(new Set(files.map((f) => f.screen)).size).toBe(screens.length);
    expect(files.some((f) => f.moment === ROWS_FORM)).toBe(true);
    expect(files.some((f) => f.moment === RING)).toBe(false);
    for (const { at, rows, ids } of all) expect(rows.length, at).toBe(ids.length);
    console.log(`own rows: ${files.length} files, ${all.length} lists laid, ${all.reduce((n, l) => n + l.rows.length, 0)} rows`);
  });

  it('the picture, the rule, the name, the damage and the damage a second stand inside their row and none meets another; no row meets another', () => {
    const faults: string[] = [];
    for (const { at, elements, rows } of all) {
      rows.forEach((row, i) => {
        const parts = [artIn(row), ruleIn(row), nameIn(row), damageIn(row), rateIn(row)].filter((el): el is LayoutElement => el?.box !== undefined && el.hidden !== true);
        for (const el of parts) {
          const b = el.box!;
          if (b[X]! < -NEAR || b[Y]! < -NEAR || b[X]! + b[W]! > row.box![W]! + NEAR || b[Y]! + b[H]! > row.box![H]! + NEAR) faults.push(`${at}: row ${i}: ${el.name} [${b.join(', ')}] out of its row ${row.box![W]} x ${row.box![H]}`);
        }
        parts.forEach((a, n) => { for (const b of parts.slice(n + 1)) if (meets(a.box!, b.box!)) faults.push(`${at}: row ${i}: ${a.name} on ${b.name}`); });
      });
      const list = [...each(elements)].find((el) => kids(el).includes(rows[0]!));
      if (list !== undefined) rows.forEach((a, n) => { for (const b of rows.slice(n + 1)) if (kids(list).includes(b) && meets(a.box!, b.box!)) faults.push(`${at}: ${a.name} on ${b.name}`); });
    }
    console.log(`own rows: out of place: ${tell(faults)}`);
    expect(faults).toEqual([]);
  });

  it('no word of the damage or of the damage a second is wider than its box; every name stands on the lines its box holds, in a box as high as they ask, no word of it wider than the box', () => {
    const faults: string[] = [];
    const by = new Map<string, number[]>();
    let twoLines = 0;
    for (const { at, rows, file, family, size, digits } of all) {
      rows.forEach((row, i) => {
        const before = faults.length;
        for (const el of [damageIn(row)!, rateIn(row)]) {
          if (el === undefined || el.hidden === true) continue;
          const need = wordWidth(el, file)!;
          if (over(need, el.box![W]!)) faults.push(`${at}: row ${i}: ${el.name}: ${need.toFixed(2)} units of words in a box of ${el.box![W]}`);
        }
        const title = nameIn(row)!;
        const asks = needOf(title, file)!;
        if (asks.lines > 1) twoLines += 1;
        if (asks.lines > (title.lines ?? 1)) faults.push(`${at}: row ${i}: the name asks ${asks.lines} lines and is told ${title.lines ?? 1}`);
        if (asks.height > title.box![H]! + NEAR) faults.push(`${at}: row ${i}: the name asks ${asks.height} of height in a box of ${title.box![H]}`);
        if (over(widestPiece(title, file)!, title.box![W]!)) faults.push(`${at}: row ${i}: the name's widest piece ${widestPiece(title, file)!.toFixed(2)} in a box of ${title.box![W]}`);
        if (faults.length > before) by.set(`${family}${size}`, [...(by.get(`${family}${size}`) ?? []), digits]);
      });
    }
    console.log(`own rows: narrower than their words: ${tell(faults)}; rows at fault (${[...by].map(([k, n]) => `${k}: ${n.length} from ${Math.min(...n)} digits`).join('; ')}); ${twoLines} names on more lines than one`);
    expect(faults).toEqual([]);
  });

  it('the rows shown stand whole in the box of their list, or the list is a window that scrolls: its rows clear of the bar, its last row at rest showing a third or nothing; a window the file composes is never gone', () => {
    const faults: string[] = [];
    const windows = new Map<string, number>();
    let made = 0, whole = 0;
    for (const { at, elements, rows, file, digits } of all) {
      const holder = [...each(elements)].find((el) => kids(el).includes(rows[0]!))!;
      const foot = Math.max(...rows.map((row) => row.box![Y]! + row.box![H]!));
      const pane = [...panesOf(elements)].reverse().find((p) => holds(kids(p), rows[0]!));
      const composed = panesOf(file.elements).some((p) => holds(kids(p), rowsOf(file.elements)[0]!));
      if (pane === undefined) {
        whole += 1;
        if (composed) faults.push(`${at}: the file's window is gone`);
        if (foot > holder.box![H]! + NEAR) faults.push(`${at}: the rows end at ${foot} in a list of ${holder.box![H]} that does not scroll`);
        continue;
      }
      if (!composed) {
        made += 1;
        const key = `${file.shape} at ${file.text_scale ?? 1}, ${digits} digits`;
        windows.set(key, (windows.get(key) ?? 0) + 1);
        if (foot <= pane.box![H]! + NEAR) faults.push(`${at}: a window was made about rows that end at ${foot} of ${pane.box![H]}`);
      }
      const bar = (rules.shapes as unknown as Record<string, { scrollbar_w: number }>)[file.shape]!.scrollbar_w;
      for (const row of rows) if (holder.box![X]! + row.box![X]! + row.box![W]! > pane.box![W]! - bar + NEAR) faults.push(`${at}: ${row.name} reaches under the bar`);
      if (!kids(pane).includes(holder)) continue;
      const room = pane.box![H]! - holder.box![Y]!;
      const cut = rows.findIndex((row) => row.box![Y]! + row.box![H]! > room + NEAR);
      if (cut <= 0) continue;
      const shows = room - rows[cut]!.box![Y]!;
      const above = rows[cut - 1]!.box![Y]! + rows[cut - 1]!.box![H]!;
      if (shows > NEAR && shows < rows[cut]!.box![H]! * LAST_ROW_SHOWS - NEAR) faults.push(`${at}: the last row at rest shows ${shows.toFixed(2)} of ${rows[cut]!.box![H]}`);
      if (shows <= NEAR && Math.abs(above - room) > NEAR) faults.push(`${at}: a bare band of ${(room - above).toFixed(2)} under the last whole row`);
    }
    console.log(`own rows: ${whole} lists whole in their box, ${made} in a window the binder made (${[...windows].map(([k, n]) => `${k}: ${n}`).join('; ')}); ${tell(faults)}`);
    expect(faults).toEqual([]);
  });

  it('ONE COLUMN: in every file of Victory and of Defeat, in a list whose figures differ in length, the damage a second of every row ends at one right edge in a box that holds the widest; the totals end at one right edge beside the name, or begin at one left edge under it', () => {
    const { state, ui } = ended();
    const faults: string[] = [];
    let lists = 0, beside = 0, under = 0, lengths = 0;
    for (const screen of screens) for (const { name, moment, family, size, file } of carried(screen)) {
      const places = rowsOf(file.elements).length;
      if (places === 0) continue;
      const form = moment === RING ? fileOf(ROWS_FORM, family, size) : null;
      for (let from = 0; from < IDS.length; from += places) {
        const ids = IDS.slice(from, from + places);
        const elements = mixed(state, ui, screen, file, ids, form === null ? undefined : (m) => (m === ROWS_FORM ? form : null));
        const rows = rowsOf(elements).filter((row) => row.hidden !== true);
        const at = `${name} from ${ids[0]}`;
        expect(rows.length, at).toBe(ids.length);
        lists += 1;
        const rates = rows.flatMap((row) => { const el = rateIn(row); return el?.box === undefined || el.hidden === true ? [] : [el]; });
        const totals = rows.map((row) => damageIn(row)!);
        lengths = Math.max(lengths, new Set(totals.map((el) => el.text!.length)).size);
        // The damage a second: one right edge, each aligned to it, its box as wide as the widest of the list asks.
        const widest = Math.max(0, ...rates.map((el) => wordWidth(el, file)!));
        for (const el of rates) {
          if (el.align !== 'right') faults.push(`${at}: ${el.name} is aligned ${el.align ?? 'left'}`);
          if (Math.abs(el.box![X]! + el.box![W]! - (rates[0]!.box![X]! + rates[0]!.box![W]!)) > NEAR) faults.push(`${at}: ${el.name} ends at ${el.box![X]! + el.box![W]!}, the first row's at ${rates[0]!.box![X]! + rates[0]!.box![W]!}`);
          if (over(widest, el.box![W]!)) faults.push(`${at}: ${el.name} in a box of ${el.box![W]}, the widest of the list asks ${widest.toFixed(2)}`);
        }
        // The totals: beside the name one right edge, under it one left edge; one way in the whole list.
        const sides = new Set(totals.map((el) => el.align ?? 'left'));
        if (sides.size !== 1) faults.push(`${at}: the totals are aligned ${[...sides].join(' and ')}`);
        const right = sides.has('right');
        if (right) beside += 1; else under += 1;
        const edge = (el: LayoutElement): number => (right ? el.box![X]! + el.box![W]! : el.box![X]!);
        for (const el of totals) {
          if (Math.abs(edge(el) - edge(totals[0]!)) > NEAR) faults.push(`${at}: ${el.name} ${el.text} has its ${right ? 'right' : 'left'} edge at ${edge(el)}, the first row's at ${edge(totals[0]!)}`);
          if (over(wordWidth(el, file)!, el.box![W]!)) faults.push(`${at}: ${el.name} ${el.text}: ${wordWidth(el, file)!.toFixed(2)} units of words in a box of ${el.box![W]}`);
        }
      }
    }
    console.log(`own rows: one column: ${lists} lists of figures of ${lengths} lengths (${beside} with the totals beside the name, ${under} under it); ${tell(faults)}`);
    expect(lists).toBeGreaterThan(0);
    expect(lengths).toBeGreaterThan(1);
    expect(beside).toBeGreaterThan(0);
    expect(under).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });

  it('AS THE RING\'S: where neither file composes a window, the rows of a defeat inside a ring and of a defeat outside one, with the same weapons and damage, are of one width, their names, damage and damage a second at the same left edge and of the same width, their names on as many lines', () => {
    const { state, ui } = ended();
    const faults: string[] = [];
    let pairs = 0, rowsHeld = 0;
    for (const { screen, name, moment, family, size, file } of ownFiles()) {
      if (moment !== ROWS_FORM) continue;
      const ring = fileOf(RING, family, size);
      if (ring === null || panesOf(ring.elements).length > 0 || panesOf(file.elements).length > 0) continue;
      const places = Math.min(rowsOf(file.elements).length, rowsOf(ring.elements).length);
      for (let digits = 1; digits <= MOST_DIGITS; digits++) for (let from = 0; from < IDS.length; from += places) {
        const ids = IDS.slice(from, from + places);
        const mine = rowsOf(bound(state, ui, screen, file, ids, digits).elements).filter((row) => row.hidden !== true);
        const rings = rowsOf(bound(state, ui, screen, ring, ids, digits, (m) => (m === ROWS_FORM ? file : null)).elements).filter((row) => row.hidden !== true);
        pairs += 1;
        expect(mine.length, name).toBe(ids.length);
        expect(rings.length, name).toBe(ids.length);
        mine.forEach((row, i) => {
          rowsHeld += 1;
          const other = rings[i]!;
          const at = `${name} from ${ids[0]}, ${digits} digits: row ${i}`;
          if (Math.abs(row.box![W]! - other.box![W]!) > NEAR) faults.push(`${at}: ${row.box![W]} wide, the ring's ${other.box![W]}`);
          for (const part of [nameIn, damageIn, rateIn]) {
            const [a, b] = [part(row)!, part(other)!];
            if ([X, W].some((k) => Math.abs(a.box![k]! - b.box![k]!) > NEAR)) faults.push(`${at}: ${a.name} at ${a.box![X]}, ${a.box![W]} wide, the ring's at ${b.box![X]}, ${b.box![W]} wide`);
          }
          if ((nameIn(row)!.lines ?? 1) !== (nameIn(other)!.lines ?? 1)) faults.push(`${at}: the name on ${nameIn(row)!.lines ?? 1} lines, the ring's on ${nameIn(other)!.lines ?? 1}`);
        });
      }
    }
    console.log(`own rows: as the ring's: ${pairs} pairs of lists, ${rowsHeld} rows; ${tell(faults)}`);
    expect(pairs).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });
});
