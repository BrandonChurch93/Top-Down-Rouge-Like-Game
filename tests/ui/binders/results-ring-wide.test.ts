// The two boxes of a defeat inside a boss's ring at the widths of a defeat outside one (the lead's ruling of
// Dec 6, 2026, 5:37 AM MT: "THE WIDER ROWS BY THE BINDER (the ring's two boxes take their left edge and width
// from the standard file of the same family and Text size), red first, T52; no file of the composer").
// THE FAULT: LR494 (2)(h) says "At 100% nothing scrolls". The carried files of the ring that compose no window
// about a part of their two boxes (the computer's and the iPad's at Text 100) were composed on a sample of dashes, so their two
// boxes are of one width; the file of a defeat outside a ring gives the gold box its least and the rows the rest.
// In the ring's narrower rows a name asked a second line where the same weapons at the same damage stand on one
// line outside a ring; the rows grew, and the list scrolled at Text 100 (tests/ui/binders/results-ring-rows.test.ts:
// 20 of 252 lists in a window the binder made).
// Held here, on the binder as the page calls it, in every carried file of the ring, with every weapon of the data:
//   in a file of the ring that composes no window about a part of its two boxes, every part of the two boxes stands at the left
//   edge and of the width of the same part of the form's file, at the top and of the height the ring's file
//   gives it; the gold's amounts end at their list's right edge; no part reaches out of its box and the two
//   boxes do not meet; the rows are as wide as their list (less the bar's room in a window);
//   a list of the ring scrolls, or a row of it grows, only where the form's own rows, bound with the same
//   weapons and the same damage, grow or scroll too (the form's rows are laid by the same rule,
//   tests/ui/binders/results-own-rows.test.ts);
//   CONTROL: a file of the ring that composes a window about one keeps the left edge and the width of every
//   part of its two boxes (above Text 100 a list may scroll; the composer's windows are laid for the file's widths).
// No number of the game is typed: the damage is the test's own digits, the damage a second the plan's longest.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { weapons } from '../../../src/data/index';
import { placeholders } from '../../../src/data/text';
import rules from '../../../src/data/ui/rules.json';
import { stepHz } from '../../../src/sim/contract/ticks';
import { count, each, kids } from '../../../src/ui/bind';
import { bind as bindResults } from '../../../src/ui/binders/results';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { panesOf, widths, wordWidth } from '../../../src/ui/own-words';
import type { State } from '../../../src/sim/contract/index';
import { G2_READS_FILES_MS, carried, plain } from './g2-kit';

const SCREEN = 'defeat';
/** The moment of a defeat inside a boss's or a giant's ring (src/ui/flow.ts). */
const RING = 'defeat_boss_ring';
/** The moment of a defeat outside one: the form of the rows and of the two boxes (src/ui/flow.ts). */
const ROWS_FORM = 'defeat_standard';
/** The family whose lists the rule of the sum lays (src/ui/binders/results.ts, `sumOutside`). */
const SIDEWAYS = 'sideways_phone';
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
const damageIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage (?!art |row |name |rule |per second )/.test(k.name) && k.text !== undefined);
const holds = (list: LayoutElement[], el: LayoutElement): boolean => list.some((k) => k === el || holds(kids(k), el));

const IDS = Object.keys(weapons).sort();
const ringFiles = () => carried(SCREEN).filter((c) => c.moment === RING);
const formOf = (family: string, size: string): LayoutFile | null => carried(SCREEN).find((c) => c.moment === ROWS_FORM && c.family === family && c.size === size)?.file ?? null;


