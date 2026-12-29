import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'field-la3/enemy_la3_bile_belly_troll_strike';

// Acid Stampede: the lowered brow drives between the tusks, then rocks
// back as the heels brake. The separately warned pools own all of the bile.
export function eliteLA3(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number,
  depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0 && t >= 0 && t <= 1)) return;
  const u = Math.cos(angle), v = Math.sin(angle);
  const ink = 0x100d09;
  const push = Math.sin(Math.PI * Math.min(1, t * 1.3));
  const brow = .036 + .065 * push;
  function part(shape: 'disc' | 'tri', along: number, across: number, length: number, breadth: number, colour: number): void {
    const d = along * depth, w = across * width;
    sink.add(shape, x + u * d - v * w, y + v * d + u * w, length * depth, breadth * width, angle, colour, 1);
  }
  // Brow through tusk (235,98)..(287,145), above the bile strands.
  // Track the original tusk tip and leave short or cut fronts trimmable.
  const art = sink.part && frameInfo(strike);
  const scale = Math.min(.62 * depth / 52, .59 * width / 47);
  const hw = 26 * scale, hh = 23.5 * scale;
  const d = (brow + .2485) * depth - hw;
  const px = x + u*d, py = y + v*d;
  if (sink.part && art && art.w === 320 && art.h === 280 && depth >= .5 * width &&
      !cutting(sink, px, py, Math.hypot(hw, hh))) {
    sink.part(strike, px, py, art.w * scale, art.h * scale, angle, 0xffffff, 1,
      261 / art.w, 121.5 / art.h, false, px-hw, py-hh, px+hw, py+hh);
  } else {
    part('disc', brow, 0, .132, .307, ink);
    part('disc', brow, 0, .106, .28, 0x625c37);
    part('disc', brow + .051, 0, .035, .19, 0xb7a77d);
    for (const side of [-1, 1]) {
      part('tri', brow + .102, side * .213, .293, .157, ink);
      part('tri', brow + .089, side * .213, .212, .093, 0xefd19b);
    }
  }
  for (const side of [-1, 1]) {
    const kick = .5 + .5 * Math.sin(t * 4 * Math.PI + side);
    const heel = -.189 - .119 * kick, flank = side * (.322 + .078 * kick);
    part('disc', heel, flank, .111, .063, ink);
    part('disc', heel, flank, .084, .042, 0x916640);
  }
}
