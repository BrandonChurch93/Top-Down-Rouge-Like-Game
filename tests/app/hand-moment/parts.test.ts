// THE PARTS OF THE LEVEL UP MOMENT, FRAME BY FRAME (kit/addenda/037, rules 11 to 14; RED FIRST; the lead's row
// of Dec 6, 2026, 9:58 AM MT: 19 of the 30 settings were named by no file of the game).
//
// HOW IT IS HELD. No length and no share is typed: the lengths are the settings', read by the moment's one
// reader (src/app/hand-moment/data.ts), and each expectation is counted from them in the steps of the
// contract's `ticksOf`: the step a part begins on, the step before it, its last step and the step after. Each
// is held twice: on the game's own lengths and on the same lengths doubled, so no length is baked into the
// schedule. What the game's own lengths must be to each other for the moment to hold is the last block.
import { describe, expect, it, vi } from 'vitest';
import { momentData, partsData, stageData } from '../../../src/app/hand-moment/data';
import type { Cause, Moment } from '../../../src/app/hand-moment/index';
import { partsOf } from '../../../src/app/hand-moment/parts';
import type { CardPart, Parts, PartsData } from '../../../src/app/hand-moment/parts';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { READS_MOMENT_DATA_MS } from './patience';

vi.setConfig({ testTimeout: READS_MOMENT_DATA_MS });

/** Shares and counts: none, the whole, one step. Units, not numbers of the game. */
const NONE = 0;
const WHOLE = 1;
const ONE_STEP = 1;
/** Twice: a unit. */
const TWICE = 2;
/** A card as the tests give it: the player never reads one. */
type Card = string;
/** The hand of the plan, and the short hands of a nearly full build (B5: "For two cards, close the gap"). */
const HAND: readonly Card[] = ['first', 'second', 'third'];
const HANDS: readonly (readonly Card[])[] = [HAND, HAND.slice(NONE, TWICE), HAND.slice(NONE, WHOLE)];

/** The game's own lengths with every length of time doubled: the shares and the most of the sparks stay. */
function doubled(data: PartsData): PartsData {
  const twice = Object.fromEntries(Object.entries(data).map(([key, value]) => [key, key.endsWith('S') && typeof value === 'number' ? value * TWICE : value]));
  return twice as unknown as PartsData;
}
const SHAPES: readonly { word: string; data: PartsData }[] = [
  { word: 'the game\'s own lengths', data: partsData() },
  { word: 'the same lengths doubled', data: doubled(partsData()) },
];

/** A time of the data in steps. A part that begins after a wait: the step it begins on and the steps it takes (PICK P18). */
const steps = (seconds: number): number => ticksOf(seconds);
const span = (waitS: number, lengthS: number): { from: number; length: number } => ({ from: steps(waitS), length: steps(waitS + lengthS) - steps(waitS) });
const riseOf = (d: PartsData, position: number): { from: number; length: number } => span(d.cardsFromS + position * d.cardGapS, d.cardRiseS);
const ends = (part: { from: number; length: number }): number => part.from + part.length;
/** The steps a whole part is drawn through: past every part's end. */
const long = (d: PartsData): number => Math.max(
  steps(d.dimS), steps(d.ringS), steps(d.xpPulseS), ends(span(d.sparksFromS, d.sparksS)), ends(span(d.numberRollFromS, d.numberRollS)),
  ends(riseOf(d, HAND.length - WHOLE)), ends(span(d.toolsFromS, d.toolsFadeS)), steps(d.headingFromS) + steps(d.reduceMotionFadeS),
  ends(span(d.choiceFlyFromS, d.choiceFlyS)), steps(d.choiceLiftFromS) + steps(d.choiceLiftS), steps(d.choicePulseS), steps(d.choiceFallS),
) + ONE_STEP;

