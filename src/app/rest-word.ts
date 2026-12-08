// THE PAGE'S WORD THAT THE STANDING SCREEN RESTS (the third thing of the world's door `tend(level, state,
// atRest)`, src/world/index.ts; pipeline/art/PACK.md l.260, "The screen at rest"; the lead's ruling of Dec 8,
// 2026, 2:35 AM MT, (2): "the sending waits until the screen stands at rest", and of 8:08 AM MT, (1): "THE
// PAGES WORD OF REST WAITS FOR THE BUTTONS TOO: when your page comes to call tend, atRest is true under the
// Level Up hand only when the cards AND the four buttons stand at their full strength").
//
// WHY THE PAGE SAYS IT. The sending of the last fight's sheets is one long picture, and the picture that stands
// on the glass through it is one drawn BEFORE it. The film of a screen is counted by the page, in the page's
// steps (the Level Up moment, src/app/hand-moment/; the Treasure show, src/app/chest-show/; the calm frame's
// fade), and the rules' state holds none of it: the door cannot read it, so the page says it.
//
// THE WORD, SCREEN BY SCREEN (`standsWhole`, a pure reading of the picture that is laid now):
//   a Level Up hand   its moment is at rest AND every part of it is at full strength as the one schedule says
//                     it (src/app/hand-moment/parts.ts): each card's light and rise whole, none falling, no
//                     swap and no flight, THE TOOLS' LIGHT WHOLE (Reroll, Hold, Banish and Skip are lit by that
//                     one share: src/ui/binders/hand-parts.ts), and the rules' gate is open. A tool the rules
//                     turn off (no charge, kit/addenda/037 point 5) stands at ITS full strength there: it is
//                     drawn off, not fading. On a core that counts no moment the hand is drawn at rest as laid
//                     (src/ui/binders/level_up.ts), and the rules' gate alone says it.
//   the Treasure show past the rules' `reveal`, with no show of the page's still running over it. The calm
//                     frame of Reduce Motion fades into its decision INSIDE the reveal (`Core.fading` is null
//                     on every step past it), so the reveal's end is past that fade too.
//   a prompt          at once (the same ruling: "a prompt at once").
//   NEVER             under the Pause (the door does no work of the stages there: its PICK in `tendStage`; a
//                     long picture under a Pause that stands is a stalled frame all the same,
//                     game-plan/BALANCE-feel.md l.412), nor under the lost controller's prompt, which is the
//                     page's own layer over the screen and takes the same press back.
//
// THE HAND WAITS ONE PICTURE MORE (`restNow`). MEASURED on the page's core (tests/app/rest-word.test.ts): the
// first picture the moment calls `rest` is the FIRST one laid with the tools whole; the picture before it holds
// them at a part of their light, the cards risen (the schedule cuts the tools' fade at the gate, its PICK P11).
// STATED by the sheets builder's strips (work/reports/sheets_builder.md of eb977212: "the three cards whole,
// BUT THE FOUR BUTTONS ... ARE STILL DIM in it and whole in the picture after"): said at that first picture, the
// word had the glass hold the picture before it. So under a hand the word is said only where the hand was laid
// whole in the picture before this one too: the cards and the buttons then STAND at full strength, drawn so
// once already.
// PICK (pipeline/art/PACK.md l.260 to l.268 names the hand "whose input has opened" and the ruling of 8:08 AM
// "full strength", neither a count of pictures): ONE picture. Undone by `before` always true.
// PICK (the ruling of 8:08 AM names the hand alone): the Treasure show and a prompt wait no picture more.
import type { State } from '../sim/contract/index';
import type { RunUiFacts } from '../ui/run-moments';

/** A share at its end, and one at its beginning (src/ui/hand-moment.ts, "Every share is 0 to 1"). */
const WHOLE = 1;
const NONE = 0;

/** What of the page the word reads beside the rules' state. */
export interface RestPage {
  /** The app's own facts of the run (`Core.ui`): the frame of the hand's moment, the Treasure show's, the lost controller. */
  ui: Pick<RunUiFacts, 'handMoment' | 'chestShow' | 'controllerLost'>;
}

/** The word of one picture: `whole` is handed to the next picture as its `before`. */
export interface RestNow {
  /** The standing screen is laid at its full strength in this picture. */
  whole: boolean;
  /** THE WORD: the screen stands at rest. */
  atRest: boolean;
}

/** The open hand is laid at full strength: every part of its moment, as the one schedule says them, and the rules' gate. */
function handWhole(state: State, page: RestPage): boolean {
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand' || state.run.gateTick < overlay.inputFrom) return false;
  const moment = page.ui.handMoment;
  // A core that counts no moment (absent): the hand is drawn at rest as laid, the gate alone says it.
  if (moment === undefined) return true;
  if (moment === null || moment.name !== 'rest') return false;
  const parts = moment.parts;
  return parts.tools >= WHOLE && parts.swap === null && parts.flight === null
    && parts.cards.every((card) => card.light >= WHOLE && card.rise >= WHOLE && card.fall <= NONE && card.pulse === null);
}

/** Whether the screen that stands over the field is laid at its full strength in this picture. Never under the Pause or the lost controller's prompt; false where no screen stands. */
export function standsWhole(state: State, page: RestPage): boolean {
  const overlay = state.run.overlay;
  if (overlay === null || state.run.pause !== null || page.ui.controllerLost) return false;
  if (overlay.kind === 'hand') return handWhole(state, page);
  if (overlay.kind === 'chest') return overlay.stage !== 'reveal' && (page.ui.chestShow ?? null) === null;
  return true;
}

/**
 * The word for this picture. `before`: the `whole` of the picture painted before this one (false where none
 * was, or where the field was not shown in it).
 */
export function restNow(state: State, page: RestPage, before: boolean): RestNow {
  const whole = standsWhole(state, page);
  const hand = state.run.overlay !== null && state.run.overlay.kind === 'hand';
  return { whole, atRest: whole && (!hand || before) };
}
