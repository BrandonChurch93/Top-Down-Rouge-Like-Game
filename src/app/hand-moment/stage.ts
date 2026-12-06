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
// STAND-IN (RED FIRST): the answers below are empty of the rule. The build follows in the next rev.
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

export function stageOf<C>(_moment: Moment<C> | null, _reduceMotion: boolean, _data: StageData): Stage {
  return { words: { light: 1, fall: 0, scale: 1 }, centre: 1 };
}

export function dropOf(rest: Box, _stays: readonly Box[], top: number, _data: StageData): number {
  return rest.y + rest.h - top;
}

export function wordsBox(rest: Box, drop: number, _words: Words): Box {
  return { ...rest, y: rest.y - drop };
}
