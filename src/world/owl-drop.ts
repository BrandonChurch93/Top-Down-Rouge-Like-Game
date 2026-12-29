import type { WorldItem, WorldSink } from '../contracts/world';
import { FALLEN_BLOCK } from './floors/look';
import { frameInfo } from './index';

const BARK = 0x211b1c;
const CUT = 0xd1ae7d;

/** LA2 S2. Before landing the scene supplies the hazard's half spine, then
 * the barrier's. Both point across the locked flight, never at the rider.
 * Return false to keep the ordinary painter for round drops and other rows. */
export function owlDrop(it: WorldItem, sink: WorldSink): boolean {
  if (it.kind !== 'solid' || it.look !== 'barrier') return false;
  const half = Math.hypot(it.x2, it.y2);
  const r = it.size;
  if (!(half > 0 && r > 0 && Number.isFinite(half + r))) return false;
  const foot = it.form === 'foot';
  const falling = it.state === 'falling';
  if (falling ? (!foot && it.form !== 'falling') : it.what !== 'block') return false;
  if (it.until !== undefined && sink.now !== undefined && sink.now >= it.until) return true;
  const t = Math.max(0, Math.min(1, it.t));
  const axis = Math.atan2(it.y2, it.x2);
  const fall = FALLEN_BLOCK.fall;
  if (foot) {
    // Under the blast, not a second outline of the damaging circle.
    if (it.brokenAt === undefined) {
      const scale = falling ? fall.shadowFrom + (1 - fall.shadowFrom) * t : 1;
      // An oval cuts the shoulders off both exits. Grow the same capsule
      // the rider must round, without double-darkening the end caps.
      const radius = r * scale, shade = 0.52 * scale;
      sink.add('box', it.x, it.y, 2 * half * scale, 2 * radius, axis, 0x100f17, shade);
      for (const side of [-1, 1]) {
        sink.add('half', it.x + side * it.x2 * scale, it.y + side * it.y2 * scale,
          radius, radius, side > 0 ? axis : axis + Math.PI, 0x100f17, shade);
      }
    }
    return true;
  }

  const up = falling ? fall.fromL * (1 - t * t) : 0;
  const turn = axis + (falling ? Math.PI * (1 - t) : 0);
  const c = Math.cos(turn), s = Math.sin(turn);
  const alpha = it.state === 'passing' ? 0.32 : 1;
  function wood(shape: 'disc' | 'box', x: number, y: number, w: number, h: number,
                colour: number, tilt = 0, opacity = alpha): void {
    sink.add(shape, it.x + x * c - y * s, it.y - up + x * s + y * c,
      w, h, turn + tilt, colour, opacity);
  }
  if (it.brokenAt !== undefined) {
    // The solid is gone. Only separated chips remain, not a blocking trunk.
    for (let i = -2; i <= 2; i++) {
      wood('box', i * half * 0.6, (i % 2) * r * 0.32, 0.42 * r, 0.18 * r,
        i % 2 ? CUT : BARK, i * 0.51, 0.68 * (1 - t));
    }
    return true;
  }
  // Dark bark right up to the round collision ends. Seams turn around
  // the knots; neither the grain nor the splits form a direction marker.
  wood('box', 0, 0, 2 * half, 2 * r, BARK);
  for (const side of [-1, 1]) wood('disc', side * half, 0, r, r, BARK);
  // Fit the Weald's painted deadfall inside the bark, leaving both
  // split ends visible even when the log lands across the ring edge.
  const trunk = 'props-la2/long';
  if (frameInfo(trunk)) {
    sink.picture(trunk, it.x, it.y - up, 2 * half + r, 1.7 * r, turn, 0xffffff, alpha, .5, .5);
  } else wood('box', 0, -0.12 * r, 2 * half, 1.47 * r, 0x493634);
  for (const side of [-1, 1]) {
    const end = side * (half + 0.33 * r);
    wood('disc', end, 0, 0.51 * r, 0.78 * r, CUT);
    wood('disc', end, 0, 0.35 * r, 0.57 * r, 0x906141);
    wood('disc', end, 0, 0.24 * r, 0.42 * r, 0xc49865);
    wood('box', end, -0.32 * r, 0.93 * r, 0.12 * r, BARK, Math.PI / 2 + side * 0.22);
  }
  return true;
}
