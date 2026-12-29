import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const imp = 'field-la6/enemy_la6_magma_imp';

/** W2: one windblown flake of furnace ash. The caller owns lift, drift and settling. */
export function gustLA6(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, alpha: number, seed: number): void {
  if (!(span > 0 && alpha > 0)) return;
  const a = Math.min(1, alpha);
  const dx = Math.cos(angle) * span, dy = Math.sin(angle) * span;
  const side = seed & 1 ? 1 : -1;

  const art = sink.part && frameInfo(imp);
  const hx = x + dx * .16, hy = y + dy * .16;
  if (sink.part && art?.w === 178 && art.h === 192 && !cutting(sink, x, y, span / 2)) {
    // The Imp's chimney plume, above the iron lip. Shorten both crops so
    // even their far corners stay inside the separated puff's half-span.
    const tail = span * .48, thin = span * .065;
    sink.part(imp, x, y, art.w * tail / 26, art.h * thin / 15, angle, 0xffffff, a * .55,
      52 / art.w, 15 / art.h, false, x - tail, y - thin, x + tail, y + thin);
    const head = span * .30, thick = span * .135;
    sink.part(imp, hx, hy, art.w * head / 17, art.h * thick / 10, angle, 0xffffff, a * .65,
      71 / art.w, 24 / art.h, false, hx - head, hy - thick, hx + head, hy + thick);
  } else {
    sink.add('disc', x, y, span * 0.5, span * 0.065, angle, 0xb8aaa7, a * 0.55);
    sink.add('disc', hx, hy, span * 0.31, span * 0.135, angle, 0xd8cfca, a * 0.65);
  }
  // Broken edges of scale; only an occasional chip still has a warm face.
  sink.add('box', x - dx * 0.23 - dy * side * 0.075, y - dy * 0.23 + dx * side * 0.075,
    span * 0.16, span * 0.07, angle + side * 0.38, 0xefe5dc, a * 0.76);
  sink.add('box', x + dx * 0.25 + dy * side * 0.04, y + dy * 0.25 - dx * side * 0.04,
    span * 0.19, span * 0.105, angle - side * 0.31, seed & 6 ? 0xf4ede3 : 0xf6c18c, a * 0.9);
}