const entrance = (step: number, d: PartsData): Moment<Card> => ({ name: 'entrance', step, steps: long(d) });
const choice = (step: number, d: PartsData, chosen: number | null, cards = HAND): Moment<Card> => ({ name: 'choice', step, steps: long(d), cards, by: chosen === null ? 'skip' : 'pick', chosen });
const swap = (step: number, d: PartsData, by: Cause, chosen: number | null): Moment<Card> => ({ name: 'swap', step, steps: long(d), cards: HAND, by, chosen });
const at = (moment: Moment<Card> | null, d: PartsData, calm = false, cards = HAND.length): Parts => partsOf(moment, cards, calm, d);
/** A card at rest: whole in light, risen, with no pulse and no fall. */
const RESTING: CardPart = { light: WHOLE, rise: WHOLE, pulse: null, fall: NONE };
const UNSEEN: CardPart = { light: NONE, rise: NONE, pulse: null, fall: NONE };

/** A part that runs from a step for a length is null before it, a share under the whole through it, and null from its end. */
function runs(read: (step: number) => number | null, from: number, length: number): void {
  if (from > NONE) expect(read(from - ONE_STEP)).toBeNull();
  expect(read(from)).toBe(NONE);
  const last = read(from + length - ONE_STEP);
  expect(last).not.toBeNull();
  expect(last!).toBeLessThan(WHOLE);
  if (length > ONE_STEP) expect(last!).toBeGreaterThan(NONE);
  expect(read(from + length)).toBeNull();
}
/** A share that goes from none to the whole from a step over a length, and never back. */
function fills(read: (step: number) => number, from: number, length: number, d: PartsData): void {
  expect(read(from)).toBe(NONE);
  expect(read(from + length - ONE_STEP)).toBeLessThan(WHOLE);
  expect(read(from + length)).toBe(WHOLE);
  for (let step = ONE_STEP; step < long(d); step += ONE_STEP) expect(read(step)).toBeGreaterThanOrEqual(read(step - ONE_STEP));
}

describe('the reader of the parts', () => {
  it('gives each length by its setting of kit/addenda/037, over the stage\'s own', () => {
    expect(partsData()).toEqual({
      ...stageData(),
      fieldLight: settingNumber('level_up_field_light'),
      dimS: settingNumber('level_up_dim_s'),
      ringS: settingNumber('level_up_ring_s'),
      xpPulseS: settingNumber('level_up_xp_pulse_s'),
      sparksFromS: settingNumber('level_up_sparks_from_s'),
      sparksS: settingNumber('level_up_sparks_s'),
      sparksMost: settingNumber('level_up_sparks_most'),
      numberRollFromS: settingNumber('level_up_number_roll_from_s'),
      numberRollS: settingNumber('level_up_number_roll_s'),
      cardsFromS: settingNumber('level_up_cards_from_s'),
      cardRiseS: settingNumber('level_up_card_rise_s'),
      cardGapS: settingNumber('level_up_card_gap_s'),
      toolsFromS: settingNumber('level_up_tools_from_s'),
      toolsFadeS: settingNumber('level_up_tools_fade_s'),
      choicePulseS: settingNumber('level_up_choice_pulse_s'),
      choiceFallS: settingNumber('level_up_choice_fall_s'),
      choiceFlyFromS: settingNumber('level_up_choice_fly_from_s'),
      choiceFlyS: settingNumber('level_up_choice_fly_s'),
    });
    expect(partsData()).not.toBe(partsData());
  });
});

