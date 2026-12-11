// THE LIGHT BEHIND THE NEW WEAPON, BY CODE (G3, Dec 9, 2026; the look sample's line evolve_fuse_choice 147 of
// research/round7/compose/STAND-INS.md: "The light behind the new weapon's picture | every card, every shape |
// the picture's glow only | no kit piece: `KIT-REDRAW-ORDER.md`, `Art owed, not kit`"; the lead's order of
// Dec 9, 2026, 2:26 PM MT: "YOU are its painter ... The means are your pick (by code as the chest shows pillar,
// or a cut of the approved pictures own light by script through the kit builder); a working look under the
// guard").
//
// A WORKING LOOK, NOT APPROVED. What it is read from: the approved picture of the choice (references/drafts/
// round-6/clean/Rouge lite Game - Round 6 UI84-3_m1 - Clean - 852x1846.webp, the files' own `ref`): behind the
// new weapon a warm glow, pale at its middle and amber about it, and thin rays of unlike length that fade to
// nothing at their tips, the whole about as wide as the weapon's picture. The two colours are MEASURED on that
// picture (a mean of 3 by 3 px): its middle #fdf5b4, the amber beside it #db922d.
//
// PICKS (rule 24; each inside this piece):
//   1. BY CODE, of the layouts' own fills (one `radial-gradient` and thin `linear-gradient` boxes turned by
//      `rotate`, which src/ui/compose.ts already draws for the files' grounds and rules), not a cut of the
//      approved picture's light. Reason: in that picture the light lies under the lance and cannot be cut free
//      of it; the game's 22 pictures of what a change makes differ in shape, and a light by code fits each
//      picture's own box at every size of the text.
//   2. ITS MIDDLE IS THE MIDDLE OF THE PICTURE'S BOX. In the approved picture it stands behind the lance's
//      head; the game's pictures have no head in one place (a bell, a crown, an eagle, a ring of fire), so the
//      one place true of all is the middle.
//   3. NO RAY LEAVES THE ROOM THE FILE GIVES THE PICTURE: the holder's box less the margin the picture itself
//      keeps from the holder's nearest side. So no ray crosses its card's frame, at any shape or text size.
//   4. IT DOES NOT MOVE. The moment is a choice the rider reads; the approved picture is a still. (Reduce
//      motion has nothing to stop.)
// Pure: no canvas, no state. The binder of the choice lays it once for each card on show.
import type { LayoutElement } from './layouts';

/** The look of the light: shares of the shorter side of the picture's box, turns in degrees clockwise, colours as the layouts write them. */
export const CHANGE_LIGHT = {
  /** The glow: its side, and its fill from the middle out. */
  glow: { side: 1, fill: 'radial-gradient(closest-side,#fdf5b4f2,#eda634b3 26%,#db922d5c 58%,#db922d00)' },
  /** A ray's colour at the middle of the light and at its tip. */
  ray: { lit: '#ffe9a6d9', out: '#ffe9a600' },
  /**
   * The spokes, each a line through the middle: its turn, how far it reaches one way, the share of that reach
   * it has the other way (so the light is not the same on both sides of its middle), and how thick it is.
   */
  spokes: [
    { turn: 9, reach: 0.58, back: 0.72, thick: 0.014 },
    { turn: 24, reach: 0.4, back: 0.9, thick: 0.009 },
    { turn: 38, reach: 0.5, back: 0.64, thick: 0.012 },
    { turn: 55, reach: 0.37, back: 1, thick: 0.009 },
    { turn: 69, reach: 0.46, back: 0.78, thick: 0.01 },
    { turn: 86, reach: 0.6, back: 0.8, thick: 0.014 },
    { turn: 101, reach: 0.38, back: 0.88, thick: 0.009 },
    { turn: 116, reach: 0.5, back: 0.7, thick: 0.012 },
    { turn: 131, reach: 0.4, back: 0.95, thick: 0.009 },
    { turn: 147, reach: 0.54, back: 0.68, thick: 0.012 },
    { turn: 162, reach: 0.36, back: 0.9, thick: 0.009 },
    { turn: 174, reach: 0.44, back: 0.82, thick: 0.01 },
  ],
} as const;

/** The word a light's name ends with: `<picture's name> light`, its kids `... glow` and `... ray <n>`. */
export const LIGHT = 'light';
const HALF = 2;
const HALF_TURN = 180;
const PER_CENT = 100;
const [X, Y, W, H] = [0, 1, 2, 3] as const;

