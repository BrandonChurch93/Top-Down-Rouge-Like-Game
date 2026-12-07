// THE BADGER'S HOOF-DUST: THE KICK (the plan, game-plan/boss-cards/LA1-borderland-keep.md l.93, Hold Still, Sees: "Through each
// throw's tell its nose and whiskers twitch toward the rider's hoofbeats, and a small ring of hoof-dust puffs under the horse
// with every stride. When the horse stops, the puffs stop and the Badger's ears swing about, hunting."; l.245: "Stopping is the
// one control no other boss asks for, it costs the rider his safety from helpers, and the hoof-dust shows him why it works";
// the mapper's row O1463).
// THE LOOK IS H, as the lead ruled it on the sheets and the films of the dev page (assets-src/fx-hoof/; Dec 7, 2026):
//   9:50 AM MT: "ONE take as you describe it (two or three small shapes of dry earth thrown back from a hoof, the dark outline of
//     the game, its angle; laid small and whole at the hind hooves early in the stride and gone quickly, one firm beat a stride)".
//   10:43 AM MT: "(a) H, YES ... (b) YES, the place stays under the marks as ruled; firm on bare earth and faint in a deep fill,
//     and the fault goes with it: nothing may hide a warning."
//   11:53 AM MT, on the film of H: "(1) THE GROWTH: YES to your pick, by code, the young piece grown toward the size of the opened
//     one over its three pictures, the root and the lower edge kept. (2) THE THREE KINDS: they stay as painted, a fifth apart in
//     size; a hoof is no stamp ... (3) ... it stands whole for seven pictures and goes out in two; ease the going over four
//     pictures inside the same twelve. (4) BUILD IT".
// THE PICTURE is a WORKING picture: the one take of assets-src/fx-hoof (RECIPE.md), kept by the lead as a working picture; Brandon
// has not seen it. The six frames are the pieces of `firm/` (the take's cut pieces, their outline grown by code to the breadth of
// the dark edge the bodies wear at the laid size: firm.py; no second take).
// WHAT THE PAINTER ASKS OF THE SCENE (a word PROPOSED, not in the scene of this tree: kit/REQUESTS.md; on a tree before it no item
// carries the look and the line answers nothing): for each stride of the knight's gallop (`strideFallsOn` below) that falls while a throw's tell of the
// Badger is on and the rules count no standing tick of the rider (src/sim/boss/bombardier-la1.ts, HoldStillOwn.still: "none while
// he rides (the hoof-dust puffs)"), one ring of the look `hoofDust`: `x`, `y` his ground place on the stride's tick, never moved
// after; `size` his radius; `facing` as his own item says it on that tick; `stateSince` the stride's tick; `t` the share gone of
// one stride of the gallop; `flags` 0. Listed under the danger marks and under the bodies, over the floor (as the Ogre's shuffle
// dust is listed). None from the tick the rules count him standing: what is on the ground then goes out by its own share.
// THE SETTINGS. Reduce motion (PICK: no ruling names the kick; it is the rule's own cue, l.245, small, and moves nowhere): the
// same lay; the item carries no bit of it and this painter reads none. Flashing reduced and off: the same lay
// (game-plan/GAME-PLAN-settings.md l.36 names pulses of light and bright flashes; this is paint, laid by no adding).
// No number of the game is typed here: the place and the share are the item's; the horse's length and his hind hoof are read from
// the knight's rig (../rider/rig.json, the knight's painter's own file, read and never written). What stands in HOOF_KICK is the
// LOOK alone, shares of the horse's length or of one stride, each a PICK of the ruled sheets and films. Nothing here reads a clock
// or a random number, and nothing reads the state: two strides differ by their own items alone.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import type { FrameBook } from './steel';
import { settingNumber } from '../../data/index';
import { riderPlan } from '../rider/index';
import RIG from '../rider/rig.json';

/** The word proposed to the scene for the ring of a stride's kick (kit/REQUESTS.md): typed here, not imported, since the scene builds on this folder. */
export const HOOF_DUST_LOOK = 'hoofDust';
/** The part of the kick's frames (assets-src/fx-hoof/part.json; the pack of the Badger's land). */
export const HOOF_PART = 'fx-hoof';

const WHITE = 0xffffff;
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
/** A share in [0, 1) of a whole number: the same for the same number, with no clock and no random number in it. */
const shareOf = (n: number, salt: number): number => { const v = (n * 0.6180339887498949 * (salt * 2 + 1) + salt * 0.137) % 1; return v < 0 ? v + 1 : v; };

/** THE LOOK of the kick, each a PICK of the ruled sheets and films (none a number of the game; the plan names no measure of the puff: card l.93). */
export const HOOF_KICK = {
  /** So many kicks the take holds; one is laid a stride, by the stride's own tick ("the three kinds: they stay as painted"). */
  kinds: 3,
  /** The FIRST kick's young piece, as it was cut from the take, is this share of the horse's length across; every piece is laid at that one scale, so each is as much larger as the take painted it. */
  wide: 0.42,
  /** The pack holds every piece this many times larger than it is laid (part.json, size.L), so that the young piece, grown toward the opened one, is never drawn larger than its file. */
  room: 1.5,
  /** The young piece until this share of the stride, grown evenly from its own size on the stride toward the opened piece's; the opened piece after it. */
  youngTo: 0.16,
  /** Whole until this share of the stride, thinned evenly to nothing by `goneBy` (at the gallop's rate: four pictures of the twelve; no pop at its end). */
  thinFrom: 0.32, goneBy: 0.52,
} as const;

const frameOf = (n: number, age: 'young' | 'late'): string => `${HOOF_PART}/kick-${n}-${age}`;
/** The six frames of the part, as the pack names them. */
export const HOOF_DUST_FRAMES: readonly string[] = Array.from({ length: HOOF_KICK.kinds }, (_, k) => [frameOf(k + 1, 'young'), frameOf(k + 1, 'late')]).flat();

