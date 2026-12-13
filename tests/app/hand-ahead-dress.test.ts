// WHAT IS LAID AHEAD OF A HAND IS DRESSED AS THE HAND DRESSES IT (row O2086, the hand's first picture).
//
// THE LINE (the lead's mail of Dec 5, 2026, 10:05 PM MT; game-plan/BALANCE-feel.md l.412; the prober's
// tests/doorways/hand-paint-check.mjs on the built page): the picture a hand opens in makes few textures, since
// what a hand needs is made ahead, before the ride's clock begins. A word is taken as made by its label
// (src/ui/paint.ts `wordLabel`: its letters, size, weight, ink): a word laid ahead in another dress is no use
// to the hand, which makes it anew in that one picture.
// MEASURED Dec 11, 2026 on the built page: the first hand made 24, 21, 21, 19 textures against the line of 20
// (wide, iPad, upright, sideways). The words made that the stored row did not make: `New` and `Mutation` in the
// ribbon's ink on the wide window (the state tag on the kit's ribbon, src/ui/binders/level_up.ts), and the
// words of the first hand's lessons on every window (src/ui/binders/first-hand-lesson.ts).
//
// HELD HERE, under Node, with no page: of the first hand of a new account's first ride, in each judged window,
// every state tag's word and every lesson's word is among the words of the file the page lays ahead
// (src/app/hand-ahead-dress.ts `handAheadFile`, composed as src/app/game.ts `handAhead` composes it), label for
// label. The built page's count stays the prober's check.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { handAheadFile, lessonAhead } from '../../src/app/hand-ahead-dress';
import type { Core } from '../../src/app/core';
import { FOUND, MUTATION_TAG, READY_TAG } from '../../src/ui/binders/level_up';
import { CARD_TOOLS, FIRST_CARD, screens as LESSON_SCREENS } from '../../src/ui/binders/teach_captions';
import { pctOf } from '../../src/ui/chest-extras';
import { compose } from '../../src/ui/compose';
import type { Composed, Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import type { LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, layoutFile, makeCore, servedLaid, stepTo, toHand, WINDOW_NAMES } from './helpers';

type Paint = typeof import('../../src/ui/paint');
let paint: Paint;
beforeAll(async () => {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (as tests/ui/hand-pictures-played.test.ts).
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  paint = await import('../../src/ui/paint');
});

/** The judged windows (the config's list holds a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The tags of a card's state whose keys the binder gives out, and `New`, read of the data's text by its key's own name. */
const NEW_TAG = 'run.card.badge_new';
const HELD_TAG = 'run.card.badge_held';
const STATE_TAGS = [NEW_TAG, FOUND, HELD_TAG, READY_TAG, MUTATION_TAG];
const LESSON_WORDS = [FIRST_CARD, CARD_TOOLS];

type Word = Item & { kind: 'text' };
const wordsOf = (laid: Composed): Word[] => laid.items.filter((item): item is Word => item.kind === 'text');
const labels = (list: readonly Word[]): string[] => list.map((item) => paint.wordLabel(item, paint.STAND_IN_FACE));

/** The first Text size's file of a screen's moment for the core's window, or null where none is carried. */
function fileOf(core: Core, id: string, moment: string): LayoutFile | null {
  try { return layoutFile(id, moment, core.layout().family, textScales().find((s) => pctOf(s) === core.store.textSizePct())!); } catch { return null; }
}

/** What the page lays ahead in a new account's first ride, before its first hand: composed as src/app/game.ts `handAhead` composes it. */
function aheadOf(window: string): { core: Core; laid: Composed } {
  const core = makeCore(window);
  core.act('menu.title.ride');
  stepTo(core, 'hud');
  const file = fileOf(core, HAND_STANDARD.id, HAND_STANDARD.moment)!;
  const ahead = handAheadFile(file, core.ui(), (moment) => fileOf(core, LESSON_SCREENS[0], moment));
  return { core, laid: compose(ahead, core.layout(), { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, scroll: {}, shut: core.shut }) };
}

/** The words of the first hand, as the page composes it, that say one of the keys given. */
function handWords(core: Core, keys: readonly string[]): Word[] {
  const said = keys.map((key) => words(key));
  return wordsOf(composed(core)).filter((item) => said.includes(item.text));
}

describe('the state tags of the first hand are laid ahead in the dress the hand gives them', () => {
  it.each(WINDOWS)('%s: every state tag of the first hand has its label among the words laid ahead', (window) => {
    const { laid } = aheadOf(window);
    const core = makeCore(window);
    toHand(core);
    const tags = handWords(core, STATE_TAGS);
    // The first hand of the showcase's ride wears a state tag (the measure's own `New`): the test rides something.
    expect(tags.length).toBeGreaterThan(0);
    const ahead = new Set(labels(wordsOf(laid)));
    expect(labels(tags).filter((label) => !ahead.has(label))).toEqual([]);
  });
});

describe('the lessons of the first hand are laid ahead', () => {
  it.each(WINDOWS)('%s: every lesson word of the first hand has its label among the words laid ahead', (window) => {
    const { laid } = aheadOf(window);
    const core = makeCore(window);
    toHand(core);
    const lessons = handWords(core, LESSON_WORDS);
    // A new account's first hand lays the first card's lesson in every window whose hand is a carried file.
    // A NAMED GAP, the keeper's row O3640 (the lead's sa153 (5) of Dec 13, 2026, 6:26 AM MT): on a hand a script
    // has laid (served by the page's door on the phone held on its side) no lesson is laid yet
    // (src/ui/binders/first-hand-lesson.ts `planOn`, the gap's line); it stands in the hint's place by the next
    // head (sa153 (1) to (4)). Asked as it stands, so the head that lays it turns this line with its cure.
    // To undo: `true` for every window again.
    expect(lessons.some((item) => item.text === words(FIRST_CARD)), servedLaid(core) ? 'a laid hand: the named gap O3640' : 'a carried hand').toBe(!servedLaid(core));
    const ahead = new Set(labels(wordsOf(laid)));
    expect(labels(lessons).filter((label) => !ahead.has(label))).toEqual([]);
  });

  it('an account that has seen both lessons is laid none ahead', () => {
    const core = makeCore(WINDOWS[0]!);
    core.act('menu.title.ride');
    stepTo(core, 'hud');
    const seen = { ...core.ui(), lessonsSeen: LESSON_WORDS };
    expect(lessonAhead(seen)).toBeNull();
    const one = { ...core.ui(), lessonsSeen: [FIRST_CARD] };
    expect(lessonAhead(one)?.keys).toEqual([CARD_TOOLS]);
  });

  it('where the page holds no lessons\' file the file laid ahead is the hand\'s alone, and the file given is not touched', () => {
    const core = makeCore(WINDOWS[0]!);
    core.act('menu.title.ride');
    stepTo(core, 'hud');
    const file = fileOf(core, HAND_STANDARD.id, HAND_STANDARD.moment)!;
    const before = JSON.stringify(file);
    const ahead = handAheadFile(file, core.ui(), () => null);
    expect(ahead.elements.length).toBe(file.elements.length);
    expect(JSON.stringify(file)).toBe(before);
  });
});
