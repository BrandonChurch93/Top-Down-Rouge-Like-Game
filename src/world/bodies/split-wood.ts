import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';

const pod = 'enemy_la2_bramble_pod';
const brood = 'enemy_la3_leech_broodmother';
const ink = 0x100e0c;

/** Remains at the parent's feet. The actual children and their destinations
 * belong to the spawn, not to these pieces of the fallen body. */
export function splitWood(look: string, sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, h: number,
  t: number, fade: number, tough: boolean): void {
  if ((look !== pod && look !== brood) || !(h > 0 && fade > 0)) return;
  const open = 1 - (1-t)**3, lift = 4*t*(1-t);
  const ground = y - .075*h;
  if (look === brood) {
    // W1 leaves the authored fall intact. W2 parts the wet coils; W3
    // folds them back toward the corpse as the hatchlings take shape.
    if (t <= 1 / 3) return;
    const part = Math.min(1, 3*t - 1);
    const fold = Math.max(0, 3*t - 2);
    const spread = part * (1 - .56*fold);
    const frame = (tough ? 'field-la3-tough/' : 'field-la3/') + brood + '_fall';
    for (const side of [-1, 1]) {
      // Both tiers carry the jaw in the bottom quarter. Keep just the
      // ridged back, cut edge inward, so no extra biting mouths appear.
      const px = x + side*h*(.04 + .24*spread);
      const py = ground - h*(.09*spread + .1*fade);
      sink.picture(frame, px, py, .57*h, .92*h*fade, side*(1.1 + .42*spread),
        0xffffff, fade*part, .5, .72, false, .28);
    }
    return;
  }

  const frame = (tough ? 'field-la2-tough/' : 'field-la2/') + pod + '_strike';
  const cut = sink.part && frameInfo(frame);
  if (cut && sink.part && cut.w === 185 && cut.h === 192) {
    // Keep W1 intact. Mirror the thorned cheek across the seam without
    // duplicating the legs or the seeds at the three real birth points.
    if (t <= 1/3) return;
    const part = Math.min(1, 3*t - 1);
    const spread = part - .46*Math.max(0, 3*t - 2);
    const scale = h / 151;
    for (const side of [-1, 1]) {
      const u = x + side*h*(.13 + .29*spread);
      const v = ground - h*(.14 + .19*lift);
      sink.part(frame, u, v, -side*cut.w*scale, cut.h*scale, side*(.19 + 1.08*spread),
        0xffffff, part*fade, 60/cut.w, 78/cut.h, false,
        u-25*scale, v-40*scale, u+25*scale, v+40*scale);
    }
    return;
  }
  const edge = tough ? 0xffebaa : 0xff9d32;
  for (const side of [-1, 1]) {
    const px = x + side*h*(.013 + .264*open);
    const py = ground - h*(.06 + .1*lift - .06*t);
    const turn = (side < 0 ? Math.PI : 0) + side*.49*open;
    const c = h*Math.cos(turn), s = h*Math.sin(turn);
    for (const a of [-1, -.36, .34, 1.03]) {
      const dx = h*Math.cos(turn+a), dy = h*Math.sin(turn+a);
      sink.add('tri', px + .215*dx, py + .215*dy, .19*h, .115*h, turn+a, ink, fade);
      sink.add('tri', px + .215*dx, py + .215*dy, .127*h, .06*h, turn+a, tough ? 0xf1e5cc : 0xceaa6d, fade);
    }
    sink.add('half', px, py, .23*h, .21*h, turn, ink, fade);
    sink.add('half', px, py, .208*h, .185*h, turn, tough ? 0x312b28 : 0x6b6026, fade);
    sink.add('half', px, py, .115*h, .17*h, turn, tough ? 0x836138 : 0x954817, fade);
    // A zigzag cut through the orange pith, carried by each rolling half.
    for (let i = -1; i <= 1; i++) {
      const a = turn + (i === 0 ? -.42 : .42);
      const u = px - i*.105*s, v = py + i*.105*c;
      sink.add('box', u, v, .065*h, .139*h, a, ink, fade);
      sink.add('box', u + .013*c, v + .013*s, .031*h, .121*h, a, edge, fade);
    }
  }

  // Three chestnut kernels tumble out and collapse before the live brood.
  const r = h*.083*Math.min(1, (1-t)*4);
  if (r <= 0) return;
  for (let i = -1; i <= 1; i++) {
    const px = x + i*h*(.066 + .088*open);
    const py = ground + h*(i === 0 ? -.114 - .092*lift : .015 + .082*open);
    sink.add('disc', px, py, r, 1.15*r, i*.44, ink, fade);
    sink.add('disc', px, py, .77*r, .93*r, i*.44, 0x874621, fade);
    sink.add('disc', px - .18*r, py - .38*r, .39*r, .21*r, -.6, 0xe3ad6a, fade);
  }
}
