import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const thorn = 'arena-la2/rim_4';

// Reliquary Hart R1: a dry burr from the moss on the antlers. Only the
// barbs uncurl as it lands; the split shell stays fixed on the inlay.
const barbs = [
  [-2.92, .47], [-2.07, .54], [-1.26, .45], [-.56, .57],
  [.24, .43], [1.18, .50], [2.16, .56],
] as const;
const ink = 0x261c18;

export function spillLA2(sink: WorldSink, x: number, y: number, r: number, t: number, still: boolean): void {
  const open = still ? 1 : Math.min(1, Math.max(0, t * 6));
  // Bury the mossy ends under the shell. Even the outer corners of
  // the forks stay inside the old .57r tips, clear of the outer stripe.
  // Cast cuts only clip shapes, never pictures.
  if (frameInfo(thorn) && !cutting(sink, x, y, .57 * r)) {
    const reach = .41 + .11 * open;
    for (const angle of [-2.07, -.56, 1.65]) {
      const a = angle + .18 * (1 - open);
      const d = (reach - .275) * r;
      sink.picture(thorn, x + d * Math.cos(a), y + d * Math.sin(a),
        .43 * r, .55 * r, a + Math.PI / 2, 0xffffff, 1, .5, .5);
    }
  } else for (const [angle, reach] of barbs) {
    const a = angle + .18 * (1 - open);
    const c = Math.cos(a) * r, s = Math.sin(a) * r;
    const length = reach - .14 - .11 * (1 - open);
    const mid = .14 + length / 2;
    sink.add('tri', x + mid * c, y + mid * s, length * r, .18 * r, a, ink, 1);
    sink.add('tri', x + (mid - .03) * c, y + (mid - .03) * s, (length - .07) * r, .105 * r, a,
      s < 0 ? 0xe4b775 : 0x9c693d, 1);
  }

  // Two woody valves around a dark seam, with the grain nested inside.
  const turn = .54;
  const oval = (u: number, v: number, w: number, h: number, colour: number) =>
    sink.add('disc', x + r * u, y + r * v, r * w, r * h, turn, colour, 1);
  oval(0, 0, .265, .33, ink);
  oval(-.084, -.041, .14, .272, 0x896035);
  oval(-.109, -.074, .088, .221, 0xc89650);
  oval(.094, .041, .121, .26, 0x684125);
  oval(.129, .018, .055, .17, 0xa48b38);
  oval(0, -.005, .091, .235, ink);
  oval(-.016, .026, .062, .112, 0xe6bd77);
  oval(.005, -.023, .026, .04, 0xffe5a2);
  oval(-.171, .155, .071, .093, 0x53501d);
  oval(-.187, .128, .042, .062, 0x96923b);
}
