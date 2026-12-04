// The painter of a walled map's walls (kit/addenda/016-the-hold-under-the-strip.md, rule 6: "What a window
// shows past a wall is painted, never void ... A wall is drawn as deep as a window can show past its inner
// face"; game-plan/BALANCE-feel.md l.175: "The player always sees the stone parapet clearly and never sees
// empty void beyond the wall"; kit/02-SUBJECT.md l.21).
//
// WORKING: named by no code of the game. The lead's order of Dec 4, 2026, 1:06 AM MT: "nothing goes into the
// game, the pack or the register before my word on the sheet and the manager's word on the look". Its one
// caller is the dev page tests/world/floors/dev/walls.ts, which names it for a pack of its own.
//
// One wall of the scene's list (a solid of the look the scene names for a map wall: its middle, half its
// run in x2 or y2, half its depth in `size`) is laid here from its inner face outward:
//   1. the ground beyond the wall, one tile repeated on a grid that starts at the legal ground's own corner,
//      so that the four walls' tiles are one sheet of ground with no line where two walls meet;
//   2. the wall's run, one long picture along the face (the upper wall: its face, its walk and its
//      merlons, standing on the face line; a side wall and the lower wall: their tops alone, which hide no
//      floor and no body: the lead's ruling 2a of the same mail), fitted whole between the two corners;
//   3. at the foot, on the floor's side: the contact shade and a few of the kept floor's stones and flowers,
//      the same in every picture (a hash of the place along the wall; no clock, no random number);
//   4. the corner's own picture over the ends of the two runs, laid with the wall along x (the scene lays
//      the walls along y first and those along x over their ends).
// It reads the item and what it is handed and changes nothing; it keeps nothing between two pictures.
// A picture the pack does not hold is not laid: a wall with no run of its own yet shows the ground beyond.
import { mix32 } from '../../core/rng';
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import type { Bounds } from '../../sim/contract/types';
import { frameInfo } from '../index';
import { PART as FLOOR_PART } from './layout';
import { WALL_LOOK } from './look';

/** A wall by the edge of the legal ground it stands on (the names of Bounds). */
export type WallSide = 'x0' | 'x1' | 'y0' | 'y1';

/**
 * What the painter is handed beside the item. PICK until the scene says what it hands a wall's painter (the
 * lead's mail of Dec 4, 2026, 1:06 AM MT, point 4): which wall the item is, and the legal ground (the
 * state's own bounds), so that the corners' places are read and not guessed from a wall's ends.
 */
export interface WallHand {
  side(item: WorldItem): WallSide | null;
  ground(): Bounds | null;
}

/** The names of a part's frames a wall is laid from (assets-src/walls-la1/). */
export const WALL_FRAMES = {
  beyond: 'beyond',
  run: { x0: 'run_left', x1: 'run_right', y0: 'run_top', y1: 'run_low' },
  foot: { x0: 'foot_left', x1: 'foot_right', y0: 'foot_top', y1: 'foot_low' },
  /** The corners the wall along x lays over its two ends: at the lesser x, at the greater x. */
  corner: { y0: ['corner_ul', 'corner_ur'], y1: ['corner_ll', 'corner_lr'] },
} as const;

const WHITE = 0xffffff;

/** A tile's side on an axis: the tile's own where the ground is open, else the nearest that fits whole between the two edges. */
export function fitted(tile: number, lo: number | null, hi: number | null): number {
  if (lo === null || hi === null || !(hi > lo) || !(tile > 0)) return tile;
  return (hi - lo) / Math.max(1, Math.round((hi - lo) / tile));
}

/** The first whole step of `step` from `from` at or under `at`, as a count of steps. */
const stepsTo = (at: number, from: number, step: number): number => Math.floor((at - from) / step + 1e-9);

/** A share in [0, 1) from 8 bits of a hash. */
const share8 = (n: number, bit: number): number => ((n >>> bit) & 0xff) / 256;

