import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

// Only the interior sign. The caller owns the locked wash, rim and wall
// clipping; the Pharaoh's travel seam is a separate harmless prop.
export function sandTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (it.form !== 'tell') return false;
  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const still = (it.flags & REDUCE_MOTION_BIT) !== 0;
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  const bright = n.palette.bright;
  const strength = still ? 0.55 + 0.45 * t : 1;

  if (it.card === 'D1' && card.kind === 'lane') {
    // Each stone owns its clipped rectangle: no common origin or shared
    // span across the safe seam, even when a line runs towards negative x.
    const { len, reach, turn } = laneFrame(card);
    const half = len / 2 + (card.square ? reach : 0) - inset;
    const radius = Math.min(0.29, card.r - inset, half * 0.45);
    if (!(radius > 3 * w.surround) || !Number.isFinite(half + turn)) return false;
    const along = still ? 0 : (2 * t - 1) * (half - radius);
    const x = (card.x + card.x2) / 2 + Math.cos(turn) * along;
    const y = (card.y + card.y2) / 2 + Math.sin(turn) * along;
    // Four tapered rays meet at one bright point. Use triangles rather
    // than sprites so the existing arena cutter can clip each ray.
    for (let pass = 0; pass < 2; pass++) {
      const pad = pass === 0 ? 0 : w.surround;
      for (let i = 0; i < 4; i++) {
        const a = turn + i * Math.PI / 2;
        const length = radius * (i % 2 === 0 ? 1 : 0.8) - pad;
        sink.add('tri', x + Math.cos(a) * length / 2, y + Math.sin(a) * length / 2,
          length, radius * 0.8 - 2 * pad, a, pass === 0 ? n.edge : bright, pass === 0 ? 1 : strength);
      }
    }
    return true;
  }

  if (it.card !== 'D3' || card.kind !== 'round' || card.hole > 0) return false;
  const grain = Math.max(0.052, w.pale);
  const outer = card.r - inset - grain - w.surround;
  if (!(outer > 6 * grain && Number.isFinite(outer))) return false;
  // Three staggered streams drain towards the locked point. Each grain
  // follows one continuous spiral, never jumping back to the rim.
  const travel = still ? 0 : t;
  for (let arm = 0; arm < 3; arm++) {
    for (let i = 0; i < 5; i++) {
      const fraction = (i + 1) / 5;
      const angle = arm * Math.PI * 2 / 3 + fraction * 2.4 + travel * Math.PI;
      const distance = outer * (0.14 + 0.86 * fraction) * (1 - 0.64 * travel);
      const x = card.x + Math.cos(angle) * distance;
      const y = card.y + Math.sin(angle) * distance;
      const r = grain * (0.65 + 0.35 * fraction);
      sink.add('disc', x, y, r + w.surround, r + w.surround, 0, n.edge, 1);
      sink.add('disc', x, y, r, r, 0, bright, strength);
    }
  }
  return true;
}
