import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';

const rock = 'props-la6/medium', seam = 'floor-la6/fissure';
const white = 0xffffff;
// Source rows below the square cap, narrowing to the circular collision foot.
// Each slice is [top, bottom, half-width] relative to the slab centre.
const foot = [[18, 23, 19], [23, 27, 13], [27, 29, 7], [29, 30, 4]] as const;
// Lateral offset, depth, width and tumble of each broken basalt face.
const pieces = [[-.52, -.18, .62, -.56], [.33, -.21, .7, .41], [.61, .12, .43, -.68],
  [-.09, .17, .79, .23], [-.56, .28, .36, .85]] as const;

/** S2 only. The foot, landing mark, bolts and vent each have their own painter. */
export function dropLA6(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number,
  phase: 'fall' | 'rest' | 'spent' | 'shattered', t: number, alpha: number, cracked: boolean): void {
  if (!(r > 0 && alpha > 0)) return;
  if (phase === 'fall' || phase === 'rest') {
    // Cut the squared basalt head above the iron straps and chains of
    // the 108 × 198 Citadel pillar. Its broad face spans the whole target,
    // unlike the thin spires of the field obstacle used for rubble.
    const width = 2 * r;
    const scale = width / 60;
    if (sink.part) {
      sink.part('props-la6/pillar', x, y, 108 * scale, 198 * scale, 0, white, alpha,
        44 / 108, 31 / 198, false, x - r, y - 31 * scale, x + r, y + 18 * scale);
      if (phase === 'rest') for (const [top, bottom, half] of foot) {
        sink.part('props-la6/pillar', x, y, 108 * scale, 198 * scale, 0, white, alpha,
          44 / 108, 31 / 198, false, x - half * scale, y + top * scale, x + half * scale, y + bottom * scale);
      }
    } else sink.picture(rock, x, y, width, width * .93, 0, white, alpha, .5, .68);
    // The landing hit precedes the handoff to the standing obstacle.
    const open = cracked || phase === 'rest' || t >= 1;
    sink.picture(seam, x, y, width * .8, width * (open ? .47 : .29), 0, white, alpha, .5, .5);
    return;
  }
  if (t >= 1) return;
  const burst = phase === 'shattered';
  const out = t * (2 - t);
  const spread = .55 + (burst ? .91 : .39) * out;
  const lift = burst ? 4 * t * (1 - t) : 0;
  for (const [side, depth, size, turn] of pieces) {
    const px = x + r * side * spread;
    const py = y + r * (depth * spread - size * (.36 * (1 - out) + lift));
    const width = r * size;
    // Flatten the spires to rubble as they settle. Only smashed faces expose hot interiors.
    sink.picture(rock, px, py, width, width * (.83 - .38 * out), turn * out,
      burst ? white : 0xbeb7b3, alpha, .5, .65);
    if (burst && size > .6) sink.picture(seam, px, py, width * .74, width * .27,
      turn * out, white, alpha * (1 - t), .5, .5);
  }
}
