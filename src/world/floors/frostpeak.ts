// Frostpeak Pass: only the visible range moves with the camera. The wheel
// tracks, broken flags and wind-scoured snow all belong to the ground.
import type { WorldPainter } from '../../contracts/world';
import { hashUnit } from '../../core/rng';
import { settingWord } from '../../data/settings';
import { frameInfo, lay } from '../sheets/pack';
import { BASE_LAY, KEEP } from './look';
import { saddleRadius, snowSaddle } from './snow-saddle';

const floor = 'floor-la5/';
const snow = floor + 'base';
const stones = ['causeway', 'flags', 'remnant'];
const frost = ['grit', 'drift', 'scree'];
const light = 0xdce4ec;

// The road is broken into runs. Successive runs share a bend and overlap
// only at their snow-softened ends, even when the camera cuts a run in two.
function bend(i: number, row: number): number {
  return row * 11 + 1.8 * Math.sin(i * 1.35 + row * 3) + 0.65 * Math.sin(i * 2.1);
}

export const paintFrostpeak: WorldPainter = (item, sink) => {
  const base = frameInfo(snow);
  if (!base) return;
  const left = item.x - item.x2 / 2, right = left + item.x2;
  const top = item.y - item.y2 / 2, bottom = top + item.y2;
  const pitch = base.wL * BASE_LAY.side;
  sink.add('box', item.x, item.y, item.x2 + 2 * pitch, item.y2 + 2 * pitch, 0, 0x8da1b9, 1);
  for (let j = Math.floor(top / pitch); j * pitch < bottom; j++) {
    for (let i = Math.floor(left / pitch); i * pitch < right; i++) {
      lay(sink, snow, (i + 0.5) * pitch, (j + 0.5) * pitch, BASE_LAY.side, false, 0, light);
    }
  }

  const ring = item.lordRing;
  const clear = ring ? saddleRadius(ring.r) : 0;
  // A bend is at most 2.45 L from the row, plus the half width of a rut.
  for (let row = Math.ceil((top - 5) / 11); row * 11 <= bottom + 5; row++) {
    for (let i = Math.floor((left - 2) / 7); i * 7 < right + 2; i++) {
      const y0 = bend(i, row), y1 = bend(i + 1, row);
      // A rut's full rotated box fits in a 4.6 L radius.
      if (ring && Math.hypot(i * 7 + 3.5 - ring.x, (y0 + y1) / 2 - ring.y) < clear + 4.6) continue;
      lay(sink, floor + 'ruts', i * 7 + 3.5, (y0 + y1) / 2, 1, !!(i & 1), Math.atan2(y1 - y0, 7), light);
    }
  }

  const keep = KEEP[sink.quality ?? settingWord('graphics_quality')] ?? 1;
  // The longest island has a half-diagonal below 1.3 L. Include its
  // neighbours before culling so stones never pop off at the view edge.
  for (let j = Math.floor((top - 1.5) / 3); j * 3 < bottom + 1.5; j++) {
    for (let i = Math.floor((left - 1.5) / 3); i * 3 < right + 1.5; i++) {
      const x = 3 * i + 0.4 + 2.2 * hashUnit(i, j, 51);
      const y = 3 * j + 0.4 + 2.2 * hashUnit(i, j, 52);
      const paved = hashUnit(i, j, 53) < 0.32;
      if (ring && Math.hypot(x - ring.x, y - ring.y) < clear + 1.5) continue;
      if (!paved && hashUnit(i, j, 54) >= keep) continue;
      const names = paved ? stones : frost;
      const name = names[Math.floor(hashUnit(i, j, 55) * names.length)]!;
      const scale = 0.68 + 0.32 * hashUnit(i, j, 56);
      const turn = paved ? -0.22 + 0.12 * hashUnit(i, j, 57) : 6 * hashUnit(i, j, 57);
      lay(sink, floor + name, x, y, scale, !paved && i % 2 === 0, turn, light);
    }
  }
  if (ring) snowSaddle(item, sink, ring, clear);
};
