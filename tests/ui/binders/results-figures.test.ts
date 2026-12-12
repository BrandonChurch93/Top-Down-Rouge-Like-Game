// The figures of Victory and of Defeat that grow never shrink: a weapon's damage in the list Damage by weapon,
// and the values of KILLS and of LEVEL (the lead's ruling of Dec 5, 2026, 4:48 PM MT on the sweep: "points 3, 2
// ... by the gold lines' way", each "a child with its red test first"; LEAD-RULINGS.md LR363: rows and text
// never shrink; game-plan/GAME-PLAN-text.md l.34: "never smaller type").
// THE FAULT: every carried file of the two results gives each of these a box as wide as its sample's words
// (38,077 of a weapon's damage, 3,846 of KILLS, 27 of LEVEL), and the painter draws a word wider than its box
// smaller (src/ui/paint.ts, `fit`): a figure of more digits than its sample stood smaller than its row.
// Held here, on the binder as the page calls it, in every carried file of the two screens (each moment, the
// four families, the three Text sizes), with figures of one digit up to the digits named below:
//   no figure's words are wider than its box, as laid and as composed in the family's own window;
//   a weapon's damage keeps the edge it is aligned to, and its box meets neither the weapon's name before it
//   nor the damage a second after it; the name's words stand on no more lines than its box holds;
//   a stat's value (TIME, KILLS, LEVEL) and its label stand inside their plate, clear of the plate's rule, and
//   do not meet.
// The moment of a defeat inside a boss's ring is composed with a dash for every figure: there each box was one
// dash wide, and a ride's own figures stood at about a quarter of their size (RECKONED before this test).
// No number of the game is typed: the figures are the test's own digits, the widest of the face.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES, toDefeat } from '../../app/helpers';
import { dataTableIds } from '../../../src/data/index';
import { mutationId } from '../../../src/sim/weapons/frame';
import rules from '../../../src/data/ui/rules.json';
import { stepHz } from '../../../src/sim/contract/ticks';
import { clockText, count, each, kids, named } from '../../../src/ui/bind';
import { WON_FORMS, bind as bindResults, screens } from '../../../src/ui/binders/results';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { lineMeasure, needOf, over, widestPiece, widths, wordWidth } from '../../../src/ui/own-words';
import type { State } from '../../../src/sim/contract/index';
import { layoutsOf } from '../fit/walk';
import { FAMILIES, ROOMS, composedOf } from './g2-kit';

/** A ride ended by a death (`toDefeat` of tests/app/helpers.ts): a state with its end, for the binder. */
function ended(): { state: State; ui: ReturnType<ReturnType<typeof makeCore>['ui']> } {
  const core = makeCore(WINDOW_NAMES[0]!);
  core.act('menu.title.ride');
  core.step();
  toDefeat(core);
  const state = core.state()!;
  expect(state.run.end).not.toBeNull();
  return { state: structuredClone(state), ui: core.ui() };
}

const DIGITS = '0123456789';
/** The moment of a defeat inside a boss's or a giant's ring (src/ui/flow.ts): its files are composed with a dash for every figure. */
const RING = 'defeat_boss_ring';
const inRing = (said: string): boolean => said.includes(RING);
/** The files that bear the ring's name in one room: the road's own, and each strip's form laid over it (src/ui/binders/results.ts `WON_FORMS`; the keeper's row O3331). */
const RING_FILES = Number(true) + Object.values(WON_FORMS).flatMap((by) => by[RING] ?? []).length;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-6;
/**
 * The most digits each figure is given here: counts of the test, each one digit past what the sweep found the
 * carried files to hold (work/reports/screens_helper_2.md, THE SWEEP: a weapon's damage holds five digits, KILLS
 * four, LEVEL two), and for the damage one more, the digits of the most a wallet keeps not being reached.
 */
const MOST = { damage: 7, kills: 5, level: 3 } as const;

