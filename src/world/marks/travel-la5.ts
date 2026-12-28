import type { WorldSink } from '../../contracts/world';

const ink = 0x0b0c15;

// S1/S4: the bronze wing tips skim first; the hind claws only open on braking.
export function swoopLA5(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const d = Math.min(depth, .32 * width);
  const flare = Math.min(1, Math.max(0, (t - .78) / .22));
  const front = depth / 2 - d * (.51 + .04 * Math.sin(2 * Math.PI * t));
  for (const side of [-1, 1]) {
    const edge = side * width * (.398 + .022 * flare);
    const bx = x + c * front - s * edge, by = y + s * front + c * edge;
    const back = angle + Math.PI;
    sink.add('tri', bx, by, .86 * d, .15 * width, back, ink, 1);
    sink.add('tri', bx + .07 * d * c, by + .07 * d * s, .61 * d, .103 * width, back, 0x414762, 1);
    sink.add('tri', bx + .16 * d * c, by + .16 * d * s, .36 * d, .066 * width, back, 0xc16a2e, 1);
    if (flare === 0) continue;
    for (const toe of [0, 1]) {
      const across = side * width * (.245 + toe * (.055 + .013 * flare));
      const reach = depth / 2 - d * (.48 - .18 * flare + .08 * toe);
      const tx = x + c * reach - s * across, ty = y + s * reach + c * across;
      sink.add('tri', tx, ty, .54 * d, .059 * width, angle, ink, 1);
      sink.add('tri', tx, ty, .32 * d, .028 * width, angle, 0xabbcd2, 1);
    }
  }
}

// R3: the paired iron shoes still lead the sled after the traces are cut.
export function goreLA5(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const d = Math.min(depth, .29 * width);
  const rock = .035 * Math.sin(4 * Math.PI * t);
  for (const side of [-1, 1]) {
    const edge = side * .394 * width;
    const front = depth / 2 - (.62 + side * rock) * d;
    const bx = x + c * front - s * edge, by = y + s * front + c * edge;
    sink.add('box', bx, by, .63 * d, .12 * width, angle, ink, 1);
    sink.add('box', bx, by, .54 * d, .073 * width, angle, 0x805640, 1);
    const px = bx + .29 * d * c, py = by + .29 * d * s;
    sink.add('tri', px, py, .56 * d, .19 * width, angle, ink, 1);
    sink.add('tri', px - .032 * d * c, py - .032 * d * s, .39 * d, .125 * width, angle, 0x697990, 1);
    sink.add('box', px - .18 * d * c, py - .18 * d * s, .084 * d, .112 * width, angle, 0xc6d7e0, 1);
  }
}
