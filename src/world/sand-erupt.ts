import type { WorldItem, WorldSink } from '../contracts/world';
import type { Enemy } from '../sim/contract/index';

export const SAND_ERUPT = 'sand-erupt';

// Digging is still interruptible. Travel ends before the target returns:
// the first wind-up key marks only the seam, the second exposes the head.
export function sandBelow(e: Enemy): boolean {
  return !e.gone && e.form === 'regular' && e.body === 'enemy_la4_dune_wyrmling' &&
    (e.pose === 'under' || (!e.targetable && e.act?.state === 'tell' && e.act.card === 'Erupt, Burrower'));
}

export function sandErupt(e: Enemy, alpha: number) {
  const seam = e.pose !== 'under';
  const dx = e.pos.x - e.prev.x, dy = e.pos.y - e.prev.y;
  // Anchor the stationary ridge to the actual fissure, not the last
  // interpolated point of travel or the rider's current position.
  const dir = seam ? e.act?.dir : undefined;
  return {
    kind: 'warning' as const, look: SAND_ERUPT, form: '', id: e.id, size: e.radius,
    x: seam ? e.pos.x : e.prev.x + alpha * dx,
    y: seam ? e.pos.y : e.prev.y + alpha * dy,
    angle: dir ? Math.atan2(dir.y, dir.x) : Math.atan2(dy, dx),
    t: seam ? 1 : 0,
  };
}

/** A low wake on the floor, underneath the Erupt warning. No body shadow. */
export function paintSandErupt(it: WorldItem, sink: WorldSink): void {
  if (it.kind !== 'warning' || it.look !== SAND_ERUPT || !(it.size > 0)) return;
  const c = Math.cos(it.angle), s = Math.sin(it.angle);
  const r = it.size, seam = it.t === 1;
  for (let i = seam ? 0 : 3; i >= 0; i--) {
    const scale = r * (1 - i * .19);
    const back = i * .54 * r, side = i % 2 ? .1 * r : 0;
    const x = it.x - c * back - s * side, y = it.y - s * back + c * side;
    const a = (seam ? .78 : .48) * scale, b = (seam ? .44 : .85) * scale;
    sink.add('disc', x, y, a, b, it.angle, 0x69452e, .85);
    sink.add('disc', x, y - .08 * scale, a * .89, b * .81, it.angle, 0xcf995d, 1);
    sink.add('disc', x, y - .14 * scale, a * .57, b * .49, it.angle, 0xf0c988, .93);
  }
}
