import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting, cuttingCrop } from './hole';

const ink = 0x150f0e;
type Hand = WorldSink & Pick<PictureSink, 'part'>;
const owl = 'field-la2/enemy_la2_hollowmoon_owl_strike';
const hart = 'field-la2/enemy_la2_reliquary_hart_strike';

// Measure back from the hit face and inward from either side. Project
// endpoints before turning each tine so a short first step can't overhang.
function edge(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, side: number) {
  const reach = Math.min(depth, width * .32);
  const c = Math.cos(angle), s = Math.sin(angle);
  return (shape: 'box' | 'tri', back: number, inset: number, tip: number, end: number, gauge: number, colour: number) => {
    const u = depth / 2 - (back + tip) * reach / 2;
    const v = side * width * (1 - inset - end) / 2;
    const du = (back - tip) * reach, dv = side * (inset - end) * width;
    const length = Math.hypot(du, dv);
    const room = Math.min(back, tip, 1 - back, 1 - tip) * reach;
    const stroke = Math.min(width * gauge, depth * 3 * gauge, dv === 0 ? width : 1.98 * room * length / Math.abs(dv));
    sink.add(shape, x + c * u - s * v, y + s * u + c * v, length, stroke, angle + Math.atan2(dv, du), colour, 1);
  };
}

// Foldwing / Four-Eye: the outer toes curl towards the long middle claw.
export function swoopLA2(sink: Hand, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (depth <= 0 || width <= 0) return;
  const grip = .014 * Math.sin(Math.PI * t);
  const art = sink.part && depth >= .32 * width && frameInfo(owl);
  for (const side of [-1, 1]) {
    if (sink.part && art && art.w === 320 && art.h === 223) {
      // The curled talons and the fork of the carried log, clear of the wing.
      const scale = .29 * width / 50, dx = 25 * scale, dy = 14 * scale;
      const u = depth / 2 - .16 * width, v = side * width * (.365 - grip);
      const px = x + Math.cos(angle) * u - Math.sin(angle) * v;
      const py = y + Math.sin(angle) * u + Math.cos(angle) * v;
      if (!cutting(sink, px, py, Math.hypot(dx, dy))) {
        sink.part(owl, px, py, art.w * scale, -side * art.h * scale, angle, 0xffffff, 1,
          241 / art.w, 193 / art.h, false, px - dx, py - dy, px + dx, py + dy);
        continue;
      }
    }
    const foot = edge(sink, x, y, angle, depth, width, side);
    foot('box', .76, .135, .49, .135, .151, ink);
    foot('box', .71, .135, .51, .135, .116, 0x73503c);
    foot('box', .68, .135, .61, .135, .12, 0xc6b29c);
    for (const toe of [-1, 0, 1]) {
      const root = .135 + toe * .062, tip = .135 + toe * (.06 - grip);
      const back = toe === 0 ? .042 : .16;
      foot('tri', .56, root, back, tip, .077, ink);
      foot('tri', .51, root, back + .10, tip, .041, 0xe0c5a5);
    }
  }
}

// Antler Wheel: a long forward tine and a shorter fork grow from the
// same mossy beam. The lowered crown rolls slightly from side to side.
export function goreLA2(sink: Hand, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (depth <= 0 || width <= 0) return;
  const roll = .027 * Math.sin(2 * Math.PI * t);
  const art = sink.part && depth >= .32 * width && frameInfo(hart);
  for (const side of [-1, 1]) {
    const lead = .075 + side * roll;
    if (sink.part && art && art.w === 320 && art.h === 238) {
      // Turn the upright mossy fork down the lane, leaving the reliquary behind.
      const scale = .28 * width / 68, dx = 27 * scale, dy = 34 * scale;
      const u = depth / 2 - lead * .32 * width - dy, v = side * .365 * width;
      const px = x + Math.cos(angle) * u - Math.sin(angle) * v;
      const py = y + Math.sin(angle) * u + Math.cos(angle) * v;
      const turn = angle + Math.PI / 2;
      if (!cuttingCrop(sink, px, py, dx, dy, turn)) {
        sink.part(hart, px, py, side * art.w * scale, art.h * scale, turn, 0xffffff, 1,
          293 / art.w, 38 / art.h, false, px - dx, py - dy, px + dx, py + dy);
        continue;
      }
    }
    const horn = edge(sink, x, y, angle, depth, width, side);
    horn('box', .83, .19, .42, .12, .083, ink);
    horn('tri', .58, .147, lead, .045, .088, ink);
    horn('tri', .61, .152, .22, .217, .075, ink);
    horn('box', .79, .183, .46, .127, .052, 0x946039);
    horn('tri', .55, .141, lead + .085, .062, .048, 0xf2be79);
    horn('tri', .56, .16, .30, .204, .037, 0xe3a960);
    horn('tri', .65, .137, .87, .102, .06, 0x777018);
  }
}
