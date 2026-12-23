// A PROMPT THAT GROWS BY A LINE OF ITS WORDS STAYS A PROMPT (the map's row O2284; src/ui/binders/g2/prompt-lines.ts).
// The red of the row is floor reader 3's (tests/ui/binders/gold-words-bound.test.ts: the words at their full size
// on the lines they need). Held here, on every carried file of the Abandon prompt and of the three prompts over
// the Pause, bound with a figure as long as the most a wallet keeps and with a figure of one digit:
//  (1) with the long figure a prompt grows in some files, and where it grew: its panel is higher by what its words
//      grew, what stood under the words stands as far under them as the file laid it, the panel's foot as far under
//      its lowest thing, nothing is moved sideways, and all of it stands in the design box of its family.
//      If growth would hit a warning or a dimmed head, the frame widens; each description keeps its button's centre;
//  (2) the short figure never grows a prompt. Large Leave columns reserve their gutter even at one digit.
// No word and no number of the game is typed: the figures are the test's own digits, the boxes the files'.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { BindContext } from '../../../src/ui/bind';
import * as abandon from '../../../src/ui/binders/abandon_confirm';
import * as pause from '../../../src/ui/binders/pause';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { linesTold } from '../../../src/ui/line-break';
import { lineMeasure, needOf, saidBy, widestPiece, widths } from '../../../src/ui/own-words';
import { BANNER_PART } from '../../../src/ui/save-banner';
import { sizeAt } from '../../../src/ui/text-size';
import { designBox } from '../../../src/ui/window-rule';
import { makeCore } from '../../app/helpers';
import { boundOf, carried, ruled } from './g2-kit';
import type { Carried } from './g2-kit';

const NONE = [].length;
const ONE = [abandon].length;
const [X, Y, W, H] = [NONE, ONE, ONE + ONE, ONE + ONE + ONE];
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
/** The longest figure a wallet keeps, and a figure of one digit. */
const LONG = settingNumber('wallet_gold_max');
const SHORT = ONE;
const SEAL = 'seal';
const isDim = (el: LayoutElement): boolean => { const dim = (el as LayoutElement & { dim?: unknown }).dim; return dim !== undefined && dim !== false; };
const holdsSeal = (el: LayoutElement): boolean => el.part === SEAL || (el.children ?? []).some(holdsSeal);
const foot = (box: number[]): number => box[Y]! + box[H]!;
const inside = (a: number[], b: number[]): boolean => a[X]! >= b[X]! - HAIR && a[Y]! >= b[Y]! - HAIR && a[X]! + a[W]! <= b[X]! + b[W]! + HAIR && foot(a) <= foot(b) + HAIR;
/** The top and the foot of all a thing shows, from the file's corner. */
function reach(el: LayoutElement, y = NONE): [number, number] {
  if (el.box === undefined || el.hidden === true) return [Infinity, -Infinity];
  const top = y + el.box[Y]!;
  return (el.children ?? []).reduce<[number, number]>((ends, kid) => { const [a, b] = reach(kid, top); return [Math.min(ends[NONE], a), Math.max(ends[ONE], b)]; }, [top, top + el.box[H]!]);
}
/** A file's prompt and its things: what stands over the last dim inside the first thing there that holds a seal. */
function promptOf(elements: LayoutElement[]): { prompt: LayoutElement; things: LayoutElement[] } | null {
  const dim = elements.reduce((last, el, i) => (isDim(el) ? i : last), -ONE);
  const over = elements.slice(dim + ONE);
  const prompt = over.find((el) => el.hidden !== true && el.box !== undefined && holdsSeal(el));
  return prompt === undefined ? null : { prompt, things: over.filter((el) => el.box !== undefined && inside(el.box, prompt.box!)) };
}

/** A ride paused: the state the prompts over the Pause are bound with (as tests/ui/binders/gold-words-bound.test.ts). */
function paused() {
  const core = makeCore();
  core.act('menu.title.ride');
  core.step();
  core.act('pause');
  core.step();
  return core;
}
let ride: ReturnType<typeof paused> | null = null;
interface Prompt { screen: string; lay: (of: Carried, gold: number) => LayoutElement[] }
const OVER_PAUSE = pause.screens.slice(ONE);
const SAVE = 'run.pause.leave_save_desc';
const END = 'run.pause.leave_end_desc';
const RESTART = 'run.pause.restart_desc';
const middle = (box: number[]): number => box[X]! + box[W]! / 2;
const amounts = [SHORT, 99999, 100000, 999998, 999999, 1000000, 1000001, LONG - ONE, LONG];

