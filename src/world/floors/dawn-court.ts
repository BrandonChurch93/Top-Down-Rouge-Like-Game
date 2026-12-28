import type { WorldItem, WorldSink } from '../../contracts/world';
import { proseNumber } from '../../data/views';
import { frameInfo, lay } from '../sheets/pack';
import { FLAG } from '../sheets/words';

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
