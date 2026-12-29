import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'field-la2/enemy_la2_alpha_dire_wolf_strike';

// Triple Briar Lunge: the wide launch bite snaps shut as the forefeet
// brake. Teeth point across the lane so even a clipped step keeps its rim.
export function eliteLA2(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (depth <= 0 || width <= 0) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const snap = t * (2 - t);
  const span = Math.min(depth, width);
  const front = depth * .28;
  const art = sink.part && depth >= width * .34 && frameInfo(strike);
  if (sink.part && art && art.w === 320 && art.h === 198) {
    // The open muzzle splits at (277,108), below the eye and above the
    // foreleg. Both halves pivot there, within 50 source pixels of the hinge.
    const scale = Math.min(.012 * depth, .0085 * width);
    const offset = front - 43 * scale;
    const px = x + offset * c, py = y + offset * s;
    if (!cutting(sink, px, py, 50 * scale)) {
      const turn = angle - .52;
      sink.part(strike, px, py, art.w * scale, art.h * scale, turn + .52 * snap, 0xffffff, 1,
        277 / art.w, 108 / art.h, false, px - 3 * scale, py - 25 * scale, px + 43 * scale, py);
      sink.part(strike, px, py, art.w * scale, art.h * scale, turn - .69 * snap, 0xffffff, 1,
        277 / art.w, 108 / art.h, false, px - 3 * scale, py, px + 14 * scale, py + 21 * scale);
      return;
    }
  }
  for (const side of [-1, 1]) {
    const turn = angle - side * Math.PI / 2;
    const gum = side * width * (.43 - .105 * snap);
    for (const canine of [true, false]) {
      const u = front - span * (canine ? .15 : .394);
      const length = width * (canine ? .32 : .195);
      const base = span * (canine ? .276 : .187);
      const v = gum - side * length * .5;
      const px = x + u * c - v * s, py = y + u * s + v * c;
      sink.add('tri', px, py, length, base, turn, 0x160e0c, 1);
      sink.add('tri', px, py, length * .74, base * .59, turn, canine ? 0xffefd3 : 0xd8b387, 1);
    }
  }
}
