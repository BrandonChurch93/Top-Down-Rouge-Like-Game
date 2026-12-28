import type { WorldSink } from '../../contracts/world';

// Soot and worn bone from the Thrall. Keep the floor visible between the curls:
// this is a place an add will rise, not a landing hit.
export function callLA6(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0)) return;
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < 3; i++) {
      const a = arm * Math.PI + 3.8 * t + .62 * i;
      const d = r * (.62 - .21 * t - .11 * i);
      const cx = x + Math.cos(a) * d;
      const cy = y + Math.sin(a) * d;
      const turn = a + Math.PI / 2 + .34;
      const length = r * (.20 - .035 * i);
      sink.add('disc', cx, cy, length, .082 * r, turn, 0x000000, .86);
      sink.add('disc', cx, cy, length - .03 * r, .048 * r, turn, 0xd2c0ab, .91);
    }
  }

  // Stagger the drops and fade them at both ends so none jumps back up.
  for (let i = -1; i <= 1; i++) {
    const fall = (t + .5 + .33 * i) % 1;
    const alpha = Math.sin(Math.PI * fall);
    const cx = x + i * r * (.36 - .14 * fall);
    const cy = y + (fall - .5) * 1.05 * r;
    sink.add('diamond', cx, cy, .26 * r, .29 * r, .21, 0x000000, alpha);
    sink.add('diamond', cx, cy, .15 * r, .18 * r, .21, 0xe9b873, alpha);
  }
}
