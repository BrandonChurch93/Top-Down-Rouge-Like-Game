// THE PARTS OF THE LEVEL UP MOMENT, FRAME BY FRAME (kit/addenda/037, rules 11 to 14 and the plan's points 7, 8
// and 9; the lead's ruling of Dec 6, 2026, 10:11 AM MT: "one schedule in src/app/hand-moment, every part's
// share on a frame from the one count ...; each drawer reads a share and no setting").
//
// WHAT IT IS. One pure function beside the player (./index.ts) and the stage (./stage.ts): told the moment a
// frame draws (`shown`) and how many cards the hand holds, it says where every other part of the moment
// stands on that frame. It draws nothing, reads no clock and no setting (every length is GIVEN, `PartsData`)
// and holds no box and no colour. The words LEVEL UP and the top strip's centre are the stage's.
//
// THE SHARES. Every share is a number from 0 to 1 that runs EVENLY by the steps (./index.ts, PICK P7): an
// easing is laid over it by who draws. Two kinds:
//   a share that STAYS   0 before its part begins, 1 from its end on (the figure's roll, a card's rise, the
//                        tools' light, a card's fall, the swap).
//   a share that RUNS    null before its part and null from its end: on those frames nothing of it is drawn.
//                        Through its part it goes from 0 on the part's first step to under 1 on its last (the
//                        ring, the XP bar's pulse, the sparks, a card's pulse, the icon's flight).
// A part's step 0 is the moment's: the hand's first step for the entrance, the press for the choice, the step
// the swap was made on.
//
// WHAT IT SAYS, moment by moment:
//   no hand        the field whole; no card, no tool; nothing runs.
//   the entrance   the field dims over `level_up_dim_s` to `level_up_field_light`; the ring runs for
//                  `level_up_ring_s`; the XP bar pulses for `level_up_xp_pulse_s`; from
//                  `level_up_sparks_from_s` the sparks live for `level_up_sparks_s`, never more than
//                  `level_up_sparks_most`, and the rays turn behind the words; the figure rolls from
//                  `level_up_number_roll_from_s` over `level_up_number_roll_s`; the first card begins at
//                  `level_up_cards_from_s`, each next one `level_up_card_gap_s` after, each rising for
//                  `level_up_card_rise_s`; the tools fade in from `level_up_tools_from_s` over
//                  `level_up_tools_fade_s`.
//   rest, settle   the field at its light; every card and the tools whole; the rays behind the words.
//   the choice     the chosen card pulses for `level_up_choice_pulse_s`; the others fall for
//                  `level_up_choice_fall_s`; the icon flies from `level_up_choice_fly_from_s` for
//                  `level_up_choice_fly_s`; the field's light returns from `level_up_choice_lift_from_s` over
//                  `level_up_choice_lift_s`.
//   a swap         a chain's pick or Skip plays the choice's cards with the field left dim (rule 13); `swap`
//                  says how far the swap has gone.
//   Reduce Motion  (rule 14) no ring, no sparks, no roll, no rise, no pulse of a card, no fall, no flight: the
//                  cards and the tools fade over `level_up_reduce_motion_fade_s`, the rays stand still, and on
//                  a choice the slot is lit.
//
// THE PICKS, each the reading easiest to undo, each a working pick:
//  P11. (the plan's point 7: "700 to 850: the tools fade in" and "800: input opens") the tools' fade is cut at
//       the gate: the entrance ends on the step the gate opens and the hand at rest has its tools whole, since
//       a tool can be pressed from that step.
//  P12. (rule 11: "the three cards rise into place", and no line says how a card not yet begun stands) a card
//       is unseen before its first step and whole in light from it; its rise says where it stands.
//  P13. (rule 12 names no end of the chosen card and of the tools) on a choice the chosen card stays whole
//       until the dim begins to lift and goes with it; the tools go with the cards that fall; a card that has
//       fallen is gone.
//  P14. (rule 11: "slow rays stand behind the heading"; rule 14: "the rays stand still"; the plan's point 7:
//       "80 to 780: sparks (40 at most) and slow rays behind the heading") the rays stand from the WORDS' first
//       step, `level_up_heading_from_s`, for as long as the words stand, moving and under Reduce Motion.
//       AMENDED Dec 6, 2026 (the lead's YES of 12:00 PM MT): kit/addenda/044 moves the sparks to the strike of
//       the words and moves the sparks alone, so the rays no longer take the sparks' first step.
//  P15. (rule 14: "the heading and the cards fade in over" the calm fade, and names no tools and no first
//       step; "on a choice the cards fade") under Reduce Motion the cards AND the tools fade in with the words
//       (./stage.ts, PICK P10) and all fade out together from the press; the dim comes and lifts as it does
//       moving; the XP bar's pulse stays, the "one soft gold pulse a level" of that rule. What Flashing
//       reduced or off makes of a pulse (a steady highlight) is the drawer's: no share changes by it.
//  P16. (rule 13: "the chosen card's moment plays without the dim lifting ... the new cards stand within
//       `level_up_chain_swap_s`") in a chain the chosen card's pulse, the others' fall and the flight run by
//       their own lengths from the swap's first step and are CUT at its last; the chosen card stays whole to
//       the swap's end and the tools stay. How the old cards of a Reroll or of a Banish's refill go, and how
//       new cards come, is the drawer's by `swap`: the old cards are said at rest.
//  P17. (rule 14: "nothing ... rolls"; rule 13: "the pill's count moves") outside a moving entrance the level's
//       figure stands rolled.
//  P18. (the plan's point 7 gives each part as two times "FROM THE TICK THE LEVEL IS GAINED", "540 to 800"; the
//       settings give a wait and a length) a part that begins after a wait begins on the step its wait makes
//       and ends on the step its wait and its length TOGETHER make, each turned into steps once: so the third
//       card rests on the step the gate opens, as the plan has it, and not a step later by two roundings. The
//       lengths the stage counts too (the calm fade, the dim's lift) are counted as the stage counts them, so
//       the cards fade with the words and the field's light returns with the strip's centre.
//
// THE PAINT KEEPS TIME (kit/addenda/044). Rule 1: "The rays behind the heading turn once in
// `level_up_rays_turn_s`, for as long as the hand stands. The schedule gives the turn as a share that goes
// round, from 0 to 1 and again; the painter draws against that share and reads no setting and no clock."
// Rule 2: "The newest pip breathes. One breath takes `level_up_pip_breath_s`; a share that goes round".
// Rule 3: the sparks' "share 0 is the strike, and they live `level_up_sparks_s`": the sparks' share is as it
// was, by the two settings the addendum sets anew. Rule 4: under Reduce Motion "the rays stand still" and the
// pip "does not breathe": neither share is given. Both go round by the moment's `since`, the page steps since
// the hand's first step (./index.ts, PICK P19), so no part begins them again.
//  P20. (rule 2 names "the newest pip" and not the frames it breathes on) the breath is given on every frame
//       on which a card stands, a card with any light, and Reduce Motion is off.
//  P21. (rule 4: "Flashing reduced or off: the pip stands steady, half way between low and high") that is the
//       drawer's, as PICK P15 has it of a pulse: no share changes by Flashing and this file is told nothing of it.
import { ticksOf } from '../../sim/contract/index';
import { shareOf } from './index';
import type { Moment } from './index';
import type { StageData } from './stage';

