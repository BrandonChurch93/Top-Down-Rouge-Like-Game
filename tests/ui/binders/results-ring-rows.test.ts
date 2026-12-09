// The rows of Damage by weapon of a defeat inside a boss's ring (the lead's ROW 4 of Dec 5, 2026: the ring's
// rows take the picture and the damage a second, in the form of the same family's Defeat outside a ring;
// game-plan/SCREENS-run.md l.868: "Damage by weapon ... with per-weapon total damage and DPS, top weapon
// highlighted"; l.1357: "listing each weapon carried with icon, final rank, total damage, and DPS").
// THE FAULT: the carried files of the moment `defeat_boss_ring` hold a row of a rule, a name and a dash, the
// picture's place empty: a ride lost in a ring showed its weapons with no picture and no damage a second.
// Held here, on the binder as the page calls it (with the file of the same family and Text size of the moment
// the form is read from, `BindContext.sibling`), in every carried file of the ring, with every weapon of the
// data in the rows:
//   every row shown holds its weapon's own picture and its damage a second, of the form's own side, style and
//   size;
//   the picture, the rule, the name, the damage and the damage a second stand inside their row and none meets
//   another; no row meets another;
//   no word of the damage or of the damage a second is wider than its box; every name stands on the lines its
//   box holds, and no word of it is wider than the box;
//   the rows shown stand whole in the box of their list, or the list is a window that scrolls, its rows clear of
//   the bar and its last row at rest showing a third or nothing;
//   a ground the file lays over a row's top (the hairline over it) keeps its height and its place from the row's
//   top where the row grows; one that spans the row's middle (the rule, the lit line) grows by what the row grew;
//   with no form at hand the row stays as the file has it (the control).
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
import { bind as bindResults } from '../../../src/ui/binders/results';
import { composedPicture } from '../../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, over, panesOf, widestPiece, widths, wordWidth } from '../../../src/ui/own-words';
import type { State } from '../../../src/sim/contract/index';
import { G2_READS_FILES_MS, carried, plain } from './g2-kit';

const SCREEN = 'defeat';
/** The moment of a defeat inside a boss's or a giant's ring (src/ui/flow.ts). */
const RING = 'defeat_boss_ring';
/** The moment of a defeat outside one: the form of the rows (src/ui/flow.ts); and the composed files' own name of a list of rows that scrolls. */
const ROWS_FORM = 'defeat_standard';
const ROWS_WINDOW = 'damage rows list';
const RATE = 'run.result.damage_dps';
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const NEAR = 1e-6;
/** A half: of a row's height, its middle. */
const HALF = 2;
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
const ringFiles = () => carried(SCREEN).filter((c) => c.moment === RING);
const formOf = (family: string, size: string): LayoutFile | null => carried(SCREEN).find((c) => c.moment === ROWS_FORM && c.family === family && c.size === size)?.file ?? null;

interface Laid { at: string; elements: LayoutElement[]; rows: LayoutElement[]; ids: string[]; file: LayoutFile; form: LayoutFile | null; digits: number; damage: number }
/**
 * Every ring file bound with every weapon of the data, a list's worth at a time, at every count of digits; with
 * the form at hand, or without. Every weapon of a list dealt the same, so the rows stand in the order of their
 * ids (the binder's own rule of equal damage), each held as long as gives the plan's longest damage a second.
 */
function laid(withForm: boolean): Laid[] {
  const { state, ui } = ended();
  const end = state.run.end!;
  const slot = state.build.weapons[0]!;
  const out: Laid[] = [];
  for (const { name, family, size, file } of ringFiles()) {
    const places = rowsOf(file.elements).length;
    expect(places, name).toBeGreaterThan(0);
    const form = formOf(family, size);
    const figureEl = damageIn(rowsOf(file.elements)[0]!)!;
    for (let digits = 1; digits <= MOST_DIGITS; digits++) for (let from = 0; from < IDS.length; from += places) {
      const ids = IDS.slice(from, from + places);
      const damage = figure(figureEl, file, digits);
      state.stats.damageByWeapon = Object.fromEntries(ids.map((id) => [id, damage]));
      state.build.weapons = ids.map((id) => ({ ...structuredClone(slot), item: id, since: end.tick - (damage / RATE_MOST) * stepHz() }));
      const elements = structuredClone(file.elements);
      bindResults(elements, { screen: SCREEN, state, ui, file, ...(withForm ? { sibling: (moment: string) => (moment === ROWS_FORM ? form : null) } : {}) });
      out.push({ at: `${name} from ${ids[0]}, ${count(damage)}`, elements, rows: rowsOf(elements).filter((row) => row.hidden !== true), ids, file, form, digits, damage });
    }
  }
  return out;
}