// Save ends its first line at the sentence. End takes one more word, keeping the figure and its unit together.
// Independent of the binder's width search and the line breaker.
function pairOf(el: LayoutElement): string[] {
  const words = saidBy(el).split(/\s+/);
  const cut = el.text_key === SAVE ? words.findIndex((s) => s.endsWith('.')) + ONE : 5;
  return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
}
function lineRoom(el: LayoutElement, file: Carried['file']): number {
  const measure = lineMeasure(el.style)!;
  return Math.max(...pairOf(el).map((line) => measure(line, sizeAt(el, file))));
}
// Independent oracle: start from the untouched file, measure these two specific splits at the wallet limit,
// then take the first pair of half-steps whose two rectangles leave two spaces. Never follow the bound buttons.
function leaveBase(of: Carried, raw: NonNullable<ReturnType<typeof promptOf>>, longest: LayoutElement) {
  const boxes = raw.things.map((el) => [...el.box!]);
  const box = (key: string) => boxes[raw.things.findIndex((el) => el.text_key === key)]!;
  const left = box('run.pause.leave_save_btn'), right = box('run.pause.leave_end_btn');
  const save = raw.things.find((el) => el.text_key === SAVE)!;
  const halfUp = (n: number) => Math.ceil(n * 2) / 2;
  const width = halfUp(lineRoom(save, of.file));
  const limit = halfUp(lineRoom(longest, of.file));
  const room = lineMeasure(save.style)!('  ', sizeAt(save, of.file));
  let move = NONE;
  while (middle(right) + move - (middle(left) - move) < (width + limit) / 2 + room) move += 0.5;
  const frame = boxes[raw.things.indexOf(raw.prompt)]!;
  const by = move + halfUp(Math.max(NONE, width - left[W]!) / 2);
  left[X]! -= move;
  right[X]! += move;
  box(SAVE)[W] = width;
  box(SAVE)[X] = middle(left) - width / 2;
  box(END)[X]! += move;
  frame[X]! -= by;
  frame[W]! += by * 2;
  return boxes;
}
const PROMPTS: Prompt[] = [
  {
    screen: abandon.screens[NONE],
    lay: (of, gold) => {
      const view = abandon.shownView(abandon.roadOf(of.file.elements));
      return boundOf(abandon.bind, abandon.screens[NONE], of, { ...view, run: { ...view.run, kept: gold } });
    },
  },
  ...OVER_PAUSE.map((screen) => ({
    screen,
    lay: (of: Carried, gold: number): LayoutElement[] => {
      ride ??= paused();
      const elements = structuredClone(of.file.elements);
      pause.bind(elements, { screen, state: ride.state()!, ui: { ...ride.ui(), endKeeps: gold } as RunUi, file: { ...of.file, elements } } as BindContext);
      return elements;
    },
  })),
];

