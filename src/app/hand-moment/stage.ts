// THE WORDS AND THE TOP STRIP'S CENTRE THROUGH THE LEVEL UP MOMENT (kit/addenda/037, rules 7, 11, 12, 13 and 14;
// the lead's rule of Dec 6, 2026, 1:12 AM MT: "at no step of the moment do the words stand over a piece of the
// top strip that is above a quarter of its strength").
//
// WHAT IT IS. Pure functions beside the player (./index.ts): told the moment a frame draws (`shown`), they say
// how the words LEVEL UP stand on that frame and how much of its light the centre of the top strip keeps. They
// draw nothing, read no clock and no setting (every length is GIVEN, `StageData`), and hold no box: where a
// box is needed (how far the words fall) it is GIVEN by who lays the screen. No line of src/app/core.ts or
// src/ui/flow.ts is written here.
//
// WHAT IT SAYS, part by part (a part's step 0 is its first frame, as the player counts it):
//   no hand        no words; the centre whole.
//   the entrance   the centre thins evenly over `level_up_heading_from_s` and is gone on the step the words
//                  begin (PICK P8). Moving, the words then drop in over `level_up_heading_s`, whole in light,
//                  through the sizes of `level_up_heading_scales` (rule 11). Under Reduce Motion they stand at
//                  rest at their own size and fade in over `level_up_reduce_motion_fade_s` from that step
//                  (rule 14; PICK P10).
//   rest, a swap,  the words whole at rest; the centre gone (rule 13: "The heading and the dim stay").
//   the settle
//   the choice     the words go out evenly over `level_up_choice_lift_from_s`; the centre returns evenly over
//                  `level_up_choice_lift_s` from the step they are gone (rule 7: "returns as the dim lifts";
//                  PICK P9). In a chain no choice is drawn (the player answers a swap), so both stay.
// So on no frame do the words stand while the centre keeps any light: stricter than the rule's quarter, which
// has no name in the data (the lead's ruling of Dec 6, 2026, 6:26 AM MT: "no share typed").
//
// THE PICKS, each the reading easiest to undo, each a working pick that Brandon's letter may move:
//  P8.  (kit/addenda/037, rules 7 and 11; the lead, 1:12 AM MT) the centre is gone by the step the words begin,
//       and the words' fall begins under the lowest piece of the strip that stays over them (`dropOf`).
//  P9.  (rule 12 says "the dim lifts" and not where the words go) on a choice the words go first and the
//       centre returns after, so the two never cross.
//  P10. (rule 14: "the heading and the cards fade in over" the calm fade, and not from which step) under
//       Reduce Motion the centre goes over the same `level_up_heading_from_s` and the words' fade begins at
//       its end.
//  P7 of ./index.ts stands here too: every share runs evenly by the steps; an easing is laid over it by who
//  draws, and it must keep a share between none and the whole and a size between the least and the most of
//  the sizes given, or the words leave the room `dropOf` counted.
import { ticksOf } from '../../sim/contract/index';
import { shareOf } from './index';
import type { Moment } from './index';

/** The lengths the words and the strip's centre move by, in seconds, as the settings say them. GIVEN. */
export interface StageData {
  /** `level_up_heading_from_s`: from the hand's first step to the words' first. */
  headingFromS: number;
  /** `level_up_heading_s`: how long the words take to drop in. */
  headingS: number;
  /** `level_up_heading_scales`: the sizes the words pass through, the last their size at rest. */
  headingScales: readonly number[];
  /** `level_up_reduce_motion_fade_s`: the words' fade under Reduce Motion. */
  reduceMotionFadeS: number;
  /** `level_up_choice_lift_from_s`: from the press of a choice to the dim's lift. */
  choiceLiftFromS: number;
  /** `level_up_choice_lift_s`: how long the dim takes to lift. */
  choiceLiftS: number;
}

/** The words LEVEL UP on a frame. */
export interface Words {
  /** Their light: over 0, to 1 whole. */
  light: number;
  /** The share of their fall that is done: 0 at its start, 1 at rest. */
  fall: number;
  /** Their size, as a share of their size at rest. */
  scale: number;
}

/** A frame of the moment: the words, or null where none stand, and the light the strip's centre keeps (1 whole, 0 gone). */
export interface Stage {
  words: Words | null;
  centre: number;
}

/** A box of the screen, in the units of who lays it. */
export interface Box { x: number; y: number; w: number; h: number }

/** Shares: none and the whole. Units, not numbers of the game. */
const NONE = 0;
const WHOLE = 1;
/** Two halves make a whole: a unit. */
const HALVES = 2;

function stepsOf(seconds: number, what: string): number {
  if (!Number.isFinite(seconds) || seconds < NONE) throw new Error(`The Level Up moment's length ${what} is no length: ${seconds}`);
  return ticksOf(seconds);
}

