import type { WorldSink } from '../../contracts/world';

// The echo has its own late lock. Split the silver catches on the same
// spokes as the snap: a single seam, paired sparks, then both lips lit.
// Nothing travels through the central escape or beyond the outer rim.
export function rimWarning(sink: WorldSink, x: number, y: number, inner: number, outer: number, t: number): void {
  const band = outer - inner;
  if (!(inner > 0 && band > 0 && t >= 0)) return;
  const key = t < 1/3 ? 0 : t < 2/3 ? 1 : 2;
  const mid = (inner + outer) / 2;
  for (let i = 0; i < 12; i++) {
    const a = (i + .5) * Math.PI / 6;
    const c = Math.cos(a), s = Math.sin(a);
    const long = band * (i % 3 === 0 ? .44 : .32);
    for (let side = key ? -1 : 0; side <= 1; side += 2) {
      const r = mid + side * key * .14 * band;
      const px = x + c*r, py = y + s*r;
      const tilt = a + side * .28;
      sink.add('diamond', px, py, long, .19 * band, tilt, 0x1e1526, 1);
      sink.add('diamond', px, py, long * .76, .1 * band, tilt, key === 2 ? 0xfff2cb : 0xbec1cc, 1);
      if (key === 2) sink.add('diamond', px, py, .27 * band, .05 * band, tilt + Math.PI/2, 0xf4f2ff, 1);
    }
  }
}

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
