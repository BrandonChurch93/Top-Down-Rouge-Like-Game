import type { WorldSink } from '../../contracts/world';

// EN3-2: open links alternate with links seen edge-on. This is the
// slack-free length behind the striking collar, not a second live lane.
export function lashChain(sink: WorldSink, x0: number, y0: number, x1: number, y1: number, width: number): void {
  const dx = x1 - x0, dy = y1 - y0;
  const length = Math.hypot(dx, dy);
  if (!(length > 0 && width > 0)) return;
  const angle = Math.atan2(dy, dx);
  const count = Math.min(10, Math.max(1, Math.round(length / (.48 * width))));
  // Neighbours interlock by a quarter pitch. Include both exposed ends
  // in the fit so even the first, single link stops at the collar.
  const pitch = length / (count + .25);
  const a = .625 * pitch, b = Math.min(.14 * width, .38 * pitch);
  const ink = 0x100d0b, iron = 0x817369;
  for (let i = 0; i < count; i++) {
    const u = (i + .625) / (count + .25);
    const x = x0 + dx*u, y = y0 + dy*u;
    if (i % 2 === 0) {
      sink.add('annulus', x, y, a, b, angle, ink, 1, .32);
      sink.add('annulus', x, y, .84*a, .8*b, angle, iron, 1, .58);
    } else {
      sink.add('box', x, y, 2*a, .89*b, angle, ink, 1);
      sink.add('box', x, y, 1.72*a, .4*b, angle, iron, 1);
    }
  }
}
