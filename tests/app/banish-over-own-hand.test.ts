// THE BANISH PROMPT STANDS OVER THE PLAYER'S OWN HAND AND ASKS OF THE CARD PRESSED, ON THE FRAME THE PAGE COMPOSES
// (the keeper's row O1836, read for the screens and app builder on Dec 10, 2026, 6:03 PM MT; his word of
// 6:10 PM MT: "O1836 does not stand ... YES to the holding test of (a)").
//
// THE RULE: game-plan/GAME-PLAN-exact-rules.md, C4: "Banish targets one currently displayed legal item, never a
// fallback. The confirmation says `Remove {item} from choices for this run.` if unowned, or `Keep {item}, but
// it cannot g[ain more ranks] ...`". The lead's row of Dec 6, 2026, 6:48 PM MT (tests/ui/level-banish-hand.test.ts):
// "the panel stands over the hand the player holds", not over the sample of the file.
//
// WHAT WAS MEASURED on the tip d9a010f9 before this file was written: through the core, the first hand of a new
// save, Banish pressed and each card asked for in turn, on the four windows at the three Text sizes: the frame
// under the prompt names the cards dealt and no item of the carried file's sample, and the panel says the item
// asked for beside its picture. The row does not stand; this file holds it so.
//
// WHY THIS FILE BESIDE THE OTHERS: tests/ui/level-banish-hand.test.ts and tests/ui/banish-pane-own-card.test.ts
// give the carried files of the prompt to its binder by hand; tests/app/banish-pill-element.test.ts holds the
// element pill. None presses Banish and a card on the core and reads the frame the page then composes, at each
// window and Text size.
//
// WHAT IS HELD, on each window of the showcase at each Text size, with each card of the dealt hand asked for:
//  - the frame draws one sentence of the prompt (`run.card.banish_new` or `run.card.banish_carried`), and its
//    item is the card pressed;
//  - the last picture the frame draws (the panel is the top layer) is that item's own;
//  - every card dealt is named on the frame;
//  - no item the carried file of that frame names in its sample, and the hand does not hold, is named on it.
// WHAT IS NOT HELD: where anything stands; the pane beside the rows (tests/ui/banish-pane-own-card.test.ts);
// the lines of a card; which sentence of the two is said (the sim's, by whether the item is carried).
// No number, name or word of the game is typed here: every name is the dealt hand's, every word the text's by its key.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import type { HandOverlay } from '../../src/sim/contract/index';
import { each } from '../../src/ui/bind';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed } from '../../src/ui/compose';
import { itemAddress } from '../../src/ui/item-art';
import { textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, layoutFile, makeCore, toHand } from './helpers';

/** The press that opens the pick step of Banish, and the press of a card by its place (tests/app/hand-back.test.ts presses the same). */
const BANISH = 'run.card.tool_banish';
const cardAt = (place: number): string => `card:${place}`;
/** The two sentences of the prompt (exact rules C4), by their keys. */
const SENTENCES = ['run.card.banish_new', 'run.card.banish_carried'];
const sentencesOf = (item: string): string[] => SENTENCES.map((key) => words(key, { item: nameOf(item) }));
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-pill-element.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

const handOf = (core: Core): HandOverlay => core.state()!.run.overlay as HandOverlay;
/** The items of the dealt hand, by place; a card of no item holds no place here. */
const itemsOf = (core: Core): string[] => handOf(core).cards.map((card) => card.item).filter((item): item is string => item !== null);
const saidOn = (page: Composed): string[] => page.items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const picturesOn = (page: Composed): string[] => page.items.flatMap((item) => (item.kind !== 'text' && item.art !== undefined ? [item.art.address] : []));
/** The names of the items a carried file names in its own sample. */
const sampleOf = (core: Core, scale: number): string[] =>
  [...each(layoutFile(core.screen().id, core.screen().moment!, core.layout().family, scale).elements)].flatMap((el) => (el.name_id !== undefined ? [nameOf(el.name_id)] : []));

describe('the Banish prompt stands over the player\'s own hand and asks of the card pressed (exact rules C4; O1836)', () => {
  /** What the cells came to, for the walk's own control below. */
  const seen = { asked: 0, strangersOfSamples: 0 };

  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window} at ${scale}: each card asked for in turn, the frame names the hand dealt and the panel the card pressed`, () => {
      const open = (): Core => {
        const core = makeCore(window);
        core.setTextSize(pctOf(scale));
        toHand(core);
        return core;
      };
      const places = handOf(open()).cards.length;
      expect(places).toBeGreaterThan(0);
      const got: unknown[] = [];
      const want: unknown[] = [];
      for (let place = 0; place < places; place += 1) {
        const core = open();
        const asked = handOf(core).cards[place]!.item;
        // A card of no item is no target of Banish (C4: "one currently displayed legal item").
        if (asked === null) continue;
        const dealt = itemsOf(core);
        core.act(BANISH);
        core.act(cardAt(place));
        core.step();
        expect(handOf(core).banishAsk, 'the place the sim holds as asked').toBe(place);
        const frame = composed(core);
        const said = saidOn(frame);
        const strangers = sampleOf(core, scale).filter((name) => !dealt.map(nameOf).includes(name));
        seen.asked += 1;
        seen.strangersOfSamples += strangers.length;
        got.push({
          place,
          // The items of the dealt hand a sentence of the prompt is said of, as often as it is said.
          asks: dealt.flatMap((item) => said.filter((line) => sentencesOf(item).includes(line)).map(() => item)),
          picture: picturesOn(frame).at(-1),
          unnamed: dealt.filter((item) => !said.includes(nameOf(item))),
          strangers: strangers.filter((name) => said.includes(name)),
        });
        want.push({ place, asks: [asked], picture: itemAddress(asked), unnamed: [], strangers: [] });
      }
      expect(got).toEqual(want);
    }, RIDES_LOOP_MS);
  }

  it('the walk tells: cards were asked for, and the samples of the carried files name items the hand does not hold', () => {
    expect(seen.asked).toBeGreaterThan(0);
    expect(seen.strangersOfSamples).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
});
