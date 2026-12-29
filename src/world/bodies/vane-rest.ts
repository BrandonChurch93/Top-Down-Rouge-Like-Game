import type { WorldItem, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';

// For a failed group restore only. Vane's first two rests share sheet 15;
// his third is on 16. Sheet 17 has only attack keys, never a neutral pose.
const part = 'body-la1-castellan-vane';
const rests = [1, 2, 3].map(phase => ({
  body: `${part}/p${phase}-rest-1`,
  edge: `${part}/edge-p${phase}-rest-1`,
}));

/** Return false to leave the ordinary fallback in charge. Never stand a fallen lord back up. */
export function paintVaneRest(item: WorldItem, sink: WorldSink): boolean {
  if (item.kind !== 'enemy' || item.look !== 'enemy_la1_castellan_vane' || item.form !== 'boss' ||
      item.deadAt !== undefined || item.state === 'dying') return false;

  const phase = item.picture === 3 ? 3 : item.picture === 2 ? 2 : 1;
  // Prefer the closest earlier phase before borrowing a later costume.
  for (const n of phase === 3 ? [3, 2, 1] : phase === 2 ? [2, 1, 3] : [1, 2, 3]) {
    const { body, edge } = rests[n - 1]!;
    const f = frameInfo(body), outline = frameInfo(edge);
    if (!f || !outline) continue;
    sink.picture(body, item.x, item.y, f.wL * item.facing, f.hL, 0, 0xffffff, 1, f.ax, f.ay);
    sink.picture(edge, item.x, item.y, outline.wL * item.facing, outline.hL, 0, 0xffffff, 1, outline.ax, outline.ay);
    return true;
  }
  return false;
}
