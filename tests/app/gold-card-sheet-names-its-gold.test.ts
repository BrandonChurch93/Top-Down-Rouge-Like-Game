// A RED: THE LONG-PRESS SHEET OVER THE GOLD CARD NAMES THE SETTING'S GOLD, NOT THE GOLD THE PICK CREDITS.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md B3: "Gold gives `full_build_gold` adjusted for land and Gold gain
// as collected gold." game-plan/BALANCE.md l.412: "Every amount is multiplied by the land's gold factor [...]
// Gold gain multiplies everything collected in the run"; l.697: "Gold is in whole gold, rounded down per line".
// kit/addenda/037-level-up-is-a-moment.md l.130, rule 4: "the sheet over the card, wherever a finger rests on a
// card for `level_up_long_press_s`, on every shape."
// THE RULING (STATED by the keeper, rows O3243 and O3246): the Gold card names the gold its pick credits, the
// land's factor and the Gold gain in it, in whole gold.
//
// WHY THIS FILE: tests/app/gold-card-names-its-gold.test.ts and tests/app/gold-card-whole-figure.test.ts (floor
// reader 3's) read the card's own line on the open hand. The sheet over the card says the card's lines a second
// time, by another binder (src/ui/binders/hand-detail.ts `cardSheet`), and neither file rests a finger: MEASURED
// with the card's line cured and the sheet's left as main lays it, both of his files pass whole while the sheet
// reads the setting's gold over a card that reads the credited one.
// HELD HERE, on each window of the showcase, on a hand of supplies alone (his bed, by the test's hand):
//  - the bed: with no rank of Gold gain the finger rested on the Gold card for the setting's time lays the
//    sheet (the fact `ui.handDetail` is the Gold card's), the Gold sentence then stands once more than before
//    the finger, and every one of them names the gold the pick then credits;
//  - with Gold gain at its most: the same, each sentence naming the credited gold in whole gold, rounded down.
// NOT HELD HERE: the detail strip of the focus (MEASURED on main c8fa7029: no file of src/ui/layouts/level_up
// names its room, so no page draws it; its lines of hand-detail.ts are held by the types alone); a land past
// the first; the Gold card of a mixed hand; the sheet's place and its ink (tests/app/hand-sheet-every-window).
// No number of the game is typed: the gold, the ranks, the caps, the slots and the time are read.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { knownIds } from '../../src/app/save/account';
import { settingNumber, settingNumbers } from '../../src/data/index';
import { RELIC_IDS, WEAPON_IDS } from '../../src/sim/cards/pool';
import { ticksOf } from '../../src/sim/contract/index';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { composed, makeCore, quietField, stepTo } from './helpers';

const FIRST_LEVEL = 'LA1.1';
const GOLD_GAIN = 'up_gold';
const GOLD_LINE = 'full_build_gold';
const GOLD_TEXT = 'run.card.fallback_gold_text';
const HAND = 'level_up';
/** A mark no figure holds, to cut the card's sentence at its blank. */
const BLANK = '\u0000';
/** One: a hand's cost, a build with no Gold gain, one sentence more. A count, not a value of the game. */
const WHOLE = 1;

/** The figures of every Gold sentence the page draws now. */
function goldFigures(core: Core): number[] {
  const [head, tail] = words(GOLD_TEXT, { amount: BLANK }).split(BLANK) as [string, string];
  return composed(core).items.flatMap((item) =>
    item.kind === 'text' && item.text.startsWith(head) && item.text.endsWith(tail) && item.text.length > head.length + tail.length
      ? [Number(item.text.slice(head.length, item.text.length - tail.length).replace(/,/g, ''))]
      : []);
}

interface Rested { core: Core; position: number; before: number[]; rested: number[]; detail: unknown; mult: number }

/**
 * A hand of supplies alone, open and taking presses, for a knight with so many ranks of Gold gain (floor reader
 * 3's bed of tests/app/gold-card-names-its-gold.test.ts: every slot of the build filled at the rank cap, one
 * hand put on the queue), and a finger rested on its Gold card for the setting's time.
 */
function restedOnGold(window: string, ranks: number): Rested {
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
  stepTo(core, HAND);
  const open = core.state()!.run.overlay as unknown as { inputFrom: number; cards: { kind: string }[] };
  while (core.state()!.run.gateTick < open.inputFrom) core.step();
  const position = open.cards.findIndex((card) => card.kind === 'gold');
  const before = goldFigures(core);
  const control = composed(core).controls.find((c) => c.id === `card:${position}`);
  if (control === undefined) throw new Error(`The hand lays no Gold card: ${composed(core).controls.map((c) => c.id).join(', ')}`);
  expect(core.handRest({ id: control.id, name: control.name }), 'the finger on the Gold card is held back').toBe(true);
  for (let step = 0; step < ticksOf(settingNumber('level_up_long_press_s')); step += WHOLE) core.step();
  return { core, position, before, rested: goldFigures(core), detail: core.ui().handDetail ?? null, mult: core.state()!.build.derived.goldMult };
}

/** The gold the pick of the Gold card credits once the finger is lifted, read off the run's own tally. */
function credited(hand: Rested): number {
  expect(hand.core.handLift(), 'a long press never chooses').toBe('read');
  const before = hand.core.state()!.gold.collected;
  expect(hand.core.act(`card:${hand.position}`)).toBe('input');
  hand.core.step();
  hand.core.step();
  const state = hand.core.state()!;
  expect(state.gold.lines[GOLD_LINE]).toBeCloseTo(state.gold.collected - before);
  return state.gold.collected - before;
}

describe('the sheet over the Gold card of a hand of supplies alone says "Gain {amount} gold." as the card does (exact rules B3; BALANCE.md l.412, l.697)', () => {
  const most = knownIds().upgrades.get(GOLD_GAIN)!;
  for (const window of WINDOWS) {
    it(`${window}: the bed: with no rank of Gold gain the rested finger lays the sheet, one Gold sentence more, each naming the gold the pick credits`, () => {
      const hand = restedOnGold(window, 0);
      expect(hand.detail).toEqual({ card: hand.position });
      expect(hand.mult).toBe(WHOLE);
      expect(hand.before.length).toBeGreaterThanOrEqual(WHOLE);
      expect(hand.rested.length).toBe(hand.before.length + WHOLE);
      const paid = credited(hand);
      expect(paid).toBe(settingNumber(GOLD_LINE));
      expect(hand.rested).toEqual(hand.rested.map(() => paid));
    });
    it(`${window}: with Gold gain at its most the sheet and the card each name the gold the pick credits, in whole gold, rounded down`, () => {
      const hand = restedOnGold(window, most);
      expect(most).toBeGreaterThan(0);
      expect(hand.detail).toEqual({ card: hand.position });
      expect(hand.mult).toBeCloseTo(WHOLE + most * settingNumber(GOLD_GAIN));
      expect(hand.rested.length).toBe(hand.before.length + WHOLE);
      const paid = credited(hand);
      expect(paid).toBeCloseTo(settingNumber(GOLD_LINE) * hand.mult);
      expect(hand.rested).toEqual(hand.rested.map(() => Math.floor(paid)));
    });
  }
});
