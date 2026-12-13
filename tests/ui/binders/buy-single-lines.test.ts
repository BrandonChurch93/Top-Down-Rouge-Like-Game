// THE PROMPT OF A SINGLE PURCHASE HOLDS EVERY SENTENCE ON THE LINES ITS BOX HAS (row O3651; seen by the lead on
// his sheet of Dec 13, 2026, and borne out by the owner's probe on the carried files).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On Upgrades he picks a single purchase and presses BUY. The prompt
// opens; the first sentence under the price, what the purchase gives, runs on to a second line (on the upright
// phone at the largest Text size to a third), and that line crowds or laps the sentence under it: the planning
// composed the prompt once, for the single with the shortest sentence, and the binder said the picked single's
// sentence into that box and moved nothing (src/ui/binders/buy_confirm.ts, `showPrompt`).
//
// THE PLAN. game-plan/GAME-PLAN-text.md l.34: "a row or card grows in height ... never smaller type, an
// ellipsis, an overlap". The sentences' boxes and their names are the composer's (research/round7/compose/
// screens/buy_confirm.py l.138, `buy prompt line <n>`); the measure is the kit's own of what words need
// (src/ui/own-words.ts, `needOf`: the lines in the box's width at the file's Text size, and their height).
//
// WHAT IS HELD HERE, under Node, with no page, on the carried files (src/ui/layouts/buy_confirm), in every
// family and at every Text size, for EVERY single of the data, bound by the binder the page calls (`bind`):
//   1. the file the binder shows the purchase on (`momentOf` with the moments the screen holds in that window)
//      is carried, and every sentence of the prompt in sight has a box as high as its words need.
//   2. THE PROMPT STAYS A PROMPT: it holds the things the file laid in it, each as wide and as far from the
//      left as laid; a thing the file laid under another's foot still stands under it; and all the prompt
//      shows stands in the design box of its family (src/data/ui/rules.json `shapes.design_box`) where the
//      file's own prompt did.
//   3. THE CONTROL, the teeth of 1, on both sides: asked in the boxes the planning's one file composed for
//      them (no moment of the build held, whatever the binder made of the boxes), the sentences of the single
//      the file was composed for (the one whose sentences are the file's own) read NOT over, in every file of
//      the moment, and those of some other single read over in some window: the fault of the row, kept in
//      sight so the measure of 1 is known to bite and to let pass. Where it reads none over, the planning's
//      file has been composed anew: this clause then fails, to be read anew.
// NOT HELD HERE: the prompt of a rank (`upgrade_rank`), of a weapon or of a look; the prompt as drawn on a
// page; where a line ends; the head word of the prompt; that the prompt stands clear of the head dimmed under
// it (tests/ui/binders/prompt-over-head.test.ts). No single, no sentence and no number of the game is typed:
// the singles are the data's (`SINGLES`), the sentences the binder's.
import { beforeAll, describe, expect, it } from 'vitest';
import { bind, momentOf, screens } from '../../../src/ui/binders/buy_confirm';
import type { BuyView } from '../../../src/ui/binders/buy_confirm';
import { SINGLES } from '../../../src/ui/binders/upgrades';
import type { LayoutElement } from '../../../src/ui/layouts';
import { needOf, widths } from '../../../src/ui/own-words';
import { designBox } from '../../../src/ui/window-rule';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, boundOf, carried } from './g2-kit';
import type { Carried } from './g2-kit';

/** The composer's name of a sentence of the prompt (research/round7/compose/screens/buy_confirm.py l.138). */
const SENTENCE = 'buy prompt line';
/** A seal, as the kit names it (public/assets/ui/kit/register.json). */
const SEAL = 'seal';
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
const [SCREEN] = screens;
const FILES = carried(SCREEN);
/** The purchase of a single on a new save's forge: nothing bought, that single picked. */
const viewOf = (single: string): BuyView => ({ over: 'upgrades', forge: { gold: null, ranks: {}, singles: [], selected: single } });

