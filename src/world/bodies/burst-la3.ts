import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';

// EN14-5: sulphur curls vent above the snapped belly rope. No wash
// beneath the corpse: the separate Lingering Bile owns that ground.
export function burstLA3(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, h: number, t: number, fade: number, tough: boolean): void {
  if (!(h > 0 && fade > 0)) return;
  const ink = 0x120f0a, fibre = tough ? 0xf4e8cf : 0xd79c58;
  const kick = t * (2 - t);
  const key = (tough ? 'field-la3-tough/' : 'field-la3/') + 'enemy_la3_bloat_corpse_strike';
  const art = sink.part && frameInfo(key);
  for (const side of [-1, 1]) {
    const u = side * (.345 + .055 * kick);
    const v = -.10 - .13 * kick - .045 * (1 - fade) + side * .025;
    // Opposed half curls meet at their narrow ends, like the painted wisps.
    for (const edge of [true, false]) {
      const curl = (dy: number, radius: number, turn: number, colour: number) => {
        const r = h * (radius + (edge ? .013 : 0));
        sink.add('sector', x + h*u, y + h*(v + dy), r, r, turn, edge ? ink : colour,
          fade, edge ? 1.78 : 1.62, edge ? .24 : .44);
      };
      curl(0, .097, side > 0 ? 0 : Math.PI, 0x88932b);
      curl(-.125, .073, side > 0 ? Math.PI : 0, 0xc3ca51);
    }

    // Short, uneven fragments, not a concentric ground ring.
    const px = x + h * side * (.36 + .108 * kick);
    const py = y + h * (.14 + side * .05 - .08 * Math.sin(Math.PI * t));
    const a = side * (.3 + .93 * kick) + .21;
    const c = h * Math.cos(a), s = h * Math.sin(a);
    if (tough) {
      sink.add('sector', px, py, .129*h, .129*h, a + 1.9, ink, fade, 1.34, .46);
      sink.add('sector', px, py, .111*h, .111*h, a + 1.9, 0xb86333, fade, 1.21, .68);
    }
    if (sink.part && art && art.w === 182 && art.h === 192) {
      // Split the taut braid at column 118, before the knot. Both coats
      // share this strip; keep the old fragment length and flight.
      const scale = .219*h / 20;
      sink.part(key, px, py, art.w*scale, art.h*scale, a, 0xffffff, fade,
        (118 + side*10)/art.w, 104/art.h, false,
        px - 10*scale, py - 4*scale, px + 10*scale, py + 4*scale);
      continue;
    }
    sink.add('box', px, py, .219*h, .067*h, a, ink, fade);
    sink.add('box', px, py, .195*h, .036*h, a, fibre, fade);
    for (const i of [-1, 0, 1])
      sink.add('box', px + .047*i*c, py + .047*i*s, .016*h, .051*h, a + .48, 0x67432b, fade);
    sink.add('disc', px - .072*c, py - .072*s, .049*h, .044*h, a, ink, fade);
    sink.add('disc', px - .072*c, py - .072*s, .024*h, .031*h, a + .6, fibre, fade);
  }
}
