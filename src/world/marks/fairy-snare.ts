import type { WorldSink } from '../../contracts/world';

// Closing Rim Echo only. The initial Snare is a solid disk, and the
// armillary itself stays in the Countess's hands above the floor.
export function fairySnare(sink: WorldSink, x: number, y: number, inner: number, outer: number, t: number): void {
  if (!(outer > inner && inner > 0 && t >= 0 && t < 1) || !Number.isFinite(x + y + outer)) return;
  const band = outer - inner;
  const snap = (1 - t) ** 2;
  const radius = inner + band * (.46 + .18 * snap);
  const unit = Math.min(band, radius * .42);
  // Short, isolated silver facets, not another continuous hoop or fill.
  for (let i = 0; i < 12; i++) {
    const a = (i + .5) * Math.PI / 6;
    const px = x + radius * Math.cos(a), py = y + radius * Math.sin(a);
    const length = unit * (i % 3 === 0 ? .54 : .35) * (.73 + .27 * snap);
    sink.add('diamond', px, py, length, .26 * unit, a, 0x1e1526, 1);
    sink.add('diamond', px, py, length * .72, .15 * unit, a, i % 3 === 0 ? 0xfff2cb : 0xbec1cc, 1);
  }
}
