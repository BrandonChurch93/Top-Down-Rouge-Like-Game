import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import type { Card } from './shapes';

// Each bolt owns its full live lane even if the rider has already pulled
// the hook free. The moving needle is an accent, never a shorter hitbox.
export function venomNeedle(sink: WorldSink & Pick<PictureSink, 'part'>,
  ray: Extract<Card, { kind: 'lane' }>, age: number): void {
  const dx = ray.x2 - ray.x, dy = ray.y2 - ray.y;
  const length = Math.hypot(dx, dy);
  if (!(length > 0 && ray.r > 0)) return;
  const turn = Math.atan2(dy, dx);
  const reach = Math.min(8 * ray.r, length * .28);
  const along = reach + (length - reach - ray.r) * age;
  const x = ray.x + dx*along/length, y = ray.y + dy*along/length;
  const cx = x - dx*reach/(2*length), cy = y - dy*reach/(2*length);
  sink.add('tri', cx, cy, reach, 1.45*ray.r, turn + Math.PI, 0x310f1a, 1);
  sink.add('tri', cx, cy, reach, ray.r, turn + Math.PI, 0xdd1239, 1);
  sink.add('tri', cx, cy, reach, .36*ray.r, turn + Math.PI, 0xffb391, 1);
  // EN24-3: the crimson droplet on the underside of the gold socket.
  const key = 'field-la4/enemy_la4_giant_dune_scorpion';
  const art = sink.part && frameInfo(key);
  const scale = ray.r/17;
  if (sink.part && art && art.w === 320 && art.h === 243 && !cutting(sink, x, y, ray.r))
    sink.part(key, x, y, art.w*scale, art.h*scale, turn - .68, 0xffffff, 1,
      164/320, 62/243, false, x-12*scale, y-10*scale, x+12*scale, y+10*scale);
}

const grit = 'floor-la4/grit_1';

// Uneven clumps on either side of the puncture, not spokes that could
// masquerade as any of the eight locked Venom Spray directions.
const chips = [
  [-.61, -.18, .16, .095], [-.46, .24, .21, .067], [-.34, -.37, .11, .052],
  [.38, .31, .18, .082], [.58, -.24, .14, .071], [.65, .08, .17, .047],
] as const;

export function smashLA4(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number): void {
  if (!(r > 0) || !Number.isFinite(x + y + r + t)) return;
  const p = Math.min(1, Math.max(0, t));
  const throwOut = 1 - (1-p)**2;
  const lift = 4*p*(1-p);
  const ink = 0x291c1a, ochre = 0xb27a42, sand = 0xf3cd8a;
  // The floor breaks on frame zero; its lip stays at the lock while
  // fragments lift, tumble and settle back towards the sand.
  sink.add('disc', x, y, .18*r, .066*r, -.14, ink, 1);
  const art = sink.part && frameInfo(grit);
  for (const [u, v, height, size] of chips) {
    const d = .21 + .79*throwOut;
    const a = x + r*u*d, b = y + r*(v*d - lift*height);
    const roll = u * (1 + 4*p);
    const w = r*size;
    // The loose stone left of the grit pile, (21,22)..(36,32).
    // Keep its rotating corners clear of cuts; only shapes can be clipped.
    const half = .73*w;
    if (sink.part && art && art.w === 94 && art.h === 54 && !cutting(sink, a, b, Math.hypot(half, w/2))) {
      sink.part(grit, a, b, art.w*2*half/15, art.h*w/10, roll, 0xffffff, 1-p*p,
        28.5/art.w, 27/art.h, false, a-half, b-w/2, a+half, b+w/2);
    } else {
      sink.add('tri', a, b, w*1.46, w, roll, ink, 1-p*p);
      sink.add('tri', a, b-w*.09, w, w*.73, roll, ochre, 1-p*p);
      sink.add('tri', a, b-w*.21, w*.72, w*.32, roll, sand, 1-p*p);
    }
    sink.add('disc', x + r*u*d*.73, y + r*(v*d*.76 - lift*height*.52),
      w*.73, w*.28, Math.atan2(v, u), sand, .84*(1-p));
  }

  // EN24-3: seat the gold ferrule and bone point under venomTail's
  // existing crimson sac at y - .32 L (B2 has a 2 L radius).
  const seat = (.16 + .045*(1-p)**3)*r;
  sink.add('tri', x, y - seat/2, seat + .03*r, .132*r, Math.PI/2, 0x19141a, 1);
  sink.add('tri', x, y - seat/2, seat, .079*r, Math.PI/2, 0xffdf9a, 1);
  sink.add('disc', x, y - seat, .102*r, .064*r, -.18, ink, 1);
  sink.add('disc', x, y - seat, .084*r, .047*r, -.18, 0xcc923c, 1);
}
