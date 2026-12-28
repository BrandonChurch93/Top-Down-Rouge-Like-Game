import type { WorldSink } from '../../contracts/world';

// The two broken chains sweep clockwise at hoof height. The separately
// warned veteran snap is a disk and has no hollow orbit.
export function chainOrbit(sink: WorldSink, x: number, y: number, inner: number, outer: number, t: number): void {
  if (!(outer > inner && inner > 0 && t >= 0 && t < 1) || !Number.isFinite(x + y + outer)) return;
  const ink = 0x0b0913;
  const mid = (inner + outer) / 2;
  const unit = Math.min(outer - inner, mid * .42);
  const turn = t * Math.PI * 2;
  for (let arm = 0; arm < 2; arm++) {
    // Draw from the loose end to the leading link, alternating face and edge.
    for (let i = 8; i >= 0; i--) {
      const a = turn + arm * Math.PI - i * .262 * unit / mid;
      const radius = mid + (.16 - .04 * i) * unit;
      const px = x + radius * Math.cos(a), py = y + radius * Math.sin(a);
      const tangent = a + Math.PI / 2 - .15;
      const face = i % 2 === 0;
      sink.add('disc', px, py, .19 * unit, (face ? .13 : .076) * unit, tangent, ink, 1);
      sink.add('disc', px, py, .154 * unit, (face ? .096 : .039) * unit, tangent,
        i === 0 ? 0xfff2cb : face ? 0xaaa5a3 : 0x976447, 1);
      if (face) sink.add('disc', px, py, .091 * unit, .043 * unit, tangent, ink, 1);
    }
  }
}