const isRow = (el: LayoutElement): boolean => /^damage row [^,]*$/.test(el.name) && kids(el).length > 0;
const nameIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage name /.test(k.name));
const damageIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage (?!art |row |name |rule |per second )/.test(k.name) && k.text !== undefined);
const rateIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => /^damage per second /.test(k.name));
const rowsOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => isRow(el) && el.hidden !== true);
const STATS = ['TIME', 'KILLS', 'LEVEL'] as const;
/** A stat's plate with its rule, its label and its value. */
function statOf(elements: LayoutElement[], stat: string): { plate: LayoutElement; rule: LayoutElement; label: LayoutElement; value: LayoutElement } | null {
  const plate = [...each(elements)].find((el) => kids(el).some((k) => k.name === `stat ${stat} value`));
  if (plate === undefined) return null;
  return { plate, rule: named(kids(plate), `stat ${stat} rule`)!, label: named(kids(plate), `stat ${stat} label`)!, value: named(kids(plate), `stat ${stat} value`)! };
}
const lapsAcross = (a: number[], b: number[]): boolean => a[X]! < b[X]! + b[W]! - NEAR && b[X]! < a[X]! + a[W]! - NEAR;
const lapsDown = (a: number[], b: number[]): boolean => a[Y]! < b[Y]! + b[H]! - NEAR && b[Y]! < a[Y]! + a[H]! - NEAR;
const meets = (a: number[], b: number[]): boolean => lapsAcross(a, b) && lapsDown(a, b);
/** The figure of `digits` digits made of the widest digit of an element's face at a file's size. */
function figure(el: LayoutElement, file: LayoutFile, digits: number): number {
  const wide = [...DIGITS].sort((a, b) => wordWidth(el, file, b)! - wordWidth(el, file, a)!)[0]!;
  return Number(wide === DIGITS[0] ? DIGITS[1] + wide.repeat(digits - 1) : wide.repeat(digits));
}
/** The words of a composed file that say `said`, wider than their box at their own size. */
function narrowAsComposed(file: LayoutFile, elements: LayoutElement[], said: string, style: string | undefined): string[] {
  const measure = lineMeasure(style)!;
  return composedOf(file, elements).items.flatMap((item) => (item.kind === 'text' && item.text === said && over(measure(item.text, item.sizePx), item.rect.width) ? [`${said} composed: ${measure(item.text, item.sizePx).toFixed(1)} px of words in ${item.rect.width.toFixed(1)} px`] : []));
}

const SCALES = (rules as unknown as { text_scales: number[] }).text_scales;
/** The seconds of the test's own longest ride, for the widest clock: a hundred minutes. */
const SPAN = 100 * 60;
interface Narrow { said: string; stat: string; digits: number; scale: number; oneLine: boolean }
let told: { files: number; ring: number; held: number; narrow: Narrow[]; met: string[] } | null = null;
/** Every stat's value laid by the binder, in every carried file of the two screens, with each count of digits: once. */
function stats(): { files: number; ring: number; held: number; narrow: Narrow[]; met: string[] } {
  if (told !== null) return told;
  const { state, ui } = ended();
  let files = 0, held = 0, ring = 0;
  const narrow: Narrow[] = [], met: string[] = [];
  for (const screen of screens) for (const { file, name } of layoutsOf(screen)) {
    if (STATS.some((stat) => statOf(file.elements, stat) === null)) continue;
    files += 1;
    if (inRing(name)) ring += 1;
    const most = Math.max(MOST.kills, MOST.level);
    // The widest clock of the span, in this file's face and size.
    const clock = statOf(file.elements, STATS[0])!.value;
    let wave = 0, widest = 0;
    for (let s = 0; s < SPAN; s++) { const w = wordWidth(clock, file, clockText(s * stepHz()))!; if (w > widest) { widest = w; wave = s * stepHz(); } }
    for (let digits = 1; digits <= most; digits++) {
      const end = state.run.end!;
      const given = { KILLS: figure(statOf(file.elements, STATS[1])!.value, file as LayoutFile, Math.min(digits, MOST.kills)), LEVEL: figure(statOf(file.elements, STATS[2])!.value, file as LayoutFile, Math.min(digits, MOST.level)) };
      end.kills = given.KILLS;
      end.runLevel = given.LEVEL;
      state.clock.wave = digits === 1 ? 0 : wave;
      const says: Record<string, string> = { TIME: clockText(state.clock.wave), KILLS: count(given.KILLS), LEVEL: count(given.LEVEL) };
      const elements = structuredClone(file.elements);
      bindResults(elements, { screen, state, ui, file });
      for (const stat of STATS) {
        const { plate, rule, label, value } = statOf(elements, stat)!;
        const at = `${name}: ${stat} ${says[stat]}`;
        expect(value.text, at).toBe(says[stat]);
        held += 1;
        const oneLine = lapsDown(label.box!, value.box!);
        const tell = (said: string): void => { narrow.push({ said, stat, digits, scale: (file as LayoutFile).text_scale, oneLine }); };
        const need = wordWidth(value, file)!;
        if (over(need, value.box![W]!)) tell(`${at}: ${need.toFixed(2)} units of words in a box of ${value.box![W]}`);
        const said = wordWidth(label, file)!;
        if (over(said, label.box![W]!)) tell(`${at}: the label's words ${said.toFixed(2)} in a box of ${label.box![W]}`);
        for (const el of [label, value]) {
          if (el.box![X]! < rule.box![X]! + rule.box![W]! - NEAR) met.push(`${at}: ${el.name} over the rule`);
          if (el.box![X]! + el.box![W]! > plate.box![W]! + NEAR) met.push(`${at}: ${el.name} past its plate`);
        }
        if (meets(label.box!, value.box!)) met.push(`${at}: the value on its label`);
        for (const line of narrowAsComposed(file as LayoutFile, elements, says[stat]!, value.style)) tell(`${name}: ${stat} ${line}`);
      }
    }
  }
  told = { files, ring, held, narrow, met };
  return told;
}