interface Span { left: number; top: number; wide: number; tall: number }
const span = (el: LayoutElement): Span => { const [left, top, wide, tall] = el.box!; return { left: left!, top: top!, wide: wide!, tall: tall! }; };
const foot = (s: Span): number => s.top + s.tall;
const inside = (a: Span, b: Span): boolean => a.left >= b.left - HAIR && a.top >= b.top - HAIR && a.left + a.wide <= b.left + b.wide + HAIR && foot(a) <= foot(b) + HAIR;
const isDim = (el: LayoutElement): boolean => { const dim = (el as LayoutElement & { dim?: unknown }).dim; return dim !== undefined && dim !== false; };
const holdsSeal = (el: LayoutElement): boolean => el.part === SEAL || (el.children ?? []).some(holdsSeal);
/** The top and the foot of all a thing shows, from the file's corner: its box and what of its own stands out of it (the prompt's crest over its top). */
function reach(el: LayoutElement, from = [].length): [number, number] {
  if (el.box === undefined || el.hidden === true) return [Infinity, -Infinity];
  const { top, tall } = span(el);
  return (el.children ?? []).reduce<[number, number]>(([a, b], kid) => { const [c, d] = reach(kid, from + top); return [Math.min(a, c), Math.max(b, d)]; }, [from + top, from + top + tall]);
}
/** A file's prompt and its things: what stands over the last dim inside the first thing there that holds a seal (as src/ui/binders/g2/prompt-lines.ts tells it). */
function promptOf(elements: LayoutElement[]): { prompt: LayoutElement; things: LayoutElement[] } {
  const over = elements.slice(elements.reduce((last, el, i) => (isDim(el) ? i : last), -[SEAL].length) + [SEAL].length);
  const prompt = over.find((el) => el.hidden !== true && el.box !== undefined && holdsSeal(el))!;
  return { prompt, things: over.filter((el) => el.box !== undefined && inside(span(el), span(prompt))) };
}
const sentences = (things: LayoutElement[]): LayoutElement[] => things.filter((el) => el.hidden !== true && el.name.startsWith(SENTENCE));

/** The file the binder shows a single's purchase on in a window, of the moments the screen holds there. */
function fileOf(family: string, size: string, single: string): { moment: string; of: Carried | undefined } {
  const held = FILES.filter((f) => f.family === family && f.size === size);
  const moment = momentOf(viewOf(single), held.map((f) => f.moment));
  return { moment, of: held.find((f) => f.moment === moment) };
}
const WINDOWS = FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => ({ family, size })));

