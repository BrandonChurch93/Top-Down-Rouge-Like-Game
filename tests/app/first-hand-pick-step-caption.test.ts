// ON A FIRST HAND, WHILE A PICK STEP IS OPEN, THE STEP'S CAPTION STANDS IN THE LESSON PLATE'S ROOM AND THE PLATE
// IS NOT DRAWN (a find of floor reader 7, Dec 10, 2026, 6:09 PM MT, made while reading the Banish confirm over a
// hand for the screens and app builder; no row of the keeper's list rev 234 names it).
//
// THE RULE (research/round7/compose/look/level_up/RULES.md, the rules the carried files were composed by):
//  - l.90, 13 (a): "On the two phones the caption of Hold or of Banish is drawn in its pick step where the hand
//    holds it as it stands";
//  - l.90, 13 (b): "on a first hand, while a pick step is open, the caption stands in the lesson plate's room and
//    the plate is not drawn for that step."
//
// WHAT WAS FOUND (MEASURED through the core on the tip d9a010f9, the first hand of a new save, Banish pressed,
// the frame composed, device px): the caption `run.card.help_banish` and the lesson `run.teach.first_card` are
// both drawn, in the same room. Sideways phone at Text 100: the caption at x 177, y 36, 1698 by 43.5 and the
// lesson at x 238.5, y 36, 1575 by 94.5, words on words; at Text 125 they share 1560 by 36. Upright phone at
// Text 125 they share 831 by 12; at Text 100 the boxes touch. The hand's binder lays the lesson's plate on every
// frame that lays the open hand's cards (src/ui/binders/level_up.ts, `layFirstHandLesson`), a pick step too.
//
// WHAT IS HELD, on each window of the showcase at each Text size, for Banish and for Hold, through the core:
//  - a frame of a pick step draws no sentence of a first hand's lesson (13 (b); the screens and app builder's
//    bound of Dec 10, 2026, 6:10 PM MT: "in a pick step of a first hand THE PLATE'S OWN ELEMENTS ALONE ARE NOT
//    DRAWN"). PICK, his: on every shape. 13 (a) names the two phones for the caption; (b) names no shape, and
//    the step's sentence stands in the head's place on every shape (l.91). To undo: hold it only of a step that
//    draws a caption the hand before it did not draw (`ofTheStep` below);
//  - on every shape, no sentence of a lesson shares room with the step's caption;
//  - THE SHIFT UNDER A LESSON STAYS (the screens and app builder's bound of the cure, Dec 10, 2026, 6:10 PM MT:
//    "THE PLATE'S OWN ELEMENTS ALONE ARE NOT DRAWN. Nothing else moves: the hand's cards stand where they stood
//    on the frame before the press"): where the step's carried file lays the cards in the boxes the hand's own
//    file lays them, each card is drawn in the step where it was drawn before the press. MEASURED on the tip:
//    the files of the step lay the cards elsewhere than the hand's on the iPad at every Text size and on both
//    phones at Text 100 and 125 (the composing's, to seat the caption); nothing is held of those here.
// WHAT IS NOT HELD: where the caption stands; that a caption is drawn (13 (a): only where the hand holds it);
// the build strip (the files of a step lay it elsewhere than the hand's); the plate on a frame that is no pick step (tests/app/first-hand-lesson-windows.test.ts); the hand under the
// Banish prompt (PICK H3 of src/ui/binders/first-hand-lesson.ts).
// No number, name or word of the game is typed here: every word is the text's by its key.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { PANE } from '../../src/ui/binders/hand-detail';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed, Item } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, layoutFile, makeCore, toHand } from './helpers';

/** The tools that open a pick step (RULES.md l.90: "the caption of Hold or of Banish"; l.91, the prompts `run.card.pick_hold`, `run.card.pick_banish`). */
const TOOLS = ['banish', 'hold'] as const;
type Tool = (typeof TOOLS)[number];
const pressOf = (tool: Tool): string => `run.card.tool_${tool}`;
/** The sentence a pick step says in the head's place (l.91): where it is drawn the step is open. */
const promptOf = (tool: Tool): string => words(`run.card.pick_${tool}`);
/** The caption of a tool (game-plan/GAME-PLAN-text.md, the tools' helper lines). */
const captionOf = (tool: Tool): string => words(`run.card.help_${tool}`);
/** The sentences of the first hand's lessons (RULES.md l.101: `run.teach.first_card`, `run.teach.first_card_tools`). */
const LESSONS = ['run.teach.first_card', 'run.teach.first_card_tools'].map((key) => words(key));
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-pill-element.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

