import type { WorldSink } from '../../contracts/world';
import { NEUTRAL } from '../marks/numbers';
import { frameInfo } from '../sheets/pack';

// Bloodfen Mosquito Queen, S2. The uneven lobes turn together as one load;
// the same seams come apart when the peat gives way.
const clods = [
  [-.46, -.17, .41], [.41, -.22, .43], [-.03, -.46, .42],
  [-.52, .28, .33], [.49, .27, .35], [.01, .44, .41], [-.08, -.02, .46],
] as const;

export function dropLA3(sink: WorldSink, x: number, y: number, r: number,
  phase: 'fall' | 'rest' | 'spent' | 'shattered', t: number, alpha: number, cracked: boolean): void {
  const falling = phase === 'fall', gone = phase === 'spent' || phase === 'shattered';
  if (!(alpha > 0 && r > 0) || (gone && t >= 1)) return;
  const turn = falling ? (t - 1) * Math.PI * 2 : 0;
  const c = Math.cos(turn), s = Math.sin(turn);
  const scale = falling ? .82 : 1;
  const burst = phase === 'shattered' ? t * (2 - t) : 0;
  const spread = r * scale * (1 + .98 * burst);
  const grit = 'fx-steel/grit';
  // The same wet load clasped under the Queen's abdomen in her tell.
  // Keep its silhouette whole until the block actually breaks apart.
  const peat = 'field-la3/queen_peat';
  if (!gone && frameInfo(peat)) {
    sink.picture(peat, x, y, 1.84*r*scale, (falling ? 1.29 : 1.66)*r*scale,
      turn, 0xffffff, alpha, .5, .5);
  } else for (const [dx, dy, size] of clods) {
    const px = x + spread * (c * dx - s * dy);
    const py = y + spread * (s * dx + c * dy) - r * .36 * burst * (1 - t);
    const h = r * size * scale * (gone ? .78 - .64 * t : 1);
    const angle = turn + dx * .8 + (gone ? dx * t * 5 : 0);
    sink.add('disc', px, py, h, h * .87, angle, 0x170f10, alpha);
    sink.add('disc', px - h * .04, py - h * .12, h * .88, h * .67, angle,
      dy > 0 ? 0x39241c : 0x50352a, alpha);
    sink.add('disc', px - h * .22, py - h * .44, h * .33, h * .095, angle - .36, 0xa89882, alpha * .76);
  }
  if (frameInfo(grit)) {
    const width = r * (gone ? 1.56 + burst : 1.42 * scale);
    sink.picture(grit, x, y, width, width, turn + .45, 0xc4a69a, alpha, .5, .5);
  }
  if (phase !== 'rest') return;
  if (cracked) {
    // A torn seam through the crown, forked towards the rim.
    const tear = (a: number, b: number, u: number, v: number): void => {
      sink.add('box', x + (a + u) * r / 2, y + (b + v) * r / 2,
        (Math.hypot(u - a, v - b) + .04) * r, .093 * r, Math.atan2(v - b, u - a), 0x0d0908, alpha);
    };
    tear(-.37, -.77, .08, -.21);
    tear(.08, -.21, -.19, .09);
    tear(-.19, .09, .26, .76);
    tear(-.19, .09, -.73, .23);
  }
  // The neutral segments track the solid, never the airborne load or rubble.
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    sink.add('sector', x, y, r, r, a, NEUTRAL.outer, alpha, .29, .87);
    sink.add('sector', x, y, .97 * r, .97 * r, a, NEUTRAL.inner, alpha, .24, .93);
  }
}
