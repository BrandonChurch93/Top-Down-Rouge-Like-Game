// WHERE A CARD'S LINES ARE SET SMALLER, THEY ARE SET AT THE LARGEST SHARE THAT HOLDS (the lead's order of Dec 5,
// 2026, 6:56 PM MT, on the prober's still of the first hand of a first ride: on the upright phone the card Blight
// Curse had its line about 17 px tall and its two feet about 13, beside about 40 on the cards over and under it,
// and the middle of the card stood empty). The fitting of src/ui/binders/level_up.ts sets a card's lines smaller
// together where they end under the card's room; as they are set smaller they take fewer lines, so one pass of it
// lands far under the largest share at which they hold.
//
// Held here, over every file of the hand (the four windows' forms, the three Text sizes, every moment of a hand
// of items) and every card the rules can deal (each weapon and relic at each rank it has a card for, in each
// place; with the mount's line at each stage of the weapon's element and without it; with the partner's line,
// which the plan gives every item, and without it, on the two cards of supplies):
//   - a card whose lines hold at their full size is not set smaller;
//   - a card set smaller holds at its share, and does not hold one step larger (the binder's own `FIT_STEP`).
// It prints by window how many cards are set smaller and the smallest share.
//
// Nothing of the game is typed here: the items, ranks, stages and lines are the data's, the files the carried ones.
import '../ui/fit/limit-loop';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { rankCards, relics, settingNumber, weapons } from '../../src/data/index';
import { fallbackCard } from '../../src/sim/cards/hand';
import { cardTold } from '../../src/sim/cards/told';
import type { CardTold } from '../../src/sim/cards/told';
import type { HandCard, State } from '../../src/sim/contract/index';
import { factsOf } from '../../src/sim/weapons/recipes';
import * as level from '../../src/ui/binders/level_up';
import { LINES } from '../../src/ui/binders/stable';
import { partnerLine } from '../../src/ui/card-lines';
import type { BindContext } from '../../src/ui/bind';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { layoutFile, makeCore, toHand } from './helpers';

/** The binder's door of the fitting, read by cast so that this file compiles before the door stands. */
interface CardFit { card: string; share: number; holds(share: number): boolean }
const door = level as unknown as {
  FIT_STEP?: number;
  handFits?(elements: LayoutElement[], ctx: BindContext, tell?: (state: State, card: HandCard) => CardTold): CardFit[];
};

/** The moments a live hand of items is shown at (src/ui/flow.ts). */
const MOMENTS = ['hand_standard', 'hand_pick_hold', 'hand_pick_banish', 'hand_tools_used_up', 'hand_held_card'];
/** The moment of a hand of supplies alone. */
const SUPPLIES_MOMENT = 'hand_fallback_only';
/** The whole of a line's size. */
const WHOLE = 1;
/** The time each of the walks below may take, in ms: each lays every card in every place of every moment, and the first rides the real loop to its hand. */
const WALK_MS = RIDES_LOOP_MS;

/** An open hand of a first ride, and its state. */
function openHand(): { state: State; ui: RunUi; base: HandCard } {
  const core = makeCore();
  toHand(core);
  const state = core.state()!;
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  return { state, ui: core.ui(), base: overlay.cards[0]! };
}

/** Every card the data can put in a hand: each weapon and each relic at each rank it has a card for. */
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
 * What a pick of the card may tell of the mount: nothing, and for a weapon each stage of its element's line (the
 * table `mutations` by src/ui/binders/stable.ts `LINES`), so that the mount's line is laid with every stage's
 * name the rules could give the card, whatever the build on hand.
 */
function tellings(c: HandCard): CardTold[] {
  const out: CardTold[] = [{ mount: null, ready: false }];
  const element = c.kind === 'weapon' && c.item !== null ? factsOf(c.item)?.element : undefined;
  const stages = element === undefined ? [] : LINES[element.toLowerCase()] ?? [];
  stages.forEach((_, i) => out.push({ mount: { element: element!, stage: i + WHOLE }, ready: false }));
  return out;
}