/** The lengths the parts move by, as the settings say them, over the stage's own. GIVEN: none is read here. */
export interface PartsData extends StageData {
  /** `level_up_field_light`: the share of its light the field keeps under the hand. */
  fieldLight: number;
  /** `level_up_dim_s`: how long the field takes to dim. */
  dimS: number;
  /** `level_up_ring_s`: how long the gold ring runs out from the knight. */
  ringS: number;
  /** `level_up_xp_pulse_s`: the one gold pulse of the XP bar. */
  xpPulseS: number;
  /** `level_up_sparks_from_s`: from the hand's first step to the sparks' first. */
  sparksFromS: number;
  /** `level_up_sparks_s`: how long the sparks last. */
  sparksS: number;
  /** `level_up_sparks_most`: the most sparks alive at once. */
  sparksMost: number;
  /** `level_up_number_roll_from_s`: from the hand's first step to the roll of the level's figure. */
  numberRollFromS: number;
  /** `level_up_number_roll_s`: how long the figure rolls. */
  numberRollS: number;
  /** `level_up_cards_from_s`: from the hand's first step to the first card's rise. */
  cardsFromS: number;
  /** `level_up_card_rise_s`: how long a card rises. */
  cardRiseS: number;
  /** `level_up_card_gap_s`: from one card's first step to the next card's. */
  cardGapS: number;
  /** `level_up_tools_from_s`: from the hand's first step to the tools' fade in. */
  toolsFromS: number;
  /** `level_up_tools_fade_s`: how long the tools fade in. */
  toolsFadeS: number;
  /** `level_up_choice_pulse_s`: the chosen card's pulse, from the press. */
  choicePulseS: number;
  /** `level_up_choice_fall_s`: how long the other cards fall away, from the press. */
  choiceFallS: number;
  /** `level_up_choice_fly_from_s`: from the press to the icon's flight. */
  choiceFlyFromS: number;
  /** `level_up_choice_fly_s`: how long the icon flies to its slot. */
  choiceFlyS: number;
  /** `level_up_rays_turn_s`: one whole turn of the rays behind the words (kit/addenda/044, rule 1). */
  raysTurnS: number;
  /** `level_up_pip_breath_s`: one breath of the newest pip, from low to high and back (kit/addenda/044, rule 2). */
  pipBreathS: number;
}

