import type { PictureBend, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';

// Both 178×192 strike cuts share the same ironwork. Follow the sloping
// edges in source pixels; straighten each strip around its tumble axis.
function strip(rows: readonly [number, number, number, number, number, number][]): PictureBend {
  const points = [];
  for (const [x0, y0, x1, y1, inset, depth] of rows) {
    points.push({ u: x0/178, v: y0/192, du: inset - x0/178, dv: depth - y0/192 },
      { u: x1/178, v: y1/192, du: 1 - inset - x1/178, dv: depth - y1/192 });
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 2, points } };
}

const chimney = strip([
  [60, 37, 84, 34, .04, 0], [61, 44, 86, 41, 0, .32],
  [65, 45, 83, 42, .16, .36], [67, 54, 84, 51, .18, 1],
]);
const left = strip([[69, 114, 100, 121, .04, 0], [68, 125, 100, 133, 0, 1]]);
const right = strip([[101, 121, 132, 117, 0, 0], [101, 133, 131, 129, .03, 1]]);
const furnace = strip([[105, 109, 109, 109, .43, 0], [93, 120, 122, 119, 0, 1]]);

// Fragments of the back boiler and belly straps, not the blast itself.
const coals = [
  [-.48, -.17, .12], [-.23, .19, .25], [.09, -.31, .13],
  [.28, .16, .22], [.50, -.13, .18],
] as const;

export function burstLA6(sink: WorldSink, x: number, y: number, h: number, t: number, fade: number, tough: boolean): void {
  if (!(h > 0 && fade > 0)) return;
  const out = t*(2-t), arc = 4*t*(1-t);
  const soot = 0x100d11, iron = 0x493639, rim = tough ? 0xe8dfc9 : 0xb07c54;
  const fire = tough ? 0xfff4cf : 0xffa22a;
  const key = (tough ? 'field-la6-tough/' : 'field-la6/') + 'enemy_la6_magma_imp_strike';
  const face = frameInfo(key);
  const painted = face?.w === 178 && face.h === 192;

  // The short, collared chimney flips clear of the split tank.
  const neck = -1.42 - 2.2*t;
  const nx = x - h*(.08 + .26*out), ny = y - h*(.36 - .28*t*t + .065*arc);
  const dx = h*Math.cos(neck), dy = h*Math.sin(neck);
  if (painted) {
    sink.picture(key, nx, ny, .18*h, .195*h, neck + Math.PI/2, 0xffffff, fade, .5, .54, false, 0, chimney);
  } else {
    sink.add('box', nx, ny, .18*h, .125*h, neck, soot, fade);
    sink.add('box', nx, ny, .15*h, .08*h, neck, tough ? rim : iron, fade);
    sink.add('box', nx + .07*dx, ny + .07*dy, .069*h, .18*h, neck, soot, fade);
    sink.add('box', nx + .07*dx, ny + .07*dy, .029*h, .144*h, neck, rim, fade);
  }

  for (const side of [-1, 1]) {
    const a = side*(.3 + (side < 0 ? 2.1 : 3.4)*t);
    const c = h*Math.cos(a), s = h*Math.sin(a);
    const px = x + side*h*(.08 + .31*out);
    const py = y + h*(-.21 + (.24 - side*.07)*t*t - (side < 0 ? .06 : .17)*arc);
    // Torn shell behind a riveted strap. The exposed furnace edge cools
    // before the iron lands, leaving only inert scrap during the fade.
    if (painted) {
      if (t < 1) sink.picture(key, px + .056*s, py - .056*c, .22*h, .19*h, a,
        0xffffff, fade*(1-t), .5, .5, false, 0, furnace);
      sink.picture(key, px, py, .29*h, .12*h, a, 0xffffff, fade, .5, .5, false, 0, side < 0 ? left : right);
      continue;
    }
    sink.add('tri', px + .074*s, py - .074*c, .22*h, .23*h, a - Math.PI/2, soot, fade);
    sink.add('tri', px + .066*s, py - .066*c, .16*h, .17*h, a - Math.PI/2, rim, fade);
    sink.add('tri', px + .056*s, py - .056*c, .11*h, .125*h, a - Math.PI/2, fire, fade*(1-t));
    sink.add('box', px, py, .29*h, .12*h, a, soot, fade);
    sink.add('box', px, py, .25*h, .074*h, a, tough ? 0x292328 : iron, fade);
    for (const u of [-.077, .077]) sink.add('disc', px + u*c, py + u*s, .021*h, .021*h, a, rim, fade);
  }

  if (t === 1) return;
  for (const [u, v, lift] of coals) {
    const px = x + h*u*out, py = y + h*(-.22*(1-t) + v*t - lift*arc);
    const a = Math.atan2(v + .22 - lift*4*(1-2*t), 2*u*(1-t));
    const glow = fade*(1-t*t);
    sink.add('diamond', px, py, .17*h, .079*h, a, soot, glow);
    sink.add('diamond', px, py, .115*h, .044*h, a, fire, glow);
  }
}
