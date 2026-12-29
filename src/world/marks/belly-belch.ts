import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// ENEMIES-elites:188. Carry the waist mist out on impact, flatten the
// skirt by S2, then break it up as the belt recoils. No persistent pool.
const wisps = [-2.88, -1.66, -.48, .35, 1.46, 2.43] as const;

export function bellyBelch(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const sweep = Math.min(1, t * 2.4);
  const thin = Math.max(0, (t - .46) / .54);
  const mist = frameInfo('fx-steel/puff-2') && frameInfo('fx-steel/puff-4') && !cutting(sink, x, y, r);
  for (let i = 0; i < wisps.length; i++) {
    const a = wisps[i]!, u = Math.cos(a), v = Math.sin(a);
    const small = i % 2 === 1;
    const alpha = (1 - thin) * (small ? 1 - thin : 1);
    const d = r * (.46 + .39 * sweep - (small ? .09 : 0) - .06 * thin);
    const px = x + d * u, py = y + d * v;
    const h = r * (.19 - .071 * sweep) * (1 - .52 * thin);
    const w = r * (small ? .164 : .218) * (1 - .34 * thin);
    if (mist) {
      // Turn the torn tops outward. Offset the acid light over a dark
      // underside, keeping even the bright edge within d + h.
      const puff = small ? 'fx-steel/puff-4' : 'fx-steel/puff-2';
      const turn = a + Math.PI / 2;
      sink.picture(puff, px - .1*h*u, py - .1*h*v, 2*w, 1.8*h, turn, 0x101308, .91*alpha, .5, .5);
      sink.picture(puff, px + .12*h*u, py + .12*h*v, 1.86*w, 1.76*h, turn, 0xd4f329, .95*alpha, .5, .5);
      continue;
    }
    sink.add('disc', px, py, h, w, a, 0x101308, .91 * alpha);
    sink.add('disc', px, py, .82 * h, .91 * w, a, 0x71800f, .95 * alpha);
    const lip = .43 * h, curl = (small ? -.34 : .34) * w;
    sink.add('disc', px + lip * u - curl * v, py + lip * v + curl * u,
      .48 * h, .51 * w, a, 0xb4ce24, .88 * alpha);
  }
}
