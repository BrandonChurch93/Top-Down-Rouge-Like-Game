// THE ELEMENT'S WORD STANDS AT ITS SIZE ON ITS PILL: NO WIDER THAN ITS PLATE (the keeper's row O2831 of
// work/OWED.md, rev 261; found by the sound's builder's probe, his mail of 2:50 PM MT, Dec 10, 2026, STATED:
// on the computer at Text 150 the word `Storm` is 120.4 px wide on a plate of 118 px). A FAILING TEST ALONE:
// no file of src.
//
// The plan: research/round7/compose/look/level_up/RULES.md l.107, "a card has three plates, as painted: ...
// the element (`Steel`, `Holy`) on `pill.pale`"; game-plan/GAME-PLAN-text.md l.765 to l.770, the six words of
// `card.element.<element>`; game-plan/LEAD-RULINGS.md l.403, "a string's fit is judged by the real measure
// alone".
// What stands (src/ui/binders/level_up.ts, pillWidth, its own PICK): the composed files draw two of the six
// words; the pill of each of the other four is as wide as the file's pill of the word nearest in LETTERS, a
// letter's share wider or narrower. `Storm` has the letters of `Steel` and is wider in the face, so on the
// computer at Text 150 the word does not hold on its plate and the painter makes it smaller than its fellows
// (src/ui/paint.ts, the rule of fitting; written again in tests/ui/warning-walk.ts `blockOf`).
//
// What is held: every weapon of the data in every place of every file of a live hand, each shape, each Text
// size, bound as the app binds it and composed as the app composes it: the word of the element's pill is the
// rules' word and the painter draws it at its full size (its widest line no wider than its room).
// NOT HELD HERE: how much room a pill keeps beside its word (the files' own pills keep theirs; whose pick the
// other four are is the cure's), and where the pill stands in the head (tests/app/card-element.test.ts).
// No item, word, size or place is typed here.
//
// A CLAUSE TURNED (the apps builder, Dec 13, 2026; the door of the laid hand). BEFORE: a pill of the element
// on every card of every file. That asked of a face a script has laid (src/ui/hand-face.ts, `isFace`) what no
// rule says: kit/addenda/037-level-up-is-a-moment.md l.130, rule 4, has the element "on demand and nowhere
// else", and on demand is "the sheet over the card, wherever a finger rests on a card". NOW: a carried card is
// asked as before; a laid face holds no pill of the element, and with the sheet over it the sheet's line of
// the element is asked ALL the pill is asked: it is one, its word is the rules', and the painter draws it at
// its full size in its own room. That the sheet says it on the real loop: tests/app/laid-hand-element-on-demand.test.ts.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { weapons } from '../../src/data/index';
import type { HandCard, State } from '../../src/sim/contract/index';
import { factsOf } from '../../src/sim/weapons/recipes';
import { bound } from '../../src/ui/bound';
import { isFace } from '../../src/ui/hand-face';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { layoutFile, makeCore, toHand } from '../app/helpers';
import { RIDES_LOOP_MS } from './fit/patience';
import { blockOf, composed, linesOf, ready, type Word } from './warning-walk';

/** The time limit of every test of this file, by its name (tests/ui/fit/patience.ts): the hand is opened on the real loop. */
vi.setConfig({ testTimeout: RIDES_LOOP_MS });

/** The moments a live hand of items is shown at (src/ui/flow.ts; as tests/app/card-element.test.ts names them). */
const MOMENTS = ['hand_standard', 'hand_pick_hold', 'hand_pick_banish', 'hand_tools_used_up', 'hand_held_card'];
/** The head of an element's key (game-plan/GAME-PLAN-text.md l.761). */
const KEY = 'card.element.';
/** The painter's share of a word drawn at its full size. */
const WHOLE = 1;
const NONE = 0;
/** Every piece under these, itself and its children. */
function allOf(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (el: LayoutElement): void => { out.push(el); for (const k of kidsOf(el)) walk(k); };
  for (const el of elements) walk(el);
  return out;
}

const kidsOf = (el: LayoutElement): LayoutElement[] => el.children ?? [];
const shown = (el: LayoutElement): boolean => el.hidden !== true && el.box !== undefined;
function cardsOf(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (el: LayoutElement): void => { if (el.role === 'row' && el.name.startsWith('card ')) out.push(el); for (const k of kidsOf(el)) walk(k); };
  for (const el of elements) walk(el);
  return out;
}

/** An open hand of a first ride, and its state. */
function openHand(): { state: State; ui: RunUi; base: HandCard } {
  const core = makeCore();
  toHand(core);
  const state = core.state()!;
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  return { state, ui: core.ui(), base: overlay.cards[NONE]! };
}

