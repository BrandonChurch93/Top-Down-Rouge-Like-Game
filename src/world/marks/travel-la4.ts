import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cuttingCrop } from './hole';

const ink = 0x140f10, ivory = 0xffdfaa;
type TravelSink = WorldSink & Pick<PictureSink, 'part'>;
const grit = 'floor-la4/grit_0';
const jaws = 'field-la4/enemy_la4_gold_thief_on_a_sand_strider_strike';

// Work in the two axes of the live slice. A dive entering the lane may
// have almost no depth yet, so even a curled tooth turns a full quarter.
function contact(sink: TravelSink, x: number, y: number, angle: number, depth: number, width: number, t: number, roc: boolean): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const reach = Math.min(.78*depth, (roc ? .26 : .37)*width);
  const open = Math.max(0, 1 - 2*Math.max(0, t)) ** 2;
  const art = sink.part && reach >= .16*width && frameInfo(roc ? grit : jaws);
  if (!roc && sink.part && art && art.w === 320 && art.h === 218) {
    // A single profile holds both jaws (287,104)..(320,138). Close
    // the gape as the snout advances; keep the crest above on either facing.
    const lead = .48*depth - (.5 + .12*open)*reach;
    const px = x + lead*c, py = y + lead*s;
    const h = (.82 + .18*open)*reach;
    if (!cuttingCrop(sink, px, py, reach/2, h/2, angle)) {
      sink.part(jaws, px, py, reach*art.w/33, (c < 0 ? -h : h)*art.h/34, angle, 0xffffff, 1,
        303.5/art.w, 121/art.h, false, px-reach/2, py-h/2, px+reach/2, py+h/2);
      return;
    }
  }
  for (const side of [-1, 1]) {
    // u measures back from the foremost point, v out from the lane axis.
    const cut = (u: number, v: number, length: number, breadth: number, colour: number, inward = false) => {
      const a = .48*depth - u*reach, b = side*v*width;
      sink.add('tri', x + a*c - b*s, y + a*s + b*c,
        inward ? breadth*width : length*reach, inward ? length*reach : breadth*width,
        inward ? angle - side*Math.PI/2 : angle, colour, 1);
    };
    if (roc) {
      // The flying body carries the talons. Paint their furrows and
      // displaced sand on the ground rather than a second set of feet.
      for (const toe of [0, 1]) {
        const a = (.33 - .045*toe - .055*open)*depth;
        const b = side*(.245 + .105*toe)*width;
        const px = x + a*c - b*s, py = y + a*s + b*c;
        const trail = (.69 - .17*toe)*depth;
        const tx = px - .5*trail*c, ty = py - .5*trail*s;
        sink.add('tri', tx, ty, trail, .067*width, angle + Math.PI, ink, .65);
        sink.add('tri', tx, ty, trail, .034*width, angle + Math.PI, ivory, .95);
        const hw = Math.min(.16*depth, .15*width), hh = hw*.56;
        if (sink.part && art && !cuttingCrop(sink, px, py, hw, hh, angle)) {
          sink.part(grit, px, py, 2*hw, 2*hh, angle, 0xffffff, 1,
            .5, .5, false, px-hw, py-hh, px+hw, py+hh);
        }
      }
    } else {
      const v = .30 + .083*open;
      cut(.48, v, .96, .199, ink);
      cut(.50, v, .81, .152, 0x22555c);
      cut(.435, v - .023, .71, .083, 0xd4933d);
      for (const u of [.18, .49]) {
        cut(u, v - .07, .24, .136, ink, true);
        cut(u, v - .061, .14, .093, ivory, true);
      }
    }
  }
}

export function swoopLA4(sink: TravelSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  contact(sink, x, y, angle, depth, width, t, true);
}

export function goreLA4(sink: TravelSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  contact(sink, x, y, angle, depth, width, t, false);
}
