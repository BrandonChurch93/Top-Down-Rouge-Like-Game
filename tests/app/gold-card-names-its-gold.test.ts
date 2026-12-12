// A RED: THE GOLD CARD OF A HAND OF SUPPLIES NAMES 25 GOLD AND ITS PICK CREDITS 32.5 TO A KNIGHT WHO OWNS GOLD GAIN.
//
// game-plan/GAME-PLAN-exact-rules.md B3: "Gold gives `full_build_gold` adjusted for land and Gold gain as
// collected gold." game-plan/GAME-PLAN-text.md, `run.card.fallback_gold_text`: `Gain {amount} gold.`; l.101:
// "Dusk Knight words its fallback cards as plain actions (`Restore 10% of your health.`, `Gain 25 gold.`)".
// game-plan/BALANCE.md l.412: "Every amount is multiplied by the land's gold factor ... Gold gain multiplies
// everything collected in the run." The chest's shown gold is the credited one: GAME-PLAN-text.md,
// `run.chest.gold`, counts its longest figure with the land's factor AND Gold gain at rank 5 ("x 2.75 x 1.30").
//
// THE READING THIS FILE HOLDS: a card that says "Gain {amount} gold." names the gold its pick credits, to the
// whole (which way a half goes is not held here: a figure less than 1 from the credit passes).
// THE DOUBT, SAID PLAINLY: game-plan/SCREENS-run.md l.1037 names the card's figure as "`full_build_gold = 25`
// gold x land factor ... `25` gold in Land 1" and names no Gold gain; src/ui/card-lines.ts (bodyLines) and
// tests/ui/card-lines.test.ts of main lay the land's factor alone. Whether the card's figure takes the Gold gain
// is the lead's to mark; if he marks that it does not, this file falls.
//
// MEASURED on main c8fa7029, Dec 11, 2026, under Node, the four windows, level 1 of land 1: with no rank of
// Gold gain the card reads "Gain 25 gold." and the pick credits 25; with Gold gain at its most (rank 5, +30%)
// the card still reads "Gain 25 gold." and the pick credits 32.5 (the gold line `full_build_gold`, 32.5).
//
// THE BED, BY THE TEST'S HAND: a ride with the account's ranks (the app's own way, `makeCore`'s account); every
// slot of the build filled at the rank cap; one hand put on the queue in the queue's own form. The hand, its
// cards and the pick are the rules' and the screen's own (`card:<n>` by `core.act`).
// NOT HELD HERE: the tools of that hand (O3226); the HUD's gold (O3201); Heal (measured right: 10 of 100 with
// and without the Healing ranks); a land past the first; the Gold card of a mixed hand; a chest's overflow gold.
// No file of src is changed; no cure in this head.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { knownIds } from '../../src/app/save/account';
import { settingNumber, settingNumbers } from '../../src/data/index';
import { RELIC_IDS, WEAPON_IDS } from '../../src/sim/cards/pool';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { composed, makeCore, quietField, stepTo } from './helpers';

const FIRST_LEVEL = 'LA1.1';
const GOLD_GAIN = 'up_gold';
const GOLD_LINE = 'full_build_gold';
const GOLD_TEXT = 'run.card.fallback_gold_text';
/** A mark no figure holds, to cut the card's sentence at its blank. */
const BLANK = '\u0000';
const WHOLE = 1;

interface Hand { core: Core; said: string; figure: number; position: number; mult: number }

