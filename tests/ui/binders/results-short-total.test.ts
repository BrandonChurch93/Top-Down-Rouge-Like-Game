// A weapon's total in the list Damage by weapon of Victory and of Defeat, written short from ten thousand up
// (kit/addenda/040-a-weapons-total-written-short.md, the lead's ruling of Dec 6, 2026, 5:45 AM MT, his form
// (c); the two keys `run.result.damage_total_k` and `run.result.damage_total_m`, read by their keys).
// Held here, on the binder as the page calls it, in every carried file of the two screens (a defeat inside a
// ring with its form at hand):
//   THE FORM (rules 2 to 7): a total under ten thousand whole with its comma; from there three figures and the
//   letter of its key, one figure after the full stop from five digits, none from six, two, one and none from
//   seven, eight and nine; CUT, NEVER ROUNDED UP ("12,399 reads 12.3K, 99,999 reads 99.9K, 999,999 reads
//   999K"); five characters at most; each total by its own size (a list holds whole and short side by side);
//   the damage a second whole under its own key; ONE RIGHT EDGE of the totals beside the name, whole and short
//   alike (rule 8). What a total reads is reckoned here from the digits of the whole number alone, by no
//   division: the binder's arithmetic is not the test's.
//   REAL WIDTHS (the lead's order of Dec 6, 2026, 7:14 AM MT: "the widest five-character forms (take the widest
//   figures of the face, not 1s) in the narrowest box of a total in each of the four windows at Text size
//   100%"): every form of the addendum, made of the widest digit of the total's own face, is no wider than the
//   narrowest box a total has in the carried files of each window at Text 100; the widths are printed in units
//   and in px of the window.
//   NOTHING SCROLLS AT TEXT 100 (the lead's order of Dec 6, 2026, 6:52 AM MT: "no list of six of the three
//   families scrolls at Text 100 in the computer's and the iPad's windows at the model's largest totals ... and
//   at 7 digits"; LR494 (2)(h)): in no carried file of the two windows at Text 100 does the binder make a
//   window about a list of six, every weapon of the data in the rows, each dealt five and six digits of the
//   widest digit (wider than any total of as many digits the plan's model gives) at the plan's longest damage a
//   second; at seven digits the computer's holds, the iPad's is OPEN (an expected fail, its figures printed).
//   THE TABLE (printed, not held): of the lists of figures of mixed lengths of every carried file, how many
//   stand in a window the binder made, by window and Text size.
// No number of the game is typed: the totals are the test's own digits; the damage a second is the longest the
// plan lays for, read by its name; the lengths at which the form changes are the addendum's (rules 2 to 4).
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { weapons } from '../../../src/data/index';
import { placeholders } from '../../../src/data/text';
import { stepHz } from '../../../src/sim/contract/ticks';
import { count, each, kids } from '../../../src/ui/bind';
import { bind as bindResults, screens } from '../../../src/ui/binders/results';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, over, panesOf, widths, wordWidth } from '../../../src/ui/own-words';
import { layoutWindow, referenceInsets, referenceSize } from '../../../src/ui/window-rule';
import { words } from '../../../src/ui/words';
import type { State } from '../../../src/sim/contract/index';
import { carried, FAMILIES, G2_READS_FILES_MS, plain, TEXT_SIZES } from './g2-kit';

const RING = 'defeat_boss_ring';
const ROWS_FORM = 'defeat_standard';
const RATE = 'run.result.damage_dps';
/** The two keys of addendum 040, the thousands' and the millions', in the order of their size. */
const SHORT_KEYS = ['run.result.damage_total_k', 'run.result.damage_total_m'];
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const NEAR = 1e-6;
const DIGITS = '0123456789';
/** Addendum 040: "three figures" (rules 2, 3); a letter stands for three digits; whole "under ten thousand" (rule 4: four digits); "five characters at most" (rule 6); the sign "is a full stop" (rule 5). The form's own, none of the game's. */
const FIGURES = 3;
const WHOLE_TO = 4;
const MOST_CHARACTERS = 5;
const STOP = '.';
/** The longest total the addendum rules ("Rule 3 holds to 999M and nothing is ruled past it"). */
const MOST_DIGITS = FIGURES * (SHORT_KEYS.length + 1);
/** The digits of the lists that must not scroll: the model's largest totals are of five and six, and seven is asked. */
const SCROLL_DIGITS = [WHOLE_TO + 1, WHOLE_TO + 2, WHOLE_TO + 3];
const RATE_MOST = plain(placeholders.dps!.longest);

