import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// One frost-iron caltrop per striped patch. The short front tine crosses
// the two splayed feet; the tall ice point stays clear of the patch rim.
const tines = [
  [-1.76, .58, .35, 0x82c5e0],
  [-.43, .50, .29, 0x5792ba],
  [2.73, .54, .31, 0x71a9cb],
  [.92, .41, .29, 0xb5dfed],
] as const;

export function spillLA5(sink: WorldSink, x: number, y: number, r: number, t: number, still: boolean): void {
  if (!(r > 0) || !Number.isFinite(x + y + r + t)) return;
  const settle = still ? 0 : Math.max(0, 1 - Math.max(0, t) * 16);
  const pane = 'body-ice/pane-2';
  const painted = frameInfo(pane) && !cutting(sink, x, y, r);
  for (const [angle, length, width, ice] of tines) {
    const turn = angle - .21 * settle * settle;
    const u = r * Math.cos(turn), v = r * Math.sin(turn);
    // Start just behind the shared hub so the ink joins without a gap.
    const mid = length / 2 - .06;
    if (painted) {
      // Align the pane’s upper-right point with the tine. Its opposite
      // end crosses the hub; the outside stripe stays clear.
      sink.picture(pane, x + mid * u, y + mid * v, .78 * width * r, .86 * length * r,
        turn + 1.16, 0xffffff, 1, .5, .5);
      continue;
    }
    sink.add('tri', x + mid * u, y + mid * v, length * r, width * r, turn, 0x101b2a, 1);
    sink.add('tri', x + mid * u, y + mid * v, length * .71 * r, width * .56 * r, turn, ice, 1);
  }
  if (!painted) sink.add('tri', x - .05 * r, y - .22 * r, .26 * r, .057 * r, -1.74 - .21 * settle * settle, 0xe6f6fa, 1);
}