describe('the element\'s word stands at its full size on its pill, in every hand of every shape and Text size (RULES.md of level_up l.107; the keeper\'s row O2831)', () => {
  const { state, ui, base } = openHand();
  const first = 1; // a rank counts from one
  // One weapon of each element the rules hold: the pill's word and width are the element's, not the weapon's.
  const byElement = new Map<string, string>();
  for (const id of Object.keys(weapons)) { const element = factsOf(id)?.element; if (element !== undefined && !byElement.has(element)) byElement.set(element, id); }
  // The table of the faces' widths and the painter's word of a word's lines.
  beforeAll(() => ready());

  it('the rules hold an element for every weapon of the data', () => {
    expect(byElement.size).toBeGreaterThan(NONE);
    for (const id of Object.keys(weapons)) expect(factsOf(id)?.element, id).toBeDefined();
  });

  for (const family of FAMILIES) for (const scale of textScales()) {
    it(`${family} at ${scale}: the word of every element's pill is drawn at its full size, no wider than its plate`, () => {
      const found: string[] = [];
      let seen = NONE;
      for (const moment of MOMENTS) {
        const file = layoutFile('level_up', moment, family, scale);
        const places = cardsOf(file.elements).length;
        expect(places, `${moment}: the file's cards`).toBeGreaterThan(NONE);
        for (const [element, id] of byElement) {
          const overlay = state.run.overlay;
          if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
          overlay.cards = Array.from({ length: places }, (): HandCard => ({ ...base, kind: 'weapon', item: id, rank: first, isNew: true, held: false }));
          const made = bound('level_up', file, state, ui, true);
          const key = `${KEY}${element.toLowerCase()}`;
          const word = words(key);
          const cards = cardsOf(made.elements);
          const faces = cards.filter(isFace);
          const pills = cards.flatMap((card) => kidsOf(card).filter((k) => / kind$/.test(k.name) && shown(k)));
          // A carried card wears its pill; a laid face holds none (rule 4 of 037).
          expect(pills.length, `${moment} ${element}: a pill a carried card, none on a laid face`).toBe(places - faces.length);
          // ON DEMAND: the sheet over each laid face says the element in one line, asked all a pill is asked.
          for (const [at, card] of cards.entries()) {
            if (!isFace(card)) continue;
            const over = bound('level_up', file, state, { ...ui, handDetail: { card: at } } as RunUi, true);
            const lines = allOf(over.elements).filter((k) => / element$/.test(k.name) && shown(k));
            expect(lines.length, `${moment} ${element}, ${card.name}: the sheet's one line of the element`).toBe([card].length);
            const line = lines[NONE]!;
            expect(line.text_key, `${moment} ${element}, ${card.name}: the sheet's word is the rules'`).toBe(key);
            const said = composed(over).filter((item): item is Word => item.kind === 'text' && item.text === word);
            expect(said.length, `${moment} ${element}, ${card.name}: the word is composed once with the sheet over the card`).toBe([card].length);
            for (const item of said) {
              seen += 1;
              const block = blockOf(item, line, linesOf(item, line, over));
              if (block.fit < WHOLE) found.push(`${moment}, ${element} (${id}), the sheet over ${card.name}: the word at ${item.sizePx} px is ${(item.rect.width / block.fit).toFixed(1)} px wide in a room of ${item.rect.width.toFixed(1)} px`);
            }
          }
          for (const pill of pills) expect(pill.text_key, `${moment} ${element}: the pill's word is the rules'`).toBe(key);
          // The word as the app composes it: its size in the window and its room.
          const drawn = composed(made).filter((item): item is Word => item.kind === 'text' && item.text === word);
          expect(drawn.length, `${moment} ${element}: the word is composed on every card that wears its pill`).toBeGreaterThanOrEqual(pills.length);
          for (const item of drawn) {
            seen += 1;
            const pill = pills[NONE]!;
            const block = blockOf(item, pill, linesOf(item, pill, made));
            if (block.fit < WHOLE) found.push(`${moment}, ${element} (${id}): the word at ${item.sizePx} px is ${(item.rect.width / block.fit).toFixed(1)} px wide on a plate of ${item.rect.width.toFixed(1)} px: the painter draws it at ${block.fit.toFixed(4)} of its size`);
          }
        }
      }
      console.log(`  ${family} at ${scale}: ${seen} words of an element's pill read; ${found.length} drawn smaller than their size${found.length > NONE ? `; the first: ${found[NONE]}` : ''}`);
      expect(seen).toBeGreaterThan(NONE);
      expect([...new Set(found)]).toEqual([]);
    });
  }
});