describe('Defeat inside a ring: the rows of Damage by weapon in the form of a defeat outside one', () => {
  let all: Laid[] = [];
  // The hook's own time limit, by its name (the lead's ruling of Dec 9, 2026, 3:57 AM MT: "Every beforeAll of
  // tests/ui/binders that READS THE CARRIED FILES carries the named limit G2_READS_FILES_MS as its second argument"):
  // it binds the carried files, as the tests do.
  beforeAll(async () => { await widths(); all = laid(true); }, G2_READS_FILES_MS);

  it('every file of the ring has its form of the same family and Text size, and the form holds a picture and a damage a second', () => {
    const files = ringFiles();
    expect(files.length).toBeGreaterThan(0);
    for (const { name, family, size } of files) {
      const form = formOf(family, size);
      expect(form, name).not.toBeNull();
      const rows = rowsOf(form!.elements);
      expect(rows.some((row) => artIn(row) !== undefined && rateIn(row) !== undefined), name).toBe(true);
    }
  });

  it('every row shown holds its weapon\'s own picture and its damage a second, of the form\'s side, style and size', () => {
    const faults: string[] = [];
    let held = 0;
    for (const { at, rows, ids, form } of all) {
      expect(rows.length, at).toBe(ids.length);
      const like = rowsOf(form!.elements).find((row) => artIn(row) !== undefined && rateIn(row) !== undefined)!;
      const [likeArt, likeRate] = [artIn(like)!, rateIn(like)!];
      rows.forEach((row, i) => {
        const [art, rate] = [artIn(row), rateIn(row)];
        held += 1;
        if (art === undefined || art.hidden === true) { faults.push(`${at}: row ${i} holds no picture`); return; }
        if (rate === undefined || rate.hidden === true) { faults.push(`${at}: row ${i} holds no damage a second`); return; }
        if (art.picture !== composedPicture(ids[i]!)) faults.push(`${at}: row ${i} shows ${art.picture}, not ${ids[i]}`);
        if (art.box![W] !== likeArt.box![W] || art.box![H] !== likeArt.box![H]) faults.push(`${at}: row ${i} picture ${art.box![W]} x ${art.box![H]}, the form's ${likeArt.box![W]} x ${likeArt.box![H]}`);
        if (rate.style !== likeRate.style || rate.size !== likeRate.size) faults.push(`${at}: row ${i} damage a second in ${rate.style} ${rate.size}, the form's ${likeRate.style} ${likeRate.size}`);
        if (rate.vars?.dps !== count(RATE_MOST)) faults.push(`${at}: row ${i} says ${String(rate.vars?.dps)} a second`);
      });
    }
    console.log(`ring rows: ${all.length} lists laid, ${held} rows, ${faults.length} faults${faults.length > 0 ? `; the first: ${faults.slice(0, 3).join(' | ')}` : ''}`);
    expect(held).toBeGreaterThan(all.length);
    expect(faults).toEqual([]);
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
      // The rows of one list stand in one box: none on another.
      const list = [...each(elements)].find((el) => kids(el).includes(rows[0]!));
      if (list !== undefined) rows.forEach((a, n) => { for (const b of rows.slice(n + 1)) if (kids(list).includes(b) && meets(a.box!, b.box!)) faults.push(`${at}: ${a.name} on ${b.name}`); });
    }
    console.log(`ring rows: ${faults.length} out of place${faults.length > 0 ? `; the first: ${faults.slice(0, 3).join(' | ')}` : ''}`);
    expect(faults).toEqual([]);
  });

  it('no word of the damage or of the damage a second is wider than its box; every name stands on the lines its box holds, no word of it wider than the box', () => {
    const narrow: string[] = [];
    let twoLines = 0;
    for (const { at, rows, file } of all) {
      rows.forEach((row, i) => {
        for (const el of [damageIn(row)!, rateIn(row)]) {
          if (el === undefined || el.hidden === true) continue;
          const need = wordWidth(el, file)!;
          if (over(need, el.box![W]!)) narrow.push(`${at}: row ${i}: ${el.name}: ${need.toFixed(2)} units of words in a box of ${el.box![W]}`);
        }
        const title = nameIn(row)!;
        const asks = needOf(title, file)!;
        if (asks.lines > 1) twoLines += 1;
        if (asks.lines > (title.lines ?? 1)) narrow.push(`${at}: row ${i}: the name asks ${asks.lines} lines and is told ${title.lines ?? 1}`);
        if (asks.height > title.box![H]! + NEAR) narrow.push(`${at}: row ${i}: the name asks ${asks.height} of height in a box of ${title.box![H]}`);
        if (over(widestPiece(title, file)!, title.box![W]!)) narrow.push(`${at}: row ${i}: the name's widest piece ${widestPiece(title, file)!.toFixed(2)} in a box of ${title.box![W]}`);
      });
    }
    console.log(`ring rows: ${narrow.length} narrower than their words${narrow.length > 0 ? `; the first: ${narrow.slice(0, 3).join(' | ')}` : ''}; ${twoLines} names on more lines than one`);
    expect(narrow).toEqual([]);
  });

  it('the rows shown stand whole in the box of their list, or the list is a window that scrolls: its rows clear of the bar, its last row at rest showing a third or nothing', () => {
    const faults: string[] = [];
    const windows = new Map<string, number>();
    let made = 0, whole = 0;
    for (const { at, elements, rows, file, digits } of all) {
      const holder = [...each(elements)].find((el) => kids(el).includes(rows[0]!))!;
      const foot = Math.max(...rows.map((row) => row.box![Y]! + row.box![H]!));
      const pane = [...panesOf(elements)].reverse().find((p) => holds(kids(p), rows[0]!));
      const composed = panesOf(file.elements).length > 0;
      if (pane === undefined) {
        // No window: the holder is the file's own, and every row ends inside it.
        whole += 1;
        if (composed) faults.push(`${at}: the file's window is gone`);
        if (foot > holder.box![H]! + NEAR) faults.push(`${at}: the rows end at ${foot} in a list of ${holder.box![H]} that does not scroll`);
        continue;
      }
      if (!composed) {
        made += 1;
        windows.set(`${file.shape} at ${file.text_scale ?? 1}, ${digits} digits`, (windows.get(`${file.shape} at ${file.text_scale ?? 1}, ${digits} digits`) ?? 0) + 1);
        if (pane.name !== ROWS_WINDOW) faults.push(`${at}: the window is named ${pane.name}`);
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
    console.log(`ring rows: ${whole} lists whole in their box, ${made} in a window the binder made (${[...windows].map(([k, n]) => `${k}: ${n}`).join('; ')}); ${faults.length} faults${faults.length > 0 ? `; the first: ${faults.slice(0, 3).join(' | ')}` : ''}`);
    expect(faults).toEqual([]);
  });

  it('a ground the file lays over a row\'s top (a hairline) keeps its height and its place from the row\'s top where the row grows; one that spans the row\'s middle grows by what the row grew', () => {
    const faults: string[] = [];
    let over = 0, spans = 0, grown = 0;
    for (const { at, rows, file } of all) {
      const sample = rowsOf(file.elements);
      rows.forEach((row, i) => {
        // The rows shown are the file's first places, in their order.
        const was = sample[i]!;
        const grew = row.box![H]! - was.box![H]!;
        if (grew <= NEAR) return;
        grown += 1;
        const middle = was.box![H]! / HALF;
        for (const k of kids(row)) {
          const old = kids(was).find((o) => o.name === k.name);
          if (old?.box === undefined || k.box === undefined || k === nameIn(row) || k === damageIn(row)) continue;
          if (old.box[Y]! + old.box[H]! <= middle) {
            over += 1;
            if (Math.abs(k.box[Y]! - old.box[Y]!) > NEAR || Math.abs(k.box[H]! - old.box[H]!) > NEAR) faults.push(`${at}: row ${i} grew ${grew}: ${k.name} stands at ${k.box[Y]} and is ${k.box[H]} high, the file's at ${old.box[Y]} and ${old.box[H]} high`);
          } else if (old.box[Y]! < middle) {
            spans += 1;
            if (Math.abs(k.box[Y]! - old.box[Y]!) > NEAR || Math.abs(k.box[H]! - (old.box[H]! + grew)) > NEAR) faults.push(`${at}: row ${i} grew ${grew}: ${k.name} stands at ${k.box[Y]} and is ${k.box[H]} high, the file's at ${old.box[Y]} and ${old.box[H]} high`);
          }
        }
      });
    }
    console.log(`ring rows: ${grown} rows grew; ${over} grounds over a row's top, ${spans} that span its middle; ${faults.length} faults in ${new Set(faults.map((f) => f.split(' from ')[0])).size} files${faults.length > 0 ? `; the first: ${faults.slice(0, 3).join(' | ')}` : ''}`);
    expect(over).toBeGreaterThan(0);
    expect(spans).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });

  it('RED CONTROL: with no form at hand a row stays as the file has it, with no picture and no damage a second', () => {
    const bare = laid(false);
    expect(bare.length).toBeGreaterThan(0);
    for (const { at, rows } of bare) for (const row of rows) {
      expect(artIn(row), at).toBeUndefined();
      expect(rateIn(row), at).toBeUndefined();
    }
  });
});
