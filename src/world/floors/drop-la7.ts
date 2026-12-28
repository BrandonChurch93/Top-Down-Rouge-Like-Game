import type { WorldSink } from '../../contracts/world';
import { DUST_CLOUD_PUFFS } from '../effects/cloud';

// S2 has no block life. The scene supplies altitude and the hanging cloud
// takes over at contact; the Keep's cracks and rubble never apply here.
export function dropLA7(sink: WorldSink, x: number, y: number, r: number,
  phase: 'fall' | 'rest' | 'spent' | 'shattered', t: number, alpha: number, _cracked: boolean): void {
  if (phase !== 'fall' || !(r > 0 && alpha > 0) || !Number.isFinite(x + y + r + t + alpha)) return;
  const p = Math.min(1, Math.max(0, t));
  const split = Math.max(0, (p - .76) / .24);
  const burst = split * split * (3 - 2 * split);
  const opacity = Math.min(1, alpha);
  function puff(index: number, dx: number, dy: number, w: number, h: number, turn: number, strength: number): void {
    sink.picture(DUST_CLOUD_PUFFS[index]!, x + dx * r, y + dy * r, w * r, h * r, turn,
      0xffffff, opacity * strength, .5, .5);
  }

  // A dense, rolling heart with loose scales streaming up behind it.
  // Flatten the heart and peel the ragged pieces sideways into the haze.
  puff(5, -.08, -.32 - .14 * p + .41 * burst, 1.04, .88, -.42 * p, .5 - .32 * burst);
  puff(0, 0, .02, 1.34 + .36 * burst, 1.34 - .82 * burst, .26 * (p - burst), .96 - .57 * burst);
  for (const side of [-1, 1]) {
    const reach = .24 + .40 * burst;
    puff(side < 0 ? 2 : 3, side * reach, side * .06 + .08 * burst,
      side * (.92 - .28 * burst), .82 - .34 * burst, side * (.42 * p - .68 * burst), .84 - .24 * burst);
    puff(4, side * (reach + .10), -.10 + side * .12,
      side * (.99 - .49 * burst), .91 - .31 * burst, side * (.62 + .54 * p), .63);
  }
}
