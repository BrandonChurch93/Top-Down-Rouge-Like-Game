import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const base = 'field-la4/enemy_la4_giant_dune_scorpion';
const claw = base + '_tell';

// B1 and each B4 run: the outside plates of the closed pincer prow.
// Keep the gold on the lip and the dark slate visible beneath the sandstone.
export function driveLA4(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const brace = (1 - Math.min(1, Math.max(0, t))) ** 2;
  const length = Math.min(.51*depth, .36*width);
  const breadth = .155*width;
  const tell = sink.part && frameInfo(claw);
  const art = tell ?? (sink.part && frameInfo(base));
  // A single Twin Charge tick can be only .13 L deep. Use more of that
  // slice, leaving room behind for the full brace (.65 + .5) * .82 < .98.
  const span = length < breadth ? Math.min(.82*depth, breadth) : length;
  for (const side of [-1, 1]) {
    const u = .48*depth - (.5 + .15*brace)*length;
    const v = side*(.37 + .03*brace)*width;
    // The far claw sits lower in the resident painting than in the tell.
    if (sink.part && art && art.w === (tell ? 321 : 320) && art.h === 243 && span >= .05*width) {
      const front = .48*depth - (.5 + .15*brace)*span;
      const px = x + front*c - v*s, py = y + front*s + v*c;
      const h = Math.min(.18*width, span*59/92);
      if (!cutting(sink, px, py, Math.hypot(span, h)/2)) {
        sink.part(tell ? claw : base, px, py, span*art.w/92, side*h*art.h/59, angle, 0xffffff, 1,
          274/art.w, (tell ? 115.5 : 162.5)/art.h, false, px-span/2, py-h/2, px+span/2, py+h/2);
        continue;
      }
    }
    const plate = (along: number, across: number, reach: number, thick: number, colour: number) => {
      const a = u + along*length, b = v + side*across*breadth;
      sink.add('tri', x + a*c - b*s, y + a*s + b*c,
        reach*length, thick*breadth, angle, colour, 1);
    };
    // Stagger the two cutting points inward without rotating a long edge
    // through the back of a shallow contact box.
    plate(-.13, .05, .92, 1, 0x151318);
    plate(.13, -.24, .74, .54, 0x151318);
    plate(-.15, .05, .77, .79, 0x354151);
    plate(.095, -.24, .64, .32, 0xd69a4d);
    plate(-.125, .19, .72, .38, 0xb57844);
    plate(-.18, .23, .51, .17, 0xffdb99);
  }
}