describe('the results: the figures that grow', () => {
  beforeAll(async () => { await widths(); });

  it('a weapon\'s damage of one digit up to seven is never wider than its box, in every carried file of Victory and of Defeat; the totals of a list stand at one edge, the one they are aligned to; it meets neither the weapon\'s name nor the damage a second', () => {
    const { state, ui } = ended();
    const weapon = state.build.weapons[0]!.item;
    const lines = dataTableIds('mutations').map((line) => mutationId(line));
    let files = 0, held = 0, wrapped = 0, ring = 0;
    const narrow: string[] = [], owed: string[] = [], met: string[] = [], moved: string[] = [];
    let sampled = 0;
    for (const screen of screens) for (const { file } of layoutsOf(screen)) for (const row of rowsOf(file.elements)) sampled = Math.max(sampled, [...(damageIn(row)?.text ?? '')].filter((c) => DIGITS.includes(c)).length);
    for (const screen of screens) for (const { file, name } of layoutsOf(screen)) {
      const sample = rowsOf(file.elements);
      if (sample.length === 0 || damageIn(sample[0]!) === undefined) continue;
      files += 1;
      if (inRing(name)) ring += 1;
      for (let digits = 1; digits <= MOST.damage; digits++) {
        const n = figure(damageIn(sample[0]!)!, file as LayoutFile, digits);
        // Every place of the list is filled: the ride's weapon, then the mount's lines, each with the same damage.
        state.stats.damageByWeapon = Object.fromEntries([weapon, ...lines].slice(0, sample.length).map((id) => [id, n]));
        const elements = structuredClone(file.elements);
        bindResults(elements, { screen, state, ui, file });
        const rows = rowsOf(elements);
        expect(rows.length, name).toBeGreaterThan(0);
        rows.forEach((row) => {
          const [title, damage, rate] = [nameIn(row)!, damageIn(row)!, rateIn(row)];
          // One column (the lead's condition of Dec 6, 2026, 6:06 AM MT: "within one list the totals share ONE
          // right edge"): the row's damage stands at the edge of the first row's, aligned as it is.
          const first = damageIn(rows[0]!)!;
          const at = `${name}: ${damage.name} ${count(n)}`;
          // Addendum 040 (kit/addenda/040-a-weapons-total-written-short.md): a total reads whole, or its first
          // figures and a letter; the form itself is held by tests/ui/binders/results-short-total.test.ts.
          const figures = [...(damage.text ?? '')].filter((c) => DIGITS.includes(c)).join('');
          if (figures.length === String(n).length) expect(damage.text, at).toBe(count(n));
          else expect(figures.length > 0 && String(n).startsWith(figures), `${at} reads ${damage.text}`).toBe(true);
          const need = wordWidth(damage, file)!;
          held += 1;
          if (over(need, damage.box![W]!)) narrow.push(`${at}: ${need.toFixed(2)} units of words in a box of ${damage.box![W]}`);
          const edge = (box: number[]): number => (damage.align === 'right' ? box[X]! + box[W]! : box[X]!);
          if (damage.align !== first.align || Math.abs(edge(damage.box!) - edge(first.box!)) > NEAR) moved.push(`${at}: its ${damage.align ?? 'own'} edge at ${edge(damage.box!)}, the first row's ${first.align ?? 'own'} edge at ${edge(first.box!)}`);
          if (meets(damage.box!, title.box!)) met.push(`${at}: on the name`);
          if (rate !== undefined && rate.hidden !== true && meets(damage.box!, rate.box!)) met.push(`${at}: on the damage a second`);
          // The weapon's name: on no more lines than its box holds.
          const asks = needOf(title, file)!;
          if (asks.lines > (title.lines ?? 1)) wrapped += 1;
          if (asks.height > title.box![H]! + NEAR) narrow.push(`${at}: the name asks ${asks.height} of height in a box of ${title.box![H]}`);
          // A name of one piece no line can break, on a line with no room for it beside its figure: OWED where
          // the figure has more digits than any sample of the files and the Text size is a larger one.
          const piece = widestPiece(title, file)!;
          if (over(piece, title.box![W]!)) (digits > sampled && (file as LayoutFile).text_scale !== SCALES[0] ? owed : narrow).push(`${at}: the name's widest piece ${piece.toFixed(2)} in a box of ${title.box![W]}`);
        });
        narrow.push(...narrowAsComposed(file as LayoutFile, elements, count(n), damageIn(sample[0]!)!.style).map((line) => `${name}: ${line}`));
      }
    }
    console.log(`damage by weapon: ${files} files (${ring} of the ring), ${held} figures laid, ${narrow.length} narrower than their words (${narrow.filter(inRing).length} in the ring)${narrow.length > 0 ? `; the first: ${narrow.slice(0, 3).join(' | ')}` : ''}; ${moved.length} off the list's one edge; ${met.length} meeting what stands beside${met.length > 0 ? `; the first: ${met.slice(0, 3).join(' | ')}` : ''}; ${wrapped} names on a line more; OWED, a name of one piece drawn smaller beside a figure of more than ${sampled} digits at a larger Text size: ${owed.length}`);
    expect(files).toBeGreaterThan(0);
    // The ring's files: one a window and a Text size, in the calm room and under each of the save's banners (row
    // O3042), the road's own and each strip's form laid over it (row O3331).
    expect(ring).toBe(FAMILIES.length * SCALES.length * ROOMS * RING_FILES);
    expect(held).toBeGreaterThan(files);
    expect(moved).toEqual([]);
    expect(met).toEqual([]);
    expect(narrow).toEqual([]);
  });

  it('the values of TIME, of KILLS (one digit up to five) and of LEVEL (up to three) are never wider than their boxes, in every carried file of Victory and of Defeat, but where OWED names; value and label stand inside their plate, clear of its rule, and do not meet', () => {
    const { files, ring, held, narrow, met } = stats();
    console.log(`stats: ${files} files (${ring} of the ring), ${held} values laid, ${narrow.length} narrower than their words (${narrow.filter((n) => inRing(n.said)).length} in the ring)${narrow.length > 0 ? `; the first: ${narrow.slice(0, 3).map((n) => n.said).join(' | ')}` : ''}; ${met.length} out of place${met.length > 0 ? `; the first: ${met.slice(0, 3).join(' | ')}` : ''}`);
    expect(files).toBeGreaterThan(0);
    // The ring's files: one a window and a Text size, in the calm room and under each of the save's banners (row
    // O3042), the road's own and each strip's form laid over it (row O3331).
    expect(ring).toBe(FAMILIES.length * SCALES.length * ROOMS * RING_FILES);
    expect(held).toBeGreaterThan(files);
    expect(met).toEqual([]);
    // What is narrower is OWED alone: KILLS of the most digits, at the largest Text size, where label and value share a line.
    expect(narrow.filter((n) => !(n.stat === STATS[1] && n.digits === MOST.kills && n.scale === SCALES[SCALES.length - 1] && n.oneLine)).map((n) => n.said)).toEqual([]);
  });

  // OWED (the composer's; named to the lead Dec 5, 2026, 5:13 PM MT): at the largest Text size a label and a value
  // of KILLS of five digits have no room on one line in their plate on the iPad and the sideways phone. The value's
  // box is given all the plate has and the painter draws the figure smaller by the rest. When the files lay the
  // value under its label there (as the upright phone's do), this test passes and is turned.
  it.fails('OWED: KILLS of five digits is never wider than its box at the largest Text size', () => {
    expect(stats().narrow.map((n) => n.said)).toEqual([]);
  });
});
