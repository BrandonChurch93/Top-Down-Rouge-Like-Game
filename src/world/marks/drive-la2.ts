import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'field-la2/enemy_la2_hollow_sentinel_strike';

// Hollow Sentinel, Uproot and Split-Trunk Rush.
export function driveLA2(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (depth <= 0 || width <= 0) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const reach = Math.min(depth, width * .27);
  const rock = .05 * Math.sin(t * Math.PI * 2);
  const ink = 0x17110c;
  const art = sink.part && frameInfo(strike);
  for (const side of [-1, 1]) {
    const front = depth * .5 - reach * (.07 + side * rock);
    if (sink.part && art && art.w === 320 && art.h === 260) {
      // Forward wrist through the trailing root tips, (232,152)..(320,242).
      // Fit the short first step without stretching the hand across the lane.
      const scale = .85 * reach / 88;
      const dx = 44 * scale, dy = 45 * scale;
      const u = front - dx, v = side * (width * .485 - dy);
      const px = x + c * u - s * v, py = y + s * u + c * v;
      if (!cutting(sink, px, py, Math.hypot(dx, dy))) {
        sink.part(strike, px, py, -art.w * scale, -side * art.h * scale, angle, 0xffffff, 1,
          276 / art.w, 197 / art.h, false, px - dx, py - dy, px + dx, py + dy);
        continue;
      }
    }
    function root(shape: 'box' | 'tri', back: number, inset: number, length: number, breadth: number, colour: number): void {
      const u = front - reach * back, v = side * width * (.5 - inset);
      sink.add(shape, x + c * u - s * v, y + s * u + c * v,
        reach * length, width * breadth, angle + Math.PI, colour, 1);
    }
    root('tri', .52, .066, .716, .106, ink);
    root('tri', .44, .146, .51, .115, ink);
    root('tri', .48, .066, .56, .058, 0xb69266);
    root('tri', .404, .146, .37, .062, 0x886143);
    root('box', .198, .099, .38, .134, ink);
    root('box', .194, .099, .264, .097, 0x9d7952);
    root('box', .142, .087, .16, .073, 0xecd6ae);
    root('tri', .302, .141, .314, .061, 0x797222);
  }
}