/** A card of the hand on a frame, by its visible position. */
export interface CardPart {
  /** Its light: 0 unseen, 1 whole. */
  light: number;
  /** The share of its rise that is done: 0 where it begins, 1 at rest. */
  rise: number;
  /** The chosen card's pulse, a share that RUNS; null where it does not pulse. */
  pulse: number | null;
  /** The share of its fall that is done: 0 at rest, 1 fallen away. */
  fall: number;
}

/** A frame of the moment, part by part. */
export interface Parts {
  /** The share of its light the field keeps: 1 whole, `level_up_field_light` under the hand. */
  field: number;
  /** The gold ring's run out from the knight, a share that RUNS: 0 at the knight, toward 1 at its end. */
  ring: number | null;
  /** The XP bar's one gold pulse, a share that RUNS. */
  xpPulse: number | null;
  /** The sparks: the share of their life that is gone (it RUNS) and the most alive at once; null where none are. */
  sparks: { share: number; most: number } | null;
  /** The rays behind the words: turning, standing still (Reduce Motion), or null where none stand. */
  rays: 'turning' | 'still' | null;
  /**
   * The rays' turn, a share that GOES ROUND: 0 up to under 1 once in `level_up_rays_turn_s`, then 0 again, by
   * the steps since the hand's first. On every frame where `rays` is 'turning'; null on every other.
   */
  raysTurn: number | null;
  /**
   * The newest pip's breath, a share that GOES ROUND once in `level_up_pip_breath_s`, counted as the rays'
   * turn is. On every frame where a card stands and Reduce Motion is off (PICK P20); null on every other.
   */
  pipBreath: number | null;
  /** The roll of the level's figure: 0 the figure before, 1 the new level's. */
  roll: number;
  /** The cards, in their visible order: the hand's in an entrance and at rest, the cards before it in a choice and a swap. */
  cards: CardPart[];
  /** The tools' light: 0 unseen, 1 whole. */
  tools: number;
  /** The flight of the chosen card's icon to its slot, a share that RUNS: 0 on the card, toward 1 at the slot. */
  flight: number | null;
  /** Reduce Motion's choice: the slot the chosen card fills is lit, with no flight. */
  slotLit: boolean;
  /** How far a swap has gone: 0 on its first step, toward 1 at its end; null outside a swap. */
  swap: number | null;
}

/** Shares: none and the whole. Units, not numbers of the game. */
const NONE = 0;
const WHOLE = 1;

/** The lengths of time among what is given, each by its setting's name. */
const LENGTHS = {
  dimS: 'level_up_dim_s',
  ringS: 'level_up_ring_s',
  xpPulseS: 'level_up_xp_pulse_s',
  sparksFromS: 'level_up_sparks_from_s',
  sparksS: 'level_up_sparks_s',
  numberRollFromS: 'level_up_number_roll_from_s',
  numberRollS: 'level_up_number_roll_s',
  cardsFromS: 'level_up_cards_from_s',
  cardRiseS: 'level_up_card_rise_s',
  cardGapS: 'level_up_card_gap_s',
  toolsFromS: 'level_up_tools_from_s',
  toolsFadeS: 'level_up_tools_fade_s',
  choicePulseS: 'level_up_choice_pulse_s',
  choiceFallS: 'level_up_choice_fall_s',
  choiceFlyFromS: 'level_up_choice_fly_from_s',
  choiceFlyS: 'level_up_choice_fly_s',
  raysTurnS: 'level_up_rays_turn_s',
  pipBreathS: 'level_up_pip_breath_s',
  headingFromS: 'level_up_heading_from_s',
  reduceMotionFadeS: 'level_up_reduce_motion_fade_s',
  choiceLiftFromS: 'level_up_choice_lift_from_s',
  choiceLiftS: 'level_up_choice_lift_s',
} as const;