const isLight = (el: LayoutElement | undefined, of: LayoutElement): boolean => el !== undefined && el.name === `${of.name} ${LIGHT}`;

/**
 * How far a ray may reach from a point each way along a turn inside a room, [x0, y0, x1, y1]: the nearer of the
 * two ways, since a spoke is one box about its middle. Without a room, as far as it likes.
 */
function roomAlong(at: { x: number; y: number }, turn: number, room: readonly number[] | null): number {
  if (room === null) return Infinity;
  const a = (turn * Math.PI) / HALF_TURN, dx = Math.cos(a), dy = Math.sin(a);
  const way = (d: number, lo: number, hi: number, p: number): number => (d === 0 ? Infinity : Math.max((lo - p) / d, (hi - p) / d));
  const one = Math.min(way(dx, room[X]!, room[W]!, at.x), way(dy, room[Y]!, room[H]!, at.y));
  const other = Math.min(way(-dx, room[X]!, room[W]!, at.x), way(-dy, room[Y]!, room[H]!, at.y));
  return Math.max(0, Math.min(one, other));
}

/**
 * The light that lies behind a picture: a holder about the middle of the picture's box with a glow and the
 * rays, in the units and from the corner the picture's own box is told in. `holder`: the box of what holds the
 * picture, where it has one; the rays stay in it, less the margin the picture keeps from its nearest side.
 * Null for a picture with no box or no room.
 */
export function lightBehind(picture: LayoutElement, holder?: readonly number[]): LayoutElement | null {
  const box = picture.box;
  if (box === undefined) return null;
  const side = Math.min(box[W]!, box[H]!);
  if (!(side > 0)) return null;
  const at = { x: box[X]! + box[W]! / HALF, y: box[Y]! + box[H]! / HALF };
  let room: number[] | null = null;
  if (holder !== undefined) {
    const margin = Math.max(0, Math.min(box[X]!, box[Y]!, holder[W]! - box[X]! - box[W]!, holder[H]! - box[Y]! - box[H]!));
    room = [margin, margin, holder[W]! - margin, holder[H]! - margin];
  }
  const name = `${picture.name} ${LIGHT}`;
  const wide = side * CHANGE_LIGHT.glow.side;
  const reach = Math.max(wide / HALF, ...CHANGE_LIGHT.spokes.map((s) => s.reach * side));
  const kids: LayoutElement[] = [{ name: `${name} glow`, box: [reach - wide / HALF, reach - wide / HALF, wide, wide], fill: CHANGE_LIGHT.glow.fill }];
  CHANGE_LIGHT.spokes.forEach((spoke, i) => {
    const far = Math.min(spoke.reach * side, roomAlong(at, spoke.turn, room));
    const thick = spoke.thick * side;
    if (!(far > 0)) return;
    // The spoke's box is as long as twice its longer ray; its shorter ray begins where the fill says.
    const from = ((1 - spoke.back) * PER_CENT) / HALF;
    kids.push({
      name: `${name} ray ${i + 1}`,
      box: [reach - far, reach - thick / HALF, far * HALF, thick],
      fill: `linear-gradient(90deg,${CHANGE_LIGHT.ray.out} ${from}%,${CHANGE_LIGHT.ray.lit} ${PER_CENT / HALF}%,${CHANGE_LIGHT.ray.out})`,
      rotate: spoke.turn,
    });
  });
  return { name, box: [at.x - reach, at.y - reach, reach * HALF, reach * HALF], children: kids };
}

/**
 * Every picture on show under an element gets its light, laid just before it among its holder's kids, so the
 * light is drawn under the picture and over what its holder drew before. A picture that already has its light
 * keeps it (laying twice is harmless). `lit` tells which pictures are lit (all, where none is told): a card
 * shown as the file composed it still shows the mount's cue, which has no light. Tells how many lights it laid.
 */
export function layLights(holder: LayoutElement, lit: (picture: LayoutElement) => boolean = () => true): number {
  if (holder.hidden === true) return 0;
  const all = holder.children ?? [];
  let laid = 0;
  for (let i = 0; i < all.length; i += 1) {
    const el = all[i]!;
    if (el.hidden === true) continue;
    if (el.picture !== undefined && lit(el) && !isLight(all[i - 1], el)) {
      const light = lightBehind(el, holder.box);
      if (light !== null) { all.splice(i, 0, light); i += 1; laid += 1; }
    }
    laid += layLights(el, lit);
  }
  return laid;
}
