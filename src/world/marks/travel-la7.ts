import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting, cuttingCrop } from './hole';

const ink = 0x141117;
type FeetSink = WorldSink & Pick<PictureSink, 'part'>;
// Step around the other foreleg on each strike. The Dread costume
// changes the wings and coffer, not these feet.
const claw = [[198, 181, 233, 191], [198, 191, 246, 197], [212, 197, 246, 213]] as const;
const hoof = [[248, 247, 270, 255], [253, 255, 278, 263], [262, 263, 287, 271], [271, 271, 287, 279]] as const;

// Keep the near edge of each foot out of the middle of the lane. Clip
// its scale, not its stride, when only a sliver of the dive is live.
function feet(sink: FeetSink, x: number, y: number, angle: number, depth: number, width: number,
  t: number, moth: boolean): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const d = Math.min(depth, width * .44), w = Math.min(width, d * 2.8);
  const beat = Math.sin(Math.max(0, Math.min(1, t)) * Math.PI * (moth ? 2 : 6));
  const body = moth ? 'deaths_head_moth' : 'hob_horse_thief';
  const normal = 'field-la7/enemy_la7_' + body + '_strike';
  const key = frameInfo(normal) ? normal : 'field-la7-dread/enemy_la7_' + body + '_strike';
  const art = sink.part && depth >= .2 * width && frameInfo(key);
  for (const side of [-1, 1]) {
    const reach = depth / 2 - d * (moth ? .35 - .045 * beat : .35 - .12 * side * beat);
    const offset = width * .365;
    if (sink.part && art && art.w === 320 && art.h === (moth ? 232 : 290)) {
      // The half diagonal clears every corner, including the tilted toe.
      // Set it back from the moving front even at maximum extension.
      const radius = Math.min((moth ? .29 : .26) * d, .127 * width);
      const along = reach - .04 * d;
      const px = x + c * along - s * side * offset, py = y + s * along + c * side * offset;
      const scale = radius / (moth ? 29 : 26);
      const ax = moth ? 222 : 267.5, ay = moth ? 197 : 263;
      const turn = angle + side * (moth ? .28 : .74);
      // At the rim the empty corner beside the hooked tip can meet the
      // wall. Keep the whole hook if all three mirrored strips clear it.
      const clipped = moth ? claw.some(([left, top, right, bottom]) => {
        const u = ((left + right) / 2 - ax) * scale;
        const v = -side * ((top + bottom) / 2 - ay) * scale;
        return cuttingCrop(sink, px + u*Math.cos(turn) - v*Math.sin(turn), py + u*Math.sin(turn) + v*Math.cos(turn),
          (right - left) * scale / 2, (bottom - top) * scale / 2, turn);
      }) : cutting(sink, px, py, radius);
      if (!clipped) {
        for (const [left, top, right, bottom] of moth ? claw : hoof) {
          sink.part(key, px, py, art.w * scale, -side * art.h * scale, turn, 0xffffff, 1,
            ax / art.w, ay / art.h, false, px + (left - ax) * scale, py - side * ((side < 0 ? top : bottom) - ay) * scale,
            px + (right - ax) * scale, py - side * ((side < 0 ? bottom : top) - ay) * scale);
        }
        continue;
      }
    }
    function add(shape: 'box' | 'disc' | 'tri', f: number, out: number, length: number, breadth: number, color: number) {
      const a = reach + f * d, b = side * (offset + out * w);
      sink.add(shape, x + c * a - s * b, y + s * a + c * b, length * d, breadth * w, angle, color, 1);
    }
    if (moth) {
      // Both dives lead with hooked forelegs, the tips curling inward.
      add('box', -.105, .037, .46, .085, ink);
      add('disc', .112, .006, .15, .082, ink);
      add('tri', .158, -.054, .206, .112, ink);
      add('box', -.122, .037, .34, .041, 0x914521);
      add('disc', .11, .012, .096, .05, 0xbf7132);
      add('tri', .133, -.044, .103, .065, 0xe7be7f);
    } else {
      // R3 hits with wet forehooves, not the Hob's pins or coffer.
      add('box', -.143, 0, .355, .109, ink);
      add('disc', .036, 0, .181, .103, ink);
      add('box', -.156, 0, .238, .064, 0x475053);
      add('disc', .029, 0, .128, .077, 0x303236);
      add('disc', .094, .018, .045, .049, 0x949990);
      add('disc', .064, .012, .045, .047, 0x303236);
    }
  }
}

export function swoopLA7(sink: FeetSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  feet(sink, x, y, angle, depth, width, t, true);
}

export function goreLA7(sink: FeetSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  feet(sink, x, y, angle, depth, width, t, false);
}
