import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const falchion = 'body-la1-ironclad-captain/cleave-tell-4';

// EN3-1: the curved falchion cuts from the Captain's right to his left
// (screen y grows down). S2 leaves a crimson edge; S3–4 bury the blade.
export function captainCleave(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, dir: number, r: number, half: number, t: number): void {
  if (!(r > 0 && half > 0 && t >= 0 && t < 1)) return;
  const sweep = Math.min(1, t * 1.6);
  const head = .49 - 1.43 * sweep * (2 - sweep);
  const heel = head + .45;
  const fade = 1 - Math.max(0, 2*t - 1);
  const ink = 0x130d0b;
  // Bearings are fractions of half-angle; both tips stop short of the
  // bounding rays, regardless of which way the locked cone faces.
  function arc(from: number, to: number, inner: number, outer: number, colour: number): void {
    if (to <= from) return;
    sink.add('sector', x, y, r*outer, r*outer, dir + (from+to)*half/2, colour, fade,
      (to-from)*half/2, inner/outer);
  }
  const tail = .94 - 1.43 * (1-fade);
  arc(heel-.04, tail, .816, .882, ink);
  arc(heel-.04, tail-.018, .834, .865, 0xbe2636);
  const art = sink.part && frameInfo(falchion);
  if (sink.part && art && art.w === 132 && art.h === 151 && !cutting(sink, x, y, r)) {
    // W4 exposes the whole edge above the helm, from (43,0) to (98,33).
    // Fit its half-diagonal inside both rays of the moving blade sector.
    const bearing = dir + (head + heel) * half / 2;
    const d = .815 * r;
    const scale = Math.min(.17 * r, d * Math.sin(.225 * half)) / Math.hypot(27.5, 16.5);
    const px = x + d * Math.cos(bearing), py = y + d * Math.sin(bearing);
    sink.part(falchion, px, py, art.w * scale, art.h * scale, bearing - Math.PI / 2 + .44,
      0xffffff, fade, 70.5 / art.w, 16.5 / art.h, false,
      px - 27.5 * scale, py - 16.5 * scale, px + 27.5 * scale, py + 16.5 * scale);
    return;
  }
  arc(head, heel, .715, .899, ink);
  arc(head+.027, heel-.027, .744, .874, 0x886b58);
  arc(head+.027, heel-.075, .794, .874, 0xbcb1a4);
  arc(head+.027, heel-.055, .847, .874, 0xffebce);
  arc(head+.108, head+.147, .715, .785, ink);
}