describe('the prompt of a single purchase, its sentences on their lines (row O3651)', () => {
  beforeAll(async () => { await widths(); });

  it('every single, in every family and at every Text size: each sentence in sight has a box as high as its words need', () => {
    expect(SINGLES.length).toBeGreaterThan([].length);
    const off: string[] = [];
    for (const { family, size } of WINDOWS) for (const single of SINGLES) {
      const { moment, of } = fileOf(family, size, single);
      expect(of, `${family}${size} ${single}: the file of ${moment}`).toBeDefined();
      const said = sentences(promptOf(boundOf(bind, SCREEN, of!, viewOf(single))).things);
      expect(said.length, `${family}${size} ${single}: sentences in sight`).toBeGreaterThan([].length);
      for (const el of said) {
        const need = needOf(el, of!.file);
        if (need === null || need.height > span(el).tall + HAIR) off.push(`${family}${size} ${single} on ${moment}: ${el.name}: its words need ${String(need?.lines)} lines, a box ${String(need?.height)} high; its box is ${span(el).tall} high`);
      }
    }
    expect(off).toEqual([]);
  }, G2_READS_FILES_MS);

  it('the prompt stays a prompt: its things as laid from side to side, what stood under a thing still under it, all of it in the design box', () => {
    const off: string[] = [];
    let grew = [].length;
    for (const { family, size } of WINDOWS) for (const single of SINGLES) {
      const { of } = fileOf(family, size, single);
      if (of === undefined) continue;
      const at = `${family}${size} ${single}`;
      const was = promptOf(of.file.elements);
      const now = promptOf(boundOf(bind, SCREEN, of, viewOf(single)));
      expect(now.things.map((el) => el.name), at).toEqual(was.things.map((el) => el.name));
      if (span(now.prompt).tall > span(was.prompt).tall + HAIR) grew += [of].length;
      now.things.forEach((el, i) => {
        const [a, b] = [span(el), span(was.things[i]!)];
        if (Math.abs(a.left - b.left) > HAIR || Math.abs(a.wide - b.wide) > HAIR) off.push(`${at}: ${el.name} stands at ${a.left}, ${a.wide} wide; the file laid it at ${b.left}, ${b.wide} wide`);
        if (a.tall < b.tall - HAIR) off.push(`${at}: ${el.name} is ${a.tall} high; the file laid it ${b.tall} high`);
        now.things.forEach((under, j) => {
          if (el.hidden === true || under.hidden === true || was.things[i] === was.prompt || was.things[j] === was.prompt) return;
          if (foot(b) <= span(was.things[j]!).top + HAIR && foot(a) > span(under).top + HAIR) off.push(`${at}: ${el.name} ends at ${foot(a)}, under the top of ${under.name} at ${span(under).top}`);
        });
      });
      const design = designBox(of.file.shape);
      const ends = (p: { things: LayoutElement[] }): [number, number] => p.things.map((el) => reach(el)).reduce(([a, b], [c, d]) => [Math.min(a, c), Math.max(b, d)], [Infinity, -Infinity]);
      const [[wasTop, wasFoot], [top, end]] = [ends(was), ends(now)];
      if (wasTop >= design.y - HAIR && wasFoot <= design.y + design.height + HAIR && (top < design.y - HAIR || end > design.y + design.height + HAIR)) off.push(`${at}: the prompt stands from ${top} to ${end}; the design box from ${design.y} to ${design.y + design.height}`);
    }
    expect(off).toEqual([]);
    // The clause has asked of a prompt that grew: without one it holds nothing of the cure.
    expect(grew).toBeGreaterThan([].length);
  }, G2_READS_FILES_MS);

  it('the control, both sides: in the boxes the planning\'s one file composed, the sentences of the single it composed for read not over, and those of some other single read over', () => {
    const off: string[] = [];
    let fitted = [].length;
    for (const single of SINGLES) {
      const moment = momentOf(viewOf(single));
      for (const of of FILES.filter((f) => f.moment === moment)) {
        const composed = new Map(sentences(promptOf(of.file.elements).things).map((el) => [el.name, el]));
        const said = sentences(promptOf(boundOf(bind, SCREEN, of, viewOf(single))).things);
        // The single the file was composed for: every sentence bound says what the file's own says.
        const own = said.every((el) => composed.get(el.name)?.text_key === el.text_key);
        const over = said.filter((el) => {
          const box = composed.get(el.name)?.box;
          const need = box === undefined ? null : needOf({ ...el, box }, of.file);
          return box !== undefined && need !== null && need.height > span({ ...el, box }).tall + HAIR;
        });
        if (own) { fitted += [of].length; expect(over.map((el) => el.name), `${of.family}${of.size} ${single}: the file's own single`).toEqual([]); }
        for (const el of over) off.push(`${of.family}${of.size} ${single}: ${el.name}`);
      }
    }
    // The measure has read a sentence that fits as fitting, in every file of the moment, and one that does not as over.
    expect(fitted).toBe(FILES.filter((f) => f.moment === momentOf(viewOf(SINGLES[[].length]!))).length);
    expect(off.length).toBeGreaterThan([].length);
  }, G2_READS_FILES_MS);
});
