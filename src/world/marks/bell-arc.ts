import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { paintNumbers } from './numbers';

const staff = 'field-la8/chime_staff';

/** The twin chime's imprint and the sound it sends across the live floor.
 * Both pulses supply their own staff origin and bearing, including the
 * veteran's separately warned reply into the former entrance. */
export function bellArc(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, dir: number, r: number, half: number, t: number): void {
  if (!(r > 0 && half > 0 && t >= 0 && t < 1)) return;
  const { palette } = paintNumbers(sink.highlightAttacks, sink.markPalette);
  const reply = half < Math.PI / 2;
  const fade = Math.min(1, (1 - t) * 4);
  const travel = 1 - (1 - t) ** 2;
  const band = (outer: number, thick: number, a: number, arc: number, colour: number): void => {
    sink.add('sector', x, y, r * outer, r * outer, a, colour, fade, arc, 1 - thick / outer);
  };

  // One continuous crest in the danger palette. The shorter answering
  // chime carries a second, close-set crest instead of another full ring.
  const front = 0.34 + 0.62 * travel;
  band(front, 0.085, dir, half, palette.rim);
  band(front - 0.013, 0.058, dir, half * 0.985, palette.core);
  band(front - 0.021, 0.018, dir, half * 0.97, palette.bright);
  if (reply) {
    band(front - 0.11, 0.043, dir, half * 0.96, palette.rim);
    band(front - 0.12, 0.021, dir, half * 0.93, palette.bright);
  }

  // Broken bronze echoes of the notched rings, well outside the staff foot.
  const count = reply ? 2 : 4;
  const slice = half / count;
  const echo = (reply ? 0.145 : 0.21) + 0.42 * travel;
  // Turn the planted staff's two rings along the tangent. The crop stops
  // above the shaft; even the first, tightest reply stays inside its slice.
  const art = sink.part && frameInfo(staff);
  const distance = r * (echo - .031);
  const w = r * .06, h = w * 79 / 54;
  const fits = art && art.w === 58 && art.h === 300 && Math.atan2(h/2, distance - w/2) < slice;
  const reach = Math.hypot(w, h)/2;
  for (let i = 0; i < count; i++) {
    const a = dir + (2 * i + 1 - count) * slice;
    if (fits && sink.part) {
      const cx = x + distance * Math.cos(a), cy = y + distance * Math.sin(a);
      if (!cutting(sink, cx, cy, reach)) {
        sink.part(staff, cx, cy, w * art.w / 54, h * art.h / 79, a, 0xffffff, fade,
          27 / art.w, 39.5 / art.h, false, cx - w/2, cy - h/2, cx + w/2, cy + h/2);
        continue;
      }
    }
    band(echo, 0.062, a, slice * 0.85, 0x0e0c13);
    band(echo - 0.012, 0.035, a, slice * 0.76, 0xefb75d);
  }
}
