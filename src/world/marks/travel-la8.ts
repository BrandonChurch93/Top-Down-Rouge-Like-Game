import type { WorldSink } from '../../contracts/world';

const ink = 0x000000;

/** Clockwise and Cross Dive: the two lowest ranks of iron flight feathers.
 * Keep the cuts parallel to the lane so even a clipped first step fits. */
export function swoopLA8(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0 && t >= 0 && t < 1)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const w = Math.min(0.52, width * 0.22), d = Math.min(depth, w * 1.45);
  const beat = Math.sin(Math.PI * t), fade = Math.min(1, 8 * (1 - t));
  for (let side = -1; side <= 1; side += 2) {
    for (let rank = 0; rank < 2; rank++) {
      const length = d * (0.86 - rank * 0.26);
      const along = depth * 0.5 - length * 0.5 - d * (0.09 - beat * 0.05 + rank * 0.28);
      const across = side * (width * 0.5 - w * (0.44 + rank * 0.37 - beat * 0.1));
      const u = x + c * along - s * across, v = y + s * along + c * across;
      sink.add('tri', u, v, length, w * 0.56, angle, ink, fade);
      sink.add('tri', u - c * length * 0.04, v - s * length * 0.04,
        length * 0.8, w * 0.39, angle, 0xe4ac54, fade);
      // Inset the iron toward the body to expose the outer gilt cutting edge.
      sink.add('tri', u - c * length * 0.1 + s * side * w * 0.04,
        v - s * length * 0.1 - c * side * w * 0.04, length * 0.64, w * 0.25, angle, 0x373443, fade);
    }
  }
}

/** Leap the Rail: stagger the marble forelegs, not the width of the hit. */
export function goreLA8(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0 && t >= 0 && t < 1)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const w = Math.min(0.35, width * 0.18), d = Math.min(depth, w * 1.65);
  const stride = Math.cos(4 * Math.PI * t), fade = Math.min(1, 8 * (1 - t));
  for (let side = -1; side <= 1; side += 2) {
    const along = depth * 0.5 - d * (0.54 + side * 0.1 * stride);
    const across = side * width * 0.32;
    const u = x + c * along - s * across, v = y + s * along + c * across;
    sink.add('box', u, v, d * 0.66, w * 0.58, angle, ink, fade);
    sink.add('box', u, v, d * 0.55, w * 0.41, angle, 0x514e59, fade);
    sink.add('tri', u, v, d * 0.49, w * 0.18, angle, 0xb7a998, fade);
    const toeX = u + c * d * 0.21, toeY = v + s * d * 0.21;
    sink.add('box', toeX, toeY, d * 0.39, w, angle, ink, fade);
    sink.add('box', toeX, toeY, d * 0.27, w * 0.82, angle, 0xb57430, fade);
    sink.add('box', toeX - c * d * 0.06, toeY - s * d * 0.06, d * 0.08, w * 0.79, angle, 0xffde8b, fade);
  }
}
