import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const silk = 'rider/rim-cape-hang-2';
// Only the gathered cloth at the clasp, above the embroidered sun.
const fold = 28 / 80;

// The Countess's silver-trimmed pleats gather beneath one accepted birth.
// Keep the flanking folds low so the central point reads at .35 L.
export function callLA7(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0) || !Number.isFinite(x + y + r + t)) return;
  const p = Math.max(0, Math.min(1, t));
  const loose = (1-p)**2;
  const ink = 0x201524, silver = 0xe5dfdf;
  const painted = frameInfo(silk) && !cutting(sink, x, y, r);
  for (const side of [-1, 1, 0]) {
    const u = side*(.217 + .174*loose);
    const v = side ? .056 + .092*loose : -.046*p;
    const turn = -Math.PI/2 + side*(.43 + .31*loose);
    const length = (side ? .51 : .64 + .16*p)*r;
    const width = (side ? .32 : .43)*r;
    const a = x + u*r, b = y + v*r;
    sink.add('tri', a, b, length, width, turn, ink, 1);
    if (painted) {
      // Mirror the two gathers inward. The clasp sits at the right
      // edge of the frame; rotate local up onto the point of the pleat.
      sink.picture(silk, a, b, (side || 1)*width, length*.8/fold, turn + Math.PI/2,
        side ? 0xab94b5 : 0xd3bad7, 1, .91, fold/2, false, 1-fold);
    } else {
      sink.add('tri', a, b, length*.76, width*.65, turn, side ? 0x9e7098 : 0xb984ad, 1);
    }
    // A narrow silver facing along one edge, not a second spawn circle.
    const bias = (side || 1)*width*.105;
    sink.add('tri', a - Math.sin(turn)*bias, b + Math.cos(turn)*bias,
      length*.62, width*.26, turn, silver, 1);
  }
}
