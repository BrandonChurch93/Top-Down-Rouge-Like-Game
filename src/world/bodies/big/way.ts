// THE WAY A BIG BODY GOES, AND THE LEAN THAT SELLS IT (row O2633 of work/OWED.md).
//
// THE PLAN (game-plan/ENEMIES-behaviours.md l.618): "Mirror the body for left ... A code tilt of up to
// `enemy_facing_tilt_deg` 8 degrees into travel can sell direction but never change the hurt shape."
// BEFORE this file a big body that walked or rode leaned by one share of that limit to the side it faced,
// whatever way it went: riding up the screen the Fox's boar held its head DOWN it (the floor reader's measure
// of Dec 10, 2026: on every leaning step of his ride for the upper gate). The mirror had already sold the side;
// the lean sold nothing more, and going up it said the wrong way.
// RULED by the lead (gp173, Dec 10, 2026, 2:14 PM MT): "you turn the lean of the big bodies by the upward or
// downward share of that way, never past the plans limit, the Fox first". So the lean is the walk's own share of
// the limit (./big.ts, BIG_SHARES.walkLean; ./elite.ts) times the share of the way that goes DOWN the screen,
// from 1 straight down through 0 on a level way to -1 straight up: the head dips where the body goes down,
// lifts where it goes up, and stands as painted where it goes level, where the mirror alone tells the side.
// The size of the lean is never above what it was, so no body's top stands higher than its law says (./top.ts).
//
// THE WORD: `moveAngle` of the item (the contract builder's head 9a05e252f6ce260de306e684aee7fe3e648a4138,
// src/contracts/world.ts: "the way the body moves on the ground this tick, in radians as `angle` is ... 0 to the
// right, a quarter turn down, not mirrored by `facing`; absent while the body stands"; written by the scene at
// the scene builder's head f0f09717e4cf76df1a84a5121887577da8f49dbb). It is read here by its name whether or
// not the contract under this file types it yet: on a tree whose scene writes none, every item says none.
// A BODY THAT SAYS NO WAY (RULED by the lead, gp176, Dec 10, 2026, 6:35 PM MT, on the painter's pick: "a body
// that moves and says no way leans as before, a body that stands is upright, a body that says a way leans by its
// share"): `leanAt`, below. So on a tree whose scene writes no way the big bodies walk and ride with the lean
// they had; where the scene writes it, a body that says none stands (the scene: none "while it stands").
// BEFORE this ruling a body that said no way did not lean (the head 72645b6b): the scene's question for the top a
// body rests under says none, and the health mark of an elite moved by it (`leanAt`: what was found).
import type { WorldItem } from '../../../contracts/world';

/** The way the item's body moves this tick, in radians as `angle` is; undefined where it says none (it stands). */
export function wayOf(item: WorldItem): number | undefined {
  // asked whether it is there, never whether it is nought: a move straight to the right is told as 0
  const way = (item as WorldItem & { readonly moveAngle?: number | undefined }).moveAngle;
  return typeof way === 'number' && Number.isFinite(way) ? way : undefined;
}

/**
 * The aim of the item's act, in radians as its way is (the item's `angle`, src/contracts/world.ts: "the aim of
 * the body's act ... not mirrored by `facing`. It stands in every state of an act"; "0 where the body has no act
 * or its way has no length": an aim straight to the right and no aim read the same, and both keep a strike's
 * share whole, `strikeShareOf`). Undefined where the item says no number.
 */
export function aimOf(item: WorldItem): number | undefined {
  return typeof item.angle === 'number' && Number.isFinite(item.angle) ? item.angle : undefined;
}

/**
 * The share of its walk's lean a body shows going the way `way`: the share of the way that goes down the
 * screen (the sine: 1 straight down, 0 level, -1 straight up); 0 where it goes no way. A pose's tilt above 0
 * turns the head of the picture down the screen on either side (the painters lay `tilt * facing`).
 */
export function leanOf(way: number | undefined): number {
  return way === undefined ? 0 : Math.sin(way);
}

/**
 * The share of its strike's forward tilt a body keeps going the way `way` (row O2604, its share by code, Dec 12,
 * 2026). A strike throws the body forward by the whole limit, which turns the head of the picture DOWN the
 * screen on either side: right for a blow that stands and for a lunge that goes level or down, and the wrong
 * way for a lunge that goes UP the screen (the Giant Hellhound's first leaps of his Pounce Chain), by more than
 * the walk ever said it (the head of this file).
 * PICK (the giants' painter's, by rule 24, on the ruling above and the plan's line): the WHOLE where the body
 * says no way and on a way that goes level or down; on a way that goes up, the share of the way that does not go
 * up: whole on a level way, none straight up. The head is never LIFTED by a strike, as a walk's is: the snap of
 * a blow stays a snap forward, and no body's top stands higher than before (./top.ts gives a giant's strike
 * both limits whole). To undo: 1.
 */
export function strikeShareOf(way: number | undefined): number {
  return way === undefined ? 1 : 1 + Math.min(0, Math.sin(way));
}

/**
 * The share of its walk's lean a body shows in a moment (the ruling at the head of this file): its way's own
 * where it says one (`leanOf`); NONE where it says no way and STANDS (a speed of 0 or under); and THE WHOLE
 * SHARE, the lean as it was before the way turned it, where it says no way and moves or says no speed (the
 * contract, src/contracts/world.ts, `speed`: "absent where the scene does not know it", which the painters of
 * this folder draw as a walk).
 * WHY THE LAST, beside a tree whose scene writes no way: the moment that says no way and no speed is the
 * scene's question for the top a body rests under (src/scenes/level/model.ts, restTopOf, REST_SPEEDS), over
 * which the health mark of an elite and the row of status marks stand. FOUND Dec 10, 2026, on clips of the
 * Ironclad Captain before and after the lean by the way: answered upright, that top was measured lower than
 * before the lean, so his mark stood lower over him and ROSE in the raised tell of his Heavy Cleave by what the
 * rest had lost. Answered with the walk at its whole lean the measure is what it was, and no way he walks draws
 * him over it: the size of a way's lean is never above the whole (tests/world/bodies/big/bar-against-lean.test.ts).
 * To undo: `leanOf(at.way)` alone.
 */
export function leanAt(at: { readonly way?: number | undefined; readonly speed?: number | undefined }): number {
  if (at.way !== undefined) return leanOf(at.way);
  return at.speed !== undefined && at.speed <= 0 ? 0 : 1;
}
