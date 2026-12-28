// Gloaming Glade. The moss, cobbles and flowers are separate cuts of LA7.
import type { WorldPainter, WorldSink } from '../../contracts/world';
import { mix32 } from '../../core/rng';
import { settingWord } from '../../data/settings';
import { frameInfo, lay } from '../sheets/pack';
import { keepShare } from './layout';

const glade = 'floor-la7/';
const base = glade + 'base';
const unit = (n: number): number => n / 0x100000000;

// Broad overlapping moss leaves, not a perimeter or a timer. Stagger the
// tips and tuck the shorter row between them, with one sprig at the heart.
function rosette(sink: WorldSink, x: number, y: number): void {
  const moss = frameInfo(glade + 'clover');
  if (!moss) return;
  for (let i = 0; i < 12; i++) {
    const outer = i < 7;
    const turn = outer ? i * Math.PI * 2 / 7 : (i - 7) * Math.PI * 2 / 5 + .43;
    const reach = (outer ? .57 : .29) + .055 * Math.sin(3 * turn);
    sink.picture(glade + 'clover', x + reach * Math.cos(turn), y + reach * Math.sin(turn),
      moss.wL * (outer ? .94 : .61), moss.hL * (outer ? .78 : .60), turn + .22,
      outer ? 0xc4dabc : 0xe4ebbf, .78, moss.ax, moss.ay);
  }
  lay(sink, glade + 'sprig', x, y, .91, false, -.28, 0xe4ebca, .84);
}

export const paintGloaming: WorldPainter = (item, sink) => {
  const tile = frameInfo(base);
  if (!tile) return;
  const left = item.x - item.x2 / 2, right = left + item.x2;
  const top = item.y - item.y2 / 2, bottom = top + item.y2;
  const keep = keepShare(sink.quality ?? settingWord('graphics_quality'));
  const pitch = tile.wL;
  sink.add('box', item.x, item.y, item.x2 + 2 * pitch, item.y2 + 2 * pitch, 0, 0x25473f, 1);
  for (let j = Math.floor(top / pitch); j * pitch < bottom; j++) {
    for (let i = Math.floor(left / pitch); i * pitch < right; i++) {
      sink.picture(base, i * pitch, j * pitch, pitch, pitch, 0, 0xffffff, 1, 0, 0);
    }
  }

  // Hash world cells, never screen positions or the play RNG. Expand the
  // search by each layer's half diagonal so moving a window cannot pop a cut.
  function patches(step: number, reach: number, salt: number, density: number,
    first: string, second: string, flowers = false): void {
    for (let j = Math.floor((top - reach) / step); j * step < bottom + reach; j++) {
      for (let i = Math.floor((left - reach) / step); i * step < right + reach; i++) {
        const h = mix32(mix32(i + salt) ^ Math.imul(j, 0x9e3779b1));
        if (unit(h) >= density) continue;
        const x = (i + 0.22 + 0.56 * unit(mix32(h + 1))) * step;
        const y = (j + 0.22 + 0.56 * unit(mix32(h + 2))) * step;
        const ring = item.lordRing;
        if (ring && Math.hypot(x - ring.x, y - ring.y) <= (flowers ? ring.r : 1.35) + reach) continue;
        const scale = 0.76 + 0.24 * unit(mix32(h + 3));
        const angle = (unit(mix32(h + 4)) - 0.5) * 0.65;
        lay(sink, glade + (h & 1 ? first : second), x, y, scale, !!(h & 2), angle);
      }
    }
  }
  patches(1.8, 0.9, 701, 0.58 * keep, 'clover', 'sprig');
  patches(7, 3.8, 702, 0.78, 'trail', 'turn');
  patches(3, 0.9, 703, 0.38 * keep, 'stars', 'pair', true);
  const ring = item.lordRing;
  if (ring && ring.x + 1.4 >= left && ring.x - 1.4 <= right && ring.y + 1.4 >= top && ring.y - 1.4 <= bottom) {
    rosette(sink, ring.x, ring.y);
  }
};
