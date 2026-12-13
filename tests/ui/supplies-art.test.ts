// The pictures of the two cards that are no item's (work/OWED.md O1456: "the fallback cards Heal and Gold name no
// file and show a plain plate"; game-plan/SCREENS-run.md l.1037, LR24: "slot 3 fills with `Heal` ... slots 2 and
// 3 fill with `Heal` and `Gold`"; SEEN: the composed files of src/ui/layouts/level_up name their pictures
// `art/cache/pickup_heal.webp` and `art/cache/pickup_gold.webp`, the planning's own index names them
// research/round7/compose/art/ART-INDEX.md l.107: "a gold coin (`pickup_gold`, cell 4 of `PA3`), the heal vial
// (`pickup_heal`)"). Held here: the card's picture is told to the painter by a file's address, as an item's is
// (tests/ui/item-art.test.ts), and the file lies in the site. Every kind, key and place is read; none is typed.
import './fit/limit-files';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fallbackCard } from '../../src/sim/cards/hand';
import type { HandCard, State } from '../../src/sim/contract/index';
import { PANE } from '../../src/ui/binders/hand-detail';
import { bound } from '../../src/ui/bound';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { RunUi } from '../../src/ui/flow';
import { ITEM_IDS, SUPPLY_KINDS, composedPicture, itemAddress, itemOf, supplyOf } from '../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { FAMILIES, layoutWindow, referenceInsets, referenceSize, textScales } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile, makeCore, toHand } from '../app/helpers';

const ROOT = process.cwd();
const SITE = 'public';
const LAYOUTS = 'src/ui/layouts';
/** The screen of the hand and its moment of the two cards alone (src/ui/flow.ts). */
const HAND = 'level_up';
const SUPPLIES_ALONE = 'hand_fallback_only';
/** The moment of a hand of items alone. */
const ITEMS_ALONE = 'hand_standard';
/** The moments of a hand that is short of items (the files' own names). */
const SHORT = /^hand_short_/;
/** The fit of a single picture: whole in its box (research/round7/compose/SCHEMA.md l.95). */
const WHOLE = 'contain';
const ITEM_ADDRESSES = new Set([...ITEM_IDS].map(itemAddress));

const kidsOf = (el: LayoutElement): LayoutElement[] => el.children ?? [];
function* each(elements: readonly LayoutElement[]): Generator<LayoutElement> {
  for (const el of elements) { yield el; yield* each(kidsOf(el)); }
}
// A whole choice laid a second time, beside its list, is no card of the hand: the hand names it as a pane (src/ui/binders/hand-detail.ts, `PANE`; the keeper's row O2768).
const cardsOf = (elements: readonly LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => el.role === 'row' && el.name.startsWith('card ') && el.name !== PANE && el.hidden !== true);
/** The card's own picture: the place the binder lays it in (src/ui/binders/level_up.ts, `art`). */
const artOf = (card: LayoutElement): LayoutElement | undefined => [...each(kidsOf(card))].find((el) => / art$/.test(el.name) && el.picture !== undefined && el.hidden !== true);

/** An open hand of a first ride dealt the two cards that are no item's. */
function suppliesHand(): { state: State; ui: RunUi; cards: HandCard[] } {
  const core = makeCore();
  toHand(core);
  const state = core.state()!;
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  const cards = SUPPLY_KINDS.map((kind) => fallbackCard(kind));
  overlay.cards = cards;
  return { state, ui: core.ui(), cards };
}

function composedOf(file: LayoutFile, family: Family) {
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: true, words, nameOf, deviceScale: win.deviceScale });
}

