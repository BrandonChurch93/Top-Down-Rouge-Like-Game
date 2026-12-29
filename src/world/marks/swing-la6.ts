import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

/** R4 Chest-Chain Whip: the caller sweeps the contact point, not the chain length. */
export function swingLA6(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const ink = 0x1f1516, brass = 0xcb8841;
  const dx = Math.cos(angle) * span, dy = Math.sin(angle) * span;
  // Foreshortened links alternate with open ones. Keep the pull radial.
  for (let i = 0; i < 5; i++) {
    const d = .395 - i * .095;
    const px = x - dx * d, py = y - dy * d;
    const width = (i % 2 ? .041 : .063) * span;
    sink.add('disc', px, py, .093 * span, width, angle, ink, 1);
    sink.add('disc', px, py, .072 * span, width * .64, angle, 0xb2a190, 1);
    if (!(i % 2)) sink.add('disc', px, py, .046 * span, .018 * span, angle, ink, 1);
  }

  // The heavy coffer rolls slightly on the last link, with a brass lip and paired straps.
  const turn = angle + Math.PI / 2 + .34 * (t - .5);
  const cx = x + dx * .15, cy = y + dy * .15;
  // Roll about the case, not the loot frame's ground anchor. A picture
  // can't be cut, so keep the plates if even a rotated corner could clip.
  const key = 'field-loot/chest_war';
  const chest = frameInfo(key);
  if (chest) {
    const width = .52 * span, height = width * chest.hL / chest.wL;
    if (!cutting(sink, cx, cy, Math.hypot(width, height) / 2)) {
      sink.picture(key, cx, cy, width, height, turn, 0xffffff, 1, .5, .5);
      return;
    }
  }
  const ux = Math.cos(turn) * span, uy = Math.sin(turn) * span;
  function plate(u: number, v: number, w: number, h: number, colour: number): void {
    sink.add('box', cx + ux * u - uy * v, cy + uy * u + ux * v, w * span, h * span, turn, colour, 1);
  }
  plate(0, 0, .52, .39, ink);
  plate(0, .068, .45, .18, 0x57332a);
  plate(0, -.113, .46, .101, 0x90512b);
  plate(0, -.14, .40, .032, 0xe4aa5f);
  for (const side of [-.156, .156]) plate(side, 0, .045, .323, brass);
  plate(0, -.04, .456, .03, brass);
  plate(0, -.018, .12, .149, ink);
  plate(0, -.018, .068, .096, 0xffcd70);
}
