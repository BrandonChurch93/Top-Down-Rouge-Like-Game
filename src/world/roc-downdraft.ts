import type { WorldPainter } from '../contracts/world';
import { settingNumber } from '../data/index';
import { footingOf, toRingWall, toSolid, type Ring } from '../sim/boss/role';
import type { State } from '../sim/contract/index';
import { passed } from '../sim/rider/stand';
import { frameInfo } from './sheets/pack';

const close = settingNumber('greatroc.gust_close_L');
const rider = settingNumber('rider_body_radius_L');
const spacing = .235;

// The lock checks only the central two lengths. A wing can still blow
// across the arena rim, a column or a ridge raised after the lock.
export function rocApproach(state: State, ring: Ring,
  cone: { x: number; y: number; dir: number; halfAngle: number; rOuter: number }): number[] {
  const ground = footingOf(state);
  const footing = { ...ground, solids: ground.solids.filter(s => !passed(s)) };
  const arena = { x: ring.x, y: ring.y, r: ring.r - rider };
  return Array.from({ length: 9 }, (_, i) => {
    const a = cone.dir + cone.halfAngle * (i - 4) * spacing;
    const reach = Math.min(cone.rOuter, toRingWall(arena, cone, a));
    return toSolid(footing, cone, Math.cos(a), Math.sin(a), 0, rider, reach);
  });
}

/** A harmless fan from the locked chest, not the tracking bearing to the rider.
 * The first-loop prelude shows the whole fan before the two takeoff strokes. */
export const rocDowndraft: WorldPainter = (item, sink) => {
  if (item.size <= 0 || item.arc <= 0) return;
  const beat = item.flags & 4096 ? 0 : item.t * 2;
  const pressure = 0.5 - 0.5 * Math.cos(beat * Math.PI * 2);
  const r = item.size;
  const tail = 'fx-steel/dust-1', head = 'fx-steel/dust-2';
  const painted = frameInfo(tail) && frameInfo(head);
  for (let i = -4; i <= 4; i++) {
    const angle = item.angle + item.arc * i * spacing;
    const limit = item.rocReach?.[4 + i] ?? r;
    const c = Math.cos(angle), s = Math.sin(angle);
    const margin = Math.sin(item.arc - Math.abs(angle - item.angle));
    for (let j = 0; j < 4; j++) {
      const u = ((j + beat + (i * i * 0.31 + i * 0.12) % 1) / 4) % 1;
      const d = r * (0.09 + 0.84 * u);
      const length = r * (0.035 + 0.024 * pressure);
      if (d + length > limit) continue;
      const width = Math.min((d - length) * margin, r * (0.008 + 0.012 * u));
      const x = item.x + d * c, y = item.y + d * s;
      // A narrow trailing streak and a grain at its leading tip read outward
      // even in a still frame, with no solid fill to hide other floor marks.
      if (painted) {
        // Centre the plumes on the stream rather than their ground anchors.
        sink.picture(tail, x, y, 2 * length, 2 * width, angle, 0xffdbad, .79, .5, .5);
        sink.picture(head, x + length * c * .39, y + length * s * .39,
          length * 1.18, width * 1.44, angle, 0xffffff, .98, .5, .5);
        continue;
      }
      sink.add('disc', x, y, length, width, angle, 0xb18150, 0.79);
      sink.add('disc', x + length * c * 0.39, y + length * s * 0.39,
        length * 0.59, width * 0.72, angle, 0xffe5ac, 0.98);
    }
  }
  // After the shockwave disappears, show the way out until the rider has
  // qualified. The ochre point sits on the old ring, not the stall radius.
  if (item.value !== 1) {
    const c = Math.cos(item.angle), s = Math.sin(item.angle);
    const reach = (item.x2 - item.x) * c + (item.y2 - item.y) * s;
    if (reach > 0 && reach < (item.rocReach?.[4] ?? r)) {
      const span = Math.min(.5, reach * .35);
      for (const side of [-1, 1]) {
        const turn = item.angle + side * item.arc;
        const x = item.x2 - span * .5 * Math.cos(turn), y = item.y2 - span * .5 * Math.sin(turn);
        sink.add('disc', x, y, span / 2, .075, turn, 0x714528, 1);
        sink.add('disc', x, y, span / 2, .044, turn, 0xffe5ac, 1);
      }
    }
    return;
  }
  // Once clear, two bright, folded vanes point back to the stall threshold.
  for (const side of [-1, 1]) {
    // A folded vane spans the three inner streams of this wing.
    if (item.rocReach && [1, 2, 3].some(i => item.rocReach![4 + side * i]! < close)) continue;
    const a = item.angle + side * item.arc * 0.46;
    const d = Math.min(close, r);
    for (const fold of [-1, 1]) {
      const tail = a + fold * item.arc * 0.17;
      const x = item.x + d * 0.81 * Math.cos(a), y = item.y + d * 0.81 * Math.sin(a);
      const dx = item.x + d * Math.cos(tail) - x, dy = item.y + d * Math.sin(tail) - y;
      const turn = Math.atan2(dy, dx), span = Math.hypot(dx, dy);
      sink.add('disc', x + dx / 2, y + dy / 2, span / 2, 0.075, turn, 0x714528, 1);
      sink.add('disc', x + dx / 2, y + dy / 2, span / 2, 0.044, turn, 0xfff4ce, 1);
    }
  }
};
