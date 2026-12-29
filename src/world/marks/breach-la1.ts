import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const block = 'walls-la1/block_heap_chunks';
const ram = 'body-la1-giant-battering-rammer/breaker-strike-2';

// G3 impact. The body key carries the upright, iron-bound log. Leave
// its dark bite in the paving stationary as the broken staves fly out.
export function breachLA1(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const spread = t * (2 - t);
  const fade = 1 - t * t;
  const ink = 0x100b08;
  const dust = r * (.64 + .62 * spread);
  if (!cutting(sink, x, y, Math.hypot(dust, dust * .56) / 2)) {
    sink.picture('fx-steel/dust-2', x, y, dust, dust * .56, -.09, 0xb9a388, .67 * fade, .5, .5);
  }
  const stone = frameInfo(block), wood = sink.part && frameInfo(ram);
  const painted = stone && !cutting(sink, x, y, .56*r);
  if (painted) sink.picture(block, x, y, r, .46*r, 0, 0xffffff, fade, .5, .5);
  sink.add('disc', x, y + .05*r, .33*r, .14*r, 0, ink, .93 * fade);
  sink.add('disc', x, y + .09*r, .24*r, .067*r, 0, 0x56301b, fade);

  if (!painted) {
    for (const side of [-1, 1]) {
      const turn = side > 0 ? -.29 : .47;
      const px = x + side*.32*r;
      sink.add('box', px, y - .025*r, .39*r, .069*r, turn, ink, fade);
      sink.add('box', px, y - .05*r, .32*r, .03*r, turn, 0xd4b38a, fade);
    }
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
    // The vertical oak stave between the two iron bands, or one loose
    // stone on the heap's right. Neither crop can cross a cut edge.
    if (sink.part && !cutting(sink, cx, cy, Math.hypot(w, h) / 2)) {
      if (oak && wood && wood.w === 173 && wood.h === 177) {
        sink.part(ram, cx, cy, wood.w*h/8, wood.h*w/21, a + Math.PI/2, 0xffffff, fade,
          140/wood.w, 130.5/wood.h, false, cx-h/2, cy-w/2, cx+h/2, cy+w/2);
        return;
      }
      if (!oak && stone && stone.w === 100 && stone.h === 46) {
        sink.part(block, cx, cy, stone.w*w/20, stone.h*h/16, a, 0xffffff, fade,
          68/stone.w, 26/stone.h, false, cx-w/2, cy-h/2, cx+w/2, cy+h/2);
        return;
      }
    }
    sink.add('box', cx, cy, w, h, a, ink, fade);
    sink.add('box', cx, cy, .75*w, .55*h, a, oak ? 0xd88f49 : 0xdec9a5, fade);
  }
  chip(-.54, -.22, .28, true);
  chip(.46, -.32, -.49, true);
  chip(-.61, .24, -.37, false);
  chip(.64, .13, .24, false);
  chip(.19, .45, .63, false);
}