/** What is given must be lengths, a share and a count: a fault says the setting by its name. */
function held(data: PartsData): void {
  for (const key of Object.keys(LENGTHS) as (keyof typeof LENGTHS)[]) {
    const seconds = data[key];
    if (!Number.isFinite(seconds) || seconds < NONE) throw new Error(`The Level Up moment's length ${LENGTHS[key]} is no length: ${seconds}`);
  }
  if (!(data.fieldLight >= NONE && data.fieldLight <= WHOLE)) throw new Error(`The Level Up moment's light level_up_field_light is no share: ${data.fieldLight}`);
  if (!Number.isFinite(data.sparksMost) || data.sparksMost < NONE) throw new Error(`The Level Up moment's count level_up_sparks_most is no count: ${data.sparksMost}`);
}

/** A part's steps: the step it begins on and how many it takes. */
interface Span { from: number; steps: number }
/** PICK P18: the first step by the wait, the end by the wait and the length together. */
function span(waitS: number, lengthS: number): Span {
  const from = ticksOf(waitS);
  return { from, steps: ticksOf(waitS + lengthS) - from };
}
/** A share that STAYS, over a span. */
const stays = (step: number, part: Span): number => shareOf(step, part.from, part.steps);

/** A share that RUNS: null before its part and from its end, else how far it has gone. */
const runs = (step: number, part: Span): number | null => (step < part.from || step >= part.from + part.steps ? null : shareOf(step, part.from, part.steps));

/**
 * A share that GOES ROUND: how far the count is into its period, 0 up to under 1, and 0 again on the period's
 * last step's next. A period of no step goes nowhere: a fault that says the setting by its name.
 */
function round(since: number, key: 'raysTurnS' | 'pipBreathS', data: PartsData): number {
  const period = ticksOf(data[key]);
  if (!(period > NONE)) throw new Error(`The Level Up moment's period ${LENGTHS[key]} is no period: ${data[key]}`);
  return (since % period) / period;
}

const RESTING: CardPart = { light: WHOLE, rise: WHOLE, pulse: null, fall: NONE };
const UNSEEN: CardPart = { light: NONE, rise: NONE, pulse: null, fall: NONE };
const cardsOf = (count: number, card: (position: number) => CardPart): CardPart[] => Array.from({ length: count }, (_, position) => card(position));

/**
 * The cards of a choice, or of a chain's pick or Skip, at a step from the press. `gone` is how far the chosen
 * card's own light has gone (PICK P13: with the dim's lift; PICK P16: none in a chain).
 */
function chosenCards(count: number, chosen: number | null, step: number, calm: boolean, gone: number, data: PartsData): CardPart[] {
  // PICK P15: under Reduce Motion every card fades together, with no pulse and no fall.
  if (calm) return cardsOf(count, () => ({ ...RESTING, light: WHOLE - shareOf(step, NONE, ticksOf(data.reduceMotionFadeS)) }));
  const fall = stays(step, span(NONE, data.choiceFallS));
  return cardsOf(count, (position) => (position === chosen
    ? { light: WHOLE - gone, rise: WHOLE, pulse: runs(step, span(NONE, data.choicePulseS)), fall: NONE }
    : { light: fall < WHOLE ? WHOLE : NONE, rise: WHOLE, pulse: null, fall }));
}

/**
 * The frame's parts, of the moment `shown` answers for that frame. `count` is how many cards the open hand
 * holds, GIVEN: it is read where the moment carries no cards (the entrance, the settle, the rest). Read anew
 * each frame: it keeps nothing, so Reduce Motion is taken as it stands (PICK P6 of ./index.ts).
 */
export function partsOf<C>(moment: Moment<C> | null, count: number, reduceMotion: boolean, data: PartsData): Parts {
  held(data);
  const parts = framed(moment, count, reduceMotion, data);
  if (moment === null) return parts;
  // kit/addenda/044, rules 1, 2 and 4: the two shares that go round, on the frames their things stand on.
  const stands = !reduceMotion && parts.cards.some((card) => card.light > NONE);
  return {
    ...parts,
    raysTurn: parts.rays === 'turning' ? round(moment.since, 'raysTurnS', data) : null,
    pipBreath: stands ? round(moment.since, 'pipBreathS', data) : null,
  };
}

