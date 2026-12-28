import type { WorldItem, WorldSink } from '../contracts/world';
import { FALLEN_BLOCK } from './floors/look';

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
      sink.add('disc', it.x, it.y, (half + r) * scale, r * scale, axis, 0x100f17, 0.52 * scale);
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
  wood('box', 0, -0.12 * r, 2 * half, 1.47 * r, 0x493634);
  wood('box', 0, -0.63 * r, 1.92 * half, 0.17 * r, 0x92745a, 0.04);
  wood('box', -0.24 * half, -0.18 * r, 1.42 * half, 0.16 * r, BARK, -0.13);
  wood('box', 0.16 * half, 0.43 * r, 1.56 * half, 0.12 * r, 0x76513c, 0.09);
  wood('disc', 0.22 * half, -0.1 * r, 0.41 * r, 0.28 * r, BARK);
  wood('disc', 0.22 * half, -0.1 * r, 0.21 * r, 0.12 * r, 0x866449);
  for (const side of [-1, 1]) {
    const end = side * (half + 0.33 * r);
    wood('disc', end, 0, 0.51 * r, 0.78 * r, CUT);
    wood('disc', end, 0, 0.35 * r, 0.57 * r, 0x906141);
    wood('disc', end, 0, 0.24 * r, 0.42 * r, 0xc49865);
    wood('box', end, -0.32 * r, 0.93 * r, 0.12 * r, BARK, Math.PI / 2 + side * 0.22);
  }
  return true;
}
