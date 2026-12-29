import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const basalt = 'props-la6/medium';
const fracture = 'floor-la6/fissure';
const tipAngle = Math.atan2(-50, 38);

// Ember Vault: one piece of jagged slag per striped patch. The two splayed
// feet catch first; the tall barb rocks back over the hot fracture.
export function trapLA6(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number, still: boolean): void {
  if (!(r > 0 && t >= 0 && t <= 1)) return;
  const age = still ? .5 : t;
  const drop = Math.min(1, age / .04);
  const settle = Math.min(1, Math.max(0, (age - .04) / .06));
  const kick = 4 * settle * (1 - settle);
  const turn = -.32 * (1 - drop) + .14 * kick;
  const cy = y + r * (.085 - .22 * (1 - drop * drop) - .055 * kick);
  const ink = 0x160f10;
  const rock = sink.part && frameInfo(basalt), heat = sink.part && frameInfo(fracture);
  // The farthest crop corner is 66.3 px from the foot, or <.48r
  // on the longest barb. Leave the outer stripes to the patch.
  const painted = rock && rock.w === 197 && rock.h === 207 && heat && heat.w === 181 && heat.h === 104
    && !cutting(sink, x, cy, .48*r);

  function spike(angle: number, length: number, width: number, face: number): void {
    const a = angle + turn;
    if (painted && sink.part && rock) {
      // Pivot the free basalt point (143,2) about its foot at (105,52).
      const scale = length*r/63;
      sink.part(basalt, x, cy, rock.w*scale, rock.h*scale, a - tipAngle, 0xffce99, 1,
        105/rock.w, 52/rock.h, false, x - 21*scale, cy - 52*scale, x + 41*scale, cy);
      return;
    }
    const dx = Math.cos(a) * length * r, dy = Math.sin(a) * length * r;
    sink.add('tri', x + dx * .5, cy + dy * .5, length * r, width * r, a, ink, 1);
    sink.add('tri', x + dx * .43, cy + dy * .43, length * r * .72, width * r * .6, a, face, 1);
  }

  spike(-.62, .39, .23, 0xa54927);
  spike(2.77, .45, .25, 0x765d53);
  spike(.54, .42, .24, 0xd45221);
  spike(-1.72, .44, .27, 0xff822d);
  if (painted && sink.part && heat) {
    // The fork in the floor's lava seam binds all four roots.
    const half = .14*r, scale = half/23;
    sink.part(fracture, x, cy, heat.w*scale, heat.h*scale, turn + .45, 0xffffff, 1,
      33/heat.w, 23/heat.h, false, x-half, cy-half, x+half, cy+half);
    return;
  }
  sink.add('box', x, cy, .23*r, .19*r, turn + .45, ink, 1);
  sink.add('box', x, cy, .14*r, .075*r, turn - .72, 0xffaa48, 1);
}