describe.each(SHAPES)('the parts of the moment on $word', ({ data: d }) => {
  it('says nothing of a ride with no hand: the field whole, no card, no tool, nothing running', () => {
    expect(at(null, d)).toEqual({ field: WHOLE, ring: null, xpPulse: null, sparks: null, rays: null, roll: WHOLE, cards: [], tools: NONE, flight: null, slotLit: false, swap: null });
  });

  it('dims the field from the hand\'s first step to the light the setting leaves it, and no further', () => {
    const light = (step: number): number => at(entrance(step, d), d).field;
    expect(light(NONE)).toBe(WHOLE);
    expect(light(steps(d.dimS) - ONE_STEP)).toBeGreaterThan(d.fieldLight);
    for (let step = steps(d.dimS); step < long(d); step += ONE_STEP) expect(light(step)).toBe(d.fieldLight);
    for (let step = ONE_STEP; step < long(d); step += ONE_STEP) expect(light(step)).toBeLessThanOrEqual(light(step - ONE_STEP));
    // Under Reduce Motion the dim comes the same: it is no scale, flight, roll or spark (rule 14).
    for (let step = NONE; step < long(d); step += ONE_STEP) expect(at(entrance(step, d), d, true).field).toBe(light(step));
  });

  it('runs the ring and the XP bar\'s pulse from the first step for their lengths, once', () => {
    runs((step) => at(entrance(step, d), d).ring, NONE, steps(d.ringS));
    runs((step) => at(entrance(step, d), d).xpPulse, NONE, steps(d.xpPulseS));
  });

  it('lights the sparks for their life, never more than the setting\'s most, with the rays turning from their first step', () => {
    const { from, length: life } = span(d.sparksFromS, d.sparksS);
    runs((step) => at(entrance(step, d), d).sparks?.share ?? null, from, life);
    for (let step = from; step < from + life; step += ONE_STEP) expect(at(entrance(step, d), d).sparks!.most).toBe(d.sparksMost);
    for (let step = NONE; step < long(d); step += ONE_STEP) expect(at(entrance(step, d), d).rays).toBe(step < from ? null : 'turning');
  });

  it('rolls the level\'s figure from its step over its length', () => {
    const roll = span(d.numberRollFromS, d.numberRollS);
    fills((step) => at(entrance(step, d), d).roll, roll.from, roll.length, d);
  });

  it.each(HANDS)('raises the cards one after another by the gap, each unseen before its step and whole in light from it: %j', (...hand) => {
    for (const [position] of hand.entries()) {
      const { from: begins, length: rise } = riseOf(d, position);
      const card = (step: number): CardPart => at(entrance(step, d), d, false, hand.length).cards[position]!;
      expect(at(entrance(begins, d), d, false, hand.length).cards.length).toBe(hand.length);
      expect(card(begins - ONE_STEP)).toEqual(UNSEEN);
      expect(card(begins)).toEqual({ ...RESTING, rise: NONE });
      fills((step) => card(step).rise, begins, rise, d);
      expect(card(begins + rise)).toEqual(RESTING);
    }
  });

  it('fades the tools in from their step over their length', () => {
    const tools = span(d.toolsFromS, d.toolsFadeS);
    fills((step) => at(entrance(step, d), d).tools, tools.from, tools.length, d);
  });

  it('flies, lights and swaps nothing in an entrance', () => {
    for (let step = NONE; step < long(d); step += ONE_STEP) {
      const parts = at(entrance(step, d), d);
      expect([parts.flight, parts.slotLit, parts.swap]).toEqual([null, false, null]);
      for (const card of parts.cards) expect([card.pulse, card.fall]).toEqual([null, NONE]);
    }
  });

  it('under Reduce Motion scales, flies, rolls and sparks nothing: the cards and the tools fade in with the words, the rays stand still', () => {
    const from = steps(d.headingFromS), fade = steps(d.reduceMotionFadeS);
    for (let step = NONE; step < long(d); step += ONE_STEP) {
      const parts = at(entrance(step, d), d, true);
      expect([parts.ring, parts.sparks, parts.roll, parts.flight]).toEqual([null, null, WHOLE, null]);
      expect(parts.rays).toBe(step < from ? null : 'still');
      for (const card of parts.cards) expect([card.rise, card.pulse, card.fall, card.light]).toEqual([WHOLE, null, NONE, parts.tools]);
    }
    fills((step) => at(entrance(step, d), d, true).tools, from, fade, d);
    // The one soft gold pulse of a level stays (rule 14: "In every form the light is one soft gold pulse a level").
    runs((step) => at(entrance(step, d), d, true).xpPulse, NONE, steps(d.xpPulseS));
  });

  it.each([{ name: 'rest' as const }, { name: 'settle' as const, step: NONE, steps: WHOLE }])('holds the hand at rest in $name, moving and under Reduce Motion', (moment) => {
    for (const calm of [false, true]) {
      for (const hand of HANDS) {
        expect(at(moment, d, calm, hand.length)).toEqual({
          field: d.fieldLight, ring: null, xpPulse: null, sparks: null, rays: calm ? 'still' : 'turning', roll: WHOLE,
          cards: hand.map(() => RESTING), tools: WHOLE, flight: null, slotLit: false, swap: null,
        });
      }
    }
  });

  it.each(HAND.map((_, position) => position))('on a choice pulses the chosen card %i, drops the others and flies its icon', (chosen) => {
    const card = (step: number, position: number): CardPart => at(choice(step, d, chosen), d).cards[position]!;
    runs((step) => card(step, chosen).pulse, NONE, steps(d.choicePulseS));
    const flight = span(d.choiceFlyFromS, d.choiceFlyS);
    runs((step) => at(choice(step, d, chosen), d).flight, flight.from, flight.length);
    for (const [position] of HAND.entries()) {
      if (position === chosen) continue;
      fills((step) => card(step, position).fall, NONE, steps(d.choiceFallS), d);
      for (let step = NONE; step < long(d); step += ONE_STEP) {
        expect(card(step, position).pulse).toBeNull();
        // A card that has fallen away is gone.
        expect(card(step, position).light).toBe(step < steps(d.choiceFallS) ? WHOLE : NONE);
      }
    }
    for (let step = NONE; step < long(d); step += ONE_STEP) {
      expect(card(step, chosen).fall).toBe(NONE);
      expect(at(choice(step, d, chosen), d).slotLit).toBe(false);
    }
  });

  it('on a choice lifts the dim from its step over its length, the chosen card and the rays going as the setting says', () => {
    const from = steps(d.choiceLiftFromS), lift = steps(d.choiceLiftS);
    const parts = (step: number): Parts => at(choice(step, d, NONE), d);
    for (let step = NONE; step <= from; step += ONE_STEP) expect(parts(step).field).toBe(d.fieldLight);
    expect(parts(from + lift - ONE_STEP).field).toBeLessThan(WHOLE);
    for (let step = from + lift; step < long(d); step += ONE_STEP) expect(parts(step).field).toBe(WHOLE);
    for (let step = ONE_STEP; step < long(d); step += ONE_STEP) {
      expect(parts(step).field).toBeGreaterThanOrEqual(parts(step - ONE_STEP).field);
      // The rays stand behind the words: they go when the words are gone (./stage.ts, PICK P9).
      expect(parts(step).rays).toBe(step < from ? 'turning' : null);
      expect(parts(step).roll).toBe(WHOLE);
    }
    // The chosen card stays whole until the dim lifts and goes with it; the tools go with the cards that fall.
    expect(parts(from).cards[NONE]!.light).toBe(WHOLE);
    expect(parts(from + lift).cards[NONE]!.light).toBe(NONE);
    expect(parts(NONE).tools).toBe(WHOLE);
    expect(parts(steps(d.choiceFallS)).tools).toBe(NONE);
  });

  it('on a Skip drops every card and flies nothing (./index.ts, PICK P1)', () => {
    for (let step = NONE; step < long(d); step += ONE_STEP) {
      const parts = at(choice(step, d, null), d);
      expect(parts.flight).toBeNull();
      expect(parts.slotLit).toBe(false);
      for (const card of parts.cards) expect([card.pulse, card.fall > NONE || step === NONE]).toEqual([null, true]);
    }
  });

  it('on a choice under Reduce Motion fades the cards and lights the slot, with no pulse, no fall and no flight', () => {
    const fade = steps(d.reduceMotionFadeS);
    for (let step = NONE; step < long(d); step += ONE_STEP) {
      const parts = at(choice(step, d, WHOLE), d, true);
      expect([parts.flight, parts.slotLit]).toEqual([null, true]);
      for (const card of parts.cards) expect([card.pulse, card.fall, card.rise, card.light]).toEqual([null, NONE, WHOLE, parts.tools]);
      expect(at(choice(step, d, null), d, true).slotLit).toBe(false);
    }
    expect(at(choice(NONE, d, WHOLE), d, true).tools).toBe(WHOLE);
    expect(at(choice(fade - ONE_STEP, d, WHOLE), d, true).tools).toBeGreaterThan(NONE);
    expect(at(choice(fade, d, WHOLE), d, true).tools).toBe(NONE);
  });

  it('in a chain plays the chosen card\'s moment without the dim lifting, the swap running evenly', () => {
    const chosen = HAND.length - WHOLE;
    for (let step = NONE; step < long(d); step += ONE_STEP) {
      const parts = at(swap(step, d, 'pick', chosen), d);
      const alone = at(choice(step, d, chosen), d);
      expect(parts.field).toBe(d.fieldLight);
      expect(parts.rays).toBe('turning');
      expect(parts.tools).toBe(WHOLE);
      expect(parts.swap).toBe(step / long(d));
      expect(parts.flight).toBe(alone.flight);
      expect(parts.cards.map((card) => [card.pulse, card.fall])).toEqual(alone.cards.map((card) => [card.pulse, card.fall]));
      // No dim lifts in a chain, so the chosen card stays whole to the swap's end.
      expect(parts.cards[chosen]!.light).toBe(WHOLE);
    }
  });

  it.each(['reroll', 'confirm'] as const)('in the swap of a %s holds the old cards at rest: how they go is the drawer\'s, by the swap\'s share', (by) => {
    for (const calm of [false, true]) {
      for (let step = NONE; step < long(d); step += ONE_STEP) {
        const parts = at(swap(step, d, by, by === 'confirm' ? NONE : null), d, calm);
        expect(parts).toEqual({
          field: d.fieldLight, ring: null, xpPulse: null, sparks: null, rays: calm ? 'still' : 'turning', roll: WHOLE,
          cards: HAND.map(() => RESTING), tools: WHOLE, flight: null, slotLit: false, swap: step / long(d),
        });
      }
    }
  });

  it('refuses a length that is none and a light that is no share', () => {
    expect(() => at({ name: 'rest' }, { ...d, dimS: -d.dimS })).toThrow(/level_up_dim_s/);
    expect(() => at({ name: 'rest' }, { ...d, cardGapS: Number.NaN })).toThrow(/level_up_card_gap_s/);
    expect(() => at({ name: 'rest' }, { ...d, fieldLight: WHOLE + d.fieldLight })).toThrow(/level_up_field_light/);
    expect(() => at({ name: 'rest' }, { ...d, sparksMost: -d.sparksMost })).toThrow(/level_up_sparks_most/);
  });
});

