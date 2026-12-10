// THE ELEMENT'S PILL LIES UNDER NO TAG OF ITS CARD (the keeper's row O2853 of work/OWED.md, rev 263; found by
// floor reader 2's probe of Dec 10, 2026, STATED: on the sideways phone at Text 150 the pill of the third card
// begins at 14.5 where the tags end at 15, in all five moments). A FAILING TEST ALONE: no file of src.
//
// The plan: research/round7/compose/look/level_up/RULES.md l.110, \"the words of two things crossing is a MISS\"
// and \"no tag lies on another\"; l.60, \"the tags of a card stand in one row on its rim\"; l.70, \"Sideways
// phone: the air between badge and name to 2 pt\" at its least; l.107, the element's plate is one of a card's
// three.
// What stands (src/ui/binders/level_up.ts): where the file's card of a place draws no element (its sample is a
// relic) the binder lays the pill beside the name. tests/app/card-element.test.ts holds the pill against the
// name, the rank words and the rank; no test held it against the tags.
//
// What is held: every weapon of the data in every place of every file of a live hand, each shape, each Text
// size, bound as the app binds it: the box of the element's pill crosses the box of no tag of its card.
// NOT HELD HERE: how much air stands between them (said in the test's line, not judged), and the word's fit on
// the pill (the row O2831).
// No item, word, size or place is typed here.
import { describe, expect, it, vi } from 'vitest';
import { weapons } from '../../src/data/index';
import type { HandCard, State } from '../../src/sim/contract/index';
import { bound } from '../../src/ui/bound';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { layoutFile, makeCore, toHand } from '../app/helpers';
import { RIDES_LOOP_MS } from './fit/patience';

/** The time limit of every test of this file, by its name (tests/ui/fit/patience.ts): the hand is opened on the real loop. */
vi.setConfig({ testTimeout: RIDES_LOOP_MS });

/** The moments a live hand of items is shown at (src/ui/flow.ts; as tests/app/card-element.test.ts names them). */
const MOMENTS = ['hand_standard', 'hand_pick_hold', 'hand_pick_banish', 'hand_tools_used_up', 'hand_held_card'];
/** A box's parts, and the hair under which two boxes only touch (as tests/app/card-element.test.ts holds a crossing). */
const [X, Y, WIDTH, HEIGHT] = [0, 1, 2, 3] as const;
const HAIR = 1 / 100;
const NONE = 0;

const kidsOf = (el: LayoutElement): LayoutElement[] => el.children ?? [];
const shown = (el: LayoutElement): boolean => el.hidden !== true && el.box !== undefined;
const right = (el: LayoutElement): number => el.box![X]! + el.box![WIDTH]!;
const foot = (el: LayoutElement): number => el.box![Y]! + el.box![HEIGHT]!;
const crosses = (a: LayoutElement, b: LayoutElement): boolean => a.box![X]! < right(b) - HAIR && b.box![X]! < right(a) - HAIR && a.box![Y]! < foot(b) - HAIR && b.box![Y]! < foot(a) - HAIR;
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

describe('the element\'s pill lies under no tag of its card, in every hand of every shape and Text size (RULES.md of level_up l.110, l.60, l.70; the keeper\'s row O2853)', () => {
  const { state, ui, base } = openHand();
  const first = 1; // a rank and a place count from one
  const ids = Object.keys(weapons);

  it('the data holds weapons', () => {
    expect(ids.length).toBeGreaterThan(NONE);
  });

  for (const family of FAMILIES) for (const scale of textScales()) {
    it(`${family} at ${scale}: on every card the element's pill crosses no tag of the card`, () => {
      const found: string[] = [];
      let pills = NONE;
      let tags = NONE;
      let least = Infinity;
      for (const moment of MOMENTS) {
        const file = layoutFile('level_up', moment, family, scale);
        const places = cardsOf(file.elements).length;
        expect(places, `${moment}: the file's cards`).toBeGreaterThan(NONE);
        for (const id of ids) {
          const overlay = state.run.overlay;
          if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
          overlay.cards = Array.from({ length: places }, (): HandCard => ({ ...base, kind: 'weapon', item: id, rank: first, isNew: true, held: false }));
          const made = bound('level_up', file, state, ui, true);
          cardsOf(made.elements).forEach((card, place) => {
            const kids = kidsOf(card).filter(shown);
            const worn = kids.filter((k) => /^badge /.test(k.name));
            for (const pill of kids.filter((k) => / kind$/.test(k.name))) {
              pills += 1;
              for (const tag of worn) {
                tags += 1;
                // The air between the tag's foot and the pill's top, where the one stands over the other.
                if (pill.box![X]! < right(tag) - HAIR && tag.box![X]! < right(pill) - HAIR) least = Math.min(least, pill.box![Y]! - foot(tag));
                if (crosses(pill, tag)) found.push(`${moment}, card ${place + first}: the pill begins at ${pill.box![Y]!} and the tag "${tag.text_key ?? tag.name}" ends at ${foot(tag)}: the pill lies ${(foot(tag) - pill.box![Y]!).toFixed(2)} under it`);
              }
            }
          });
        }
      }
      const kinds = [...new Set(found)];
      console.log(`  ${family} at ${scale}: ${pills} pills read against ${tags} tags; the least air under a tag ${Number.isFinite(least) ? least : 'none over a pill'}; ${found.length} crossings of ${kinds.length} kinds${kinds.length > NONE ? `; the first: ${found[NONE]}` : ''}`);
      expect(pills).toBeGreaterThan(NONE);
      expect(tags).toBeGreaterThan(NONE);
      expect(kinds).toEqual([]);
    });
  }
});