/** The frame's parts with nothing that goes round: every part that counts by its own part's step. */
function framed<C>(moment: Moment<C> | null, count: number, reduceMotion: boolean, data: PartsData): Parts {
  // The whole share and none are given back as they are, so the field at rest is the setting itself.
  const dimmed = (share: number): number => (share >= WHOLE ? data.fieldLight : share <= NONE ? WHOLE : WHOLE - (WHOLE - data.fieldLight) * share);
  const standing = reduceMotion ? 'still' : 'turning';
  const none: Parts = { field: WHOLE, ring: null, xpPulse: null, sparks: null, rays: null, raysTurn: null, pipBreath: null, roll: WHOLE, cards: [], tools: NONE, flight: null, slotLit: false, swap: null };
  if (moment === null) return none;
  const rest: Parts = { ...none, field: data.fieldLight, rays: standing, cards: cardsOf(count, () => RESTING), tools: WHOLE };
  const flight = span(data.choiceFlyFromS, data.choiceFlyS);
  switch (moment.name) {
    case 'entrance': {
      const step = moment.step;
      const field = dimmed(stays(step, span(NONE, data.dimS)));
      const xpPulse = runs(step, span(NONE, data.xpPulseS));
      // PICK P14: the rays stand from the words' first step, moving and calm.
      const words = ticksOf(data.headingFromS);
      if (reduceMotion) {
        // PICK P15: the cards and the tools fade in with the words.
        const light = shareOf(step, words, ticksOf(data.reduceMotionFadeS));
        return { ...none, field, xpPulse, rays: step < words ? null : 'still', cards: cardsOf(count, () => ({ ...RESTING, light })), tools: light };
      }
      const sparks = span(data.sparksFromS, data.sparksS);
      const life = runs(step, sparks);
      return {
        ...none,
        field,
        ring: runs(step, span(NONE, data.ringS)),
        xpPulse,
        sparks: life === null ? null : { share: life, most: data.sparksMost },
        rays: step < words ? null : 'turning',
        roll: stays(step, span(data.numberRollFromS, data.numberRollS)),
        // PICK P12: unseen before its step, whole in light from it.
        cards: cardsOf(count, (position) => {
          const rise = span(data.cardsFromS + position * data.cardGapS, data.cardRiseS);
          return step < rise.from ? UNSEEN : { ...RESTING, rise: stays(step, rise) };
        }),
        tools: stays(step, span(data.toolsFromS, data.toolsFadeS)),
      };
    }
    case 'settle':
    case 'rest':
      return rest;
    case 'choice': {
      const step = moment.step;
      // As the stage counts the lift (./stage.ts), so the field's light returns with the strip's centre.
      const liftFrom = ticksOf(data.choiceLiftFromS);
      const lifted = shareOf(step, liftFrom, ticksOf(data.choiceLiftS));
      const flies = moment.chosen !== null && !reduceMotion;
      return {
        ...none,
        field: dimmed(WHOLE - lifted),
        // PICK P14: the rays go when the words are gone (./stage.ts, PICK P9: they go out over the wait before the lift).
        rays: step < liftFrom ? standing : null,
        cards: chosenCards(moment.cards.length, moment.chosen, step, reduceMotion, lifted, data),
        // PICK P13: the tools go with the cards that fall; PICK P15: with every card under Reduce Motion.
        tools: WHOLE - (reduceMotion ? shareOf(step, NONE, ticksOf(data.reduceMotionFadeS)) : stays(step, span(NONE, data.choiceFallS))),
        flight: flies ? runs(step, flight) : null,
        slotLit: moment.chosen !== null && reduceMotion,
      };
    }
    case 'swap': {
      const swap = shareOf(moment.step, NONE, moment.steps);
      const old = moment.cards.length;
      // PICK P16: a Reroll's and a refill's old cards are said at rest; how they go is the drawer's by `swap`.
      if (moment.by !== 'pick' && moment.by !== 'skip') return { ...rest, cards: cardsOf(old, () => RESTING), swap };
      const flies = moment.by === 'pick' && moment.chosen !== null;
      return {
        ...rest,
        cards: chosenCards(old, moment.chosen, moment.step, reduceMotion, NONE, data),
        flight: flies && !reduceMotion ? runs(moment.step, flight) : null,
        slotLit: flies && reduceMotion,
        swap,
      };
    }
  }
}
