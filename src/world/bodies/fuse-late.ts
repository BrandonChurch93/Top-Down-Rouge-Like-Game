import type { WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { eliteVolleyBend } from './elite-volley';

export function fuseLate(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number): void {
  const { look, stateSince, until } = item, { now } = sink;
  const caps = look === 'enemy_la7_cap_blight_toadstool';
  const standing = key === (caps ? 'field-la7/' : 'field-la8/') + look;
  if ((!caps && look !== 'enemy_la8_votive_censer') || (!standing && !key.endsWith('/' + look + '_tell')) ||
      item.kind !== 'enemy' || item.form !== 'elite' || item.card !== 'Deep Fuse, elite Sapper' ||
      item.state !== 'tell' || item.deadAt !== undefined || item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      !w || !(h > 0) || stateSince === undefined || until === undefined || now === undefined ||
      !(until > stateSince && now >= stateSince + .82*(until - stateSince) && now < until)) return;

  const p = item.flags & FLAG.reduceMotion ? 1 : 1 - (until - now)/(.18*(until - stateSince));
  const bend = eliteVolleyBend(item, sink, key, x, y, w, h, rot);
  const c = Math.cos(rot), s = Math.sin(rot);
  // Coordinates on the painted cuts, from bottom centre. Follow each row
  // separately: the Censer's lower collar moves less than its lid.
  function pin(u: number, v: number) {
    const k = bend ? Math.max(0, Math.min(1, (-v*h - bend.from)/(bend.to - bend.from))) : 0;
    return { x: x + c*u*w + s*v*h + k*(bend?.dx ?? 0), y: y + s*u*w - c*v*h + k*(bend?.dy ?? 0) };
  }
  function split(u: number, v: number, bow: number, end: number, depth: number) {
    const a = pin(u, v), b = pin(u + bow, v - depth*.53), d = pin(u + end, v - depth);
    for (const edge of [true, false]) {
      const width = h*(edge ? .034 + .014*p : .009 + .014*p);
      for (const [start, stop] of [[a, b], [b, d]] as const) {
        const dx = stop.x - start.x, dy = stop.y - start.y;
        sink.add('box', (start.x + stop.x)/2, (start.y + stop.y)/2, Math.hypot(dx, dy) + width*.48,
          width, Math.atan2(dy, dx), edge ? 0x160f14 : caps ? 0xffe584 : 0xfff5d6, 1);
      }
    }
  }
  if (standing && caps) {
    // Follow the three crowns down to the gills on the 109 × 192 cut.
    split(62/109-.5, 1-15/192, -(3+5*p)/109, 1/109, 28/192);
    split(30/109-.5, 1-51/192, (2+4*p)/109, 4/109, 23/192);
    split(78/109-.5, 1-73/192, -(2+3*p)/109, -1/109, 18/192);
  } else if (standing) {
    // Both star clasps line up at column 87 on the upright 170 × 192 cage.
    split(87/170-.5, 1-79/192, (5+12*p)/170, 0, 45/192);
  } else if (caps) {
    // The centre bell rises above both neighbours; start at each crown.
    split(.072, .804, -.035 - .043*p, .012, .119);
    split(-.257, .625, .025 + .033*p, -.012, .063);
    split(.294, .549, -.023 - .032*p, .018, .047);
  } else {
    // Keep the ends captured by the two star clasps as the iron bows out.
    split(.027, .454, .036 + .078*p, .004, .141);
  }
}
