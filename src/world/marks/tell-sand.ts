import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

// Only the interior sign. The caller owns the locked wash, rim and wall
// clipping; the Pharaoh's travel seam is a separate harmless prop.
export function sandTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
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
    // The scarab's blue facet lies diagonally under the four rays, inside
    // their travel radius. The cutter clips triangles but not sheet parts.
    const glass = 'field-la4/enemy_la4_obsidian_scarab_guard';
    const art = sink.part && frameInfo(glass);
    if (sink.part && art?.w === 320 && art.h === 171 && !cutting(sink, x, y, radius)) {
      const scale = radius / 17;
      sink.part(glass, x, y, art.w * scale, art.h * scale, turn + Math.PI / 4, 0xffffff, strength,
        106 / art.w, 32 / art.h, false, x - 14 * scale, y - 8 * scale, x + 14 * scale, y + 8 * scale);
    }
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
  const grit = 'floor-la4/grit_1';
  const art = sink.part && frameInfo(grit);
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
      // Keep a bright lip around the sandstone, even at the smallest grain.
      if (sink.part && art?.w === 94 && art.h === 54 && !cutting(sink, x, y, r)) {
        const scale = r / 10;
        sink.part(grit, x, y, art.w * scale, art.h * scale, angle, 0xffffff, strength,
          28.5 / art.w, 27 / art.h, false, x - 7.5 * scale, y - 5 * scale, x + 7.5 * scale, y + 5 * scale);
      }
    }
  }
  return true;
}