/** The hind hoof on the ground, in L from the rider's place for a rider looking right: the one hind hoof the knight's rig marks (../rider/rig.json, fallPlay.hoof, the standing key). */
export function hindHoof(): readonly [number, number] {
  const h = (RIG.fallPlay.hoof as unknown as Record<string, number[]>)['halt-1']!;
  return [h[0]!, h[1]!];
}
/** The horse's length in L as his rig marks it: from the dock to the muzzle on the first key of his gallop. */
export function horseLong(): number {
  const first = RIG.states[RIG.gallop[0] as keyof typeof RIG.states] as unknown as { dock: number[]; muzzle: number[] };
  return first.muzzle[0]! - first.dock[0]!;
}
/**
 * THE STRIDE, said once for the scene and for the dev page (the scene builder's word of Dec 7, 2026, 12:31 PM MT: "ONE exported function of the rider's or of
 * yours that says a stride falls on this tick, so that the scene copies no formula"). PICK: the plan names a stride and no tick of it (card l.93: "with every
 * stride"). The knight's painter steps the gallop's painted keys by the world's tick at his plan's rate (../rider/index.ts, poseAt: the key of a tick is
 * floor(tick / the rules' ticks a second x gallopRate) of the gallop's keys, turning), and his rig says of each key whether a hoof touches the ground
 * (../rider/rig.json, states.<key>.touch): a stride FALLS on the tick the key turns from one that touches nothing to one that touches, once a turn of the keys.
 * It says nothing of whether he rides: no stride is BORN where the rules count him standing or his painter draws a halt; that is the scene's to hold.
 */
const gallopKeyOn = (tick: number): string => RIG.gallop[Math.floor((tick / settingNumber('sim_step_hz')) * riderPlan().gallopRate) % RIG.gallop.length]!;
const keyTouches = (key: string): boolean => (RIG.states as unknown as Record<string, { touch?: boolean }>)[key]?.touch === true;
/** Whether a stride of the gallop falls on `tick` (a whole tick of the rules, 1 or later). */
export function strideFallsOn(tick: number): boolean {
  return tick >= 1 && keyTouches(gallopKeyOn(tick)) && !keyTouches(gallopKeyOn(tick - 1));
}
/** One stride of the gallop in ticks: a whole turn of its painted keys at the knight's painter's rate. The life of a kick's item; `t` is the share of it gone. */
export function strideTicks(): number {
  return Math.max(1, Math.floor((RIG.gallop.length / riderPlan().gallopRate) * settingNumber('sim_step_hz')));
}
/** Which of the take's kicks the stride of a tick wears: 1 to `kinds`. */
export function hoofKind(tick: number): number {
  return 1 + Math.min(HOOF_KICK.kinds - 1, Math.floor(shareOf(tick, 5) * HOOF_KICK.kinds));
}

/** What is laid of one stride's kick: the frame, the place its anchor lies on, its breadth and height in L, the side it is thrown from, how much of it is left, the anchor. */
export type HoofKickLaid = { frame: string; x: number; y: number; w: number; h: number; side: 1 | -1; left: number; ax: number; ay: number };

/**
 * The kick of the stride that fell on `tick` at the place `x`, `y`, for a horse drawn looking `facing`, at the share `t` of the stride. Null: nothing is laid
 * (before the stride, from `goneBy` on, or where the pack holds no frame of it).
 * The take is painted for a horse riding to the right: the kick thrown back to the left, its root (where the hoof struck) at its lower right.
 */
export function hoofKickAt(book: FrameBook, x: number, y: number, facing: number, tick: number, t: number): HoofKickLaid | null {
  const K = HOOF_KICK;
  if (!(t >= 0) || t >= K.goneBy) return null;
  const n = hoofKind(tick);
  const young = book(frameOf(n, 'young')), late = book(frameOf(n, 'late'));
  if (!young || !late || !(young.wL > 0) || !(late.wL > 0)) return null;
  const side: 1 | -1 = facing < 0 ? -1 : 1, hind = hindHoof();
  const hx = x + side * hind[0], hy = y + hind[1];
  if (t < K.youngTo) {
    // THE GROWTH (11:53 AM, (1)): from its own size on the stride evenly toward the opened piece's, which it never reaches (the opened piece itself comes
    // then); across it is held by its root, which stays on the hoof; down the screen by its lower edge, which stays the line the take painted under the root
    const g = t / K.youngTo;
    const w = mix(young.wL, late.wL, g) / K.room, h = mix(young.hL, late.hL, g) / K.room;
    return { frame: frameOf(n, 'young'), x: hx, y: hy + ((1 - young.ay) * young.hL) / K.room, w, h, side, left: 1, ax: young.ax, ay: 1 };
  }
  // THE GOING (11:53 AM, (3)): whole, then thinned evenly to nothing
  const left = t <= K.thinFrom ? 1 : (K.goneBy - t) / (K.goneBy - K.thinFrom);
  return { frame: frameOf(n, 'late'), x: hx, y: hy, w: late.wL / K.room, h: late.hL / K.room, side, left, ax: late.ax, ay: late.ay };
}

/** The painter of one stride's kick: the ring of the look `hoofDust`. */
export function hoofDust(book: FrameBook): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0)) return;
    const k = hoofKickAt(book, item.x, item.y, item.facing, item.stateSince ?? 0, item.t);
    // mirrored for a horse drawn looking left: the breadth's sign turns the picture about its anchor
    if (k) sink.picture(k.frame, k.x, k.y, k.side * k.w, k.h, 0, WHITE, k.left, k.ax, k.ay);
  };
}
