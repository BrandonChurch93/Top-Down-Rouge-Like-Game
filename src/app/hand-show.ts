// THE LEVEL UP MOMENT'S PAINT, TOLD ITS FRAME (kit/addenda/037-level-up-is-a-moment.md, rule 11: "a gold ring
// runs out from the knight ..., drawn by the app over the field at the knight's place in the window, with no
// new door of the scene"; rule 17 and kit/addenda/044, rule 7: "the wiring ... (the apps builder)").
//
// The paint is the effects painter's (src/app/level-up-show.ts, `levelUpShow`): one function told each drawn
// picture, which fills four Containers. This file says WHAT IT IS TOLD: the window, the knight's box, the
// words' box as drawn, the newest pips' boxes, the player's word of Flashing, Reduce Motion, and the
// moment's shares as the app counts them. It works out no share and no time: the shares are the schedule's
// (src/app/hand-moment), the places are the composer's (src/ui/compose.ts `Composed.depths`, laid by the
// hand's binder, src/ui/binders/level_up.ts `layPaint`), and the words' size and fall are those they are
// DRAWN by (src/ui/binders/hand-parts.ts `wordsEased`), so that the painter's rays, which stand at the
// words' size at rest, are taken from the box as drawn by the size it was drawn at.
//
// PICKS, each the reading easiest to undo:
//  K1. (037, rule 11: "at the knight's place in the window", and no line gives a box) THE KNIGHT'S BOX is a
//      square one mount's length a side about the rider's place on the ground (game-plan/BALANCE-feel.md,
//      section 1: L is the mount's length, rump to muzzle), through the view as the edge markers read it
//      (src/ui/edge-marker.ts: "the view's rectangle fills the window"). No door of the scene is asked.
//  K2. (037, rule 9: "The app counts the moment in the steps of the page's loop"; a driven page counts none,
//      src/app/game.ts) WITH NO MOMENT COUNTED NOTHING IS PAINTED: no frame is told, and a still's hand
//      stands with no rays and no halo. A still of the hand at rest with its paint needs a door of the
//      schedule for the shares of a hand at rest, which is the cards and chests builder's to give.
// Pure: no Pixi, no page, no clock.
import type { State } from '../sim/contract/index';
import type { Composed } from '../ui/compose';
import { HAND_DEPTHS } from '../ui/hand-moment';
import type { HandMomentNow } from '../ui/hand-moment';
import { wordsEased } from '../ui/binders/hand-parts';
import { SIDEWAYS_PIP_INK } from '../ui/binders/level_up';
import type { Rect } from '../ui/window-rule';
import type { LevelUpShowFrame } from './level-up-show';

/** A rectangle's middle: half its side. */
const HALF = 2;

/** PICK K1: the knight's box in the window, one mount's length a side about the rider's place. */
export function knightBox(state: Pick<State, 'view' | 'rider'>, window: { widthPx: number; heightPx: number }): Rect {
  const { view, rider } = state;
  const acrossL = window.widthPx / view.w;
  const downL = window.heightPx / view.h;
  const x = (rider.pos.x - (view.x - view.w / HALF)) * acrossL;
  const y = (rider.pos.y - (view.y - view.h / HALF)) * downL;
  return { x: x - acrossL / HALF, y: y - downL / HALF, width: acrossL, height: downL };
}

export interface HandPaintTold {
  /** The screen as composed for this picture; null where none is. */
  composed: Composed | null;
  /** The run's state; null off a run. */
  state: State | null;
  /** The moment as the app counts it on this picture (`RunFacts.handMoment`); null or absent where none is counted. */
  moment: HandMomentNow | null | undefined;
  window: { widthPx: number; heightPx: number };
  /** The player's word of Flashing, as the app holds it. */
  flashing: string;
  reduceMotion: boolean;
}

/** The frame the paint is told for this picture; null where nothing of it is painted (no run, no moment counted, no screen). */
export function handShowFrame(told: HandPaintTold): LevelUpShowFrame | null {
  const { composed, state, moment } = told;
  if (composed === null || state === null || moment === null || moment === undefined) return null;
  const depths = composed.depths ?? [];
  const words = depths.find((d) => d.name === HAND_DEPTHS.words && d.to > d.at) ?? null;
  const rest = depths.find((d) => d.name === HAND_DEPTHS.rest) ?? null;
  const strike = depths.find((d) => d.name === HAND_DEPTHS.strike) ?? null;
  const peak = depths.find(d => d.name === HAND_DEPTHS.behindWords && d.from === d.to
    && d.rect.width > 0 && d.rect.height > 0)?.rect;
  const marks = depths.filter((d) => d.name === HAND_DEPTHS.pip && d.to > d.at);
  const pips = marks.map(d => d.rect);
  // The compositor already applied the row's dim, pulse and fade. A
  // missing or ambiguous picture must not light an empty place.
  const pipLight = depths.some(d => d.name === SIDEWAYS_PIP_INK) ? marks.map(d => {
    const item = composed.items[d.from];
    return d.to === d.from + 1 && item && item.kind !== 'text' && item.piece?.part === 'pips' ? item.alpha : 0;
  }) : undefined;
  const said = moment.stage.words;
  const drawn = said === null ? null : wordsEased(said);
  return {
    window: { width: told.window.widthPx, height: told.window.heightPx },
    knight: knightBox(state, told.window),
    // The words at rest and how far over it their fall begins (the binder's two marks): the sparks are struck from there.
    words: words === null || drawn === null ? null : { box: words.rect, light: drawn.light,
      ...(rest !== null && strike !== null ? { rest: rest.rect, drop: rest.rect.y - strike.rect.y } : {}),
      ...(peak ? { peak } : {}) },
    pip: pips[0] ?? null,
    pips,
    ...(pipLight?.some(a => a !== 1) ? { pipLight } : {}),
    flashing: told.flashing,
    reduceMotion: told.reduceMotion,
    moment: { parts: moment.parts, stage: { words: drawn } },
  };
}