/** The parts of the two boxes under the stats, by the composed files' own names of them. */
const PARTS = [/^gold box /, /^strip GOLD$/, /^gold lines$/, /^total gold: /, /^damage box /, /^head Damage by weapon$/];
const GOLD_BOX = PARTS[0]!;
const GOLD_LINES = PARTS[2]!;
const DAMAGE_BOX = PARTS[4]!;
const partOf = (elements: LayoutElement[], like: RegExp): LayoutElement | undefined => [...each(elements)].find((el) => like.test(el.name));
const holderOf = (elements: LayoutElement[]): LayoutElement => { const first = rowsOf(elements)[0]!; return [...each(elements)].find((el) => kids(el).includes(first))!; };
/** A file of the ring that composes no window about a part of its two boxes: nothing of them may scroll as composed. */
const composesNoWindow = (file: LayoutFile): boolean => {
  const parts = [holderOf(file.elements), ...PARTS.flatMap((like) => partOf(file.elements, like) ?? [])];
  return !panesOf(file.elements).some((p) => parts.some((el) => p === el || holds(kids(p), el) || holds(kids(el), p)));
};
/** Where an element stands on the page: its box moved by the boxes of what holds it. */
function onPage(elements: LayoutElement[], el: LayoutElement): number[] | null {
  const walk = (list: LayoutElement[], dx: number, dy: number): number[] | null => {
    for (const k of list) {
      if (k.box === undefined) continue;
      if (k === el) return [dx + k.box[X]!, dy + k.box[Y]!, k.box[W]!, k.box[H]!];
      const got = walk(kids(k), dx + k.box[X]!, dy + k.box[Y]!);
      if (got !== null) return got;
    }
    return null;
  };
  return walk(elements, 0, 0);
}

interface Laid { at: string; name: string; elements: LayoutElement[]; formBound: LayoutElement[]; rows: LayoutElement[]; file: LayoutFile; form: LayoutFile; digits: number }
/** Every ring file bound with every weapon of the data, a list's worth at a time, at every count of digits; and its form's file bound with the same. */
function laid(): Laid[] {
  const { state, ui } = ended();
  const end = state.run.end!;
  const slot = state.build.weapons[0]!;
  const out: Laid[] = [];
  for (const { name, family, size, file } of ringFiles()) {
    const places = rowsOf(file.elements).length;
    const form = formOf(family, size);
    expect(form, name).not.toBeNull();
    const figureEl = damageIn(rowsOf(file.elements)[0]!)!;
    for (let digits = 1; digits <= MOST_DIGITS; digits++) for (let from = 0; from < IDS.length; from += places) {
      const ids = IDS.slice(from, from + places);
      const damage = figure(figureEl, file, digits);
      state.stats.damageByWeapon = Object.fromEntries(ids.map((id) => [id, damage]));
      state.build.weapons = ids.map((id) => ({ ...structuredClone(slot), item: id, since: end.tick - (damage / RATE_MOST) * stepHz() }));
      const sibling = (moment: string): LayoutFile | null => (moment === ROWS_FORM ? form : null);
      const elements = structuredClone(file.elements);
      bindResults(elements, { screen: SCREEN, state, ui, file, sibling });
      const formBound = structuredClone(form!.elements);
      bindResults(formBound, { screen: SCREEN, state, ui, file: form!, sibling });
      out.push({ at: `${name} from ${ids[0]}, ${count(damage)}`, name, elements, formBound, rows: rowsOf(elements).filter((row) => row.hidden !== true), file, form: form!, digits });
    }
  }
  return out;
}

