import type { WorldSink } from '../../contracts/world';

const ink = 0x150f0e;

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
export function swoopLA2(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (depth <= 0 || width <= 0) return;
  const grip = .014 * Math.sin(Math.PI * t);
  for (const side of [-1, 1]) {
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
export function goreLA2(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (depth <= 0 || width <= 0) return;
  const roll = .027 * Math.sin(2 * Math.PI * t);
  for (const side of [-1, 1]) {
    const horn = edge(sink, x, y, angle, depth, width, side);
    const lead = .075 + side * roll;
    horn('box', .83, .19, .42, .12, .083, ink);
    horn('tri', .58, .147, lead, .045, .088, ink);
    horn('tri', .61, .152, .22, .217, .075, ink);
    horn('box', .79, .183, .46, .127, .052, 0x946039);
    horn('tri', .55, .141, lead + .085, .062, .048, 0xf2be79);
    horn('tri', .56, .16, .30, .204, .037, 0xe3a960);
    horn('tri', .65, .137, .87, .102, .06, 0x777018);
  }
}