function sizesOf(data: StageData): readonly number[] {
  const sizes = data.headingScales;
  if (sizes.length === NONE || sizes.some((size) => !Number.isFinite(size) || size <= NONE)) {
    throw new Error(`The Level Up moment's sizes level_up_heading_scales are no sizes: ${sizes.join(', ')}`);
  }
  return sizes;
}

/** The words' size at a share of their fall: through the sizes in their order, each leg an even share of the fall (PICK P7). */
function sizeAt(fall: number, sizes: readonly number[]): number {
  const last = sizes.length - WHOLE;
  if (fall >= WHOLE || last === NONE) return sizes[last]!;
  const along = Math.max(NONE, fall) * last;
  const leg = Math.min(Math.floor(along), last - WHOLE);
  const from = sizes[leg]!, to = sizes[leg + WHOLE]!;
  return from + (to - from) * (along - leg);
}

/**
 * The frame's words and the light of the strip's centre, of the moment `shown` answers for that frame. Read
 * anew each frame: it keeps nothing, so Reduce Motion is taken as it stands (PICK P6 of ./index.ts).
 */
export function stageOf<C>(moment: Moment<C> | null, reduceMotion: boolean, data: StageData): Stage {
  const sizes = sizesOf(data);
  const from = stepsOf(data.headingFromS, 'level_up_heading_from_s');
  const fall = stepsOf(data.headingS, 'level_up_heading_s');
  const fade = stepsOf(data.reduceMotionFadeS, 'level_up_reduce_motion_fade_s');
  const liftFrom = stepsOf(data.choiceLiftFromS, 'level_up_choice_lift_from_s');
  const lift = stepsOf(data.choiceLiftS, 'level_up_choice_lift_s');
  const own = sizes[sizes.length - WHOLE]!;
  const atRest: Words = { light: WHOLE, fall: WHOLE, scale: own };
  if (moment === null) return { words: null, centre: WHOLE };
  switch (moment.name) {
    case 'entrance': {
      // PICK P8: the centre is gone on the step the words begin, so no step shows both.
      const centre = WHOLE - shareOf(moment.step, NONE, from);
      if (moment.step < from) return { words: null, centre };
      if (reduceMotion) {
        // PICK P10: nothing flies and nothing scales; the fade begins as the centre's ends.
        const light = shareOf(moment.step, from, fade);
        return { words: light > NONE ? { light, fall: WHOLE, scale: own } : null, centre };
      }
      const done = shareOf(moment.step, from, fall);
      return { words: { light: WHOLE, fall: done, scale: sizeAt(done, sizes) }, centre };
    }
    case 'choice': {
      // PICK P9: the words go first, the centre returns after.
      const light = WHOLE - shareOf(moment.step, NONE, liftFrom);
      if (light > NONE) return { words: { light, fall: WHOLE, scale: own }, centre: NONE };
      return { words: null, centre: moment.step > liftFrom ? shareOf(moment.step, liftFrom, lift) : NONE };
    }
    case 'swap':
    case 'settle':
    case 'rest':
      return { words: atRest, centre: NONE };
  }
}

/** A box grown about its middle to a size. */
const grown = (rest: Box, size: number): Box => ({
  x: rest.x + rest.w / HALVES - (rest.w * size) / HALVES,
  y: rest.y + rest.h / HALVES - (rest.h * size) / HALVES,
  w: rest.w * size,
  h: rest.h * size,
});

/**
 * How far over their rest the words begin their fall, in the units of the boxes GIVEN: `rest` the words' box
 * at rest, `stays` the pieces of the top strip that never thin, `top` the window's top edge.
 * PICK P8 (kit/addenda/037, rule 11: the words "drop in at the top centre", and no line says from where; rule
 * 7: health, gold, kills and Pause "stay where they are"; the lead, 1:12 AM MT): the fall is the room there is
 * between the words at the largest of their sizes and the lowest piece that stays over them, or the window's
 * top where none does. So the whole fall lies under what stays, and where there is no room there is no fall.
 */
export function dropOf(rest: Box, stays: readonly Box[], top: number, data: StageData): number {
  const big = grown(rest, Math.max(...sizesOf(data)));
  let ceiling = top;
  for (const stay of stays) {
    const over = stay.x < big.x + big.w && big.x < stay.x + stay.w;
    const bottom = stay.y + stay.h;
    if (over && bottom <= big.y && bottom > ceiling) ceiling = bottom;
  }
  return Math.max(NONE, big.y - ceiling);
}

/** The words' box on a frame: their box at rest grown about its middle to their size and lifted by the drop still to go. */
export function wordsBox(rest: Box, drop: number, words: Words): Box {
  const box = grown(rest, words.scale);
  return { ...box, y: box.y - (WHOLE - words.fall) * drop };
}
