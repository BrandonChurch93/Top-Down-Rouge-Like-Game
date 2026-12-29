import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const wash = 'floor-la3/pool_3';
const press = 'floor-la3/pool_2';

// Sunken Bell Fall: a shallow press in the mud, not the dashed sinkhole
// boundary. The near lip and the clapper leave separate dents.
export function smashLA3(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const fade = 1 - t * t;
  const throwOut = t * (2 - t);
  // Water squeezes past the bell's edge. The darker ripples inside the
  // print stay put under the clapper. Pictures cannot take a wall cut.
  const width = (.74 + .28 * throwOut) * r;
  const height = .55 * width;
  const painted = frameInfo(wash) && frameInfo(press) && !cutting(sink, x, y, Math.hypot(width, height) / 2);
  if (painted) sink.picture(wash, x, y, width, height, -.15, 0xbdd6cf, .83 * fade, .5, .5);
  sink.add('disc', x, y, .34 * r, .18 * r, -.15, 0x231f19, .8 * fade);
  sink.add('half', x, y + .024 * r, .165 * r, .33 * r, Math.PI / 2 - .15, 0xa08c61, .72 * fade);
  if (painted) {
    sink.picture(press, x, y - .018 * r, .6 * r, .28 * r, -.15, 0x939f90, .94 * fade, .5, .5);
  } else {
    sink.add('disc', x, y - .018 * r, .289 * r, .132 * r, -.15, 0x252924, .94 * fade);
  }
  sink.add('disc', x, y + .016 * r, .067 * r, .044 * r, -.15, 0x716753, .9 * fade);

  // Water slips sideways off the lip; heavier chips fall short. Fixed
  // bearings keep the debris scattered, including in the held middle pose.
  for (const a of [-2.92, -1.85, -.42, .22, 2.35]) {
    const u = Math.cos(a), v = Math.sin(a);
    const reach = .32 + throwOut * (.25 + .09 * Math.abs(u));
    const px = x + r * u * reach, py = y + r * (v * reach - .045 * Math.sin(Math.PI * t));
    const length = r * (.095 - .057 * t);
    sink.add('disc', px, py, length, .033 * r, a, 0x789990, .93 * fade);
    sink.add('disc', px + u * length * .45, py + v * length * .45, length * .51, .019 * r, a, 0xc9dcd0, fade);
  }
  for (const a of [-2.55, -.94, .7, 2.81]) {
    const d = r * (.31 + (.17 + .055 * Math.sin(a)) * throwOut);
    sink.add('box', x + Math.cos(a) * d, y + Math.sin(a) * d, .071 * r, .044 * r,
      a + 3 * t, a > 0 ? 0x534832 : 0xb19870, fade);
  }
}
