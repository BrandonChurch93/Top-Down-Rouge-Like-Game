// A RAISED SOLID OF LAND 1 (a ridge, a pen), A WORKING LOOK FOR ONE SHEET (the lead's mail of Dec 5, 2026,
// 6:08 AM MT: "a raised solid (a ridge, a pen) is drawn as an item solid with the look word barrier and wears
// a flat pale grey stand-in. Its painted look is yours: a sheet first, from kept pieces and code, in the four
// windows at 100 percent on the palest and the darkest floor of land 1, your own list of faults first; no take
// without my word; for T48."). NOT IN THE GAME: no file of src/ names this one, it is in no register; the dev
// page block.ts alone calls it (tests/world/floors/dev/barrier-still.mjs makes its stills). NO TAKE: every picture is a kept piece of land 1's own pack.
//
// WHAT RAISES ONE IN LAND 1 (src/sim): the Battlement Gargoyle's fallen block, a round barrier
// (src/sim/boss/skylord.ts, `raiseBlock`), which has a look of its own (block-look.ts); and Castellan Vane's
// Pike Wall, two long barriers (src/sim/boss/lords/vane.ts l.69, `standProp` with `solid`; frame.ts l.485 to
// l.493, a capsule). THE PLAN for the long one (game-plan/ENEMIES-lords.md l.86 to l.90, V3): "short iron
// teeth ticking upward"; "stone seams part; tips break through; the row locks. Upright pikes block but do not
// hurt"; "Paint a separate pike row rising, standing and sinking; the safe gap has no pike silhouettes."
// The item tells the painter a place, a radius and a half spine and not who raised it (the scene's builder,
// T47: `x`, `y`, `size`, `x2`, `y2`), so ONE look answers for every long raised solid of the land.
//
// THE LOOK, by code from a kept piece: A PICKET AS DEEP AS THE SOLID. The sharpened stakes of the ring's wall
// (take 7 of the walls, `ring_stake_0..11` of land 1's pack, kept WORKING), each upright at its own size, their
// feet on a lattice of the screen that fills the solid's own footprint and no more: no foot stands outside the
// capsule the rules block by, whichever way its spine runs. Which stake a place wears is read from the solid's id and the place's count, so
// it never changes. Each stake over a small contact shade, the ring wall's own (look.ts, RING_WALL.shade);
// what stands lower on the screen is laid later. `iron`: the same pictures tinted by code toward a cold iron.
// It reads what it is handed and changes nothing; it keeps nothing between two pictures.
import type { WorldSink } from '../../../../src/contracts/world';
import { frameInfo } from '../../../../src/world/index';
import type { FrameInfo } from '../../../../src/world/index';
import { RING_WALL } from '../../../../src/world/floors/look';

/**
 * The look's own values (PICKS of this dev file; a build moves them into src/world/floors/look.ts):
 *  - `pitchShare`: the least step between two stakes of a row, in a stake's mean width (over 1: a gap between
 *    them, through which the row behind shows);
 *  - `rowsApartL`: rows across the solid lie at most this far apart, in L;
 *  - `iron`: the tint of the iron variant.
 */
export const RAISED = { pitchShare: 1.7, rowsApartL: 0.28, iron: 0x8e98ad } as const;

export type RaisedTint = 'wood' | 'iron';

const WHITE = 0xffffff;
const named = (i: number): string => `${RING_WALL.part}/${RING_WALL.frames.stake}${i}`;
/** A whole number from three, the same for the same three (a mix of the id and a place's two counts; no chance). */
function mix(a: number, b: number, c: number): number {
  let h = (Math.imul(a | 0, 0x9e3779b1) ^ Math.imul((b | 0) + 0x7f4a7c15, 0x85ebca6b) ^ Math.imul((c | 0) + 0x165667b1, 0xc2b2ae35)) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12;
  return h >>> 0;
}

/**
 * A long raised solid as a picket: `x`, `y` its middle, (`x2`, `y2`) its half spine, `r` its radius, `id` the
 * solid's; `tall` the share of its height each stake stands at. Gives how many stakes it laid.
 */
export function raisedRow(sink: WorldSink, id: number, x: number, y: number, x2: number, y2: number, r: number, tint: RaisedTint = 'wood', shade = true, tall = 1): number {
  const stakes: FrameInfo[] = [];
  let wide = 0, widest = 0;
  for (let i = 0; i < RING_WALL.stakes; i++) {
    const f = frameInfo(named(i));
    if (f === null) return 0;
    stakes.push(f);
    wide += f.wL / RING_WALL.stakes;
    // How far a stake's picture reaches to either side of its foot (its anchor is not its picture's middle).
    widest = Math.max(widest, f.wL * Math.max(f.ax, 1 - f.ax));
  }
  const half = Math.hypot(x2, y2);
  // The feet keep the widest stake's reach inside the solid's edge: no picture's side passes the solid's.
  const inR = Math.max(0, r - widest);
  // A LATTICE OF THE SCREEN, the same for every way a spine runs: rows across the screen, the feet of a row a
  // step apart, each row half a step on from the last (so a stake stands behind a gap); a foot is kept where
  // it stands inside the solid.
  const upY = Math.abs(y2) + inR, sideX = Math.abs(x2) + inR;
  const rows = 1 + Math.floor((upY + upY) / RAISED.rowsApartL);
  // The step is let out until the first and the last foot of a row stand on the solid's two ends: the picket
  // ends where the solid ends, so the way past it is as wide as the rules leave it.
  const along = Math.floor((sideX + sideX) / (wide * RAISED.pitchShare)) + 1;
  const pitch = along > 1 ? (sideX + sideX) / (along - 1) : 0;
  // The row nearest the solid's middle is the one that reaches its ends; its neighbours stand half a step on.
  const mid = Math.round((rows - 1) / 2);
  const feet: { x: number; y: number; f: FrameInfo; frame: string }[] = [];
  for (let j = 0; j < rows; j++) {
    // From the solid's own middle (so a foot on the solid's very edge is not lost to the place's rounding).
    const dy = rows === 1 ? 0 : -upY + ((upY + upY) * j) / (rows - 1);
    for (let i = 0; i < along; i++) {
      const dx = (i - (along - 1) / 2) * pitch + (pitch * (Math.abs(j - mid) % 2)) / 2;
      // How far the foot stands from the spine (the nearest place of the line between its two ends).
      const t = half > 0 ? Math.max(-1, Math.min(1, (dx * x2 + dy * y2) / (half * half))) : 0;
      if (Math.hypot(dx - t * x2, dy - t * y2) > inR) continue;
      const n = mix(id, j, i) % RING_WALL.stakes;
      feet.push({ x: x + dx, y: y + dy, f: stakes[n]!, frame: named(n) });
    }
  }
  feet.sort((a, b) => a.y - b.y || a.x - b.x);
  const sh = RING_WALL.shade;
  if (shade) for (const p of feet) sink.add('disc', p.x, p.y, wide * sh.wide, wide * sh.deep, 0, sh.colour, sh.alpha);
  const colour = tint === 'iron' ? RAISED.iron : WHITE;
  // `tall` under 1: a row that rises or sinks, each stake at that share of its height on its own foot (a squash,
  // as the ring's wall rises: src/world/floors/ring-wall.ts).
  for (const p of feet) sink.picture(p.frame, p.x, p.y, p.f.wL, p.f.hL * tall, 0, colour, 1, p.f.ax, p.f.ay);
  return feet.length;
}
