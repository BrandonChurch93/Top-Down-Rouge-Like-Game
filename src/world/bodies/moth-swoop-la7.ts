import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

function ease(v: number): number {
  const t = Math.max(0, Math.min(1, v));
  return t*t*(3-2*t);
}

// The primary 320x232 Moth's hooks end above the lower wing tip.
// Pivot there, not at the atlas foot, when the flight becomes a perch.
export function mothSwoop(item: WorldItem, sink: WorldSink, w: number, h: number, rot: number): PictureBend | undefined {
  const perch = item.state === 'perch' && (item.flags & FLAG.open);
  if (!perch && !(item.state === 'strike' && item.card === 'S1' && item.pose === 'air')) return;
  if (!w || !h || item.form !== 'boss' || item.deadAt !== undefined || item.pale !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion) ||
      sink.now === undefined || item.stateSince === undefined || item.until === undefined) return;
  const age = sink.now-item.stateSince, span = item.until-item.stateSince;
  if (age < 0 || age >= span) return;
  const flare = perch ? 1 : ease((age/span-.73)/.27);
  const fold = perch ? ease(age/ticksOf(.2)) : 0;
  const tuck = .55*(1-flare) + .38*fold;
  const turn = (1-flare)*Math.atan2(Math.sign(w)*Math.sin(item.angle), Math.sign(w)*Math.cos(item.angle)) - rot;
  const c = Math.cos(turn), s = Math.sin(turn);
  const points = [];
  for (const y of [0, 65, 118, 164, 187, 232]) {
    for (const x of [0, 60, 132, 205, 243, 270, 320]) {
      const wing = ease((205-x)/145);
      const antenna = ease((x-243)/77);
      const u = (x-243 - 22*tuck*wing)*w/320;
      const v = (y-187 + (118-y)*tuck*wing + 24*fold*antenna)*h/232;
      points.push({ u: x/320, v: y/232, du: (c*u-s*v)/w-(x-160)/320, dv: (s*u+c*v)/h-(y-232)/232 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 7, points } };
}
