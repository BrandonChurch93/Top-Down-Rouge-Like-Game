import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// Two loose caltrops, not the round gold pickups the same thief drops.
// Three legs brace on the sand; the longer fourth point stands proud.
const spikes = [-1.57, -.31, .98, 2.68] as const;
const ink = 0x291919, bronze = 0xb57030, bevel = 0xf1bb60;
const blade = 'fx-knife/knife';

export function spillLA4(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number, still: boolean): void {
  if (!(r > 0) || !Number.isFinite(x + y + r + t)) return;
  // Only the initial spill tumbles. Leave the striped floor visible
  // between the burrs without pulsing on the patch's repeated hits.
  const loose = still ? 0 : Math.max(0, 1 - 20*Math.max(0, t)) ** 2;
  const art = sink.part && frameInfo(blade);
  for (const side of [-1, 1]) {
    const u = x + side*r*(.245 - .11*loose);
    const v = y + r*(side*.105 - .075*loose);
    const size = r*(side < 0 ? .31 : .255);
    const turn = side*(.38 + loose*1.3);
    const painted = art && art.w === 49 && art.h === 10 && !cutting(sink, u, v, size);
    for (const edge of [true, false]) {
      for (const spike of spikes) {
        const angle = turn + spike;
        const length = size * (spike === spikes[0] ? 1 : .83);
        if (!edge && painted && sink.part) {
          // Keep the ink under the bronze. Only the bevel beyond the
          // guard (21,0)..(49,10) radiates from the shared square hub.
          const cx = u + .42*length*Math.cos(angle), cy = v + .42*length*Math.sin(angle);
          const tint = spike === spikes[0] ? 0xffd782 : 0xffb35c;
          sink.part(blade, cx, cy, length*49/28, .5*size, angle, tint, 1, 35/49, .5, false,
            cx - .5*length, cy - .25*size, cx + .5*length, cy + .25*size);
          continue;
        }
        const d = length * (edge ? .42 : .34);
        sink.add('tri', u + d*Math.cos(angle), v + d*Math.sin(angle),
          length*(edge ? 1.12 : .80), size*(edge ? .68 : .39), angle,
          edge ? ink : spike === spikes[0] ? bevel : bronze, 1);
      }
    }
    sink.add('box', u, v, .49*size, .49*size, turn + .67, 0x76411f, 1);
    sink.add('tri', u - .08*size, v - .09*size, .32*size, .30*size, turn - .64, bevel, 1);
  }
}
