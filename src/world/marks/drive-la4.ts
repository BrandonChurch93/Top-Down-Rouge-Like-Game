import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const claw = 'field-la4/enemy_la4_giant_dune_scorpion_tell';

// B1 and each B4 run: the outside plates of the closed pincer prow.
// Keep the gold on the lip and the dark slate visible beneath the sandstone.
export function driveLA4(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const brace = (1 - Math.min(1, Math.max(0, t))) ** 2;
  const length = Math.min(.51*depth, .36*width);
  const breadth = .155*width;
  const art = sink.part && length >= breadth && frameInfo(claw);
  for (const side of [-1, 1]) {
    const u = .48*depth - (.5 + .15*brace)*length;
    const v = side*(.37 + .03*brace)*width;
    // The tell closes the far claw just beyond the stinger. Mirror that
    // crop (228,86)..(320,145) independently on each uncut side.
    if (sink.part && art && art.w === 321 && art.h === 243) {
      const px = x + u*c - v*s, py = y + u*s + v*c;
      const h = Math.min(.18*width, length*59/92);
      if (!cutting(sink, px, py, Math.hypot(length, h)/2)) {
        sink.part(claw, px, py, length*art.w/92, side*h*art.h/59, angle, 0xffffff, 1,
          274/art.w, 115.5/art.h, false, px-length/2, py-h/2, px+length/2, py+h/2);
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
