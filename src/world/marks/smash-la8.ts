import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const titan = 'field-la8/enemy_la8_gold_seam_titan_strike';

/** Gold-Seam Titan B2. The capital beds into the paving on contact;
 * the loose drum at the far edge belongs to the encounter, not this spray. */
export function smashLA8(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const out = t * (2 - t), lift = 4 * t * (1 - t);
  const fade = Math.min(1, (1 - t) * 4);
  sink.add('disc', x, y + r * 0.045, r * 0.31, r * 0.096, 0, 0x292331, 0.77 * fade);
  for (const side of [-1, 1]) {
    const dust = x + side * r * (0.17 + 0.21 * out);
    sink.add('disc', dust, y + r * 0.04, r * (0.12 + 0.11 * out), r * 0.083,
      side * 0.18, 0xc5c9ce, 0.69 * (1 - t));
  }
  // A short section of veined shaft behind the flared gold leaves and
  // square plinth. The bottom stays planted while the shaft settles.
  const settle = r * 0.034 * out;
  const art = sink.part && frameInfo(titan);
  if (sink.part && art?.w === 253 && art.h === 320 && !cutting(sink, x, y, .4 * r)) {
    // Beyond the gauntlet and knee: (192,171)..(244,225). Turn the
    // shaft down around the plinth and leave the ground shadow fixed.
    const along = (.292 * r - settle) / 44, across = .43 * r / 52;
    sink.part(titan, x, y, art.w * along, art.h * across, Math.PI / 2 - .15, 0xffffff, fade,
      236 / art.w, 197 / art.h, false, x - 44 * along, y - 26 * across, x + 8 * along, y + 28 * across);
  } else {
    // A picture cannot be cut by the wall. Keep the settling silhouette there.
    sink.add('box', x, y - r * 0.14 + settle, r * 0.21, r * 0.21, 0, 0x343344, fade);
    sink.add('box', x, y - r * 0.19 + settle, r * 0.24, r * 0.038, 0, 0xc48b39, fade);
    sink.add('diamond', x - r * 0.036, y - r * 0.12 + settle, r * 0.146, r * 0.024, -0.96, 0xebbd64, fade);
    for (const side of [-1, 1]) {
      sink.add('diamond', x + side * r * 0.104, y - r * 0.055, r * 0.24, r * 0.085,
        side * 0.65, 0xd99a36, fade);
    }
    sink.add('box', x, y, r * 0.43, r * 0.094, 0, 0x56331d, fade);
    sink.add('box', x, y - r * 0.013, r * 0.405, r * 0.043, 0, 0xffda83, fade);
  }

  const chip = (dx: number, dy: number, size: number): void => {
    const cx = x + r * dx * (0.38 + 0.62 * out);
    const cy = y + r * (dy * out - size * lift);
    const a = dx * (1 + 3 * out);
    sink.add('diamond', cx, cy, r * size, r * size * 0.48, a, 0x485165, fade);
    sink.add('diamond', cx, cy - r * size * 0.086, r * size * 0.78, r * size * 0.26, a, 0xe6e4dd, fade);
  };
  chip(-0.62, -0.12, 0.17);
  chip(-0.4, 0.32, 0.116);
  chip(0.46, -0.26, 0.14);
  chip(0.61, 0.22, 0.19);
}
