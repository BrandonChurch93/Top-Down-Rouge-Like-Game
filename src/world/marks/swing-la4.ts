import type { WorldSink } from '../../contracts/world';
import { frameInfo, lay } from '../sheets/pack';
import { cutting } from './hole';

const ink = 0x171215, bronze = 0xad642a, gold = 0xe6a23e, sun = 0xffda83;

export function swingLA4(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const whip = 2*Math.max(0, Math.min(1, t)) - 1;
  const turn = angle + .27*whip;
  const c = Math.cos(turn)*span, s = Math.sin(turn)*span;
  const plate = (u: number, v: number, w: number, h: number, colour: number, tilt = 0) =>
    sink.add('box', x + u*c - v*s, y + u*s + v*c, w*span, h*span, turn + tilt, colour, 1);

  // The low tow bar is the only paint crossing the gap to the runners.
  plate(-.045, .073, .29, .052, ink);
  plate(-.045, .073, .29, .019, bronze);
  // The root lags the hitch. Overlap the armour towards the root, keeping
  // the Sand Strider's blue-green dorsal scales above the ochre flank.
  for (let i = 0; i < 3; i++) {
    const u = -.173 - .09*i, v = .038 - .028*i - .021*i*i*whip;
    const h = .148 + .033*i, tilt = .19 + .21*i*whip;
    plate(u, v, .154, h, ink, tilt);
    plate(u, v, .101, h - .047, gold, tilt);
    plate(u + .008, v - .022, .089, h - .102, 0x275962, tilt);
  }

  // The chest rides across the twin bronze skids.
  for (const side of [-1, 1]) {
    plate(.194, side*.174, .42, .073, ink);
    plate(.194, side*.174, .386, .029, bronze);
  }
  const key = 'field-loot/chest_war';
  const chest = frameInfo(key);
  if (chest) {
    const cx = x + .194*c, cy = y + .194*s;
    const scale = .38*span / Math.max(chest.wL, chest.hL);
    const w = chest.wL*scale, h = chest.hL*scale;
    // Pictures bypass wall cuts. Test the full rotated frame, centred on
    // the runners rather than the loot sprite's ground anchor.
    if (!cutting(sink, cx, cy, Math.hypot(w, h)/2)) {
      const rot = turn + Math.PI/2;
      const dx = (chest.ax - .5)*w, dy = (chest.ay - .5)*h;
      lay(sink, key, cx + dx*Math.cos(rot) - dy*Math.sin(rot),
        cy + dx*Math.sin(rot) + dy*Math.cos(rot), scale, false, rot);
      return;
    }
  }
  // Keep the strapped lid and clasp cuttable at walls or without the pack.
  plate(.208, 0, .345, .34, ink);
  plate(.208, 0, .292, .283, gold);
  plate(.208, 0, .235, .206, 0x71391f);
  for (const side of [-1, 1]) {
    plate(.208 + side*.11, 0, .055, .322, ink);
    plate(.208 + side*.11, 0, .025, .28, sun);
  }
  plate(.208, 0, .119, .119, ink, Math.PI/4);
  plate(.208, 0, .086, .086, gold, Math.PI/4);
  plate(.208, 0, .046, .046, sun);
}
