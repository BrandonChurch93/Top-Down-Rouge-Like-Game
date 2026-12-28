import type { WorldSink } from '../../contracts/world';

// Triple Briar Lunge: the wide launch bite snaps shut as the forefeet
// brake. Teeth point across the lane so even a clipped step keeps its rim.
export function eliteLA2(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (depth <= 0 || width <= 0) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const snap = t * (2 - t);
  const span = Math.min(depth, width);
  const front = depth * .28;
  for (const side of [-1, 1]) {
    const turn = angle - side * Math.PI / 2;
    const gum = side * width * (.43 - .105 * snap);
    for (const canine of [true, false]) {
      const u = front - span * (canine ? .15 : .394);
      const length = width * (canine ? .32 : .195);
      const base = span * (canine ? .276 : .187);
      const v = gum - side * length * .5;
      const px = x + u * c - v * s, py = y + u * s + v * c;
      sink.add('tri', px, py, length, base, turn, 0x160e0c, 1);
      sink.add('tri', px, py, length * .74, base * .59, turn, canine ? 0xffefd3 : 0xd8b387, 1);
    }
  }
}
