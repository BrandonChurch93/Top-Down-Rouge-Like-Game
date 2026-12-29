import type { WorldItem, WorldSink } from '../../contracts/world';
import { proseNumber } from '../../data/views';
import { frameInfo, lay } from '../sheets/pack';
import { FLAG } from '../sheets/words';
import type { PictureSink } from '../../scenes/level/table';

// The north stair in the approved Terrace. Follow the drawn arena even
// during the walk in, before the locked compass has a floor of its own.
// Four shallow courses end short of the outer inlay. No solid or raised lip.
export function dawnSteps(ring: { x: number; y: number; size: number }, sink: PictureSink): void {
  const stone = 'floor-la8/base';
  if (!sink.part || !frameInfo(stone)) return;
  const sweep = .164;
  const cy = ring.y - ring.size - 1.64;
  for (let row = 3; row >= 0; row--) {
    const radius = 2.54 + row * .56;
    const half = radius * Math.tan(sweep / 2);
    for (let i = -3; i <= 3; i++) {
      const a = i * sweep, c = Math.cos(a), s = Math.sin(a);
      const x = ring.x + radius*s, y = cy + radius*c;
      // Cut successive stones from the same blue-grey pavement rather
      // than shrinking the whole ten-length texture onto each tread.
      const u = .5 + .105*i, v = .25 + .13*row;
      const lip = (offset: number, depth: number, colour: number, alpha: number) =>
        sink.add('box', x + offset*s, y + offset*c, 2*half + .07, depth, -a, colour, alpha);
      lip(.31, .14, 0x393443, .65);
      sink.part(stone, x, y, 10, 10, -a, 0xfff8ea, 1, u, v, false,
        x-half-.025, y-.33, x+half+.025, y+.24);
      lip(.222, .045, 0xfff6dc, .86);
      if (Math.abs(i) === 3) {
        const side = Math.sign(i)*(half-.055);
        sink.add('box', x + side*c, y - side*s, .045, .54, -a, 0xc0954b, .85);
      }
    }
  }
}

/** Frame the four approaches without putting scenery on playable marble.
 * Returns the inward turn of each pair of links, never of the compass itself. */
export function dawnCourt(item: WorldItem, sink: WorldSink, ring: NonNullable<WorldItem['lordRing']>): number {
  const phase = item.picture;
  if (phase !== 1 && phase !== 2 && phase !== 3) return 0;
  const outside = ring.r + proseNumber('boss_arena_band_L') + 0.12;
  for (let i = 0; i < 4; i++) {
    for (const offset of [-0.44, -0.24, Math.PI / 4, 0.24, 0.44]) {
      const key = offset === Math.PI / 4 ? 'props-la8/medium' : 'props-la8/pillar';
      const f = frameInfo(key);
      if (!f) continue;
      const a = i * Math.PI / 2 + offset, c = Math.cos(a), s = Math.sin(a);
      // Project the full upright cut onto the outward normal. In particular
      // the crown of a southern birch reaches much farther in than its foot.
      const dx = (c > 0 ? f.ax : 1 - f.ax) * f.wL;
      const dy = (s > 0 ? f.ay : 1 - f.ay) * f.hL;
      const r = outside + Math.abs(c) * dx + Math.abs(s) * dy;
      lay(sink, key, ring.x + r * c, ring.y + r * s, 1, false, 0, 0xe0e6ef, 0.86);
    }
  }
  // R6 and R8 originate at the fixed inlay, not the moving lord.
  lay(sink, 'floor-la8/star', ring.x, ring.y, 1.65, false, 0, 0xffffff, 0.7);
  const { stateSince, until } = item;
  let step = phase - 1;
  if (phase > 1 && item.state === 'break' && !(item.flags & FLAG.reduceMotion) &&
      stateSince !== undefined && until !== undefined && until > stateSince && sink.now !== undefined) {
    const t = Math.min(1, Math.max(0, (sink.now - stateSince) / (until - stateSince)));
    step += t * t * (3 - 2 * t) - 1;
  }
  return step * 0.11;
}
