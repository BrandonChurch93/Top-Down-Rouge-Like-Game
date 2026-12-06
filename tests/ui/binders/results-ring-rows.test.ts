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
//   no word of the damage or of the damage a second is wider than its box, and the name's words stand on no
//   more lines than its box holds where the row can grow (a list that scrolls);
//   with no form at hand the row stays as the file has it (the control).
// No number of the game is typed: the figures are the test's own digits.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { weapons } from '../../../src/data/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { count, each, kids } from '../../../src/ui/bind';
import { bind as bindResults } from '../../../src/ui/binders/results';
import { composedPicture } from '../../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, over, panesOf, widestPiece, widths, wordWidth } from '../../../src/ui/own-words';
import type { State } from '../../../src/sim/contract/index';
import { carried } from './g2-kit';

const SCREEN = 'defeat';
/** The moment of a defeat inside a boss's or a giant's ring (src/ui/flow.ts). */
const RING = 'defeat_boss_ring';
/** The moment of a defeat outside one: the form of the rows (src/ui/flow.ts). */
const ROWS_FORM = 'defeat_standard';
const RATE = 'run.result.damage_dps';
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const NEAR = 1e-6;
/** The test's own figures: a damage of this many digits, held for this many seconds. */
const DAMAGE = 9_999_999;
const HELD_S = 3;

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

interface Laid { at: string; elements: LayoutElement[]; rows: LayoutElement[]; ids: string[]; file: LayoutFile; form: LayoutFile | null }
/** Every ring file bound with every weapon of the data, a list's worth at a time; with the form at hand, or without. */
function laid(withForm: boolean): Laid[] {
  const { state, ui } = ended();
  const end = state.run.end!;
  const slot = state.build.weapons[0]!;
  const out: Laid[] = [];
  for (const { name, family, size, file } of ringFiles()) {
    const places = rowsOf(file.elements).length;
    expect(places, name).toBeGreaterThan(0);
    const form = formOf(family, size);
    for (let from = 0; from < IDS.length; from += places) {
      const ids = IDS.slice(from, from + places);
      // Each weapon dealt a little less than the one before it, so the rows stand in the list's order.
      state.stats.damageByWeapon = Object.fromEntries(ids.map((id, i) => [id, DAMAGE - i]));
      state.build.weapons = ids.map((id) => ({ ...structuredClone(slot), item: id, since: end.tick - HELD_S * stepHz() }));
      const elements = structuredClone(file.elements);
      bindResults(elements, { screen: SCREEN, state, ui, file, ...(withForm ? { sibling: (moment: string) => (moment === ROWS_FORM ? form : null) } : {}) });
      out.push({ at: `${name} from ${ids[0]}`, elements, rows: rowsOf(elements).filter((row) => row.hidden !== true), ids, file, form });
    }
  }
  return out;
}

describe('Defeat inside a ring: the rows of Damage by weapon in the form of a defeat outside one', () => {
  let all: Laid[] = [];
  beforeAll(async () => { await widths(); all = laid(true); });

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
        if (rate.vars?.dps !== count((DAMAGE - i) / HELD_S)) faults.push(`${at}: row ${i} says ${String(rate.vars?.dps)} a second`);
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

  it('no word of the damage or of the damage a second is wider than its box; a name stands on no more lines than its box holds where the row can grow', () => {
    const narrow: string[] = [], held: string[] = [];
    for (const { at, elements, rows, file } of all) {
      const panes = panesOf(elements);
      rows.forEach((row, i) => {
        for (const el of [damageIn(row)!, rateIn(row)]) {
          if (el === undefined || el.hidden === true) continue;
          const need = wordWidth(el, file)!;
          if (over(need, el.box![W]!)) narrow.push(`${at}: row ${i}: ${el.name}: ${need.toFixed(2)} units of words in a box of ${el.box![W]}`);
        }
        const title = nameIn(row)!;
        const asks = needOf(title, file)!;
        const grows = panes.some((pane) => holds(kids(pane), row));
        const said = `${at}: row ${i}: the name asks ${asks.height} of height in a box of ${title.box![H]}`;
        if (asks.height > title.box![H]! + NEAR) (grows ? narrow : held).push(said);
        if (over(widestPiece(title, file)!, title.box![W]!)) (grows ? narrow : held).push(`${at}: row ${i}: the name's widest piece ${widestPiece(title, file)!.toFixed(2)} in a box of ${title.box![W]}`);
      });
    }
    console.log(`ring rows: ${narrow.length} narrower than their words${narrow.length > 0 ? `; the first: ${narrow.slice(0, 3).join(' | ')}` : ''}; ${held.length} names in rows that cannot grow ask more than their box${held.length > 0 ? `; the first: ${held.slice(0, 3).join(' | ')}` : ''}`);
    expect(narrow).toEqual([]);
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
