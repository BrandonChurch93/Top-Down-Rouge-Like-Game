import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const grit = 'floor-la4/grit_1';
const glass = 'field-la4/enemy_la4_obsidian_scarab_guard';
const fault = [[-.44, 0], [-.24, -.069], [-.06, .063], [.21, -.042], [.44, .018]] as const;
const chips = [
  [-.34, 1, .17, 0xe0a357, grit], [-.21, -1, .23, 0x52767b, glass],
  [.02, 1, .25, 0x8cb8b0, glass], [.16, -1, .19, 0xf2c682, grit], [.33, 1, .14, 0xbd8046, grit],
] as const;

// The entire strip breaks at impact. Only the sand and glass move;
// the far end and the later crosswise ridge are separate.
export function hornToss(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const p = Math.min(1, Math.max(0, t));
  const lift = 4*p*(1-p), unit = Math.min(width, depth*.34);
  const c = Math.cos(angle), s = Math.sin(angle);
  for (let i = 1; i < fault.length; i++) {
    const [a, b] = fault[i-1]!, [d, e] = fault[i]!;
    const u = (a+d)*depth/2, v = (b+e)*unit/2;
    const dx = (d-a)*depth, dy = (e-b)*unit;
    sink.add('box', x + u*c - v*s, y + u*s + v*c, Math.hypot(dx, dy) + .036*unit,
      (.135 - .072*p*p)*unit, angle + Math.atan2(dy, dx), 0x271918, 1);
  }
  for (const [along, side, size, colour, key] of chips) {
    const u = along*depth, v = side*(.078 + .14*lift)*unit;
    const turn = angle + side*(1.1 + (along + .45)*p);
    const h = unit*size*(.72 + .28*lift);
    const px = x + u*c - v*s, py = y + u*s + v*c;
    sink.add('tri', px, py, h, .66*h, turn, 0x14121a, 1);
    const art = sink.part && frameInfo(key);
    const sand = key === grit;
    if (sink.part && art && art.w === (sand ? 94 : 320) && art.h === (sand ? 54 : 171)
        && !cutting(sink, px, py, .6*h)) {
      // Loose sandstone (21,22)..(36,32) or the obsidian glint (92,24)..(120,40).
      // Narrow the same crop towards the point, inside the black triangle.
      const sx = .6*h/(sand ? 15 : 28), sy = .34*h/(sand ? 10 : 16);
      const ax = ((sand ? 21 : 92) + .39*h/sx)/art.w, ay = (sand ? 27 : 32)/art.h;
      sink.part(key, px, py, art.w*sx, art.h*sy, turn, 0xffffff, 1, ax, ay, false,
        px-.39*h, py-.17*h, px-.09*h, py+.17*h);
      sink.part(key, px, py, art.w*sx, art.h*sy, turn, 0xffffff, 1, ax, ay, false,
        px-.09*h, py-.08*h, px+.21*h, py+.08*h);
      continue;
    }
    sink.add('tri', px, py, .68*h, .36*h, turn, colour, 1);
  }
}
