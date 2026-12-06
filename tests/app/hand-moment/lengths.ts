// THE LENGTHS HANDED TO THE PLAYER BY ITS TESTS. The player reads no setting: its lengths are GIVEN. So no
// length of the game is typed here either. The stand-in shapes are built of two lengths the data holds, in
// whole steps of the rules: the rules' own guard of the hand (`card_input_delay_s`) and, as a second length
// that is not the guard, the fade of the chest's calm frame (`chest_reduce_motion_fade_s`). They say nothing of
// how long the moment is: what the tests hold is how the player counts ANY lengths given. THE LAST SHAPE IS THE
// GAME'S OWN: the lengths of the thirty settings `level_up_*` of kit/addenda/037, as the moment's one reader
// gives them (src/app/hand-moment/data.ts), so every branch of the door is ridden on them too.
import { momentData } from '../../../src/app/hand-moment/data';
import { settingNumber } from '../../../src/data/index';
import { stepHz, ticksOf } from '../../../src/sim/contract/index';
import type { MomentData } from '../../../src/app/hand-moment/index';

/** The rules' guard, in steps and as the setting says it. */
export const GUARD_S = settingNumber('card_input_delay_s');
export const GUARD = ticksOf(GUARD_S);
/** A second length of the data, shorter than the guard. */
const OTHER = ticksOf(settingNumber('chest_reduce_motion_fade_s'));
const ONE_STEP = 1;
const NONE = 0;
/** Whole thousandths in a second: a unit of time, not a number of the game. */
const MS_PER_S = 1000;
/**
 * A whole count of steps as seconds: the whole thousandths that fit in it, so that the contract's `ticksOf`
 * (which rounds a length up to whole steps) gives the count back. A test below holds that it does.
 */
export const secondsOf = (steps: number): number => Math.floor((steps * MS_PER_S) / stepHz()) / MS_PER_S;

export interface Shape { word: string; data: MomentData; steps: Counts }
/** The steps of a shape, as the player must count them. */
export interface Counts { opens: number; calm: number; choice: number; swap: number; settle: number; guard: number }
const shape = (word: string, opens: number, calm: number, choice: number, swap: number, settle: number): Shape => ({
  word,
  steps: { opens, calm, choice, swap, settle, guard: GUARD },
  data: { inputOpensS: secondsOf(opens), reduceMotionInputOpensS: secondsOf(calm), choiceS: secondsOf(choice), chainSwapS: secondsOf(swap), chainInputOpensS: secondsOf(settle), guardS: GUARD_S },
});

/** The shapes the tests ride: every way a length can stand to the guard. */
export const SHAPES: Shape[] = [
  shape('each length longer than the guard', GUARD + GUARD + OTHER, GUARD + OTHER, OTHER + OTHER, OTHER, GUARD),
  shape('one step over the guard', GUARD + ONE_STEP, GUARD + ONE_STEP, OTHER, ONE_STEP, GUARD),
  shape('the guard itself', GUARD, GUARD, ONE_STEP, OTHER, GUARD - OTHER),
  shape('each length under the guard', OTHER, ONE_STEP, NONE, NONE, OTHER),
  shape('a calm entrance longer than the moving one', GUARD + OTHER, GUARD + GUARD, OTHER, OTHER + OTHER, NONE),
];

/** The steps of lengths given, by the contract's own `ticksOf`. */
export const countsOf = (data: MomentData): Counts => ({
  opens: ticksOf(data.inputOpensS), calm: ticksOf(data.reduceMotionInputOpensS), choice: ticksOf(data.choiceS),
  swap: ticksOf(data.chainSwapS), settle: ticksOf(data.chainInputOpensS), guard: ticksOf(data.guardS),
});

/** The game's own lengths, as the settings say them. */
const GAME = momentData();
SHAPES.push({ word: 'the lengths of the settings (kit/addenda/037)', data: GAME, steps: countsOf(GAME) });