/** What a total reads, from the digits of the whole number alone. */
function reads(total: number): string {
  const d = String(Math.round(total));
  if (d.length <= WHOLE_TO) return count(total);
  const unit = Math.floor((d.length - 1) / FIGURES);
  const before = d.length - unit * FIGURES;
  const n = before >= FIGURES ? d.slice(0, before) : `${d.slice(0, before)}${STOP}${d.slice(before, FIGURES)}`;
  return words(SHORT_KEYS[unit - 1]!, { n });
}
/** The widest digit of an element's face at a file's size. */
const widest = (el: LayoutElement, file: LayoutFile): string => [...DIGITS].sort((a, b) => wordWidth(el, file, b)! - wordWidth(el, file, a)!)[0]!;
/** The figure of `digits` digits made of the widest digit of an element's face (a nought never leads). */
function figure(el: LayoutElement, file: LayoutFile, digits: number): number {
  const wide = widest(el, file);
  return Number(wide === DIGITS[0] ? DIGITS[1] + wide.repeat(digits - 1) : wide.repeat(digits));
}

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
const nameIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage name /.test(k.name));
const damageIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage (?!art |row |name |rule |per second )/.test(k.name) && k.text !== undefined);
const rateIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => k.text_key === RATE);
const holds = (list: LayoutElement[], el: LayoutElement): boolean => list.some((k) => k === el || holds(kids(k), el));

const IDS = Object.keys(weapons).sort();
type Screen = (typeof screens)[number];
interface Held { screen: Screen; name: string; moment: string; family: string; size: string; file: LayoutFile; form: LayoutFile | null }
/** Every carried file of the two screens that holds rows, a defeat inside a ring with the form of its family and Text size. */
function files(): Held[] {
  const all = screens.flatMap((screen) => carried(screen).map((c) => ({ screen, ...c })));
  const formOf = (family: string, size: string): LayoutFile | null => all.find((c) => c.moment === ROWS_FORM && c.family === family && c.size === size)?.file ?? null;
  return all.filter((c) => rowsOf(c.file.elements).length > 0).map((c) => ({ ...c, form: c.moment === RING ? formOf(c.family, c.size) : null }));
}
/** A file bound with weapons of the data, each with its own total, each held as long as gives the plan's longest damage a second. */
function bound(state: State, ui: ReturnType<typeof ended>['ui'], held: Held, ids: string[], totals: number[]): LayoutElement[] {
  const end = state.run.end!;
  const slot = state.build.weapons[0]!;
  state.stats.damageByWeapon = Object.fromEntries(ids.map((id, i) => [id, totals[i]!]));
  state.build.weapons = ids.map((id, i) => ({ ...structuredClone(slot), item: id, since: end.tick - (totals[i]! / RATE_MOST) * stepHz() }));
  const elements = structuredClone(held.file.elements);
  const form = held.form;
  bindResults(elements, { screen: held.screen, state, ui, file: held.file, ...(form === null ? {} : { sibling: (m: string) => (m === ROWS_FORM ? form : null) }) });
  return elements;
}
/** Is the list of these rows in a window the binder made (one the carried file does not compose)? */
function windowMade(elements: LayoutElement[], rows: LayoutElement[], file: LayoutFile): boolean {
  const pane = panesOf(elements).find((p) => holds(kids(p), rows[0]!));
  return pane !== undefined && !panesOf(file.elements).some((p) => holds(kids(p), rowsOf(file.elements)[0]!));
}
/** The px of the window to a unit of a family's layouts, in the reference window of the family (src/ui/window-rule.ts). */
function pxPerUnit(family: (typeof FAMILIES)[number]): number {
  const ref = referenceSize(family);
  return layoutWindow({ name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== FAMILIES[0], insets: referenceInsets(family) }).pxPerUnit;
}
const tell = (faults: string[]): string => `${faults.length} faults${faults.length > 0 ? `; the first: ${faults.slice(0, 4).join(' | ')}` : ''}`;

