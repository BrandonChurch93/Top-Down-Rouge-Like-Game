import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const witch = 'field-la3/enemy_la3_coven_mire_witch';

// Each locked disk plays the same four keys on its own short strike clock.
export function mireGrasp(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const key = Math.floor(t * 4);
  const shut = key >= 2;
  const lift = key === 0 ? .17 : key === 1 ? .52 : key === 2 ? .43 : .09;
  const ink = 0x111917;
  const art = sink.part && frameInfo(witch);
  for (const side of [-1, 1]) {
    const scale = side < 0 ? r : .86 * r;
    const cx = x + side * .31 * r, cy = y + (side < 0 ? .2 : .36) * r;
    // Positive local x points to the thumb, toward the other hand.
    function dab(dx: number, dy: number, w: number, h: number, turn: number, colour: number): void {
      sink.add('disc', cx - side * dx * scale, cy + dy * scale, w * scale, h * scale, -side * turn, colour, 1);
    }
    function mud(): void {
      dab(-.016, .046, .236, .056, .05, 0x544b32);
      dab(-.116, .022, .088, .022, -.13, 0x9c985b);
    }
    dab(0, 0, .295, .095, 0, ink);
    const palm = cy - lift * scale;
    // The raised hand is clear of the hood. Fold to the knuckles for
    // the last two keys, keeping the wrist planted in the same mud.
    const top = shut ? 78 : 60;
    const pixel = scale * (shut ? .012 : .0135);
    const high = palm - (91 - top)*pixel;
    if (sink.part && art?.w === 280 && art.h === 320 &&
        !cutting(sink, cx, (high + cy)/2, Math.max(.295*scale, (cy - high)/2))) {
      // Bare forearm (35,100)..(47,112), without the sleeve.
      sink.part(witch, cx, cy, -side*art.w*.18*scale/12, art.h*lift*scale/12, 0,
        0xffffff, 1, 41/art.w, 112/art.h, false, cx-.09*scale, palm, cx+.09*scale, cy);
      const left = shut ? 29 : 27, right = shut ? 55 : 59;
      const x0 = cx - side*(left-39)*pixel, x1 = cx - side*(right-39)*pixel;
      sink.part(witch, cx, palm, -side*art.w*pixel, art.h*pixel, 0, 0xffffff, 1,
        39/art.w, 91/art.h, false, Math.min(x0,x1), high, Math.max(x0,x1), Math.min(cy, palm+11*pixel));
      mud();
      continue;
    }
    dab(0, -lift / 2, .098, lift / 2 + .04, 0, ink);
    dab(-.018, -lift / 2, .047, lift / 2, 0, 0x779288);
    dab(0, -lift, .176, .162, 0, ink);
    dab(0, -lift, .147, .131, 0, 0x869f96);
    // Long, separated phalanges fold down to four bright knuckles.
    for (let i = 0; i < 4; i++) {
      const spread = i - 1.5;
      const reach = shut ? .063 : .175 - .024 * Math.abs(i - 2);
      const dx = spread * (shut ? .076 : .104);
      const dy = -lift - (shut ? .075 : reach + .058);
      const turn = shut ? -.14 : spread * .23;
      dab(dx, dy, .055, reach + .018, turn, ink);
      if (shut) {
        dab(dx, dy, .03, reach - .008, turn, 0xc4d3bb);
      } else {
        const u = Math.sin(turn) * reach, v = Math.cos(turn) * reach;
        dab(dx - .39 * u, dy + .39 * v, .029, reach * .53, turn, 0x9eafa0);
        dab(dx + .61 * u, dy - .61 * v, .031, reach * .36, turn, 0xd6ddc5);
      }
    }
    const thumb = shut ? .067 : .188;
    dab(thumb, -lift + .018, .066, .13, shut ? 1.34 : .68, ink);
    dab(thumb, -lift + .014, .037, .105, shut ? 1.34 : .68, 0xa8b9a4);
    mud();
  }
}
