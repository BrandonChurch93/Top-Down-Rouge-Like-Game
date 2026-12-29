import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'body-la1-giant-boar-raider/hook-strike-1';
// Follow the rise of S1's cutting edge across five adjoining strips of
// steel, from x=106 to 166. Neither the fist nor the tip travels twice.
const rows = [53, 53, 51, 48, 43];

// Giant Hook S1–S3: one cut at onset, then carry the nicked edge across
// the contact and let it die away. The body key owns the arm and haft.
export function hookLA1(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number, side: 1 | -1 = 1): void {
  if (!(span > 0) || t >= 1) return;
  const follow = 1 - (1-t) ** 2;
  const turn = angle + side * (-.32 + .85*follow);
  const arc = 1.04 - .42*follow;
  const alpha = 1 - t*t;
  // Shift the pivot back .08 diameters; even the outer ink at .41
  // stays inside the contact disc for any bearing.
  const cx = x - .08*span*Math.cos(angle), cy = y - .08*span*Math.sin(angle);
  function cut(radius: number, inner: number, offset: number, half: number, colour: number): void {
    sink.add('sector', cx, cy, span*radius, span*radius, turn+side*offset, colour, alpha, half, inner/radius);
  }
  const ink = 0x100c09;
  cut(.41, .233, 0, arc, ink);
  cut(.376, .27, 0, arc-.09, 0x987563);
  const out: WorldSink & Pick<PictureSink, 'part'> = sink;
  const art = out.part && frameInfo(strike);
  if (out.part && art?.w === 183 && art.h === 180 && !cutting(sink, x, y, span/2)) {
    // Wrap the face about the same pivot. The rust beneath fills the
    // seams, and the leading nick and flare still break the outer edge.
    const step = (arc - .13) / rows.length;
    const wide = .31 * span * Math.tan(step), deep = .04 * span;
    for (let i = 0; i < rows.length; i++) {
      const a = turn + side * (.03 + (2*i + 1 - rows.length) * step);
      const px = cx + .31*span*Math.cos(a), py = cy + .31*span*Math.sin(a);
      out.part(strike, px, py, art.w*wide/6, -side*art.h*deep/7, a + side*Math.PI/2, 0xffffff, alpha,
        (112 + 12*i)/art.w, (rows[i]! + 7)/art.h, false, px-wide, py-deep, px+wide, py+deep);
    }
  } else cut(.376, .30, .03, arc-.13, 0xc5b6a7);
  cut(.376, .34, -.04, arc-.17, 0xefe8da);
  // The notch near the cleaver's leading corner breaks the bright bevel.
  cut(.41, .322, arc-.26, .055, ink);
}
