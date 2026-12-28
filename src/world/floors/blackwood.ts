// Blackwood Weald, working sheet four (assets-src/floor-la2/blackwood.py).
// All cells are world-space. Only the range visited depends on the camera.
import type { WorldPainter } from '../../contracts/world';
import { mix32 } from '../../core/rng';
import { settingWord } from '../../data/settings';
import { frameInfo, lay } from '../sheets/pack';
import { keepShare } from './layout';
import { shrineFloor } from './blackwood-shrine';
import roads from './blackwood-roads.json';

type Slab = readonly [name: string, x: number, y: number];
const figures = roads as unknown as readonly (readonly Slab[])[];
const grass = 'floor-la2/';
const tile = grass + 'base';
// Return the lifted sheet to the cool low light of the Weald. Keep the
// flowers legible and the worn stones a little brighter than the earth.
const dusk = 0xb9bfc5;
const unit = (n: number): number => n / 0x100000000;

export const paintBlackwood: WorldPainter = (item, sink) => {
  const base = frameInfo(tile);
  if (!base) return;
  const left = item.x - item.x2 / 2, right = left + item.x2;
  const top = item.y - item.y2 / 2, bottom = top + item.y2;
  const keep = keepShare(sink.quality ?? settingWord('graphics_quality'));
  const pitch = base.wL;
  const ring = item.lordRing;
  sink.add('box', item.x, item.y, item.x2 + 2 * pitch, item.y2 + 2 * pitch, 0, 0x454e54, 1);
  for (let j = Math.floor(top / pitch); j * pitch < bottom; j++) {
    for (let i = Math.floor(left / pitch); i * pitch < right; i++) {
      sink.picture(tile, i * pitch, j * pitch, pitch, pitch, 0, ring ? 0x899bc1 : dusk, 1, 0, 0);
    }
  }

  // A margin for the largest picture of each layer, including its offset:
  // no piece of a fork disappears when its centre leaves the window.
  function scatter(step: number, reach: number, salt: number, density: number,
    draw: (x: number, y: number, h: number, i: number, j: number) => void): void {
    for (let j = Math.floor((top - reach) / step); j * step < bottom + reach; j++) {
      for (let i = Math.floor((left - reach) / step); i * step < right + reach; i++) {
        const h = mix32(mix32(i + salt) ^ Math.imul(j, 0x9e3779b1));
        if (unit(h) >= density) continue;
        const x = (i + 0.25 + 0.5 * unit(mix32(h + 1))) * step;
        const y = (j + 0.25 + 0.5 * unit(mix32(h + 2))) * step;
        draw(x, y, mix32(h + 3), i, j);
      }
    }
  }
  // Replace the wandering path, not just the flowers, in the locked clearing.
  if (ring) {
    shrineFloor(item, sink, ring, figures[0]!);
    return;
  }
  scatter(4.6, 4, 51, 0.72 * keep, (x, y, h) => {
    lay(sink, grass + 'moss_' + h % 6, x, y, 1, !!(h & 256), (unit(h) - 0.5) * 1.4, 0xc2d2c8);
  });
  // Sheet four's winding roads: one of sixteen lists per great cell. Use
  // the atlas anchors so trimming cannot pull adjacent slabs apart.
  scatter(14, 16, 40, 0.4, (cx, cy, _h, i, j) => {
    // Shift the lattice, not the rider: the first clearing should have a
    // broken path rather than the empty intersection of four great cells.
    const x = cx + 7, y = cy + 5.5;
    const figure = figures[(i & 3) + 4 * (j & 3)]!;
    for (const [name, dx, dy] of figure) {
      if (x + dx < left - 1 || x + dx > right + 1 || y + dy < top - 1 || y + dy > bottom + 1) continue;
      lay(sink, grass + name, x + dx, y + dy, 1, false, 0, 0xd4d9df);
    }
  });
  scatter(1.24, 0.4, 74, 0.4 * keep, (x, y, h) => {
    lay(sink, grass + 'leaf_' + h % 9, x, y, 1, false, unit(h) * Math.PI * 2, 0xd7b28c);
  });
  scatter(2.15, 1.2, 85, 0.48 * keep, (x, y, h) => {
    // Pairs of unlike undergrowth rather than rows of single flowers.
    lay(sink, grass + 'growth_' + h % 18, x, y, 0.6 + 0.35 * unit(h), !!(h & 64));
    if (h & 128) lay(sink, grass + 'growth_' + (h + 7) % 18, x - 0.34, y + 0.12, 0.55);
  });
};
