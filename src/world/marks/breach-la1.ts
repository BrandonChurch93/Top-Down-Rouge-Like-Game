import type { WorldSink } from '../../contracts/world';
import { cutting } from './hole';

// G3 impact. The body key carries the upright, iron-bound log. Leave
// its dark bite in the paving stationary as the broken staves fly out.
export function breachLA1(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const spread = t * (2 - t);
  const fade = 1 - t * t;
  const ink = 0x100b08;
  const dust = r * (.64 + .62 * spread);
  if (!cutting(sink, x, y, Math.hypot(dust, dust * .56) / 2)) {
    sink.picture('fx-steel/dust-2', x, y, dust, dust * .56, -.09, 0xb9a388, .67 * fade, .5, .5);
  }
  sink.add('disc', x, y + .05*r, .33*r, .14*r, 0, ink, .93 * fade);
  sink.add('disc', x, y + .09*r, .24*r, .067*r, 0, 0x56301b, fade);

  // Split the stone on either side of the buried foot. The pale lip
  // faces up; the dark underside stays attached to the fracture.
  for (const side of [-1, 1]) {
    const turn = side > 0 ? -.29 : .47;
    const px = x + side*.32*r;
    sink.add('box', px, y - .025*r, .39*r, .069*r, turn, ink, fade);
    sink.add('box', px, y - .05*r, .32*r, .03*r, turn, 0xd4b38a, fade);
  }

  // Oak splinters lift higher than the squat chips of Keep limestone.
  // Even at full travel the farthest chip centre plus its half-diagonal
  // lies inside .85r. No second impact when the chips settle.
  function chip(u: number, v: number, turn: number, oak: boolean): void {
    const lift = (oak ? .76 : .36) * t * (1 - t);
    const cx = x + u * (.44 + .56*spread) * r;
    const cy = y + (v * (.46 + .54*spread) - lift) * r;
    const w = (oak ? .215 : .15) * r, h = (oak ? .082 : .116) * r;
    const a = turn + Math.sign(u) * spread;
    sink.add('box', cx, cy, w, h, a, ink, fade);
    sink.add('box', cx, cy, .75*w, .55*h, a, oak ? 0xd88f49 : 0xdec9a5, fade);
  }
  chip(-.54, -.22, .28, true);
  chip(.46, -.32, -.49, true);
  chip(-.61, .24, -.37, false);
  chip(.64, .13, .24, false);
  chip(.19, .45, .63, false);
}