describe('Victory and Defeat: a weapon\'s total written short from ten thousand up (addendum 040)', () => {
  let all: Held[] = [];
  beforeAll(async () => { await widths(); all = files(); }, G2_READS_FILES_MS);

  it('THE FORM: whole under ten thousand, three figures and the letter of its key from there, cut and never rounded up, five characters at most, each total by its own size, the damage a second whole, one right edge whole and short alike', () => {
    const { state, ui } = ended();
    const faults: string[] = [];
    let lists = 0, whole = 0, short = 0, edges = 0;
    // The totals: of every length the addendum rules, the digits in their order (the fourth figure and on are
    // cut), the last digit throughout (nothing is rounded up), and a one with noughts (the least of its length).
    const totals: number[] = [];
    for (let d = 1; d <= MOST_DIGITS; d++) totals.push(Number(DIGITS.slice(1, d + 1)), Number(DIGITS[DIGITS.length - 1]!.repeat(d)), Number(DIGITS[1] + DIGITS[0]!.repeat(d - 1)));
    const each3 = [...new Set(totals)].sort((a, b) => b - a);
    expect(each3.some((t) => String(t).length <= WHOLE_TO)).toBe(true);
    for (const key of SHORT_KEYS) expect(words(key, { n: '' }), key).toHaveLength(1);
    for (const held of all) {
      const places = rowsOf(held.file.elements).length;
      // Lists that hold whole and short side by side: every `places`-th total of the list, from each start.
      const stride = Math.ceil(each3.length / places);
      for (let from = 0; from < stride; from++) {
        const given = each3.filter((_, i) => i % stride === from).slice(0, places);
        const elements = bound(state, ui, held, IDS.slice(0, given.length), given);
        const rows = rowsOf(elements).filter((row) => row.hidden !== true);
        const at = `${held.name} from ${count(given[0]!)}`;
        expect(rows.length, at).toBe(given.length);
        lists += 1;
        const shown = rows.map((row) => damageIn(row)!);
        shown.forEach((el, i) => {
          const want = reads(given[i]!);
          if (want === count(given[i]!)) whole += 1; else short += 1;
          if (el.text !== want) faults.push(`${at}: ${count(given[i]!)} reads ${el.text}, the addendum's form is ${want}`);
          if ((el.text ?? '').length > MOST_CHARACTERS) faults.push(`${at}: ${el.text} is of ${(el.text ?? '').length} characters`);
          if (over(wordWidth(el, held.file)!, el.box![W]!)) faults.push(`${at}: ${el.text}: ${wordWidth(el, held.file)!.toFixed(2)} units of words in a box of ${el.box![W]}`);
          const rate = rateIn(rows[i]!);
          if (rate !== undefined && rate.hidden !== true && rate.vars?.dps !== count(RATE_MOST)) faults.push(`${at}: the damage a second of ${count(given[i]!)} reads ${String(rate.vars?.dps)}, whole it is ${count(RATE_MOST)}`);
        });
        if (shown.every((el) => el.align === 'right')) {
          edges += 1;
          for (const el of shown) if (Math.abs(el.box![X]! + el.box![W]! - (shown[0]!.box![X]! + shown[0]!.box![W]!)) > NEAR) faults.push(`${at}: ${el.text} ends at ${el.box![X]! + el.box![W]!}, the first row's at ${shown[0]!.box![X]! + shown[0]!.box![W]!}`);
        }
      }
    }
    console.log(`short total: the form: ${all.length} files, ${lists} lists, ${whole} totals whole and ${short} short, ${edges} lists with the totals at one right edge; ${tell(faults)}`);
    expect(whole).toBeGreaterThan(0);
    expect(short).toBeGreaterThan(0);
    expect(edges).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });

  it('REAL WIDTHS: every form of the addendum, of the widest digit of the total\'s face, is no wider than the narrowest box a total has in the carried files of each of the four windows at Text 100', () => {
    const faults: string[] = [];
    const lines: string[] = [];
    for (const family of FAMILIES) {
      // The files whose rows hold a damage a second: a defeat inside a ring takes the boxes of its form by the binder (its own are its sample's).
      const boxes = all.filter((c) => c.family === family && c.size === TEXT_SIZES[0]).flatMap((c) => rowsOf(c.file.elements).filter((row) => rateIn(row) !== undefined).map((row) => ({ c, el: damageIn(row)! })).filter(({ el }) => el?.box !== undefined));
      expect(boxes.length, family).toBeGreaterThan(0);
      const { c, el } = boxes.sort((a, b) => a.el.box![W]! - b.el.box![W]!)[0]!;
      // The widest digit of the face, and the widest that may lead a figure (no nought leads).
      const wide = widest(el, c.file);
      const lead = [...DIGITS.slice(1)].sort((x, y) => wordWidth(el, c.file, y)! - wordWidth(el, c.file, x)!)[0]!;
      // Every form of rules 2 to 4 at its longest: DD.DK, DDDK, D.DDM, DD.DM, DDDM and D,DDD.
      const forms = [
        ...SHORT_KEYS.flatMap((key, k) => [...Array<number>(FIGURES)].map((_, before) => ({ key, k, before: before + 1 })).filter(({ k: unit, before }) => unit > 0 || before > 1).map(({ before }) => words(key, { n: before >= FIGURES ? lead + wide.repeat(FIGURES - 1) : `${lead}${wide.repeat(before - 1)}${STOP}${wide.repeat(FIGURES - before)}` }))),
        count(Number(lead + wide.repeat(WHOLE_TO - 1))),
      ];
      const px = pxPerUnit(family);
      const room = el.box![W]!;
      const laid = forms.map((said) => ({ said, w: wordWidth(el, c.file, said)! }));
      for (const { said, w } of laid) {
        expect(said.length, said).toBeLessThanOrEqual(MOST_CHARACTERS);
        if (over(w, room)) faults.push(`${family}: ${said} is ${w.toFixed(2)} units (${(w * px).toFixed(1)} px) in a box of ${room} (${(room * px).toFixed(1)} px), ${c.name}`);
      }
      const most = laid.sort((a, b) => b.w - a.w)[0]!;
      lines.push(`${family} (${c.name}, size ${el.size}, ${px} px a unit, the widest digits ${wide} and ${lead}): box ${room} units = ${(room * px).toFixed(1)} px; ${laid.map(({ said, w }) => `${said} ${w.toFixed(2)} = ${(w * px).toFixed(1)} px`).join(', ')}; the widest ${most.said} leaves ${((room - most.w) * px).toFixed(1)} px`);
    }
    console.log(`short total: real widths at Text 100:\n  ${lines.join('\n  ')}\n  ${tell(faults)}`);
    expect(faults).toEqual([]);
  });

  /** The lists of six of every weapon of the data in the carried files of some windows at Text 100, each weapon dealt as many digits of the widest digit: which stand in a window the binder made, or end under their list. */
  function scrolling(families: readonly string[], digitsOf: readonly number[]): { lists: number; faults: string[]; two: Map<string, number> } {
    const { state, ui } = ended();
    const faults: string[] = [];
    let lists = 0;
    const two = new Map<string, number>();
    for (const held of all) {
      if (held.size !== TEXT_SIZES[0] || !families.includes(held.family)) continue;
      const places = rowsOf(held.file.elements).length;
      const sample = damageIn(rowsOf(held.file.elements)[0]!)!;
      for (const digits of digitsOf) for (let from = 0; from < IDS.length; from += places) {
        const ids = IDS.slice(from, from + places);
        const total = figure(sample, held.file, digits);
        const elements = bound(state, ui, held, ids, ids.map(() => total));
        const rows = rowsOf(elements).filter((row) => row.hidden !== true);
        const at = `${held.name} from ${ids[0]}, ${count(total)}`;
        expect(rows.length, at).toBe(ids.length);
        lists += 1;
        const holder = [...each(elements)].find((el) => kids(el).includes(rows[0]!))!;
        const foot = Math.max(...rows.map((row) => row.box![Y]! + row.box![H]!));
        if (windowMade(elements, rows, held.file)) faults.push(`${at}: the list scrolls`);
        else if (panesOf(elements).every((p) => !holds(kids(p), rows[0]!)) && foot > holder.box![H]! + NEAR) faults.push(`${at}: the rows end at ${foot} in a list of ${holder.box![H]}`);
        for (const row of rows) {
          const title = nameIn(row)!;
          if (needOf(title, held.file)!.lines > 1) two.set(`${held.family}, ${digits} digits, ${title.text}: ${wordWidth(title, held.file)!.toFixed(2)} units of words in a box of ${title.box![W]} beside ${damageIn(row)!.text}`, (two.get(`${held.family}, ${digits} digits, ${title.text}: ${wordWidth(title, held.file)!.toFixed(2)} units of words in a box of ${title.box![W]} beside ${damageIn(row)!.text}`) ?? 0) + 1);
        }
      }
    }
    return { lists, faults, two };
  }
  const said = (got: ReturnType<typeof scrolling>): string => `${got.lists} lists of six; names on more lines than one: ${got.two.size === 0 ? 'none' : [...got.two].map(([k, n]) => `${k} (${n} rows)`).join('; ')}; ${tell(got.faults)}`;

  it('NOTHING SCROLLS AT TEXT 100 in the computer\'s and the iPad\'s windows at the model\'s largest totals: no list of six of every weapon of the data, at five and six digits of the widest digit, stands in a window the binder made', () => {
    const got = scrolling(FAMILIES.slice(0, 2), SCROLL_DIGITS.slice(0, 2));
    console.log(`short total: Text 100, the computer's and the iPad's, five and six digits: ${said(got)}`);
    expect(got.lists).toBeGreaterThan(0);
    expect(got.faults).toEqual([]);
  });

  it('NOTHING SCROLLS AT TEXT 100 at seven digits in the computer\'s window', () => {
    const got = scrolling(FAMILIES.slice(0, 1), SCROLL_DIGITS.slice(2));
    console.log(`short total: Text 100, the computer's, seven digits: ${said(got)}`);
    expect(got.lists).toBeGreaterThan(0);
    expect(got.faults).toEqual([]);
  });

  // OPEN, the lead's (mailed Dec 6, 2026, with the figures; his order of 7:14 AM MT: "do not shrink the letters
  // and do not build round it; mail me the figures"): in the iPad's window at Text 100 a total of seven or of
  // eight digits reads five characters with the wider letter of the millions' key; beside it the longest name of
  // the data lacks room on one line, takes a second, its row grows and the list of six scrolls. By the plan's
  // model no total of a won level reaches seven digits (addendum 040, The fact). The clause is written as it
  // must hold and fails till the lead rules the millions' form or the row.
  it.fails('NOTHING SCROLLS AT TEXT 100 at seven digits in the iPad\'s window (OPEN: the longest name beside a total of the millions with a full stop)', () => {
    const got = scrolling(FAMILIES.slice(1, 2), SCROLL_DIGITS.slice(2));
    console.log(`short total: Text 100, the iPad's, seven digits (OPEN): ${said(got)}`);
    expect(got.lists).toBeGreaterThan(0);
    expect(got.faults).toEqual([]);
  });

  it('THE TABLE (printed): of the lists of every carried file, at figures of mixed lengths and at six digits throughout, how many stand in a window the binder made, by window and Text size', () => {
    const { state, ui } = ended();
    const made = new Map<string, number[]>();
    let lists = 0;
    for (const held of all) {
      const places = rowsOf(held.file.elements).length;
      const sample = damageIn(rowsOf(held.file.elements)[0]!)!;
      const key = `${held.family}${held.size === '' ? ' T100' : held.size.replace('_t', ' T')}`;
      const cell = made.get(key) ?? [0, 0, 0];
      for (let from = 0; from < IDS.length; from += places) {
        const ids = IDS.slice(from, from + places);
        lists += 1;
        cell[2] = cell[2]! + 1;
        const givens = [ids.map((_, i) => figure(sample, held.file, Math.max(1, WHOLE_TO + FIGURES - i))), ids.map(() => figure(sample, held.file, WHOLE_TO + 2))];
        givens.forEach((given, n) => {
          const elements = bound(state, ui, held, ids, given);
          if (windowMade(elements, rowsOf(elements).filter((row) => row.hidden !== true), held.file)) cell[n] = cell[n]! + 1;
        });
      }
      made.set(key, cell);
    }
    console.log(`short total: THE TABLE: ${lists} lists; in a window the binder made (mixed lengths / six digits throughout / of lists):\n  ${[...made].sort().map(([k, c]) => `${k}: ${c[0]} / ${c[1]} / ${c[2]}`).join('\n  ')}`);
    expect(lists).toBeGreaterThan(0);
  });
});
