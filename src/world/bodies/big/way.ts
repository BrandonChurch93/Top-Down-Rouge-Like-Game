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
// PICK (a body that says no way): NO LEAN. A body that stands goes nowhere, and a lean would sell a way it does
// not go. So on a tree without the scene's word the big bodies walk and ride upright. To undo: `leanOf` answers
// 1 for no way, which is the lean as it was.
import type { WorldItem } from '../../../contracts/world';

/** The way the item's body moves this tick, in radians as `angle` is; undefined where it says none (it stands). */
export function wayOf(item: WorldItem): number | undefined {
  // asked whether it is there, never whether it is nought: a move straight to the right is told as 0
  const way = (item as WorldItem & { readonly moveAngle?: number | undefined }).moveAngle;
  return typeof way === 'number' && Number.isFinite(way) ? way : undefined;
}

/**
 * The share of its walk's lean a body shows going the way `way`: the share of the way that goes down the
 * screen (the sine: 1 straight down, 0 level, -1 straight up); 0 where it goes no way. A pose's tilt above 0
 * turns the head of the picture down the screen on either side (the painters lay `tilt * facing`).
 */
export function leanOf(way: number | undefined): number {
  return way === undefined ? 0 : Math.sin(way);
}
