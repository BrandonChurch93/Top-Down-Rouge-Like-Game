// THE HAND AS THE ROAD OPENS IT: ITS WORDS UNDER THEIR SEAL, AND NO PIECE UNDER A CARD'S FOOT (row O1634 of the
// keeper's list; the weapons helper on the stills of main 1fe21cdc: "LEVEL UP's title 130 px (phone) and 107 px
// (iPad) left of its seal; a sliver at Fletching's foot: P 08 0:12, I 08 0:22"; the screens and app builder's
// order of Dec 10, 2026, 2:43 AM MT: "on the phones and the iPad, the three text sizes, as the road opens the
// hand (the bound file, not the bare one): where the title's words stand against the seal (rects), and whether
// any piece shows under a card's foot").
//
// MEASURED on 12e25f35 (Dec 10, 2026, 2:46 to 2:48 AM MT), the four windows of the showcase, the three Text
// sizes, a ride from the Title to its first hand, composed as the page composes it:
//   - NO HAND OWED (the road's own first hand): the middle of the words `run.card.title` is the middle of the
//     seal drawn over them, to the pixel, on the computer, the iPad and the upright phone. The phone held
//     sideways lays no seal and draws none.
//   - A HAND OWED (the counter shown): the same on the computer and the iPad, where the file lays the words on a
//     plate with its crest and the whole goes together. On the upright phone the file lays the seal in the
//     panel's middle and the words left of it, beside the counter: that is the red of
//     tests/app/hand-title-seal-owed.test.ts, not held here.
//   - Every card the data can put in a hand (each weapon and relic at each rank it has a card for, Heal and
//     Gold), in every place: no drawn piece that starts in a card ends under the card's foot, and no word
//     whose lines the composer tells stands on lines that end under it. tests/app/card-fit.test.ts holds the same of the bound boxes; this
//     holds it of what is drawn.
// Every place is read from the composed screen, the carried file and the data; no length is typed.
// THE TABLE OF WIDTHS IS AWAITED FIRST (src/ui/own-words.ts `widths`): the composer tells a word's lines once it
// has come, and the page waits for it. Before Dec 10, 2026, 4:40 AM MT this file did not, and was green alone and
// red in the company of the folder (the scaffold builder's whole run of tests/app; tests/app/hand-rank-row.test.ts).
import { beforeAll, describe, expect, it } from 'vitest';
import { rankCards, relics, settingNumber, weapons } from '../../src/data/index';
import { fallbackCard } from '../../src/sim/cards/hand';
import type { HandCard } from '../../src/sim/contract/index';
import { PANE } from '../../src/ui/binders/hand-detail';
import type { Item } from '../../src/ui/compose';
import { widths } from '../../src/ui/own-words';
import { textScales } from '../../src/ui/window-rule';
import { HAIR, HALVES, RIDES_REAL_LOOP_MS, WINDOWS, foot, headOf, laidOf, middle, openHand, owe, partOf } from './hand-head';
import { composed } from './helpers';

/** A card's control, by the start of its id (src/ui/compose.ts `Control`). */
const CARD = 'card:';

beforeAll(async () => { await widths(); });

/** Every card the data can put in a hand: each weapon and each relic at each rank it has a card for (tests/app/card-fit.test.ts). */
function everyCard(base: HandCard): HandCard[] {
  const first = 1; // a rank counts from one
  const out: HandCard[] = [];
  const cap = settingNumber('rank_cap');
  for (const id of Object.keys(weapons)) {
    for (let rank = first; rank <= cap; rank++) if (rank === first || `card.weapon.${id}.rank${rank}` in (rankCards as object)) out.push({ ...base, kind: 'weapon', item: id, rank, isNew: rank === first, held: false });
  }
  for (const id of relics.order) for (let rank = first; rank <= cap; rank++) out.push({ ...base, kind: 'relic', item: id, rank, isNew: rank === first, held: false });
  return out;
}
/**
 * Where the lines of a word end, in pixels. Where the composer tells the word's lines (`told`), they stand one
 * under the other at the item's own line height and size, set as the item says; where it tells none, the foot
 * of the word's box (an item's `lines` is the most the word may take, not the lines it is drawn on).
 */
function wordsEnd(item: Extract<Item, { kind: 'text' }>): number {
  const tall = (item.told?.length ?? 0) * item.lineHeight * item.sizePx;
  if (item.valign === 'bottom' || tall <= item.rect.height) return foot(item.rect);
  return item.valign === 'top' ? item.rect.y + tall : item.rect.y + (item.rect.height + tall) / HALVES;
}

