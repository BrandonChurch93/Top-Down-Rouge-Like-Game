// Ashen Citadel. Coordinates are in the field, never the viewport. No simulation RNG is advanced.
import type { WorldPainter } from '../../contracts/world';
import { mix32 } from '../../core/rng';
import { settingWord } from '../../data/settings';
import { ANY, frameInfo, lay, paint } from '../index';
import { BASE_LAY, KEEP } from './look';

const BASE = 'floor-la6/base';
const SCALE = BASE_LAY.side;
const STONE = 0x625350; // mean RGB of cut.py's stone, in the subpixel gaps under the repeat
// Working layout picks in L. Unlike the base, dust, rubble and metal do not come round each period.
const DRESSING = [
  ['floor-la6/dust', 2.57, 0.74, 0.86, 1],
  ['floor-la6/iron', 5.83, 0.44, 0.91, 2],
  ['floor-la6/chips', 3.68, 0.49, 0.93, 3],
] as const;

export const paintAshGround: WorldPainter = (item, sink) => {
  const base = frameInfo(BASE);
  if (!base) return;
  const w = base.wL * SCALE, h = base.hL * SCALE;
  const left = item.x - item.x2 / 2, top = item.y - item.y2 / 2;
  const right = item.x + item.x2 / 2, bottom = item.y + item.y2 / 2;
  sink.add('box', item.x, item.y, item.x2 + 2 * w, item.y2 + 2 * h, 0, STONE, 1);
  for (let j = Math.floor(top / h); j * h < bottom; j++) {
    for (let i = Math.floor(left / w); i * w < right; i++) {
      lay(sink, BASE, (i + 0.5) * w, (j + 0.5) * h, SCALE);
    }
  }
  const keep = KEEP[sink.quality ?? settingWord('graphics_quality')] ?? 1;
  for (const [name, cell, share, opacity, salt] of DRESSING) {
    for (let j = Math.floor(top / cell) - 1; j <= Math.floor(bottom / cell) + 1; j++) {
      for (let i = Math.floor(left / cell) - 1; i <= Math.floor(right / cell) + 1; i++) {
        const hash = mix32(mix32(i) ^ Math.imul(j, 0x9e3779b1) ^ salt);
        if ((hash & 255) / 256 >= share * keep) continue;
        const x = (i + 0.15 + 0.7 * ((hash >>> 8) & 255) / 255) * cell;
        const y = (j + 0.15 + 0.7 * ((hash >>> 16) & 255) / 255) * cell;
        const scale = SCALE * (0.76 + 0.24 * (hash >>> 24) / 255);
        lay(sink, name, x, y, scale, (hash & 0x1000000) !== 0, 0, 0xffffff, opacity);
      }
    }
  }
  // ENEMIES-lords.md l.466: solid basalt inside. Keep even the corners of each fissure beyond the rim.
  const ring = item.lordRing;
  if (!ring) return;
  const fissure = 'floor-la6/fissure';
  const cut = frameInfo(fissure);
  if (!cut) return;
  const reach = Math.hypot(cut.wL, cut.hL) * SCALE / 2;
  const count = Math.ceil(2 * Math.PI * ring.r / (4 * reach));
  for (let i = 0; i < count; i++) {
    const angle = i * 2 * Math.PI / count;
    const radius = ring.r + reach * (1.25 + (mix32(i) & 255) / 255);
    const x = ring.x + Math.cos(angle) * radius, y = ring.y + Math.sin(angle) * radius;
    if (x + reach < left || x - reach > right || y + reach < top || y - reach > bottom) continue;
    lay(sink, fissure, x, y, SCALE, false, angle + Math.PI / 2, 0xffffff, 0.76);
  }
};

/** Called by paintFloors on integration. No fallback for another land and no permanent registration. */
export function paintAshFloor(): void {
  paint('la6', 'ground', 'LA6', ANY, paintAshGround);
}