/** A hand of supplies alone, open and taking presses, for a knight with so many ranks of Gold gain. */
function suppliesHand(window: string, ranks: number): Hand {
  const core = makeCore(window, undefined, quietField, { ...emptyKept(), ranks: ranks > 0 ? { [GOLD_GAIN]: ranks } : {} });
  core.rideAt(FIRST_LEVEL, true);
  core.step();
  const state = core.state()!;
  const since = state.clock.tick;
  const cap = settingNumber('rank_cap');
  const [weaponSlots, relicSlots] = settingNumbers('slot_counts');
  for (const item of WEAPON_IDS) {
    if (state.build.weapons.length >= weaponSlots!) break;
    if (!state.build.weapons.some((slot) => slot.item === item)) state.build.weapons.push({ item, rank: cap, form: 'base', since, own: {} });
  }
  for (const item of RELIC_IDS) {
    if (state.build.relics.length >= relicSlots!) break;
    if (!state.build.relics.some((slot) => slot.item === item)) state.build.relics.push({ item, rank: cap, form: 'base', since, own: {} });
  }
  for (const slot of [...state.build.weapons, ...state.build.relics]) slot.rank = cap;
  core.step();
  state.xp.handQueue.push({ level: state.xp.level, cost: WHOLE });
  stepTo(core, 'level_up');
  const open = core.state()!.run.overlay as unknown as { inputFrom: number; cards: { kind: string; item: string | null }[] };
  while (core.state()!.run.gateTick < open.inputFrom) core.step();
  const [head, tail] = words(GOLD_TEXT, { amount: BLANK }).split(BLANK) as [string, string];
  const texts = composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
  const said = texts.find((text) => text.startsWith(head) && text.endsWith(tail) && text.length > head.length + tail.length) ?? '';
  const figure = Number(said.slice(head.length, said.length - tail.length).replace(/,/g, ''));
  return { core, said, figure, position: open.cards.findIndex((card) => card.kind === 'gold'), mult: core.state()!.build.derived.goldMult };
}

/** The gold the pick of the Gold card credits, read off the run's own tally. */
function credited(hand: Hand): number {
  const before = hand.core.state()!.gold.collected;
  expect(hand.core.act(`card:${hand.position}`)).toBe('input');
  hand.core.step();
  hand.core.step();
  const state = hand.core.state()!;
  expect(state.gold.lines[GOLD_LINE]).toBeCloseTo(state.gold.collected - before);
  return state.gold.collected - before;
}

describe('a hand of supplies alone: the Gold card says "Gain {amount} gold." (exact rules B3: "adjusted for land and Gold gain as collected gold")', () => {
  const most = knownIds().upgrades.get(GOLD_GAIN)!;
  for (const window of WINDOWS) {
    it(`${window}: the bed: with no rank of Gold gain the hand is Heal and Gold alone, and the card names the gold its pick credits`, () => {
      const hand = suppliesHand(window, 0);
      expect(hand.core.screen()).toEqual({ id: 'level_up', moment: 'hand_fallback_only' });
      expect(hand.position).toBeGreaterThanOrEqual(0);
      expect(hand.mult).toBe(WHOLE);
      expect(Number.isFinite(hand.figure)).toBe(true);
      const paid = credited(hand);
      expect(paid).toBe(settingNumber(GOLD_LINE));
      expect(Math.abs(hand.figure - paid)).toBeLessThan(WHOLE);
    });
    it(`${window}: the bed: with Gold gain at its most the pick credits the setting's gold times the Gold gain (B3)`, () => {
      const hand = suppliesHand(window, most);
      expect(most).toBeGreaterThan(0);
      expect(hand.mult).toBeCloseTo(WHOLE + most * settingNumber(GOLD_GAIN));
      expect(credited(hand)).toBeCloseTo(settingNumber(GOLD_LINE) * hand.mult);
    });
    it(`${window}: with Gold gain at its most the card names the gold its pick credits, to the whole`, () => {
      const hand = suppliesHand(window, most);
      expect(Number.isFinite(hand.figure)).toBe(true);
      const paid = credited(hand);
      expect(`${hand.said} | credited ${paid}`).toBe(`${words(GOLD_TEXT, { amount: hand.figure })} | credited ${Math.abs(hand.figure - paid) < WHOLE ? paid : `within 1 of ${hand.figure}`}`);
    });
  }
});
