// The amounts of the gold lines of Victory and of Defeat never shrink (the lead's order of Dec 5, 2026, 3:10 PM
// MT; LEAD-RULINGS.md LR363: rows and text never shrink; game-plan/GAME-PLAN-text.md l.34: "never smaller type").
// THE FAULT: every carried file of the two results gives a line's amount a box as wide as its sample's words
// (60 of Unopened chests: 20 units on the phones), and the painter draws a word wider than its box smaller
// (src/ui/paint.ts, `fit`), so an amount with more digits than its sample stood smaller than its neighbours
// (120 at 24 px beside 446 at 33 px on the sideways phone, seen by the capture builder).
// Held here, on the binder as the page calls it, in every carried file of the two screens (each moment, the
// four families, the three Text sizes), with amounts of one to five digits on every gold line:
//   no amount's words are wider than its box, as laid and as composed in the family's own window (so the
//   painter's scale is 1: the amount is drawn at the height of its row);
//   its right edge stands where the file has it;
//   its box does not meet the box of the line's words; where those words then ask another line, their row has
//   grown to hold it and the lines under it stand under it.
// No number of the game is typed: the amounts are the test's own digits, the widest of the face.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES, toDefeat } from '../../app/helpers';
import { count, each, kids } from '../../../src/ui/bind';
import { WON_FORMS, bind as bindResults, goldLines, screens } from '../../../src/ui/binders/results';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { lineMeasure, needOf, over, widths, wordWidth } from '../../../src/ui/own-words';
import type { State } from '../../../src/sim/contract/index';
import { layoutsOf } from '../fit/walk';
import { FAMILIES, TEXT_SIZES, composedOf, roomOf, wonOf } from './g2-kit';

/** A ride ended by a death (`toDefeat` of tests/app/helpers.ts): a state with its end and its receipt, for the binder. */
function ended(): { state: State; ui: ReturnType<ReturnType<typeof makeCore>['ui']> } {
  const core = makeCore(WINDOW_NAMES[0]!);
  core.act('menu.title.ride');
  core.step();
  toDefeat(core);
  const state = core.state()!;
  expect(state.run.end).not.toBeNull();
  return { state: structuredClone(state), ui: core.ui() };
}

/** The receipt's figures the gold lines are read from (src/sim/field/index.ts, Receipt), as the test sets them. */
const FIGURES = ['collected', 'chestGoldAtEnd', 'quarterGold', 'clearBonus', 'firstClearBonus', 'kept', 'notKept', 'defeatFloor'] as const;
/** The most digits an amount is given here (the lead's order: "amounts of 1, 2, 3, 4 and 5 digits"): a count of the test. */
const MOST_DIGITS = 5;
const DIGITS = '0123456789';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the arithmetic's own. */
const NEAR = 1e-6;

/** The strips' forms of the things a ride won (src/ui/binders/results.ts `WON_FORMS`). */
const STRIPS = Object.values(WON_FORMS).flatMap((by) => Object.values(by).flat());
/** The family whose lists the rule of the sum lays (src/ui/binders/results.ts, `sumOutside`). */
const SIDEWAYS = 'sideways_phone';
const isAmount = (el: LayoutElement): boolean => /^line .* amount$/.test(el.name);
/** Each gold line's amount with the words of its line (the element before it, as the binder pairs them). */
function pairs(elements: LayoutElement[]): { label: LayoutElement; amount: LayoutElement; lines: LayoutElement }[] {
  const out: { label: LayoutElement; amount: LayoutElement; lines: LayoutElement }[] = [];
  for (const holder of each(elements)) kids(holder).forEach((el, i, list) => { if (isAmount(el) && i > 0) out.push({ label: list[i - 1]!, amount: el, lines: holder }); });
  return out;
}
/** How far an amount's right edge stands from the right edge of the lines it is one of. */
const fromRight = (lines: LayoutElement, amount: LayoutElement): number => lines.box![W]! - (amount.box![X]! + amount.box![W]!);

/** Every line's figure set to `n`: the chests' share is inside `collected`, which is given twice `n`. */
function giving(state: State, n: number): void {
  const receipt = (state.field.own as unknown as { receipt: Record<string, number> }).receipt;
  for (const figure of FIGURES) receipt[figure] = n;
  receipt.collected = n + n;
  for (const [key, amount] of Object.entries(goldLines(state)!)) expect(amount, key).toBe(n);
}

