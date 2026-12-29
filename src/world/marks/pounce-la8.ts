import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting, cuttingCrop } from './hole';

const strike = 'body-la8-giant-brazen-eye-wheel/cutin-strike-3';
const upright = 'field-la8/enemy_la8_brazen_eye_wheel';

/** Brazen Eye-Wheel: just the teeth biting into the charge, never the hub. */
export function pounceLA8(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t < 1)) return;
  const ink = 0x000000, fade = Math.min(1, (1 - t) * 5);
  // A short turn through the bite, settling as the wheel skids.
  const a = angle + 0.46 * (t * (2 - t) - 0.65);
  const dx = Math.cos(a) * span, dy = Math.sin(a) * span;
  const giant = sink.part && frameInfo(strike);
  const art = giant ?? (sink.part && frameInfo(upright));
  // At the ring edge the empty corners of the broad square can cross the
  // wall. Check all three actual crops before committing any of the teeth.
  function fits(i: number): boolean {
    const bx = x - .12 * dx - i * .205 * dy, by = y - .12 * dy + i * .205 * dx;
    const half = span * (i === 0 ? .175 : .14);
    const length = span * (i === 0 ? .49 : .33);
    const angle = a + i * .2;
    return !cuttingCrop(sink, bx + Math.cos(angle) * length / 2, by + Math.sin(angle) * length / 2,
      length / 2, half, angle);
  }
  if (sink.part && art && (giant ? art.w === 143 && art.h === 174 : art.w === 153 && art.h === 192) &&
      (!cutting(sink, x, y, span / 2) || (fits(-1) && fits(1) && fits(0)))) {
    // Top blade and its rim, (46,0)..(94,47) or the resident wheel's
    // (62,0)..(106,44) until the giant arrives. Pivot at the brass
    // socket so the two short blades meet the long one at the root.
    for (const i of [-1, 1, 0]) {
      const bx = x - .12 * dx - i * .205 * dy, by = y - .12 * dy + i * .205 * dx;
      const half = span * (i === 0 ? .175 : .14);
      const length = span * (i === 0 ? .49 : .33);
      sink.part(giant ? strike : upright, bx, by, art.w * half / (giant ? 24 : 22), art.h * length / (giant ? 47 : 44),
        a + Math.PI / 2 + i * .2, 0xffffff, fade, (giant ? 70 : 84) / art.w, (giant ? 47 : 44) / art.h, false,
        bx - half, by - length, bx + half, by);
    }
    return;
  }
  for (let i = -1; i <= 1; i++) {
    const reach = i === 0 ? 0.56 : 0.39;
    const rake = a + 0.24 * i - 0.24;
    const u = Math.cos(rake) * span, v = Math.sin(rake) * span;
    const bx = x - 0.12 * dx - i * 0.22 * dy, by = y - 0.12 * dy + i * 0.22 * dx;
    const cx = bx + reach * 0.5 * u, cy = by + reach * 0.5 * v;
    sink.add('tri', cx, cy, reach * span, 0.22 * span, rake, ink, fade);
    sink.add('tri', cx - 0.035 * u, cy - 0.035 * v, (reach - 0.11) * span, 0.156 * span, rake, 0xffdb83, fade);
    // Offset the dark bronze face to leave one broad gilt bevel.
    sink.add('tri', cx - 0.065 * u - 0.016 * v, cy - 0.065 * v + 0.016 * u,
      (reach - 0.16) * span, 0.093 * span, rake, 0x9b5924, fade);
  }
  sink.add('box', x - 0.12 * dx, y - 0.12 * dy, 0.15 * span, 0.71 * span, a, ink, fade);
  sink.add('box', x - 0.12 * dx, y - 0.12 * dy, 0.087 * span, 0.64 * span, a, 0xc68132, fade);
}
