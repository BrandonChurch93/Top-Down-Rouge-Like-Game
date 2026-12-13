// The flight of the chosen card's icon to its slot, and Reduce Motion's lit slot (kit/addenda/037, rules 6, 12,
// 13 and 14; the lead's order of Dec 6, 2026, 12:16 PM MT: "THE FLIGHT, whole: a drawing of the hand as laid,
// in your src/ui/binders/hand-parts.ts, from a share the schedule says"; 12:19 PM MT: Parts.flight, "null on a
// Skip and under Reduce Motion, where slotLit is true").
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import styles from '../../../src/data/ui/styles.json';
import type { HandCard, State } from '../../../src/sim/contract/index';
import { each, kids } from '../../../src/ui/bind';
import type { RunUi } from '../../../src/ui/flow';
import { PANE } from '../../../src/ui/binders/hand-detail';
import { handParts } from '../../../src/ui/binders/hand-parts';
import type { CardShare, HandFrame, HandShares } from '../../../src/ui/binders/hand-parts';
import { bind } from '../../../src/ui/binders/level_up';
import { supplyOf } from '../../../src/ui/item-art';
import type { LayoutElement } from '../../../src/ui/layouts';
import { makeCore, toHand } from '../../app/helpers';
import { carried, composedOf, FAMILIES, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

const HAND = 'level_up';
/** The hand's plain moment, as its files are named. */
const MOMENT = 'hand_standard';
/** The names the hand's files give the build's strip, its slots and its rule (src/ui/binders/level_up.ts `bindBuildStrip`). */
const STRIP = 'build strip';
const SLOT = /^build strip slot \d+/;
const RULE = 'build strip rule';
/** The names the files give the slots of the HUD's own two build rows where they lay them and no strip (src/ui/bind.ts `bindHud`), by the kind of the card that lands there. */
const HUD_ROW: Readonly<Record<'weapon' | 'relic', RegExp>> = { weapon: /^weapon slot \d+$/, relic: /^relic slot \d+$/ };
/** Where a fallback card flies (rule 6: "to the health bar or the gold figure"). */
const HEALTH = 'bar.health.track';
const GOLD = 'run.hud.gold';
/** The name of a picture's file without its folder and ending: the id of the thing it shows (src/ui/item-art.ts). */
const STEM = /[^/]+(?=\.[^./]+$)/;
/** The kit's gold ring of a thing in focus (src/data/ui/styles.json `focus_ring`). */
const RING = styles.focus_ring;
/** Shares and the tests' own counts, none of the game's. */
const NONE = 0;
const WHOLE = 1;
const HALF = WHOLE / 2;
const STEPS = 12;
const shares = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
const DUST = 1 / 100;
const X = 0, Y = 1, W = 2, H = 3;
type Rect4 = [number, number, number, number];

const RESTING: CardShare = { light: WHOLE, rise: WHOLE, pulse: null, fall: NONE };
const FALLEN: CardShare = { light: NONE, rise: WHOLE, pulse: null, fall: WHOLE };
const atRest = (cards: number): HandShares => ({ cards: Array.from({ length: cards }, () => RESTING), tools: WHOLE, swap: null, flight: null, slotLit: false });
/** A choice's cards as the schedule says them: the chosen in its pulse (or after it), the others falling (or fallen). */
const choice = (cards: number, chosen: number, pulsing: boolean): CardShare[] => Array.from({ length: cards }, (_, i) => (i === chosen ? { ...RESTING, pulse: pulsing ? HALF : null } : pulsing ? { ...RESTING, fall: HALF } : FALLEN));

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
// A whole choice laid a second time, beside its list, is no card of the hand: the hand names it as a pane (src/ui/binders/hand-detail.ts, `PANE`; the keeper's row O2768).
const isCard = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ') && el.name !== PANE;
const artOf = (card: LayoutElement): LayoutElement | undefined => kids(card).find((k) => k.picture !== undefined && k.name.endsWith(' art'));
const stem = (picture: string): string => STEM.exec(picture)![0];
/** The id a card's picture shows: the item's, or its supply's for a fallback. */
const shownId = (card: HandCard): string => (card.kind === 'heal' || card.kind === 'gold' ? supplyOf(card.kind) : card.item!);

/** Where the icon of a card lands, by rule 6, in the file's units; null where the file lays no such place. */
function landing(elements: LayoutElement[], card: HandCard): Rect4 | null {
  const all = [...each(elements)].filter((el) => el.hidden !== true);
  if (card.kind === 'heal' || card.kind === 'gold') {
    const at = all.find((el) => (card.kind === 'heal' ? el.part === HEALTH : el.text_key === GOLD));
    if (at === undefined) return null;
    const b = inFile(elements, at)!;
    // A square as high as the bar or the figure, about its middle.
    return [mid(b)[X] - b[H] / 2, b[Y], b[H], b[H]];
  }
  const strip = all.find((el) => el.name === STRIP);
  // A CLAUSE TURNED (the map's row O3652; kit/addenda/037-level-up-is-a-moment.md l.132, rule 6: "The chosen
  // card's icon flies to its slot there", the HUD's build rows, and no Text size named). BEFORE: a file that
  // lays no strip lays no place, and nothing flies on it. NOW: where it lays the HUD's own rows the place is
  // the slot of the item's row that shows the item, else the first that shows nothing, and all that is asked of
  // a flight to a strip's slot is asked of the flight there; a file that lays neither lays no place, as before
  // (made cases of both in tests/ui/binders/hand-flight-hud-rows.test.ts).
  if (strip === undefined) {
    const row = all.filter((el) => HUD_ROW[card.kind as 'weapon' | 'relic'].test(el.name) && el.box !== undefined);
    const held = row.find((el) => kids(el).some((k) => k.picture !== undefined && STEM.exec(k.picture)?.[NONE] === card.item)) ?? row.find((el) => kids(el).length === NONE);
    return held === undefined ? null : inFile(elements, kids(held).find((k) => k.picture !== undefined) ?? held);
  }
  const slots = kids(strip).filter((el) => SLOT.test(el.name));
  const ruleX = kids(strip).find((el) => el.name === RULE)?.box?.[X];
  const own = slots.find((el) => el.name.endsWith(`, ${card.item}`));
  const free = slots.find((el) => kids(el).length === NONE && ruleX !== undefined && (el.box![X]! < ruleX) === (card.kind === 'weapon'));
  const slot = own ?? free;
  if (slot === undefined) return null;
  const art = kids(slot).find((k) => k.picture !== undefined);
  return inFile(elements, art ?? slot);
}

interface Laid { at: string; of: Carried; elements: LayoutElement[]; cards: LayoutElement[] }

describe('the flight of the chosen card\'s icon to its slot, by the schedule\'s share', () => {
  let state: State;
  let ui: RunUi;
  let hand: readonly HandCard[];
  let hands: Laid[];
  beforeAll(() => {
    const core = makeCore();
    toHand(core);
    state = core.state()!;
    // The hands are read with no lesson facts of the app: under a lesson's plate a first hand draws no strip of
    // the build (row O2750; src/ui/binders/first-hand-lesson.ts, PICK H10), and the flight's own frames, through
    // a choice, lay no plate. This file's subject is the flight, not the lessons.
    const { lesson: _lesson, ...facts } = core.ui() as RunUi & { lesson?: unknown };
    ui = facts;
    const overlay = state.run.overlay!;
    if (overlay.kind !== 'hand') throw new Error('no hand is open');
    hand = overlay.cards;
    hands = carried(HAND).filter((of) => of.moment === MOMENT).map((of) => {
      const elements = structuredClone(of.file.elements);
      bind(elements, { screen: HAND, state, ui, file: of.file });
      return { at: of.name, of, elements, cards: [...each(elements)].filter((el) => isCard(el) && el.hidden !== true) };
    });
  }, G2_READS_FILES_MS);

  it('stands on a hand whose every card shows its own item, and in each of the four shapes a file lays a place for every card to land in', () => {
    expect(hand.length).toBeGreaterThan(WHOLE);
    for (const h of hands) {
      expect([h.at, h.cards.length]).toEqual([h.at, hand.length]);
      h.cards.forEach((card, i) => expect([h.at, i, stem(artOf(card)!.picture!)]).toEqual([h.at, i, shownId(hand[i]!)]));
    }
    // A file whose words grew may lay no strip of the build (the hand gave way to them) and the HUD's own rows in its place; one that lays neither lays no place, and there nothing flies.
    for (const family of FAMILIES) expect([family, hands.some((h) => h.of.family === family && hand.every((card) => landing(h.elements, card) !== null))]).toEqual([family, true]);
  }, G2_READS_FILES_MS);

  it('NO FLIGHT (null or not said) and no lit slot: nothing is added to the hand', () => {
    for (const h of hands) {
      const n = h.cards.length;
      expect([h.at, handParts(h.elements, atRest(n)) === h.elements]).toEqual([h.at, true]);
      const told = handParts(h.elements, { ...atRest(n), cards: choice(n, NONE, true) });
      expect([h.at, told.length]).toEqual([h.at, h.elements.length]);
    }
  }, G2_READS_FILES_MS);

  it('THE FLIGHT, BY THE SHARES ALONE (the call as it stands): one picture more, the chosen card\'s own, leaves its place on the card and comes to its slot, never further from it, the hand under it as it would be with no flight', () => {
    const flew = new Set<string>();
    for (const h of hands) {
      const n = h.cards.length;
      for (let chosen = 0; chosen < n; chosen++) {
        const art = artOf(h.cards[chosen]!)!;
        const from = inFile(h.elements, art)!;
        const to = landing(h.elements, hand[chosen]!);
        for (const pulsing of [true, false]) {
          const cards = choice(n, chosen, pulsing);
          const under = handParts(h.elements, { ...atRest(n), cards });
          // No place to land in: nothing flies.
          if (to === null) { expect([h.at, chosen, handParts(h.elements, { ...atRest(n), cards, flight: HALF })]).toEqual([h.at, chosen, under]); continue; }
          flew.add(h.of.family);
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
            // Its size lies between the picture's on the card and the slot's.
            expect([at, box[W]! >= Math.min(from[W], to[W]) - DUST && box[W]! <= Math.max(from[W], to[W]) + DUST]).toEqual([at, true]);
            was = left;
          }
          expect([h.at, chosen, was < DUST]).toEqual([h.at, chosen, true]);
        }
      }
    }
    expect([...flew].sort()).toEqual([...FAMILIES].sort());
  }, G2_READS_FILES_MS);

  it('THE FLIGHT IN A CHAIN (the new cards laid from the swap\'s half): told the moment, the icon is the card\'s that was chosen and flies from that card\'s place', () => {
    for (const h of hands) {
      const n = h.cards.length;
      for (let chosen = 0; chosen < n; chosen++) {
        // The cards laid are another hand's: the same places, the cards turned about.
        const before = [...hand].reverse();
        const picked = before[chosen]!;
        const frame: HandFrame = { chosen, before };
        const from = inFile(h.elements, artOf(h.cards[chosen]!)!)!;
        const to = landing(h.elements, picked);
        const said: HandShares = { ...atRest(n), cards: choice(n, chosen, false), swap: (WHOLE + HALF) / 2 };
        if (to === null) { expect([h.at, chosen, handParts(h.elements, { ...said, flight: HALF }, false, frame).length]).toEqual([h.at, chosen, h.elements.length]); continue; }
        const first = handParts(h.elements, { ...said, flight: NONE }, false, frame);
        const last = handParts(h.elements, { ...said, flight: WHOLE }, false, frame);
        const at = `${h.at} card ${chosen}`;
        expect([at, first.length, last.length]).toEqual([at, h.elements.length + WHOLE, h.elements.length + WHOLE]);
        expect([at, stem(first[first.length - WHOLE]!.picture!)]).toEqual([at, shownId(picked)]);
        expect([at, near(first[first.length - WHOLE]!.box!, from), near(last[last.length - WHOLE]!.box!, to)]).toEqual([at, true, true]);
        // By the shares alone no card of the hand before is known on such a frame: no flight is drawn.
        expect([at, handParts(h.elements, { ...said, flight: HALF }).length]).toEqual([at, h.elements.length]);
      }
    }
  }, G2_READS_FILES_MS);

  it('A FALLBACK CARD (rule 6): Heal flies to the health bar and Gold to the gold figure, where the file lays one; where it lays none, nothing flies', () => {
    let flew = NONE;
    for (const h of hands) {
      const n = h.cards.length;
      for (const kind of ['heal', 'gold'] as const) {
        const card: HandCard = { ...hand[0]!, kind, item: null, rank: NONE, isNew: false };
        const frame: HandFrame = { chosen: NONE, before: [card, ...hand.slice(WHOLE)] };
        const to = landing(h.elements, card);
        const drawn = handParts(h.elements, { ...atRest(n), cards: choice(n, NONE, false), flight: WHOLE }, false, frame);
        const at = `${h.at} ${kind}`;
        if (to === null) { expect([at, drawn.length]).toEqual([at, h.elements.length]); continue; }
        const flown = drawn[drawn.length - WHOLE]!;
        expect([at, drawn.length, stem(flown.picture!), near(flown.box!, to)]).toEqual([at, h.elements.length + WHOLE, supplyOf(kind), true]);
        flew += WHOLE;
      }
    }
    expect(flew).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);

  it('REDUCE MOTION (rule 14: "the slot is lit, with no flight"): told the moment, the slot the chosen card fills stands in the kit\'s gold ring and no picture flies; with no card told, nothing is lit', () => {
    for (const h of hands) {
      const n = h.cards.length;
      const calm: HandShares = { ...atRest(n), cards: Array.from({ length: n }, () => ({ ...RESTING, light: HALF })), slotLit: true };
      expect([h.at, handParts(h.elements, calm).length]).toEqual([h.at, h.elements.length]);
      for (let chosen = 0; chosen < n; chosen++) {
        const drawn = handParts(h.elements, calm, false, { chosen, before: hand });
        const at = `${h.at} card ${chosen}`;
        const slot = landing(h.elements, hand[chosen]!);
        if (slot === null) { expect([at, drawn.length]).toEqual([at, h.elements.length]); continue; }
        const lit = drawn[drawn.length - WHOLE]!;
        expect([at, drawn.length]).toEqual([at, h.elements.length + WHOLE]);
        expect([at, lit.picture, lit.stroke, lit.stroke_w, lit.fill, lit.control]).toEqual([at, undefined, RING.gold, RING.gold_w, undefined, undefined]);
        // The ring stands about the place the icon would land in: it holds it whole.
        const box = lit.box!;
        expect([at, box[X]! <= slot[X] + DUST && box[Y]! <= slot[Y] + DUST && box[X]! + box[W]! >= slot[X] + slot[W] - DUST && box[Y]! + box[H]! >= slot[Y] + slot[H] - DUST]).toEqual([at, true]);
      }
      // A Skip chooses no card: nothing is lit and nothing flies.
      expect([h.at, handParts(h.elements, calm, false, { chosen: null, before: hand }).length]).toEqual([h.at, h.elements.length]);
    }
  }, G2_READS_FILES_MS);

  it('COMPOSED: the icon in flight is one picture more on the page and takes no press', () => {
    for (const h of hands.filter((x) => landing(x.elements, hand[0]!) !== null)) {
      const n = h.cards.length;
      const rest = composedOf(h.of.file, handParts(h.elements, { ...atRest(n), cards: choice(n, NONE, true) }));
      const flying = composedOf(h.of.file, handParts(h.elements, { ...atRest(n), cards: choice(n, NONE, true), flight: HALF }));
      expect([h.at, flying.items.length > rest.items.length, flying.controls.length]).toEqual([h.at, true, rest.controls.length]);
    }
  }, G2_READS_FILES_MS);

  it('a flight that is no share is a fault said by its name', () => {
    const h = hands.find((x) => landing(x.elements, hand[0]!) !== null)!;
    expect(() => handParts(h.elements, { ...atRest(h.cards.length), flight: WHOLE + WHOLE })).toThrow(/flight/);
    expect(() => handParts(h.elements, { ...atRest(h.cards.length), flight: Number.NaN })).toThrow(/flight/);
  });
});