describe('the results: the amounts of the gold lines', () => {
  beforeAll(async () => { await widths(); });

  it('an amount of one to five digits is never wider than its box, in every carried file of Victory and of Defeat; its right edge stands; the line\'s words keep clear of it, their row grown where they ask a line more', () => {
    const { state, ui } = ended();
    let files = 0, held = 0, drawn = 0, grown = 0, stood = 0;
    const narrow: string[] = [];
    /** The files, not the sideways phone's, whose lines the binder made as wide as the list beside the sum. */
    const beside = new Map<string, string>();
    /** The screen, the family and the Text size of each file counted, as the end of its name tells them. */
    const counted = new Set<string>();
    for (const screen of screens) for (const { file, name } of layoutsOf(screen)) {
      const sample = pairs(file.elements);
      if (sample.length === 0) continue;
      files += 1;
      counted.add(`${screen}${name.slice(name.lastIndexOf(`_${file.shape}`), name.lastIndexOf('.'))}`);
      // The widest digit of the amounts' face at this file's size: the amount of each count of digits is made of it.
      const one = sample[0]!.amount;
      const wide = [...DIGITS].sort((a, b) => wordWidth(one, file, b)! - wordWidth(one, file, a)!)[0]!;
      for (let digits = 1; digits <= MOST_DIGITS; digits++) {
        const n = Number(wide === DIGITS[0] ? DIGITS[1] + wide.repeat(digits - 1) : wide.repeat(digits));
        giving(state, n);
        const elements = structuredClone(file.elements);
        // A strip's form is bound to a ride that won as many things as it has lines for, as the page lays it (./g2-kit.ts `wonOf`).
        const won = wonOf(screen, name.slice(0, name.lastIndexOf(`_${file.shape}`)));
        bindResults(elements, { screen, state, ui: won === null ? ui : ({ ...ui, settled: won } as typeof ui), file });
        const laid = pairs(elements);
        expect(laid.length, name).toBe(sample.length);
        const items = composedOf(file as LayoutFile, elements).items.filter((item) => item.kind === 'text' && item.text === count(n));
        // A list that scrolls shows the lines in its window alone: what is composed of them is counted over all the files.
        drawn += items.length;
        laid.forEach(({ label, amount, lines }, i) => {
          const at = `${name}: ${amount.name} ${count(n)}`;
          expect(amount.text, at).toBe(count(n));
          const need = wordWidth(amount, file);
          expect(need, at).not.toBeNull();
          if (over(need!, amount.box![W]!)) narrow.push(`${at}: ${need!.toFixed(2)} units of words in a box of ${amount.box![W]}`);
          held += 1;
          // The right edge is the file's own: as far from the right edge of its lines as the file has it. (Where
          // the sum stands beside the list, the lines are as wide as the list and the amounts go with their right
          // edge: src/ui/binders/results.ts, `sumOutside`. That is the sideways phone's form, and under the save's
          // banner the computer's and the iPad's at the larger Text sizes too (row O3042): known by the form,
          // the lines no longer as wide as the file laid them, and by no window's name.)
          expect(fromRight(lines, amount), at).toBeCloseTo(fromRight(sample[i]!.lines, sample[i]!.amount));
          if (file.shape !== SIDEWAYS) {
            const was = sample[i]!.amount.box!;
            if (Math.abs(lines.box![W]! - sample[i]!.lines.box![W]!) <= NEAR) { expect(amount.box![X]! + amount.box![W]!, at).toBeCloseTo(was[X]! + was[W]!); stood += 1; } else beside.set(name, name.slice(0, name.lastIndexOf(`_${file.shape}`)));
          }
          // The words of the line: clear of the amount, and on no more lines than the file gave them.
          expect(label.box![X]! + label.box![W]!, at).toBeLessThanOrEqual(amount.box![X]! + NEAR);
          const [asks, asked] = [needOf(label, file)!, needOf(sample[i]!.label, file)!];
          if (asks.lines > asked.lines) { grown += 1; expect(asks.height, at).toBeLessThanOrEqual(label.box![H]! + NEAR); }
          // Each line stands under the one before it.
          if (i > 0) expect(label.box![Y]!, at).toBeGreaterThanOrEqual(laid[i - 1]!.label.box![Y]! + laid[i - 1]!.label.box![H]! - NEAR);
        });
        // As composed in the family's window: the words at the item's own size are not wider than its box.
        for (const item of items) if (item.kind === 'text') {
          const measure = lineMeasure(one.style)!;
          if (over(measure(item.text, item.sizePx), item.rect.width)) narrow.push(`${name}: ${item.text} composed: ${measure(item.text, item.sizePx).toFixed(1)} px of words in ${item.rect.width.toFixed(1)} px`);
        }
      }
    }
    console.log(`gold lines: ${files} files, ${held} amounts laid, ${drawn} composed, ${grown} lines' words on a line more in a row grown for them, ${narrow.length} narrower than their words${narrow.length > 0 ? `; the first: ${narrow.slice(0, 3).join(' | ')}` : ''}; ${stood} right edges stood where the file has them; ${beside.size} files not of the sideways phone with the sum beside the list: ${[...beside.keys()].join(', ')}`);
    expect(files).toBeGreaterThan(0);
    // Every carried file (the header): each screen of the binder has a file counted of each family at each Text
    // size (./g2-kit.ts `FAMILIES`, `TEXT_SIZES`); the moments stay words, no line here counts them.
    expect(screens.flatMap((screen) => FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => `${screen}_${family}${size}`))).filter((triple) => !counted.has(triple)), 'a screen, a family and a Text size with no file counted').toEqual([]);
    expect(stood).toBeGreaterThan(0);
    // The form is the room's under the save's banner alone: no calm file of the computer, the iPad or the upright phone has it.
    // And the form is a strip's of the things a ride won (row O1789), where the strip takes the room the banner
    // takes there: the computer and the iPad at the larger Text sizes, with three things and more (two beside a
    // weapon revealed).
    expect([...beside].filter(([, moment]) => roomOf(moment) === null && !STRIPS.includes(moment)).map(([name]) => name)).toEqual([]);
    expect(drawn).toBeGreaterThan(files);
    // The title's last clause is asked inside a fork: some line's words did ask a line more, so it was asked of something.
    expect(grown).toBeGreaterThan(0);
    expect(narrow).toEqual([]);
  });
});
