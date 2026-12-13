// THE CHOSEN CARD'S ICON FLIES TO THE HUD'S OWN BUILD ROWS WHERE THE HAND'S FILE LAYS THEM AND NO STRIP (the
// map's row O3652, the apps builder's find: on the computer and the iPad at the two larger Text sizes the
// picked card of a Level Up does not fly).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays with a larger Text size on a computer or an iPad. He
// picks a card of a Level Up: the card pulses, the others fall away, and nothing flies; with Reduce Motion
// no slot is lit. At the first Text size the same pick sends the card's icon to its slot.
//
// THE PLAN. kit/addenda/037-level-up-is-a-moment.md l.132, rule 6: "The HUD's build rows stay lit through the
// dim, at their place, and are not drawn a second time. The chosen card's icon flies to its slot there: to
// the slot it fills, or to the item's slot when it gains a rank." l.140, rule 14: "on a choice the cards fade
// and the slot is lit, with no flight." Neither line names a Text size.
//
// WHY, by reading (main 48c727d8): src/ui/binders/hand-parts.ts `wayOf` finds the landing in the piece the
// files name the build strip alone; a hand whose words grew lays none on the two wider shapes and lays the
// HUD's own rows instead, each slot a piece of its own at the file's top (`weapon slot <n>`, `relic slot <n>`,
// bound by src/ui/bind.ts `bindHud`).
//
// WHAT IS HELD HERE, on every carried file of the hand's plain moment that lays no strip and lays those rows
// (found by reading; none is typed), bound as the app binds it:
//  (1) such files stand, and on each every card that is an item has a slot to land in: the slot of its row
//      that shows the item, else the first slot of its row that shows nothing;
//  (2) THE FLIGHT: one picture more, the chosen card's own, from its place on the card to that slot, never
//      further from it, its size between the two, the hand under it as with no flight: all that
//      tests/ui/binders/hand-flight.test.ts asks of a flight to a strip's slot;
//  (3) REDUCE MOTION: the slot stands in the kit's gold ring and no picture flies;
//  (4) THE CONTROL, made cases: the same file with its rows taken out lays no place, and nothing flies and
//      nothing is lit; with the slot of the landing moved, the flight ends where the slot stands.
// NOT HELD HERE: a fallback card (the neighbour holds it); a chain; where the icon lands in a window that is
// not of the file's own shape (the flight is laid in the file's units, as the neighbour's).
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import styles from '../../../src/data/ui/styles.json';
import type { HandCard, State } from '../../../src/sim/contract/index';
import { each, kids } from '../../../src/ui/bind';
import type { RunUi } from '../../../src/ui/flow';
import { PANE } from '../../../src/ui/binders/hand-detail';
import { handParts } from '../../../src/ui/binders/hand-parts';
import type { CardShare, HandShares } from '../../../src/ui/binders/hand-parts';
import { bind } from '../../../src/ui/binders/level_up';
import type { LayoutElement } from '../../../src/ui/layouts';
import { makeCore, toHand } from '../../app/helpers';
import { carried, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

const HAND = 'level_up';
/** The hand's plain moment, as its files are named. */
const MOMENT = 'hand_standard';
/** The name the hand's files give the build's strip (src/ui/binders/level_up.ts `bindBuildStrip`). */
const STRIP = 'build strip';
/** The names the files give the slots of the HUD's two build rows (src/ui/bind.ts `bindHud`), by the kind of the card that lands there. */
const ROW: Readonly<Record<'weapon' | 'relic', RegExp>> = { weapon: /^weapon slot \d+$/, relic: /^relic slot \d+$/ };
/** The name of a picture's file without its folder and ending: the id of the thing it shows (src/ui/item-art.ts). */
const STEM = /[^/]+(?=\.[^./]+$)/;
/** The kit's gold ring of a thing in focus (src/data/ui/styles.json `focus_ring`). */
const RING = styles.focus_ring;
/** Shares and the test's own counts, none of the game's. */
const NONE = 0;
const WHOLE = 1;
const HALF = WHOLE / 2;
const STEPS = 12;
const shares = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
const DUST = 1 / 100;
/** How far the control moves a slot, in the file's units: the test's own. */
const MOVED = 7;
const X = 0, Y = 1, W = 2, H = 3;
type Rect4 = [number, number, number, number];

const RESTING: CardShare = { light: WHOLE, rise: WHOLE, pulse: null, fall: NONE };
const atRest = (cards: number): HandShares => ({ cards: Array.from({ length: cards }, () => RESTING), tools: WHOLE, swap: null, flight: null, slotLit: false });
/** A choice's cards as the schedule says them: the chosen in its pulse, the others falling. */
const choice = (cards: number, chosen: number): CardShare[] => Array.from({ length: cards }, (_, i) => (i === chosen ? { ...RESTING, pulse: HALF } : { ...RESTING, fall: HALF }));

function inFile(elements: readonly LayoutElement[], el: LayoutElement, origin: [number, number] = [NONE, NONE]): Rect4 | null {
  for (const other of elements) {
    const b = other.box ?? [NONE, NONE, NONE, NONE];
    const here: Rect4 = [origin[X]! + b[X]!, origin[Y]! + b[Y]!, b[W]!, b[H]!];
    if (other === el) return here;
    const deeper = other.children === undefined ? null : inFile(other.children, el, [here[X], here[Y]]);
    if (deeper !== null) return deeper;
  }
  return null;
}
const mid = (b: readonly number[]): [number, number] => [b[X]! + b[W]! / 2, b[Y]! + b[H]! / 2];
const apart = (a: readonly number[], b: readonly number[]): number => Math.hypot(mid(a)[X] - mid(b)[X], mid(a)[Y] - mid(b)[Y]);
const near = (a: readonly number[], b: readonly number[]): boolean => a.every((v, i) => Math.abs(v - b[i]!) < DUST);
const isCard = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ') && el.name !== PANE;
const artOf = (card: LayoutElement): LayoutElement | undefined => kids(card).find((k) => k.picture !== undefined && k.name.endsWith(' art'));
const shown = (elements: readonly LayoutElement[]): LayoutElement[] => [...each(elements as LayoutElement[])].filter((el) => el.hidden !== true);
/** The slots of a row of the HUD, as a file lays them at its top. */
const rowOf = (elements: readonly LayoutElement[], kind: 'weapon' | 'relic'): LayoutElement[] => elements.filter((el) => el.hidden !== true && ROW[kind].test(el.name) && el.box !== undefined);
const isItem = (card: HandCard): card is HandCard & { kind: 'weapon' | 'relic'; item: string } => (card.kind === 'weapon' || card.kind === 'relic') && card.item !== null;

/** The slot a card's icon lands in, by rule 6: the slot of its row that shows the item, else the first that shows nothing. */
function slotOf(elements: readonly LayoutElement[], card: HandCard): LayoutElement | null {
  if (!isItem(card)) return null;
  const row = rowOf(elements, card.kind);
  const own = row.find((el) => kids(el).some((k) => k.picture !== undefined && STEM.exec(k.picture)?.[NONE] === card.item));
  return own ?? row.find((el) => kids(el).length === NONE) ?? null;
}
/** Where the icon lands: on the slot's own picture where it shows one, else on the slot; null where the file lays no such place. */
function landing(elements: LayoutElement[], card: HandCard): Rect4 | null {
  const slot = slotOf(elements, card);
  if (slot === null) return null;
  return inFile(elements, kids(slot).find((k) => k.picture !== undefined) ?? slot);
}

interface Laid { at: string; of: Carried; elements: LayoutElement[]; cards: LayoutElement[] }

describe('the chosen card\'s icon flies to the HUD\'s own build rows where the hand\'s file lays them and no strip (037, rules 6 and 14; row O3652)', () => {
  let hand: readonly HandCard[];
  let hands: Laid[];
  beforeAll(() => {
    const core = makeCore();
    toHand(core);
    const state: State = core.state()!;
    // Read with no lesson facts of the app, as the neighbour reads them (tests/ui/binders/hand-flight.test.ts): the flight's own frames lay no plate.
    const { lesson: _lesson, ...ui } = core.ui() as RunUi & { lesson?: unknown };
    const overlay = state.run.overlay!;
    if (overlay.kind !== 'hand') throw new Error('no hand is open');
    hand = overlay.cards;
    hands = carried(HAND).filter((of) => of.moment === MOMENT).map((of) => {
      const elements = structuredClone(of.file.elements);
      bind(elements, { screen: HAND, state, ui, file: of.file });
      return { at: of.name, of, elements, cards: shown(elements).filter(isCard) };
    }).filter((h) => !shown(h.elements).some((el) => el.name === STRIP) && rowOf(h.elements, 'weapon').length + rowOf(h.elements, 'relic').length > NONE);
  }, G2_READS_FILES_MS);

  it('stands on files that lay the HUD\'s rows and no strip, a hand that offers an item, and a slot for every such card to land in', () => {
    expect(hands.length).toBeGreaterThan(NONE);
    expect(hand.some(isItem)).toBe(true);
    for (const h of hands) {
      expect([h.at, h.cards.length]).toEqual([h.at, hand.length]);
      hand.forEach((card, i) => { if (isItem(card)) expect([h.at, i, landing(h.elements, card) !== null]).toEqual([h.at, i, true]); });
    }
  }, G2_READS_FILES_MS);

  it('THE FLIGHT: one picture more, the chosen card\'s own, leaves its place on the card and comes to its slot of the HUD, never further from it, the hand under it as it would be with no flight', () => {
    let flew = NONE;
    for (const h of hands) {
      const n = h.cards.length;
      for (let chosen = 0; chosen < n; chosen++) {
        if (!isItem(hand[chosen]!)) continue;
        const art = artOf(h.cards[chosen]!)!;
        const from = inFile(h.elements, art)!;
        const to = landing(h.elements, hand[chosen]!)!;
        const cards = choice(n, chosen);
        const under = handParts(h.elements, { ...atRest(n), cards });
        let was = Number.POSITIVE_INFINITY;
        for (const flight of shares) {
          const drawn = handParts(h.elements, { ...atRest(n), cards, flight });
          const at = `${h.at} card ${chosen} flight ${flight}`;
          expect([at, drawn.length]).toEqual([at, h.elements.length + WHOLE]);
          expect(drawn.slice(NONE, -WHOLE), at).toEqual(under);
          const flown = drawn[drawn.length - WHOLE]!;
          expect([at, flown.picture, flown.hidden, flown.pin, kids(flown).length, flown.control]).toEqual([at, art.picture, undefined, undefined, NONE, undefined]);
          const box = flown.box!;
          if (flight === NONE) expect([at, near(box, from)]).toEqual([at, true]);
          if (flight === WHOLE) expect([at, near(box, to)]).toEqual([at, true]);
          const left = apart(box, to);
          expect([at, left <= was + DUST]).toEqual([at, true]);
          expect([at, box[W]! >= Math.min(from[W], to[W]) - DUST && box[W]! <= Math.max(from[W], to[W]) + DUST]).toEqual([at, true]);
          was = left;
        }
        expect([h.at, chosen, was < DUST]).toEqual([h.at, chosen, true]);
        flew += WHOLE;
      }
    }
    expect(flew).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);

  it('REDUCE MOTION (rule 14: "the slot is lit, with no flight"): told the moment, the slot of the HUD the chosen card fills stands in the kit\'s gold ring and no picture flies', () => {
    let lit = NONE;
    for (const h of hands) {
      const n = h.cards.length;
      const calm: HandShares = { ...atRest(n), cards: Array.from({ length: n }, () => ({ ...RESTING, light: HALF })), slotLit: true };
      for (let chosen = 0; chosen < n; chosen++) {
        if (!isItem(hand[chosen]!)) continue;
        const drawn = handParts(h.elements, calm, false, { chosen, before: hand });
        const at = `${h.at} card ${chosen}`;
        const slot = landing(h.elements, hand[chosen]!)!;
        expect([at, drawn.length]).toEqual([at, h.elements.length + WHOLE]);
        const ring = drawn[drawn.length - WHOLE]!;
        expect([at, ring.picture, ring.stroke, ring.stroke_w, ring.fill, ring.control]).toEqual([at, undefined, RING.gold, RING.gold_w, undefined, undefined]);
        const box = ring.box!;
        expect([at, box[X]! <= slot[X] + DUST && box[Y]! <= slot[Y] + DUST && box[X]! + box[W]! >= slot[X] + slot[W] - DUST && box[Y]! + box[H]! >= slot[Y] + slot[H] - DUST]).toEqual([at, true]);
        lit += WHOLE;
      }
      // A Skip chooses no card: nothing is lit and nothing flies.
      expect([h.at, handParts(h.elements, calm, false, { chosen: null, before: hand }).length]).toEqual([h.at, h.elements.length]);
    }
    expect(lit).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);

  it('THE CONTROL, made cases: with the rows taken out nothing flies and nothing is lit; with the slot of the landing moved, the flight ends where the slot stands', () => {
    let moved = NONE;
    for (const h of hands) {
      const n = h.cards.length;
      const bare = h.elements.filter((el) => !ROW.weapon.test(el.name) && !ROW.relic.test(el.name));
      expect([h.at, bare.length < h.elements.length]).toEqual([h.at, true]);
      for (let chosen = 0; chosen < n; chosen++) {
        const card = hand[chosen]!;
        if (!isItem(card)) continue;
        const cards = choice(n, chosen);
        // No place to land in: the hand as with no flight, and no ring.
        expect([h.at, chosen, landing(bare, card)]).toEqual([h.at, chosen, null]);
        expect(handParts(bare, { ...atRest(n), cards, flight: HALF }), `${h.at} card ${chosen}`).toEqual(handParts(bare, { ...atRest(n), cards }));
        expect([h.at, chosen, handParts(bare, { ...atRest(n), slotLit: true }, false, { chosen, before: hand }).length]).toEqual([h.at, chosen, bare.length]);
        // The slot moved: the landing is read where the slot stands.
        const slot = slotOf(h.elements, card)!;
        const there = h.elements.map((el) => (el === slot ? { ...el, box: [el.box![X]! + MOVED, el.box![Y]! + MOVED, el.box![W]!, el.box![H]!] } : el));
        const to = landing(there, card)!;
        expect([h.at, chosen, near(to, landing(h.elements, card)!)]).toEqual([h.at, chosen, false]);
        const drawn = handParts(there, { ...atRest(n), cards, flight: WHOLE });
        expect([h.at, chosen, drawn.length]).toEqual([h.at, chosen, there.length + WHOLE]);
        expect([h.at, chosen, near(drawn[drawn.length - WHOLE]!.box!, to)]).toEqual([h.at, chosen, true]);
        moved += WHOLE;
      }
    }
    expect(moved).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);
});
