import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';

// EN12-5: the spotted cap tears along its cleft. The torn gills turn
// outwards, followed by a lighter spray of spores, never a second body.
const chips = [
  // Both 192x188 strike coats split along the same crease. Crop only
  // the free edges, stopping short of the eyes and the legs.
  // offset, lift, spin, size, then left/top/right/bottom in the cut.
  [-.57, -.14, .22, -1.47, .235, 19, 65, 99, 127],
  [.51, .07, .16, 1.82, .199, 144, 44, 187, 119],
  [.19, -.33, .29, -.95, .148, 109, 2, 169, 43],
  [-.22, .21, .13, 2.53, .124, 36, 21, 104, 64],
] as const;
const spores = [
  [-.71, -.38], [-.48, -.58], [.016, -.67], [.34, -.53],
  [.69, -.25], [.55, .16], [-.29, .09], [-.10, -.37], [.16, -.09],
] as const;

export function burstLA2(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, h: number,
  t: number, fade: number, tough: boolean): void {
  if (!(h > 0 && fade > 0)) return;
  const ink = 0x140f0b, rind = tough ? 0x492852 : 0xcf490e;
  const sun = tough ? 0x865e96 : 0xfa8e1e, gill = tough ? 0xc1ee36 : 0xe4ca38;
  const out = 1 - .86 * (1 - t) ** 3, arc = 4 * t * (1 - t);
  const settle = .81 + .19 * fade;
  const key = (tough ? 'field-la2-tough/' : 'field-la2/') + 'enemy_la2_spore_puff_strike';
  const cut = sink.part && frameInfo(key);
  for (const [u, v, lift, spin, size, left, top, right, bottom] of chips) {
    const cx = x + h * u * out * settle;
    const cy = y + h * (v * out * settle - .48 * (1 - t) - lift * arc);
    const a = -Math.PI / 2 + spin * out, r = size * h;
    const c = Math.cos(a), s = Math.sin(a);
    if (cut && sink.part) {
      // Centre the painted fragment on the old chip's rind, not the
      // centre of the mushroom. The clip turns with that fragment.
      const px = cx + .59*r*c, py = cy + .59*r*s;
      const scale = 1.55*r / Math.hypot(right-left, bottom-top);
      const dx = (right-left)*scale/2, dy = (bottom-top)*scale/2;
      sink.part(key, px, py, cut.w*scale, cut.h*scale, spin*out, 0xffffff, fade,
        (left+right)/(2*cut.w), (top+bottom)/(2*cut.h), false,
        px-dx, py-dy, px+dx, py+dy);
      continue;
    }
    sink.add('sector', cx, cy, r, r, a, ink, fade, 1.03, .14);
    sink.add('sector', cx, cy, .89*r, .89*r, a, gill, fade, .93, .25);
    sink.add('sector', cx, cy, .93*r, .93*r, a, rind, fade, .96, .54);
    sink.add('sector', cx, cy, .89*r, .89*r, a - .16, sun, fade, .67, .8);
    sink.add('disc', cx + r*(.7*c + .22*s), cy + r*(.7*s - .22*c),
      .32*r, .22*r, a + 1.31, 0xffedcb, fade);
    sink.add('disc', cx + r*(.57*c - .41*s), cy + r*(.57*s + .41*c),
      .18*r, .14*r, a + .29, 0xfff3d5, fade);
  }
  for (const [u, v] of spores) {
    const px = x + h * u * out, py = y + h * (v * out - .36 * (1 - t) - .18 * (1 - fade));
    const d = h * (.043 + .035 * Math.abs(v));
    sink.add('disc', px, py, d*1.23, d*1.47, u, ink, fade);
    sink.add('disc', px, py, d*.76, d*.92, u, gill, fade);
  }
}
