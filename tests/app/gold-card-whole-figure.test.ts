// A RED: ON A LAND PAST THE FIRST THE GOLD CARD OF A HAND OF SUPPLIES NAMES A BROKEN FIGURE ("Gain 31.25 gold.").
//
// game-plan/BALANCE.md l.697 (the values for SCREENS-run.md and SCREENS-menus.md): "Gold is in whole gold,
// rounded down per line." game-plan/GAME-PLAN-exact-rules.md G3: "Sum exact adjusted amounts and take whole gold
// only once per settlement line; round a partial share down." game-plan/GAME-PLAN-text.md,
// `run.card.fallback_gold_text`: `Gain {amount} gold.`; game-plan/SCREENS-run.md l.1037: "`full_build_gold = 25`
// gold x land factor ... `25` gold in Land 1". game-plan/BALANCE.md l.412: the land's gold factor is
// `1 + 0.25 x (land - 1)`, so 25 gold is 31.25 on land 2, 37.5 on land 3, 43.75 on land 4.
// Every other gold of the run's screens is drawn as a whole figure (the HUD, the Pause, the chest's summary, the
// results' lines).
//
// MEASURED on main c8fa7029, Dec 11, 2026, 6:50 PM MT (clock read) under Node, the computer's window, the first
// level of a land, no rank of Gold gain: land 2 "Gain 31.25 gold." (credited 31.25), land 3 "Gain 37.5 gold."
// (37.5), land 4 "Gain 43.75 gold." (43.75); with Gold gain at rank 5 on land 8 "Gain 68.75 gold." (credited
// 89.375: that half is row O3243's, not this file's).
//
// HELD: the card's figure is the whole gold under or over what its pick credits (which of the two is not held
// here; the lead's ruling on row O3201 says no page shows gold the settlement does not pay, STATED by the head of
// agent/floor_reader_7-goldfigures f0f496d9). With no Gold gain, so the doubt of row O3243 does not touch it.
// THE BED, BY THE TEST'S HAND, as in tests/app/gold-card-names-its-gold.test.ts of row O3243: every slot of the
// build filled at the rank cap, one hand put on the queue; the hand, its cards and the pick are the rules' and
// the screen's own. tests/ui/card-lines.test.ts of main holds the blank's number as the setting times the land's
// factor (31.25 on land 2): it would turn with a cure.
// NOT HELD HERE: the Gold gain (O3243); the Gold card of a mixed hand; the HUD's gold (O3201).
// No file of src is changed; no cure in this head.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { knownIds } from '../../src/app/save/account';
import { settingNumber, settingNumbers } from '../../src/data/index';
import { RELIC_IDS, WEAPON_IDS } from '../../src/sim/cards/pool';
import { levelName } from '../../src/ui/binders/g2/account';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { composed, makeCore, quietField, stepTo } from './helpers';

const GOLD_LINE = 'full_build_gold';
const GOLD_TEXT = 'run.card.fallback_gold_text';
/** A mark no figure holds, to cut the card's sentence at its blank. */
const BLANK = '\u0000';
const WHOLE = 1;

interface Hand { core: Core; said: string; position: number; land: number }

/** A hand of supplies alone, open and taking presses, on a level, for a knight who has bought nothing. */
function suppliesHand(window: string, level: string): Hand {
  const core = makeCore(window, undefined, quietField);
  core.rideAt(level, true);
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
  const open = core.state()!.run.overlay as unknown as { inputFrom: number; cards: { kind: string }[] };
  while (core.state()!.run.gateTick < open.inputFrom) core.step();
  const [head, tail] = words(GOLD_TEXT, { amount: BLANK }).split(BLANK) as [string, string];
  const texts = composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
  const said = texts.find((text) => text.startsWith(head) && text.endsWith(tail) && text.length > head.length + tail.length) ?? '';
  return { core, said, position: open.cards.findIndex((card) => card.kind === 'gold'), land: core.state()!.meta.level.land };
}

/** The gold the pick of the Gold card credits, read off the run's own tally. */
function credited(hand: Hand): number {
  const before = hand.core.state()!.gold.collected;
  expect(hand.core.act(`card:${hand.position}`)).toBe('input');
  hand.core.step();
  hand.core.step();
  return hand.core.state()!.gold.collected - before;
}

describe('a hand of supplies alone on every land: the Gold card names whole gold (BALANCE.md l.697: "Gold is in whole gold")', () => {
  const lands = [...knownIds().lands.entries()].map(([code, levels]) => levelName(code, levels[0]!));
  it('the bed: the lands of the data, the first with a whole figure and one past it with a broken one', () => {
    expect(lands.length).toBeGreaterThan(WHOLE);
    const raw = lands.map((level) => credited(suppliesHand(WINDOWS[0]!, level)));
    expect(raw[0]).toBe(settingNumber(GOLD_LINE));
    expect(raw.some((paid) => !Number.isInteger(paid))).toBe(true);
  });
  for (const window of WINDOWS) {
    for (const level of lands) {
      it(`${window}, ${level}: the card's figure is the whole gold under or over what its pick credits`, () => {
        const hand = suppliesHand(window, level);
        expect(hand.core.screen()).toEqual({ id: 'level_up', moment: 'hand_fallback_only' });
        expect(hand.position).toBeGreaterThanOrEqual(0);
        const paid = credited(hand);
        expect(paid).toBeCloseTo(settingNumber(GOLD_LINE) * (WHOLE + settingNumber('land_gold_step') * (hand.land - WHOLE)));
        expect([words(GOLD_TEXT, { amount: Math.floor(paid) }), words(GOLD_TEXT, { amount: Math.ceil(paid) })]).toContain(hand.said);
      });
    }
  }
});