describe('O1456: the pictures of Heal and Gold', () => {
  it('each is a single picture of its own name, beside the items\' and none of theirs', () => {
    expect(SUPPLY_KINDS.length).toBeGreaterThan(1);
    const ids = SUPPLY_KINDS.map(supplyOf);
    expect(new Set(ids).size).toBe(SUPPLY_KINDS.length);
    for (const id of ids) {
      expect(ITEM_IDS.has(id), id).toBe(false);
      expect(itemOf(composedPicture(id)), id).toBe(id);
    }
  });

  it('the composed files name them by those names: every picture of a short hand\'s card that is no item\'s is one of the two', () => {
    const named = new Map<string, number>();
    for (const name of readdirSync(resolve(ROOT, LAYOUTS, HAND))) {
      if (!name.endsWith('.json') || !(SHORT.test(name) || name.startsWith(SUPPLIES_ALONE))) continue;
      const file = JSON.parse(readFileSync(resolve(ROOT, LAYOUTS, HAND, name), 'utf8')) as LayoutFile;
      for (const card of cardsOf(file.elements)) {
        const art = artOf(card);
        if (art === undefined || ITEM_IDS.has(itemOf(art.picture!) ?? '')) continue;
        named.set(art.picture!, (named.get(art.picture!) ?? 0) + 1);
      }
    }
    console.log(`supplies-art: the cards that are no item's in ${LAYOUTS}/${HAND}: ${[...named].map(([picture, n]) => `${picture} ${n}`).join(', ')}`);
    expect(new Set(named.keys())).toEqual(new Set(SUPPLY_KINDS.map((kind) => composedPicture(supplyOf(kind)))));
  });

  it('each has its file in the site', () => {
    for (const kind of SUPPLY_KINDS) expect(existsSync(resolve(ROOT, SITE, itemAddress(supplyOf(kind)))), itemAddress(supplyOf(kind))).toBe(true);
  });

  for (const family of FAMILIES) {
    for (const scale of textScales()) {
      it(`${family} at ${scale}: a hand of the two alone shows each card by its own file, in its place whole; no card of it is a plain plate`, () => {
        const { state, ui, cards } = suppliesHand();
        const laid = bound(HAND, layoutFile(HAND, SUPPLIES_ALONE, family, scale), state, ui, true);
        const shown = cardsOf(laid.elements);
        expect(shown.length).toBe(cards.length);
        const pictures = shown.map((card) => artOf(card)?.picture);
        expect(pictures).toEqual(cards.map((card) => composedPicture(supplyOf(card.kind as (typeof SUPPLY_KINDS)[number]))));
        // What the painter is told: one file a card, each its own (the strip over the hand shows the ride's items by theirs).
        const told = composedOf(laid, family).items.flatMap((item: Item) => (item.kind !== 'text' && item.art !== undefined ? [item.art] : []));
        const arts = told.filter((art) => !ITEM_ADDRESSES.has(art.address));
        // A whole choice laid a second time says one card of the hand again, after them, by that card's own file (the keeper's row O2768).
        const pane = [...each(laid.elements)].find((el) => el.role === 'row' && el.name === PANE && el.hidden !== true);
        const twice = pane === undefined ? [] : cards.filter((_, i) => shown[i]!.state !== undefined && shown[i]!.state === pane.state);
        expect(arts.map((art) => art.address)).toEqual([...cards, ...twice].map((card) => itemAddress(supplyOf(card.kind as (typeof SUPPLY_KINDS)[number]))));
        for (const art of arts) expect(art.fit).toBe(WHOLE);
      });
    }
  }

  it('RED CONTROL: a hand of items shows no picture of the two', () => {
    const core = makeCore();
    toHand(core);
    const state = core.state()!;
    const family = FAMILIES[0]!;
    const laid = bound(HAND, layoutFile(HAND, ITEMS_ALONE, family), state, core.ui(), true);
    const supplies = new Set(SUPPLY_KINDS.map((kind) => composedPicture(supplyOf(kind))));
    const pictures = cardsOf(laid.elements).map((card) => artOf(card)?.picture);
    expect(pictures.length).toBeGreaterThan(0);
    for (const picture of pictures) expect(supplies.has(picture ?? '')).toBe(false);
  });
});
