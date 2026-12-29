import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const shield = 'body-la2-giant-barkskin-treant/shove-tell-1';

// Giant Barkskin Treant, shove-strike-2. The slab squares to the blow;
// the caller owns all travel. The shelf caps ride the leading edge.
export function shoveLA2(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  const turn = angle - .2 + .18 * Math.sin(t * Math.PI);
  const c = Math.cos(turn) * span, s = Math.sin(turn) * span;
  const ink = 0x110f0b;
  // Before the club crosses the slab, the bark and its orange shelves
  // stand clear at (91,46)..(157,153). The wall cutter only trims shapes.
  const art = sink.part && !cutting(sink, x, y, span / 2) && frameInfo(shield);
  if (sink.part && art && art.w === 157 && art.h === 182) {
    const w = .43 * span, h = .76 * span;
    sink.add('box', x, y, w + .035 * span, h + .035 * span, turn, ink, 1);
    sink.part(shield, x, y, art.w * w / 66, art.h * h / 107, turn, 0xffffff, 1,
      124 / art.w, 99.5 / art.h, false, x - w/2, y - h/2, x + w/2, y + h/2);
    return;
  }
  function bark(u: number, v: number, w: number, h: number, colour: number, tilt = 0): void {
    sink.add('box', x + u * c - v * s, y + u * s + v * c, span * w, span * h, turn + tilt, colour, 1);
  }
  // Staggered broken ends, dark heartwood and a pale split along the bevel.
  bark(-.012, .015, .44, .73, ink);
  bark(-.125, .03, .175, .756, ink);
  bark(.04, -.028, .234, .782, ink);
  bark(-.14, .031, .105, .671, 0x896145);
  bark(-.164, -.015, .035, .579, 0xeac69a, -.023);
  bark(-.042, -.001, .079, .667, 0xc89d70, -.036);
  bark(.052, -.037, .103, .692, 0x9d7552);
  bark(.144, .007, .058, .63, 0x68472f);
  bark(.023, .19, .021, .235, 0xe4bc8b, .07);
  bark(-.062, -.18, .024, .19, 0x4b311f, .12);
  bark(.073, -.214, .073, .225, 0x62651c, -.18);
  bark(-.058, .086, .082, .175, 0x737329, .23);
  bark(-.075, .044, .043, .08, 0xada446, -.16);

  function shelf(u: number, v: number, size: number): void {
    const px = x + u * c - v * s, py = y + u * s + v * c;
    sink.add('disc', px, py, size * span, size * .63 * span, turn - .16, ink, 1);
    sink.add('disc', px, py, size * .8 * span, size * .42 * span, turn - .16, 0xffb14b, 1);
    sink.add('disc', px + s * size * .16, py - c * size * .16,
      size * .64 * span, size * .31 * span, turn - .16, 0xce540d, 1);
  }
  shelf(.139, -.267, .078);
  shelf(.188, -.094, .101);
  shelf(.051, .012, .085);
}