export function wallPainter(part: string, hand: WallHand): WorldPainter {
  const name = (frame: string): string => `${part}/${frame}`;
  return (item: WorldItem, sink: WorldSink): void => {
    const side = hand.side(item);
    const b = hand.ground();
    if (side === null || b === null) return;
    const along = side === 'y0' || side === 'y1';
    // The wall's box, in L.
    const hx = along ? item.x2 : item.size;
    const hy = along ? item.size : item.y2;
    const left = item.x - hx, right = item.x + hx, top = item.y - hy, bottom = item.y + hy;

    // 1. The ground beyond.
    const tile = frameInfo(name(WALL_FRAMES.beyond));
    if (tile) {
      const tx = fitted(tile.wL, b.x0, b.x1);
      const ty = fitted(tile.hL, b.y0, b.y1);
      const ox = b.x0 ?? 0, oy = b.y0 ?? 0;
      for (let j = stepsTo(top, oy, ty); oy + j * ty < bottom - 1e-9; j++) {
        for (let i = stepsTo(left, ox, tx); ox + i * tx < right - 1e-9; i++) {
          sink.picture(name(WALL_FRAMES.beyond), ox + i * tx, oy + j * ty, tx, ty, 0, WHITE, 1, 0, 0);
        }
      }
    }

    // 2. The run, between the two corners where the ground is closed at both, else on the ground's own grid.
    const run = frameInfo(name(WALL_FRAMES.run[side]));
    const face = side === 'x0' ? b.x0 : side === 'x1' ? b.x1 : side === 'y0' ? b.y0 : b.y1;
    if (face === null) return;
    const lo = along ? b.x0 : b.y0;
    const hi = along ? b.x1 : b.y1;
    const from = along ? left : top;
    const to = along ? right : bottom;
    if (run) {
      const own = along ? run.wL : run.hL;
      const step = fitted(own, lo, hi);
      const o = lo ?? 0;
      const first = lo !== null ? 0 : stepsTo(from, o, step);
      for (let i = first; o + i * step < (hi ?? to) - 1e-9; i++) {
        const at = o + i * step;
        if (at + step <= from) continue;
        // The upper wall and the left one stand on the face line with their paint outward (up, left); the
        // lower and the right one lie outward of it (down, right).
        if (side === 'y0') sink.picture(name(WALL_FRAMES.run.y0), at, face, step, run.hL, 0, WHITE, 1, 0, 1);
        else if (side === 'y1') sink.picture(name(WALL_FRAMES.run.y1), at, face, step, run.hL, 0, WHITE, 1, 0, 0);
        else if (side === 'x0') sink.picture(name(WALL_FRAMES.run.x0), face, at, run.wL, step, 0, WHITE, 1, 1, 0);
        else sink.picture(name(WALL_FRAMES.run.x1), face, at, run.wL, step, 0, WHITE, 1, 0, 0);
      }
    }

    // 3. The foot, on the floor's side of the face: the shade, then the small things.
    const foot = frameInfo(name(WALL_FRAMES.foot[side]));
    const a = Math.max(from, lo ?? from);
    const z = Math.min(to, hi ?? to);
    if (foot) {
      const own = along ? foot.wL : foot.hL;
      for (let i = stepsTo(a, lo ?? 0, own); (lo ?? 0) + i * own < z - 1e-9; i++) {
        const at = (lo ?? 0) + i * own;
        if (side === 'y0') sink.picture(name(WALL_FRAMES.foot.y0), at, face, own, foot.hL, 0, WHITE, 1, 0, 0);
        else if (side === 'y1') sink.picture(name(WALL_FRAMES.foot.y1), at, face, own, foot.hL, 0, WHITE, 1, 0, 1);
        else if (side === 'x0') sink.picture(name(WALL_FRAMES.foot.x0), face, at, foot.wL, own, 0, WHITE, 1, 0, 0);
        else sink.picture(name(WALL_FRAMES.foot.x1), face, at, foot.wL, own, 0, WHITE, 1, 1, 0);
      }
    }
    if (run) {
      const t = WALL_LOOK.tuft;
      const salt = WALL_LOOK.seamSalt + (side === 'x0' ? 1 : side === 'x1' ? 2 : side === 'y0' ? 3 : 4);
      for (let c = stepsTo(a, 0, t.cellL); c * t.cellL < z; c++) {
        const h = mix32(mix32(c + Math.imul(salt, 0x9e3779b1)) ^ Math.imul(salt, 0x85ebca6b));
        if (share8(h, 0) >= t.share) continue;
        const frame = `${FLOOR_PART}/${t.frames[(h >>> 24) % t.frames.length]!}`;
        const f = frameInfo(frame);
        if (!f) continue;
        const at = (c + share8(h, 8)) * t.cellL;
        if (at < a + f.wL / 2 || at > z - f.wL / 2) continue;
        // Against the wall's foot: its middle a little into the field from the face line, so that a part of
        // it lies over the foot and breaks the straight line of the face.
        const inward = side === 'x0' || side === 'y0' ? 1 : -1;
        const out = share8(h, 16) * t.outL;
        const sx = (h & 1) === 0 ? f.wL : -f.wL;
        if (along) sink.picture(frame, at, face + inward * (out + f.hL * t.inShare), sx, f.hL, 0, WHITE, 1, 0.5, 0.5);
        else sink.picture(frame, face + inward * (out + f.wL * t.inShare), at, sx, f.hL, 0, WHITE, 1, 0.5, 0.5);
      }
    }

    // 4. The corners, over the ends of the two runs: laid with the wall along x.
    if (side === 'y0' || side === 'y1') {
      const pair = WALL_FRAMES.corner[side];
      const ends: readonly (number | null)[] = [b.x0, b.x1];
      for (let e = 0; e < 2; e++) {
        const x = ends[e];
        const f = frameInfo(name(pair[e]!));
        if (x === null || x === undefined || !f) continue;
        // The corner's own anchor (the pack's) lies on the legal ground's corner.
        sink.picture(name(pair[e]!), x, face, f.wL, f.hL, 0, WHITE, 1, f.ax, f.ay);
      }
    }
  };
}
