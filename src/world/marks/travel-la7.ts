import type { WorldSink } from '../../contracts/world';

const ink = 0x141117;

// Keep the near edge of each foot out of the middle of the lane. Clip
// its scale, not its stride, when only a sliver of the dive is live.
function feet(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number,
  t: number, moth: boolean): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const d = Math.min(depth, width * .44), w = Math.min(width, d * 2.8);
  const beat = Math.sin(Math.max(0, Math.min(1, t)) * Math.PI * (moth ? 2 : 6));
  for (const side of [-1, 1]) {
    const reach = depth / 2 - d * (moth ? .35 - .045 * beat : .35 - .12 * side * beat);
    const offset = width * .365;
    function add(shape: 'box' | 'disc' | 'tri', f: number, out: number, length: number, breadth: number, color: number) {
      const a = reach + f * d, b = side * (offset + out * w);
      sink.add(shape, x + c * a - s * b, y + s * a + c * b, length * d, breadth * w, angle, color, 1);
    }
    if (moth) {
      // Both dives lead with hooked forelegs, the tips curling inward.
      add('box', -.105, .037, .46, .085, ink);
      add('disc', .112, .006, .15, .082, ink);
      add('tri', .158, -.054, .206, .112, ink);
      add('box', -.122, .037, .34, .041, 0x914521);
      add('disc', .11, .012, .096, .05, 0xbf7132);
      add('tri', .133, -.044, .103, .065, 0xe7be7f);
    } else {
      // R3 hits with wet forehooves, not the Hob's pins or coffer.
      add('box', -.143, 0, .355, .109, ink);
      add('disc', .036, 0, .181, .103, ink);
      add('box', -.156, 0, .238, .064, 0x475053);
      add('disc', .029, 0, .128, .077, 0x303236);
      add('disc', .094, .018, .045, .049, 0x949990);
      add('disc', .064, .012, .045, .047, 0x303236);
    }
  }
}

export function swoopLA7(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  feet(sink, x, y, angle, depth, width, t, true);
}

export function goreLA7(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  feet(sink, x, y, angle, depth, width, t, false);
}
