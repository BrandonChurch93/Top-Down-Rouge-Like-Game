import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import type { FrameBook } from './index';

type Stamp = (name: string, u: number, v: number, width: number, height: number, angle: number,
  ax: number, ay: number, tint?: number, alpha?: number, halfWidth?: number, halfHeight?: number) => void;

// Normalized nostril openings and roots of the horns/crown on the cropped
// MU6 halt cuts. These are transparent overlays, not horse heads. Use a
// single source pose: the beast's own two landmarks supply all the motion.
const cuts = [
  { ax: 10 / 19, ay: 13 / 24, root: null },
  { ax: 14 / 23, ay: 36 / 55, root: [6 / 23, 14 / 55] },
  { ax: 25 / 34, ay: 37 / 56, root: [12 / 34, 16 / 56] },
] as const;
const pixelsPerL = 98.534446;

export function earnedFrost(sink: WorldSink & Pick<PictureSink, 'part'>, frames: FrameBook, part: string, key: string, rank: number,
  marks: readonly number[], stamp: Stamp): boolean {
  const cut = cuts[rank - 1];
  if (!cut) return false;
  const name = `mount-destrier/frost-${rank}-horse-halt-1`;
  const ice = frames(name), body = frames(`${part}/${key}`);
  if (!ice || !body || !(ice.wL > 0 && ice.hL > 0)) return false;
  const [brow, top, , , , , , , noseX, noseY] = marks;
  if (brow === undefined || top === undefined || noseX === undefined || noseY === undefined) return false;
  // The breath point is on the *front edge* of the 384px source.
  // Move it into this key's trimmed coordinates, then inset the hole
  // three reference pixels along the snout so the ice wraps its tip.
  const dx = (body.ax * body.wL + (noseX - 192) / 192) * pixelsPerL - brow;
  const dy = (body.ay * body.hL + (noseY - 320) / 192) * pixelsPerL - top;
  const span = Math.hypot(dx, dy);
  if (!(span > 3)) return false;
  const u = brow + dx * (1 - 3 / span), v = top + dy * (1 - 3 / span);
  let width = ice.wL * pixelsPerL, height = ice.hL * pixelsPerL;
  let angle = Math.atan2(dy, dx) - Math.PI / 4;
  if (cut.root) {
    // Seat the upper piece above and behind the eye. Follow the key's
    // pitch even on the rear; the caller applies the fall pivot only once.
    const pitch = Math.atan2(dy, dx) - Math.PI / 6;
    // MO15-1: the back of the brow sits under the weapon and antler
    // beam. Seat MU6 in the forward pocket, clear of both outer forks.
    const hart = part === 'ride-mount_ninth';
    if (hart && rank === 3 && sink.part && 'w' in ice && ice.w === 34 && 'h' in ice && ice.h === 56) {
      // The Hart's short jaw and tall rack don't share the horse's proportions.
      // Keep the icy comb on the forward slope of the brow, below the beam.
      const c = Math.cos(pitch), s = Math.sin(pitch);
      stamp(name, brow + 9*c + 4*s, top + 9*s - 4*c, 29, 52, pitch + .21,
        11/34, 12/56, 0xffffff, 1, 11*29/34, 9*52/56);
      // Hang the same teeth point-down under the jaw behind the muzzle.
      // The nostril remains on the breath line, not on the beard.
      stamp(name, u - 7*c - 4*s, v - 7*s + 4*c, 27, 60, Math.PI + pitch + .18,
        11/34, 12/56, 0xffffff, 1, 11*27/34, 9*60/56);
      stamp(name, u, v, 27, 45, pitch - .2, cut.ax, cut.ay, 0xffffff, 1, 9*27/34, 15*45/56);
      return true;
    }
    // MO2-2: the broad horn roots sit directly under the carried blade.
    // Seat the Winter Crown on the forward brow, clear of that overlap.
    const ox = part === 'ride-mount_aurochs' && rank === 3;
    const along = hart || ox ? 6 : -3, above = ox ? 9 : hart ? 5 : 7;
    const crownX = brow + along * Math.cos(pitch) + above * Math.sin(pitch);
    const crownY = top + along * Math.sin(pitch) - above * Math.cos(pitch);
    const sx = width * (cut.ax - cut.root[0]), sy = height * (cut.ay - cut.root[1]);
    const scale = Math.hypot(u - crownX, v - crownY) / Math.hypot(sx, sy);
    angle = Math.atan2(v - crownY, u - crownX) - Math.atan2(sy, sx);
    width *= scale;
    height *= scale;
  }
  stamp(name, u, v, width, height, angle, cut.ax, cut.ay);
  return true;
}