describe('a prompt that grows by a line of its words (O2284)', () => {
  beforeAll(async () => { await widths(); });

  it('the binder of the Pause names a prompt over it', () => {
    expect(OVER_PAUSE.length).toBeGreaterThan(NONE);
  });

  it('every Pause prompt holds the full-size amount and clears the banner in its own room', () => {
    const faults: string[] = [];
    for (const prompt of PROMPTS.slice(ONE)) for (const of of carried(prompt.screen)) {
      const banner = of.file.elements.find((el) => el.part === BANNER_PART);
      const design = designBox(of.file.shape);
      const base = promptOf(prompt.lay(of, SHORT))!;
      for (const gold of amounts) {
        const at = `${of.name} with ${gold}`;
        const elements = prompt.lay(of, gold);
        const { prompt: panel, things } = promptOf(elements)!;
        expect(elements.find((el) => el.part === BANNER_PART)?.box, at).toEqual(banner?.box);
        const [top, low] = reach(panel);
        if (top < (banner ? foot(banner.box!) : design.y) - HAIR || low > design.y + design.height + HAIR) faults.push(at);
        expect(inside(panel.box!, [design.x, design.y, design.width, design.height]), at).toBe(true);
        expect(things.map((el) => el.name), at).toEqual(base.things.map((el) => el.name));
        for (const el of things.filter((e) => [SAVE, END, RESTART].includes(e.text_key ?? ''))) {
          expect(el.hidden, at).not.toBe(true);
          expect(needOf(el, of.file)!.height, at).toBeLessThanOrEqual(el.box![H]! + HAIR);
          expect(widestPiece(el, of.file)!, at).toBeLessThanOrEqual(el.box![W]! + HAIR);
        }
        // Negative control: a six-digit figure in the same room does not even move the panel.
        if (gold === 999999) expect(things.map((el) => el.box), at).toEqual(base.things.map((el) => el.box));
      }
    }
    expect(faults).toEqual([]);
  });

  it('both Leave descriptions stay centred on the bound actions without borrowing a line or touching each other', () => {
    const leave = PROMPTS[ONE]!;
    const faults: string[] = [];
    const splits: { at: string; actual: string[] | null; expected: string[] }[] = [];
    for (const of of carried(leave.screen)) {
      const base = promptOf(leave.lay(of, SHORT))!;
      const find = (things: LayoutElement[], key: string) => things.find((el) => el.text_key === key)!;
      const original = find(base.things, SAVE);
      for (const gold of amounts) {
        const at = of.name + ' with ' + gold;
        const { things, prompt } = promptOf(leave.lay(of, gold))!;
        const save = find(things, SAVE), end = find(things, END);
        const columns = save.box![Y] === end.box![Y];
        const widened = prompt.box![W]! > base.prompt.box![W]!;
        for (const desc of [save, end]) {
          const key = desc.text_key!.replace('_desc', '_btn');
          const action = find(things, key);
          const old = find(base.things, desc.text_key!);
          expect(inside(desc.box!, prompt.box!), at).toBe(true);
          expect([desc.style, desc.size, desc.scales, desc.align], at).toEqual([old.style, old.size, old.scales, old.align]);
          expect(needOf(desc, of.file)!.lines, at).toBeLessThanOrEqual(desc.lines ?? ONE);
          const before = find(base.things, key).box!;
          expect([action.box![X], action.box![W], action.box![H]], at).toEqual([before[X], before[W], before[H]]);
          if (widened || prompt.box![H] === base.prompt.box![H]) expect(action.box, at).toEqual(before);
          if (Math.abs(middle(desc.box!) - middle(action.box!)) > HAIR) {
            faults.push(at + ': ' + key + ' centre ' + middle(action.box!) + ', description ' + middle(desc.box!));
          }
        }
        if (!columns) continue;
        const gap = end.box![X]! - save.box![X]! - save.box![W]!;
        expect(gap, at).toBeGreaterThan(NONE);
        if (of.file.shape === 'sideways_phone' && of.file.text_scale > ONE) {
          const space = lineMeasure(save.style)!(' ', sizeAt(save, of.file));
          const raw = find(of.file.elements, END);
          const need = needOf(raw, of.file, saidBy(end))!;
          const vertical = !widened && need.height > raw.box![H]!;
          if (vertical) {
            expect(end.box![H], at).toBe(need.height);
            expect(prompt.box![H]! - base.prompt.box![H]!, at).toBe(need.height - raw.box![H]!);
          }
          const rows = [save, end].map((desc) => {
            const lines = linesTold(desc, of.file, saidBy(desc))!;
            expect(lines, at).toHaveLength(desc === end && vertical ? 3 : 2);
            expect(lines.join(' ').replace(/\s/g, ' '), at).toBe(saidBy(desc).replace(/\s/g, ' '));
            return lines.map((line) => lineMeasure(desc.style)!(line, sizeAt(desc, of.file)));
          });
          for (const [i, width] of rows[NONE]!.entries()) {
            const clear = middle(end.box!) - middle(save.box!) - (width + rows[ONE]![i]!) / 2;
            expect(clear + HAIR, 'Leave spacing: row ' + i + ' ' + at).toBeGreaterThanOrEqual(2 * space);
          }
          expect(gap + HAIR, 'Leave spacing: rectangles ' + at).toBeGreaterThanOrEqual(2 * space);
          expect(linesTold(save, of.file, saidBy(save))!.map((s) => s.replace(/\s/g, ' ')), 'Leave spacing: sentences ' + at).toEqual(pairOf(save));
        }
        if (!widened) continue;
        const lineGap = middle(end.box!) - middle(save.box!) - (lineRoom(save, of.file) + lineRoom(end, of.file)) / 2;
        expect(lineGap, at).toBeGreaterThan(NONE);
        expect(lineRoom(save, of.file), at).toBeLessThanOrEqual(save.box![W]! + HAIR);
        expect(lineRoom(end, of.file), at).toBeLessThanOrEqual(end.box![W]! + HAIR);
        for (const desc of [save, end]) {
          const actual = linesTold(desc, of.file, saidBy(desc));
          splits.push({ at, actual: actual && actual.map((line) => line.replace(/\s/g, ' ')), expected: pairOf(desc) });
        }
        expect([save.lines, end.lines], at).toEqual([original.lines, find(base.things, END).lines]);
        if (of.file.shape === 'sideways_phone') {
          if (of.file.text_scale === 1.5) expect(gap, at).toBeGreaterThanOrEqual(3);
          if (of.file.text_scale === 1.25) expect(gap, at).toBeGreaterThanOrEqual(4);
        }
      }
    }
    expect(faults, 'Leave description centres').toEqual([]);
    expect(splits.length).toBeGreaterThan(NONE);
    for (const { at, actual, expected } of splits) expect(actual, at).toEqual(expected);
  });

  it.each(PROMPTS.map((prompt) => [prompt.screen, prompt] as const))('%s: with the longest figure the prompt grows whole and stays in the design box; with a short one nothing grows', (_screen, prompt) => {
    let [files, grew] = [NONE, NONE];
    let passed = NONE;
    for (const of of carried(prompt.screen)) {
      const was = promptOf(of.file.elements);
      if (was === null) passed += ONE;
      if (was === null) continue;
      files += ONE;
      const names = was.things.map((el) => el.name);
      for (const gold of [LONG, SHORT]) {
        const now = promptOf(prompt.lay(of, gold))!;
        const at = `${prompt.screen}/${of.name} with ${gold}`;
        expect(now.things.map((el) => el.name), at).toEqual(names);
        const by = now.prompt.box![H]! - was.prompt.box![H]!;
        // The original width, measured with the actual words, must prove the collision independently.
        const banner = of.file.elements.find((el) => el.part === BANNER_PART);
        const end = now.things.find((el) => el.text_key === END || el.text_key === RESTART);
        const design = designBox(of.file.shape);
        const base = promptOf(prompt.lay(of, SHORT))!;
        const spaced = prompt.screen === OVER_PAUSE[NONE] && of.file.shape === 'sideways_phone' && of.file.text_scale > ONE;
        const expected = spaced
          ? leaveBase(of, was, promptOf(prompt.lay(of, LONG))!.things.find((el) => el.text_key === END)!)
          : was.things.map((el) => [...el.box!]);
        if (spaced) {
          const shift = base.prompt.box![Y]! - was.prompt.box![Y]!;
          expect(base.things.map((el) => el.box), 'Leave spacing: exact base ' + at).toEqual(
            expected.map(([x, y, w, h]) => [x, y! + shift, w, h]));
          const relative = (el: LayoutElement, x: number, y: number): number[][] => (el.children ?? []).flatMap((kid) => {
            const [a, b, w, h] = kid.box ?? [NONE, NONE, NONE, NONE];
            return [[x + a!, y + b!, w!, h!], ...relative(kid, x + a!, y + b!)];
          });
          const original = promptOf(ruled(of.file.elements))!.prompt;
          expect(relative(now.prompt, now.prompt.box![X]!, NONE), at).toEqual(relative(original, original.box![X]!, NONE));
        }
        if (now.prompt.box![W]! !== base.prompt.box![W]!) {
          expect(gold, at).toBe(LONG);
          expect(OVER_PAUSE, at).toContain(prompt.screen);
          if (!end) throw new Error(at);
          const old = was.things.find((el) => el.text_key === end.text_key)!.box!;
          const growth = needOf({ ...end, box: old }, of.file)!.height - old[H]!;
          expect(growth, at).toBeGreaterThan(NONE);
          // With the frame all the way down, what would the original-width seal actually touch?
          const crest = was.prompt.children!.find(holdsSeal)!;
          const seal = crest.children!.find((el) => el.part === SEAL)!.box!;
          const sealTop = design.y + design.height - was.prompt.box![H]! - growth + crest.box![Y]! + seal[Y]!;
          const sealLeft = was.prompt.box![X]! + crest.box![X]! + seal[X]!;
          const head = of.file.elements.slice(NONE, of.file.elements.indexOf(was.prompt)).flatMap((panel) =>
            (panel.children ?? []).filter((el) => el.hidden !== true && / head (word|rule)$/.test(el.name))
              .filter((el) => {
                const x = panel.box![X]! + el.box![X]!;
                return x < sealLeft + seal[W]! && x + el.box![W]! > sealLeft
                  && panel.box![Y]! + el.box![Y]! < sealTop + seal[H]!;
              })
              .map((el) => panel.box![Y]! + foot(el.box!)));
          const lap = Math.max(banner ? foot(banner.box!) : design.y, ...head) - sealTop;
          expect(lap, at).toBeGreaterThan(HAIR);
          const columns = was.things.some((el) => el.text_key === SAVE && el.box![Y] === old[Y]);
          const extra = (now.prompt.box![W]! - base.prompt.box![W]!) / 2;
          expect(extra, at).toBeGreaterThan(NONE);
          const narrower = [...end.box!];
          narrower[W]! -= columns ? 0.5 : 1;
          expect(needOf({ ...end, box: narrower }, of.file)!.height, at).toBeGreaterThan(old[H]!);
          for (const [i, el] of base.things.entries()) {
            const box = [...el.box!];
            expected[i] = box;
            if (el === base.prompt || el.text_key === SAVE || el.text_key === end.text_key) {
              if (columns && el !== base.prompt) {
                const action = base.things.find((part) => part.text_key === el.text_key!.replace('_desc', '_btn'))!;
                const width = el.text_key === SAVE ? Math.max(box[W]! - extra, Math.ceil(lineRoom(el, of.file) * 2) / 2) : box[W]! + extra;
                box[X] = middle(action.box!) - width / 2;
                box[W] = width;
              } else {
                box[X]! -= extra;
                box[W]! += extra * 2;
              }
            }
          }
          expect(now.things.map((el) => el.box), at + ': exact centred boxes').toEqual(expected);
          expect(now.prompt.children!.map((el) => el.box![X]! + now.prompt.box![X]!), at)
            .toEqual(base.prompt.children!.map((el) => el.box![X]! + base.prompt.box![X]!));
          console.info(at, 'extension per side', extra, 'vertical deficit', lap);
        }
        // Exact x and width at every size; nothing is shorter than it was laid.
        now.things.forEach((el, i) => {
          expect([el.box![X], el.box![W]], `${at}: ${el.name}`).toEqual([expected[i]![X], expected[i]![W]]);
          expect(el.box![H]!, `${at}: ${el.name}`).toBeGreaterThanOrEqual(was.things[i]!.box![H]! - HAIR);
        });
        if (gold === SHORT) {
          // (2) No prompt grows: every thing is as high as the file laid it.
          expect(now.things.map((el) => el.box![H]), at).toEqual(was.things.map((el) => el.box![H]));
          continue;
        }
        if (by < HAIR) continue;
        grew += ONE;
        // (1) The panel is higher by what its words grew.
        const taller = now.things.map((el, i) => el.box![H]! - was.things[i]!.box![H]!);
        expect(taller.slice(ONE).reduce((sum, n) => sum + n, NONE), at).toBeCloseTo(by);
        // What stood under a thing stands as far under it as the file laid it; the panel's foot as far under its lowest thing.
        const order = (things: LayoutElement[]): LayoutElement[] => things.slice(ONE).sort((a, b) => a.box![Y]! - b.box![Y]!);
        const [rows, rowsWas] = [order(now.things), order(was.things)];
        expect(rows.map((el) => el.name), at).toEqual(rowsWas.map((el) => el.name));
        rows.forEach((el, i) => {
          if (i === NONE) { expect(el.box![Y]! - now.prompt.box![Y]!, `${at}: ${el.name}`).toBeCloseTo(rowsWas[i]!.box![Y]! - was.prompt.box![Y]!); return; }
          const [over, overWas] = [rows[i - ONE]!, rowsWas[i - ONE]!];
          const [gap, gapWas] = [el.box![Y]! - foot(over.box!), rowsWas[i]!.box![Y]! - foot(overWas.box!)];
          // Two things of one row (two buttons side by side) keep their tops alike; a thing under another keeps its gap.
          expect(gapWas >= -HAIR ? gap : el.box![Y]! - over.box![Y]!, `${at}: ${el.name}`).toBeCloseTo(gapWas >= -HAIR ? gapWas : rowsWas[i]!.box![Y]! - overWas.box![Y]!);
        });
        expect(foot(now.prompt.box!) - Math.max(...rows.map((el) => foot(el.box!))), at).toBeCloseTo(foot(was.prompt.box!) - Math.max(...rowsWas.map((el) => foot(el.box!))));
        // All of it stands in the design box of its family.
        const [top, low] = now.things.map((el) => reach(el)).reduce((ends, [a, b]) => [Math.min(ends[NONE], a), Math.max(ends[ONE], b)], [Infinity, -Infinity]);
        expect(top, `${at}: its top in the design box`).toBeGreaterThanOrEqual(design.y - HAIR);
        expect(low, `${at}: its foot in the design box`).toBeLessThanOrEqual(design.y + design.height + HAIR);
      }
    }
    expect(passed, `${prompt.screen}: every file holds a prompt`).toBe(NONE);
    expect(files).toBeGreaterThan(NONE);
    expect(grew, `${prompt.screen}: some file grows`).toBeGreaterThan(NONE);
    console.info(`O2284 ${prompt.screen}: ${grew} of ${files} carried files grow by a line with the longest figure; ${passed} hold no prompt`);
  });
});