describe('Defeat inside a ring: the two boxes at the widths of a defeat outside one, where the file composes no window about them', () => {
  let all: Laid[] = [];
  let open: Laid[] = [];
  // The hook's own time limit, by its name (the lead's ruling of Dec 9, 2026, 3:57 AM MT: "Every beforeAll of
  // tests/ui/binders that READS THE CARRIED FILES carries the named limit G2_READS_FILES_MS as its second argument"):
  // it binds the carried files, as the tests do.
  beforeAll(async () => { await widths(); all = laid(); open = all.filter((l) => composesNoWindow(l.file)); }, G2_READS_FILES_MS);

  it('some files of the ring compose no window about a part of their two boxes, and each holds every part, as its form does', () => {
    const names = [...new Set(open.map((l) => l.name))];
    console.log(`ring wide: ${names.length} files of the ring compose no window about their two boxes (${names.join(', ')}), ${open.length} lists of ${all.length}`);
    expect(names.length).toBeGreaterThan(0);
    expect(names.length).toBeLessThan(new Set(all.map((l) => l.name)).size);
    for (const { name, file, form } of open) for (const like of PARTS) {
      expect(partOf(file.elements, like)?.box, `${name} ${like}`).toBeDefined();
      expect(partOf(form.elements, like)?.box, `${name} form ${like}`).toBeDefined();
    }
  });

  it('every part of the two boxes stands at the left edge and of the width of the form\'s, at the top and of the height the ring\'s file gives it; the list of the rows too', () => {
    const faults: string[] = [];
    for (const { at, elements, file, form, rows } of open) {
      for (const like of PARTS) {
        const [got, was, want] = [partOf(elements, like)!.box!, partOf(file.elements, like)!.box!, partOf(form.elements, like)!.box!];
        if (Math.abs(got[X]! - want[X]!) > NEAR || Math.abs(got[W]! - want[W]!) > NEAR) faults.push(`${at}: ${like} stands at ${got[X]} and is ${got[W]} wide, the form's at ${want[X]} and ${want[W]}`);
        if (Math.abs(got[Y]! - was[Y]!) > NEAR || Math.abs(got[H]! - was[H]!) > NEAR) faults.push(`${at}: ${like} stands at ${got[Y]} down and is ${got[H]} high, the file's at ${was[Y]} and ${was[H]}`);
      }
      // The list of the rows, or the window made about it.
      const pane = [...panesOf(elements)].reverse().find((p) => holds(kids(p), rows[0]!));
      const list = (pane ?? holderOf(elements)).box!;
      const [was, want] = [holderOf(file.elements).box!, holderOf(form.elements).box!];
      if (Math.abs(list[X]! - want[X]!) > NEAR || Math.abs(list[W]! - want[W]!) > NEAR) faults.push(`${at}: the list of the rows stands at ${list[X]} and is ${list[W]} wide, the form's at ${want[X]} and ${want[W]}`);
      if (Math.abs(list[Y]! - was[Y]!) > NEAR || (pane !== undefined && Math.abs(list[H]! - was[H]!) > NEAR)) faults.push(`${at}: the list of the rows stands at ${list[Y]} down, ${list[H]} high, the file's at ${was[Y]} and ${was[H]}`);
    }
    console.log(`ring wide: ${open.length} lists, ${faults.length} parts not at the form's left edge and width${faults.length > 0 ? `; the first: ${faults.slice(0, 3).join(' | ')}` : ''}`);
    expect(faults).toEqual([]);
  });

  it('the gold\'s amounts end at their list\'s right edge; no part reaches out of its box, and the two boxes do not meet; the rows are as wide as their list', () => {
    const faults: string[] = [];
    for (const { at, elements, file, rows } of open) {
      const [gold, damage, lines] = [partOf(elements, GOLD_BOX)!, partOf(elements, DAMAGE_BOX)!, partOf(elements, GOLD_LINES)!];
      const [goldAt, damageAt] = [onPage(elements, gold)!, onPage(elements, damage)!];
      if (goldAt[X]! + goldAt[W]! > damageAt[X]! + NEAR) faults.push(`${at}: the gold box ends at ${goldAt[X]! + goldAt[W]!}, the damage box begins at ${damageAt[X]}`);
      for (const k of kids(lines)) {
        if (k.box === undefined || k.hidden === true) continue;
        if (k.box[X]! < -NEAR || k.box[X]! + k.box[W]! > lines.box![W]! + NEAR) faults.push(`${at}: ${k.name} reaches out of the gold lines`);
        if (/ amount$/.test(k.name) && Math.abs(k.box[X]! + k.box[W]! - lines.box![W]!) > NEAR) faults.push(`${at}: ${k.name} ends at ${k.box[X]! + k.box[W]!} of ${lines.box![W]}`);
      }
      // The parts of the gold stand inside the gold box across; the head and the list inside the damage box.
      const pane = [...panesOf(elements)].reverse().find((p) => holds(kids(p), rows[0]!));
      const list = pane ?? holderOf(elements);
      for (const [el, box] of [[lines, goldAt], [partOf(elements, PARTS[3]!)!, goldAt], [partOf(elements, PARTS[5]!)!, damageAt], [list, damageAt]] as const) {
        const here = onPage(elements, el)!;
        if (here[X]! < box[X]! - NEAR || here[X]! + here[W]! > box[X]! + box[W]! + NEAR) faults.push(`${at}: ${el.name} stands from ${here[X]} to ${here[X]! + here[W]!}, its box from ${box[X]} to ${box[X]! + box[W]!}`);
      }
      // Every part of the total stands inside its holder across.
      const inside = (el: LayoutElement): void => { for (const k of kids(el)) { if (k.box === undefined) continue; if (k.box[X]! < -NEAR || k.box[X]! + k.box[W]! > el.box![W]! + NEAR) faults.push(`${at}: ${k.name} reaches out of ${el.name}`); inside(k); } };
      inside(partOf(elements, PARTS[3]!)!);
      const bar = pane === undefined ? 0 : (rules.shapes as unknown as Record<string, { scrollbar_w: number }>)[file.shape]!.scrollbar_w;
      for (const row of rows) {
        if (Math.abs(row.box![W]! - (list.box![W]! - bar - bar)) > NEAR) faults.push(`${at}: ${row.name} is ${row.box![W]} wide in a list of ${list.box![W]}`);
        for (const k of kids(row)) if (k.box !== undefined && k.hidden !== true && k.box[X]! + k.box[W]! > row.box![W]! + NEAR) faults.push(`${at}: ${k.name} reaches out of its row`);
      }
    }
    console.log(`ring wide: ${faults.length} out of place${faults.length > 0 ? `; the first: ${faults.slice(0, 3).join(' | ')}` : ''}`);
    expect(faults).toEqual([]);
  });

  it('a list of the ring scrolls, or a row of it grows, only where the form\'s own rows, bound with the same weapons and damage, grow or scroll too', () => {
    const faults: string[] = [];
    const windows = new Map<string, number>();
    let made = 0, formAsks = 0;
    for (const { at, elements, formBound, rows, file, form, digits } of open) {
      const formRows = rowsOf(formBound).filter((row) => row.hidden !== true);
      const formHigh = rowsOf(form.elements)[0]!.box![H]!;
      const asks = formRows.some((row) => row.box![H]! > formHigh + NEAR) || panesOf(formBound).some((p) => holds(kids(p), formRows[0]!));
      if (asks) formAsks += 1;
      const pane = [...panesOf(elements)].reverse().find((p) => holds(kids(p), rows[0]!));
      const high = rowsOf(file.elements)[0]!.box![H]!;
      const grew = rows.filter((row) => row.box![H]! > high + NEAR);
      if (pane !== undefined) { made += 1; const key = `${file.shape}, ${digits} digits`; windows.set(key, (windows.get(key) ?? 0) + 1); }
      if (asks) continue;
      if (pane !== undefined) faults.push(`${at}: the list scrolls, and no row of the form grows`);
      else if (grew.length > 0) faults.push(`${at}: ${grew.length} rows grew (${grew[0]!.name}), and no row of the form grows`);
    }
    console.log(`ring wide: ${made} of ${open.length} lists in a window the binder made (${[...windows].map(([k, n]) => `${k}: ${n}`).join('; ')}); in ${formAsks} the form's own rows grow or scroll; ${faults.length} faults${faults.length > 0 ? `; the first: ${faults.slice(0, 3).join(' | ')}` : ''}`);
    expect(faults).toEqual([]);
  });

  it('CONTROL: a file of the ring that composes a window about a part of its two boxes keeps the left edge and the width of every part of its two boxes', () => {
    // The sideways phone's two boxes are laid anew by the rule of the sum (the lead's row of Dec 6, 2026, 8:51 AM MT:
    // "on every window the sum plate stands outside what scrolls"; tests/ui/binders/results-sum-in-view.test.ts
    // holds them): the control is the three other families.
    const closed = all.filter((l) => !composesNoWindow(l.file) && l.file.shape !== SIDEWAYS);
    expect(closed.length).toBeGreaterThan(0);
    const faults: string[] = [];
    let held = 0;
    for (const { at, elements, file } of closed) for (const like of PARTS) {
      const [got, was] = [partOf(elements, like), partOf(file.elements, like)];
      if (got?.box === undefined || was?.box === undefined) continue;
      held += 1;
      if (Math.abs(got.box[X]! - was.box[X]!) > NEAR || Math.abs(got.box[W]! - was.box[W]!) > NEAR) faults.push(`${at}: ${like} stands at ${got.box[X]}, ${got.box[W]} wide, the file's at ${was.box[X]}, ${was.box[W]}`);
    }
    console.log(`ring wide, control: ${closed.length} lists of files with a window, ${held} parts, ${faults.length} moved`);
    expect(held).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });
});
