// Highdawn Terrace: flat marble, faint gilding, then the locked lord's Dawn Compass.
import type { WorldPainter } from '../../contracts/world';
import { mix32 } from '../../core/rng';
import { settingWord } from '../../data/settings';
import { frameInfo, lay } from '../sheets/pack';
import { keepShare } from './layout';
import { dawnCourt } from './dawn-court';

const stone = 'floor-la8/base';
const arc = 'floor-la8/arc';
const chain = 'floor-la8/chain';
const star = 'floor-la8/star';
const leaf = 'floor-la8/leaf';
const quarter = Math.PI / 2;
const radius = 3.5; // LA8-dawnreach-terrace.md, The arena floor; not the wall radius.
const unit = (h: number): number => h / 0x100000000;

export const paintHighdawn: WorldPainter = (item, sink) => {
  const base = frameInfo(stone);
  if (!base) return;
  const left = item.x - item.x2 / 2, right = left + item.x2;
  const top = item.y - item.y2 / 2, bottom = top + item.y2;
  const pitch = base.wL;
  sink.add('box', item.x, item.y, item.x2 + 2 * pitch, item.y2 + 2 * pitch, 0, 0x92a3b7, 1);
  for (let j = Math.floor(top / pitch); j * pitch < bottom; j++) {
    for (let i = Math.floor(left / pitch); i * pitch < right; i++) {
      sink.picture(stone, i * pitch, j * pitch, pitch, pitch, 0, 0xffffff, 1, 0, 0);
    }
  }

  const ring = item.lordRing;
  const keep = keepShare(sink.quality ?? settingWord('graphics_quality'));
  const clear = (x: number, y: number, margin: number): boolean =>
    !ring || Math.hypot(x - ring.x, y - ring.y) > Math.max(ring.r, 4.7) + margin;

  // Staggered fragments of old inlay. No field ornament gets cardinal stars,
  // a closed bright rim or the animation of an attack mark.
  const step = 6.9;
  for (let j = Math.floor((top - 4) / step); j * step < bottom + 4; j++) {
    const offset = (j & 1) * step / 2;
    for (let i = Math.floor((left - 4 - offset) / step); i * step + offset < right + 4; i++) {
      const x = i * step + offset, y = j * step;
      if (!clear(x, y, 3.6)) continue;
      const h = mix32(mix32(i + 83) ^ j);
      for (let k = 0; k < 4; k++) {
        if (k === (h & 3)) continue;
        // The source quadrant runs from east to south, about its top-left pivot.
        if ((k === 0 || k === 3 ? x > right + 0.1 : x < left - 0.1) ||
            (k < 2 ? y > bottom + 0.1 : y < top - 0.1)) continue;
        const a = k * quarter;
        lay(sink, arc, x, y, 1, false, a, 0xffefdb, 0.46);
        if (k === ((h >>> 4) & 3)) continue;
        lay(sink, arc, x, y, 0.8, false, a, 0xffefdb, 0.29);
        const b = a + 0.35 + 0.8 * unit(mix32(h + k));
        lay(sink, chain, x + 3.15 * Math.cos(b), y + 3.15 * Math.sin(b), 1, false, b + quarter, 0xffffff, 0.75);
      }
    }
  }

  // Small drifts of fallen birch leaves; thin whole drifts, never the compass.
  const cell = 2.5;
  for (let j = Math.floor((top - 0.6) / cell); j * cell < bottom + 0.6; j++) {
    for (let i = Math.floor((left - 0.6) / cell); i * cell < right + 0.6; i++) {
      const h = mix32(mix32(i + 29) ^ Math.imul(j, 0x9e3779b1));
      if (unit(h) >= keep * 0.42) continue;
      const x = (i + unit(mix32(h + 1))) * cell, y = (j + unit(mix32(h + 2))) * cell;
      if (!clear(x, y, 0.6)) continue;
      for (let k = 0; k <= h % 4; k++) {
        const a = unit(mix32(h + 3 + k)) * Math.PI * 2;
        lay(sink, leaf, x + 0.14 * k * Math.cos(a), y + 0.14 * k * Math.sin(a), 0.66 + k * 0.1, false, a);
      }
    }
  }

  if (!ring) return;
  const spacing = dawnCourt(item, sink, ring);
  for (let k = 0; k < 4; k++) {
    const a = k * quarter;
    lay(sink, arc, ring.x, ring.y, 1, false, a);
    lay(sink, arc, ring.x, ring.y, 1.31, false, a, 0xffffff, 0.55);
    for (const b of [a + 0.48 + spacing, a + 1.09 - spacing]) {
      lay(sink, chain, ring.x + 4 * Math.cos(b), ring.y + 4 * Math.sin(b), 1, false, b + quarter);
    }
  }
  // All four joints under their stars, including the join at east.
  for (let k = 0; k < 4; k++) {
    const a = k * quarter;
    lay(sink, star, ring.x + radius * Math.cos(a), ring.y + radius * Math.sin(a));
  }
};
