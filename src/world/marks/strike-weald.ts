import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

// Weathered oak and mossy sod, not additional warning colours.
const BARK = 0x956641, SAPWOOD = 0xc69e6b, EARTH = 0x805a42, MOSS = 0x808052;

const roots = 'field-la2/enemy_la2_root_creeper';
const log = 'props-la2/long';

export function wealdStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent') return;
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  if (it.card === 'W3' && card.kind === 'round' && !card.hole) {
    // Three split roots curl in from the broken ground. Leave the middle
    // open and the contact key alone in charge of when the tips appear.
    const r = card.r - inset;
    if (!(r > 0)) return;
    const art = sink.part && frameInfo(roots);
    for (const angle of [-.36, 1.82, 3.51]) {
      const dx = r * Math.cos(angle), dy = r * Math.sin(angle);
      // The Creeper's trailing fork only. Its half-diagonal is .34r,
      // leaving the centre and the rim open even as the fork turns.
      const cx = card.x + .58 * dx, cy = card.y + .58 * dy;
      if (sink.part && art && art.w === 192 && art.h === 131 && !cutting(sink, cx, cy, .35*r)) {
        const scale = r / 150;
        sink.part(roots, cx, cy, 192 * scale, 131 * scale, angle + .92, 0xffffff, 1,
          41 / 192, 100 / 131, false, cx - 41*scale, cy - 30*scale, cx + 41*scale, cy + 30*scale);
        continue;
      }
      for (const outline of [true, false]) {
        function tine(a: number, b: number, c: number, d: number, width: number, colour: number): void {
          const x = card.x + a*dx - b*dy, y = card.y + a*dy + b*dx;
          const u = (c-a)*dx - (d-b)*dy, v = (c-a)*dy + (d-b)*dx;
          sink.add('tri', x + u/2, y + v/2, Math.hypot(u, v) * (outline ? 1 : .78),
            r * width * (outline ? 1 : .56), Math.atan2(v, u), outline ? n.edge : colour, 1);
        }
        tine(.81, -.19, .40, .14, .27, BARK);
        tine(.58, -.02, .24, -.13, .16, SAPWOOD);
        tine(.68, -.08, .64, .26, .12, BARK);
      }
    }
  }
  // The lane is the lock, not the travelling blade. Split only the live
  // box, leaving the bright leading edge and the floor behind it untouched.
  if (it.card !== 'W5' || card.kind !== 'lane' || !it.liveBox) return;
  const { x, y, hx, hy, w: width } = it.liveBox;
  const half = Math.hypot(hx, hy);
  const run = half - Math.min(w.pale, half / 2) - inset;
  const room = width - inset;
  if (!(run > 0 && room > 0)) return;
  const turn = Math.atan2(hy, hx);
  const wood = sink.part && frameInfo(log);
  sink.add('tri', x, y, run * 1.9, room * .42, turn, n.edge, 1);
  for (const side of [-1, 1]) {
    // Offset broken lips of turf, with a dark cleft narrowing to a point.
    const ax = x - side * hy / half * room * .38;
    const ay = y + side * hx / half * room * .38;
    sink.add('tri', ax, ay, run * 1.9, room * .76, turn, n.edge, 1);
    const bx = ax + (side * .30 * run * hx - side * .31 * room * hy) / half;
    const by = ay + (side * .30 * run * hy + side * .31 * room * hx) / half;
    // Splinters face the front; turn the moss outwards on either lip.
    // Pictures bypass cuts, so keep the original fill at cover.
    const painted = wood && wood.w === 256 && wood.h === 99 && run > .2 * room &&
      !cutting(sink, ax, ay, Math.hypot(.67*run, .22*room)) &&
      !cutting(sink, bx, by, Math.hypot(.23*run, .16*room));
    if (painted && sink.part) {
      sink.part(log, ax, ay, -256 * 1.34*run / 101, -side * 99 * .44*room / 53, turn, 0xffffff, 1,
        98.5 / 256, 55.5 / 99, false, ax - .67*run, ay - .22*room, ax + .67*run, ay + .22*room);
    } else sink.add('tri', ax, ay, run * 1.34, room * .44, turn, EARTH, 1);
    sink.add('diamond', bx, by, run, room * .54, turn, n.edge, 1);
    if (painted && sink.part) {
      sink.part(log, bx, by, 256 * .46*run / 40, -side * 99 * .32*room / 28, turn, 0xffffff, 1,
        183 / 256, 38 / 99, false, bx - .23*run, by - .16*room, bx + .23*run, by + .16*room);
    } else sink.add('diamond', bx, by, run * .65, room * .32, turn, MOSS, 1);
  }
}
