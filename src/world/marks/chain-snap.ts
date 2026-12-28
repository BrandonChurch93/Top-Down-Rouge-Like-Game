import type { WorldSink } from '../../contracts/world';

// The veteran reels both chains back to his boots. The disk underneath,
// not the moving ends of the chains, remains the full hit footprint.
export function chainSnap(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1) || !Number.isFinite(x + y + r)) return;
  const pull = 1 - (1 - t) ** 2;
  const ink = 0x0b0913;
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < 7; i++) {
      // Shorten the exposed length as links disappear under the body.
      const reach = .84 - .31 * pull - .125 * i;
      if (reach < .07) break;
      const a = arm * Math.PI + .42 + .55 * pull - .09 * i;
      const px = x + r * reach * Math.cos(a), py = y + r * reach * Math.sin(a);
      const axis = a + Math.atan(.72 * reach);
      const face = i % 2 === 0;
      sink.add('disc', px, py, .105 * r, (face ? .078 : .046) * r, axis, ink, 1);
      sink.add('disc', px, py, .084 * r, (face ? .054 : .024) * r, axis,
        i === 0 ? 0xfff2cb : face ? 0xaaa5a3 : 0x976447, 1);
      if (face) sink.add('disc', px, py, .05 * r, .024 * r, axis, ink, 1);
    }
  }
}