describe('where a card\'s lines are set smaller, they are set at the largest share that holds', () => {
  beforeAll(() => widths());
  const { state, ui, base } = openHand();
  const every = everyCard(base);
  const supplies = [fallbackCard('heal'), fallbackCard('gold')];
  const smaller: Record<string, { cards: number; of: number; least: number; which: string }> = {};

  it('the binder names its step and opens its door of the fitting', () => {
    expect(door.FIT_STEP, 'FIT_STEP').toBeDefined();
    expect(door.FIT_STEP!).toBeGreaterThan(0);
    expect(door.FIT_STEP!).toBeLessThan(WHOLE);
    expect(typeof door.handFits).toBe('function');
  }, WALK_MS);

  it('the cards walked hold both kinds: with a partner\'s line and with none, with a mount\'s line and with none; and the rules\' own telling on the hand at hand is among those walked', () => {
    expect(every.filter((c) => partnerLine(c.kind, c.item) !== null).length).toBeGreaterThan(0);
    expect(supplies.filter((c) => partnerLine(c.kind, c.item) === null).length).toBe(supplies.length);
    expect(every.some((c) => tellings(c).length > WHOLE)).toBe(true);
    for (const c of every) {
      const own = cardTold(state, c).mount;
      expect(tellings(c).some((t) => JSON.stringify(t.mount) === JSON.stringify(own)), `${c.item} rank ${c.rank}: ${JSON.stringify(own)}`).toBe(true);
    }
  }, WALK_MS);

  for (const family of FAMILIES) for (const scale of textScales()) {
    it(`${family} at ${scale}: every card in every place of every moment, with each line of the mount and with none`, () => {
      const step = door.FIT_STEP!;
      const found: string[] = [];
      const tally = (smaller[family] ??= { cards: 0, of: 0, least: WHOLE, which: '' });
      let seen = 0;
      /** A hand laid on a moment's file, each of its cards judged. */
      const walk = (moment: string, hand: HandCard[], told: CardTold): void => {
          const file = layoutFile('level_up', moment, family, scale);
          const overlay = state.run.overlay;
          if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
          overlay.cards = hand;
          const copy = { ...file, elements: structuredClone(file.elements) };
          const fits = door.handFits!(copy.elements, { screen: 'level_up', state, ui, file: copy }, () => told);
          expect(fits.length).toBe(hand.length);
          fits.forEach((fit, place) => {
            const c = hand[place]!;
            seen += 1;
            tally.of += 1;
            const where = `${moment} place ${place + WHOLE} ${c.item ?? c.kind} rank ${c.rank}${told.mount === null ? '' : ` with the mount's stage ${told.mount.stage}`}`;
            if (fit.holds(WHOLE)) {
              if (fit.share !== WHOLE) found.push(`${where}: its lines hold whole and are set at ${fit.share.toFixed(3)}`);
              return;
            }
            tally.cards += 1;
            if (fit.share < tally.least) { tally.least = fit.share; tally.which = `${where} at Text size ${scale}`; }
            if (!(fit.share < WHOLE)) found.push(`${where}: its lines do not hold whole and are set at ${fit.share}`);
            else if (!fit.holds(fit.share)) found.push(`${where}: its lines do not hold at the share they are set at, ${fit.share.toFixed(3)}`);
            else if (fit.holds(Math.min(WHOLE, fit.share + step))) found.push(`${where}: set at ${fit.share.toFixed(3)}, and they hold a step larger (${Math.min(WHOLE, fit.share + step).toFixed(3)})`);
          });
      };
      for (const moment of MOMENTS) for (const c of every) for (const told of tellings(c)) walk(moment, [c, c, c], told);
      // The supplies, which bear no partner's line: alone, and beside an item in each place.
      walk(SUPPLIES_MOMENT, supplies, tellings(supplies[0]!)[0]!);
      for (const c of every) for (const hand of [[c, ...supplies], [supplies[0]!, c, supplies[1]!], [...supplies, c]]) walk(MOMENTS[0]!, hand, tellings(supplies[0]!)[0]!);
      expect(seen).toBeGreaterThan(every.length);
      if (found.length > 0) console.log(`card-share: ${family} at ${scale}: ${found.length} of ${seen} cards laid are not at the largest share that holds; the first: ${found[0]}`);
      expect(found.length, found.slice(0, MOMENTS.length).join('\n')).toBe(0);
    }, WALK_MS);
  }

  afterAll(() => {
    for (const [family, t] of Object.entries(smaller)) {
      console.log(`card-share: ${family}: ${t.cards} of ${t.of} cards laid are set smaller; the smallest share ${t.least.toFixed(3)}${t.which === '' ? '' : ` (${t.which})`}`);
    }
  });
});
