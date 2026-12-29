// Flat, walkable sand and buried flagstones. Sand Ridges belong to the rules,
// never this decoration pass (assets-src/floor-la4/RECIPE.md).
import type { WorldPainter } from '../../contracts/world';
import { mix32 } from '../../core/rng';
import { settingWord } from '../../data/settings';
import { frameInfo, lay } from '../sheets/pack';
import { deckOf, keepShare } from './layout';
import { pharaohCourt } from './pharaoh-court';

const part = 'floor-la4/';
const tile = part + 'base';
const unit = (n: number): number => n / 0x100000000;

export const paintScorched: WorldPainter = (item, sink) => {
  const base = frameInfo(tile);
  if (!base) return;
  const left = item.x - item.x2 / 2, right = left + item.x2;
  const top = item.y - item.y2 / 2, bottom = top + item.y2;
  const pitch = base.wL;
  sink.add('box', item.x, item.y, item.x2 + 2*pitch, item.y2 + 2*pitch, 0, 0xcf8f5c, 1);
  for (let j = Math.floor(top / pitch); j * pitch < bottom; j++) {
    for (let i = Math.floor(left / pitch); i * pitch < right; i++) {
      sink.picture(tile, i * pitch, j * pitch, pitch, pitch, 0, 0xffffff, 1, 0, 0);
    }
  }

  // Each layer has its own world grid. The visible range never seeds a mark.
  function scatter(step: number, reach: number, salt: number, density: number,
    draw: (x: number, y: number, h: number) => void): void {
    for (let j = Math.floor((top-reach)/step); j*step < bottom+reach; j++) {
      for (let i = Math.floor((left-reach)/step); i*step < right+reach; i++) {
        const h = mix32(mix32(i+salt) ^ Math.imul(j, 0x9e3779b1));
        if (unit(h) >= density) continue;
        const x = (i + .12 + .76*unit(mix32(h+1))) * step;
        const y = (j + .12 + .76*unit(mix32(h+2))) * step;
        draw(x, y, mix32(h+3));
      }
    }
  }
  const ring = item.lordRing;
  const deck = deckOf(item.bounds);
  if (deck && !ring) {
    // The bridge runs along X. Keep the broken courses bonded to the
    // parapets, with wind-scoured gaps crossing several rows at a time.
    const rows = Math.max(1, Math.round((deck.y1 - deck.y0) / 1.8));
    const rise = (deck.y1 - deck.y0) / rows;
    for (let j = 0; j < rows; j++) {
      const y = deck.y0 + (j + .5) * rise;
      if (y < top - 1 || y > bottom + 1) continue;
      const offset = (j % 2) * 1.55;
      for (let i = Math.floor((left - offset - 1.7) / 3.1); ; i++) {
        const x = i * 3.1 + offset;
        if (x > right + 1.7) break;
        const h = mix32(mix32(i + 179) ^ Math.imul(j, 0x9e3779b1));
        const drift = Math.sin(.38 * x + .57 * y) + .35 * Math.sin(.93 * y);
        if (j > 0 && j < rows - 1 && drift + .48 * unit(h) > 1) continue;
        lay(sink, part + 'flags_' + h%5, x, y, 1, !!(h & 16));
      }
    }
  }
  // Short, interrupted runs of paving. Offset along the same axis as the
  // flags so missing stones open into the sand rather than a hard path edge.
  else scatter(8.6, 6, 179, .79, (x, y, h) => {
    const angle = -.58 + .18 * unit(h);
    if (ring && Math.hypot(x-ring.x, y-ring.y) <= ring.r + 2) return;
    lay(sink, part + 'flags_' + h%5, x, y, 1, false, angle);
    if (h & 16) {
      const u = x+3.55*Math.cos(angle), v = y+3.55*Math.sin(angle);
      if (!ring || Math.hypot(u-ring.x, v-ring.y) > ring.r + 2)
        lay(sink, part + 'flags_' + (h+2)%5, u, v, 1, false, angle);
    }
  });
  scatter(4.1, 3, 61, .76, (x, y, h) => {
    if (ring && Math.hypot(x-ring.x, y-ring.y) <= ring.r + 3) return;
    lay(sink, part + 'wind_' + h%3, x, y, .82 + .38*unit(h), false, -.28 + .19*unit(mix32(h)));
  });
  const keep = keepShare(sink.quality ?? settingWord('graphics_quality'));
  scatter(2.1, 1, 301, .48*keep, (x, y, h) => {
    if (ring && Math.hypot(x-ring.x, y-ring.y) <= ring.r + 1) return;
    const k = h%3 + (h & 8 ? 0 : 3);
    lay(sink, part + 'grit_' + k, x, y, .58 + .42*unit(h), !!(h & 64));
  });
  if (ring) pharaohCourt(item, sink, ring);
};
