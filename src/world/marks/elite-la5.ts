import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// Frost-Wake Drag tears loose a fan of ice, not Glacial Cleave's line marks.
export function eliteLA5(sink: WorldSink, x: number, y: number, angle: number, radius: number, half: number, t: number): void {
  if (!(radius > 0 && half > 0) || !Number.isFinite(x + y + angle + radius + half + t)) return;
  const p = Math.max(0, Math.min(1, t));
  const spray = p * (2 - p);
  const alpha = 1 - .65 * p ** 4;
  const fork = 'body-ice/pane-1', point = 'body-ice/pane-2';
  const painted = frameInfo(fork) && frameInfo(point) && !cutting(sink, x, y, radius);
  const shard = (offset: number, start: number, length: number, ice: string): void => {
    const turn = angle + offset * half;
    const c = Math.cos(turn), s = Math.sin(turn);
    const base = start + .19 * spray;
    // Limit the two rear corners by their angular clearance at the base.
    const w = radius * Math.min(.105, 2 * base * Math.tan(Math.min(.5, .19 * half)));
    const h = radius * length * (.72 + .28 * spray);
    const reach = radius * base + h / 2;
    const bx = x + reach * c, by = y + reach * s;
    if (painted) {
      // The panes point up. Even the longest reach ends at .87 radius
      // or less, leaving the front corners clear of the outer arc.
      sink.picture(ice, bx, by, w, h, turn + Math.PI / 2, 0xffffff, alpha, .5, .5);
      return;
    }
    sink.add('tri', bx, by, h, w, turn, 0x0b1521, alpha);
    sink.add('tri', bx - .05 * h * c, by - .05 * h * s, .72 * h, .66 * w, turn, 0x6396b5, alpha);
    sink.add('tri', bx - .10 * w * s, by + .10 * w * c, .58 * h, .22 * w, turn, 0xe1f7ff, alpha);
  };
  shard(-.68, .34, .24, fork);
  shard(-.31, .24, .39, point);
  shard(.04, .39, .29, fork);
  shard(.32, .21, .32, point);
  shard(.69, .32, .30, fork);
}