describe('the words of the hand stand under their seal as the road opens it', () => {
  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window} at ${scale}: no hand owed, the middle of the words is the middle of the seal drawn over them`, () => {
      const { core, state } = openHand(window, scale);
      owe(state, false);
      const laid = laidOf(core);
      const { title, seal } = headOf(composed(core));
      // The words are drawn once; the seal once where the file lays one, and not at all where it lays none.
      expect(title.length).toBe([laid.title].filter((it) => it !== null).length);
      expect(seal.length).toBe([laid.seal].filter((it) => it !== null).length);
      expect(title.length).toBeGreaterThan(0);
      for (const it of seal) {
        expect(Math.abs(middle(title[0]!) - middle(it))).toBeLessThan(HAIR);
        // The seal stands over the words: its middle is above their top.
        expect(it.y + it.height / HALVES).toBeLessThan(title[0]!.y);
      }
    }, RIDES_REAL_LOOP_MS);
  }

  it('a seal is drawn on windows of more than one shape, and one shape lays none', () => {
    const drawn = WINDOWS.map((window) => { const { core, state } = openHand(window, textScales()[0]!); owe(state, false); return headOf(composed(core)).seal.length; });
    expect(drawn.filter((n) => n > 0).length).toBeGreaterThan(HALVES);
    expect(drawn.filter((n) => n === 0).length).toBeGreaterThan(0);
  }, RIDES_REAL_LOOP_MS);

  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window} at ${scale}: a hand owed, the words stay under their seal where the file lays them under it`, () => {
      const { core, state } = openHand(window, scale);
      owe(state, true);
      const laid = laidOf(core);
      const { title, seal } = headOf(composed(core));
      expect(title.length).toBeGreaterThan(0);
      // Where the file lays the words off their seal (the upright phone) or lays no seal, nothing is held here.
      if (laid.title === null || laid.seal === null || Math.abs(laid.title - laid.seal) >= HAIR) return;
      expect(seal.length).toBeGreaterThan(0);
      for (const it of seal) expect(Math.abs(middle(title[0]!) - middle(it))).toBeLessThan(HAIR);
    }, RIDES_REAL_LOOP_MS);
  }

  it('a hand owed: the files of more than one shape lay the words under their seal', () => {
    const under = WINDOWS.filter((window) => { const { core, state } = openHand(window, textScales()[0]!); owe(state, true); const laid = laidOf(core); return laid.title !== null && laid.seal !== null && Math.abs(laid.title - laid.seal) < HAIR; });
    expect(under.length).toBeGreaterThanOrEqual(HALVES);
  }, RIDES_REAL_LOOP_MS);
});

describe('no piece shows under the foot of a card of the hand', () => {
  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window} at ${scale}: every weapon and relic at every rank, Heal and Gold, in every place`, () => {
      const { core, state } = openHand(window, scale);
      const overlay = state.run.overlay;
      if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
      const every = everyCard(overlay.cards[0]!);
      const heal = fallbackCard('heal');
      const gold = fallbackCard('gold');
      const found: string[] = [];
      let seen = 0;
      const check = (hand: HandCard[]): void => {
        overlay.cards = hand;
        const screen = composed(core);
        // The whole choice beside the list (`PANE`, rows O2768 and O2804) is pressed as its row and is no card of the hand's count.
        const cards = screen.controls.filter((control) => control.id.startsWith(CARD) && control.name !== PANE);
        expect(cards.length).toBe(hand.length);
        cards.forEach((card, i) => {
          const box = card.drawn;
          // The pieces of the card: what starts in it, across and down.
          const own = screen.items.filter((item) => item.rect.x < box.x + box.width && item.rect.x + item.rect.width > box.x && item.rect.y >= box.y - HAIR && item.rect.y < foot(box));
          expect(own.length).toBeGreaterThan(0);
          seen += 1;
          for (const item of own) {
            const end = item.kind === 'text' ? wordsEnd(item) : foot(item.rect);
            if (end > foot(box) + HAIR) found.push(`${hand[i]!.item ?? hand[i]!.kind} rank ${hand[i]!.rank} place ${i + 1}: ${item.kind === 'text' ? `"${item.text}"` : partOf(item) ?? item.kind} ends ${(end - foot(box)).toFixed(1)} px under the card`);
          }
        });
      };
      for (const card of every) {
        check([card, card, card]);
        check([card, heal, gold]);
        check([{ ...card, held: true }, card, { ...card, held: true }]);
      }
      check([heal, gold]);
      expect(every.length).toBeGreaterThan(relics.order.length);
      expect(seen).toBeGreaterThan(every.length);
      expect(found).toEqual([]);
    }, RIDES_REAL_LOOP_MS);
  }
});
