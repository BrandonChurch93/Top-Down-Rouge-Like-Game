import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const ink = 0x150f10, bronze = 0x995021, edge = 0xffdfa0;
const blade = 'body-la4-giant-jackal-raider/pounce-recovery-1';

// The twin scimitars snap forward together. Rotate the entire cut around
// the lunge centre so even the wide part of the swing stays on the body.
export function pounceLA4(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const swing = .58 * Math.max(0, 1 - 1.6*Math.max(0, t)) ** 2;
  const art = sink.part && !cutting(sink, x, y, span / 2) && frameInfo(blade);
  for (const side of [-1, 1]) {
    const turn = angle + side*swing;
    const c = span*Math.cos(turn), s = span*Math.sin(turn);
    if (sink.part && art && art.w === 186 && art.h === 156) {
      // The blades overlap on strike. Recovery separates the forward
      // scimitar (140,22)..(166,61); mirror it about the line of travel.
      const cx = x + .18*c - side*.153*s, cy = y + .18*s + side*.153*c;
      const scale = .43 * span / 39;
      sink.part(blade, cx, cy, art.w * scale, side * art.h * scale, turn + side*1.37,
        0xffffff, 1, 153 / art.w, 41.5 / art.h, false,
        cx - 13*scale, cy - 19.5*scale, cx + 13*scale, cy + 19.5*scale);
      continue;
    }
    const band = (outer: number, inner: number, half: number, colour: number) => {
      sink.add('sector', x + .04*c + side*.24*s, y + .04*s - side*.24*c,
        outer*span, outer*span, turn + side*1.26, colour, 1, half, inner/outer);
    };
    const point = (u: number, v: number, length: number, width: number, rot: number, colour: number) => {
      sink.add('tri', x + u*c - side*v*s, y + u*s + side*v*c,
        length*span, width*span, turn + side*rot, colour, 1);
    };
    band(.555, .39, .36, ink);
    point(.389, .092, .204, .159, -.68, ink);
    band(.531, .414, .319, bronze);
    point(.37, .107, .155, .112, -.68, bronze);
    band(.531, .494, .319, edge);
    point(.387, .135, .145, .037, -.92, edge);
    point(.215, .25, .083, .053, -1.92, ink);
  }
}