describe('the lengths of the game, as the parts need them', () => {
  const d = partsData(), moment = momentData();
  const gate = steps(moment.inputOpensS);

  it('has the field dimmed, the ring run, the pulse given, the sparks out and the figure rolled by the step the gate opens', () => {
    for (const end of [steps(d.dimS), steps(d.ringS), steps(d.xpPulseS), ends(span(d.sparksFromS, d.sparksS)), ends(span(d.numberRollFromS, d.numberRollS))]) {
      expect(end).toBeLessThanOrEqual(gate);
    }
  });

  it('has the last of the plan\'s three cards at rest on the step the gate opens, not after it (PICK P18)', () => {
    expect(ends(riseOf(d, HAND.length - WHOLE))).toBeLessThanOrEqual(gate);
  });

  it('has the cards and the tools whole under Reduce Motion by the step its gate opens', () => {
    expect(steps(d.headingFromS) + steps(d.reduceMotionFadeS)).toBeLessThanOrEqual(steps(moment.reduceMotionInputOpensS));
  });

  it('ends the chosen card\'s pulse, the others\' fall and the icon\'s flight by the step the ride goes on', () => {
    for (const end of [steps(d.choicePulseS), steps(d.choiceFallS), ends(span(d.choiceFlyFromS, d.choiceFlyS))]) {
      expect(end).toBeLessThanOrEqual(steps(moment.choiceS));
    }
  });

  it('leaves the field some of its light and takes some: the share is between none and the whole', () => {
    expect(d.fieldLight).toBeGreaterThan(NONE);
    expect(d.fieldLight).toBeLessThan(WHOLE);
  });
});