type Words = Extract<Item, { kind: 'text' }>;
const saying = (page: Composed, said: readonly string[]): Words[] => page.items.filter((item): item is Words => item.kind === 'text' && said.includes(item.text));
/** How much of two boxes is one room, across and down; nothing where they stand apart. */
const shared = (a: Words['rect'], b: Words['rect']): [number, number] => {
  const across = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const down = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return across > 0 && down > 0 ? [across, down] : [0, 0];
};

/** Where each card of the hand is drawn, by the id the composed screen gives it (tests/app/hand-back.test.ts presses the same). */
const cardsOf = (page: Composed): [string, number, number, number, number][] =>
  page.controls.filter((control) => control.id.split(':')[0] === CARD).map((control) => [control.id, control.drawn.x, control.drawn.y, control.drawn.width, control.drawn.height]);
const CARD = 'card';
/** The boxes a carried file of the hand lays its cards in (src/ui/binders/level_up.ts `isCard`; the whole choice beside a list is no card, src/ui/binders/hand-detail.ts `PANE`). */
const laysCards = (file: LayoutFile): string => JSON.stringify(file.elements.filter((el) => el.role === 'row' && el.name.startsWith('card ') && el.name !== PANE).map((el) => el.box));

describe('a first hand in a pick step: the caption stands in the lesson plate\'s room and the plate is not drawn (RULES.md l.90, 13 (b))', () => {
  /** What the cells came to, for the walk's own control below. */
  const seen = { steps: 0, lessonsBefore: 0, captionsOfTheStep: 0, cardsJudged: 0 };

  for (const window of WINDOWS) for (const scale of textScales()) for (const tool of TOOLS) {
    it(`${window} at ${scale}, ${tool}: the step draws no lesson, and no lesson shares the caption's room`, () => {
      const core = makeCore(window);
      core.setTextSize(pctOf(scale));
      toHand(core);
      const before = composed(core);
      if (saying(before, LESSONS).length > 0) seen.lessonsBefore += 1;
      core.act(pressOf(tool));
      const step = composed(core);
      // A tool the first hand does not let be pressed opens no step: nothing is held of it (counted below).
      if (saying(step, [promptOf(tool)]).length === 0) return;
      seen.steps += 1;
      const captions = saying(step, [captionOf(tool)]);
      const lessons = saying(step, LESSONS);
      const ofTheStep = captions.length > 0 && saying(before, [captionOf(tool)]).length === 0;
      if (ofTheStep) seen.captionsOfTheStep += 1;
      // 13 (b): the plate is not drawn for that step.
      expect(lessons.map((lesson) => lesson.text), 'the lessons drawn on a pick step').toEqual([]);
      // On every shape: no sentence of a lesson shares room with the caption.
      const met = captions.flatMap((caption) => lessons.map((lesson) => shared(caption.rect, lesson.rect)).filter(([across]) => across > 0));
      expect(met, 'the room a lesson shares with the caption, across and down, in device px').toEqual([]);
    }, RIDES_LOOP_MS);

    it(`${window} at ${scale}, ${tool}: where the step's file lays the cards as the hand's file lays them, they stand in the step where they stood before the press`, () => {
      const core = makeCore(window);
      core.setTextSize(pctOf(scale));
      toHand(core);
      const fileNow = (): LayoutFile => layoutFile(core.screen().id, core.screen().moment!, core.layout().family, scale);
      const before = composed(core);
      const handFile = fileNow();
      core.act(pressOf(tool));
      const step = composed(core);
      if (saying(step, [promptOf(tool)]).length === 0) return;
      expect(cardsOf(before).length).toBeGreaterThan(0);
      if (laysCards(fileNow()) !== laysCards(handFile)) return;
      seen.cardsJudged += 1;
      expect(cardsOf(step), 'the cards of the step, each where it is drawn').toEqual(cardsOf(before));
    }, RIDES_LOOP_MS);
  }

  it('the walk tells: pick steps were opened, the hand before one drew a lesson, a step drew a caption of its own, and cards were judged', () => {
    expect(seen.steps).toBeGreaterThan(0);
    expect(seen.lessonsBefore).toBeGreaterThan(0);
    expect(seen.captionsOfTheStep).toBeGreaterThan(0);
    expect(seen.cardsJudged).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
});
