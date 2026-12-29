import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting, cuttingCrop } from './hole';

const ink = 0x140f10, bronze = 0xb96520, ivory = 0xffdfaa;
type TravelSink = WorldSink & Pick<PictureSink, 'part'>;
const talon = 'field-la4/enemy_la4_great_roc_strike';
const jaws = 'field-la4/enemy_la4_gold_thief_on_a_sand_strider_strike';

// Work in the two axes of the live slice. A dive entering the lane may
// have almost no depth yet, so even a curled tooth turns a full quarter.
function contact(sink: TravelSink, x: number, y: number, angle: number, depth: number, width: number, t: number, roc: boolean): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const reach = Math.min(.78*depth, (roc ? .26 : .37)*width);
  const open = Math.max(0, 1 - 2*Math.max(0, t)) ** 2;
  const art = sink.part && reach >= .16*width && frameInfo(roc ? talon : jaws);
  if (!roc && sink.part && art && art.w === 320 && art.h === 218) {
    // A single profile holds both jaws (287,104)..(320,138). Close
    // the gape as the snout advances; keep the crest above on either facing.
    const lead = .48*depth - (.5 + .12*open)*reach;
    const px = x + lead*c, py = y + lead*s;
    const h = (.82 + .18*open)*reach;
    if (!cutting(sink, px, py, Math.hypot(reach, h)/2)) {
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
      // Two bronze greaves end in staggered, dark hooked nails on each foot.
      for (const toe of [0, 1]) {
        const u = .12*toe + .12*open, v = .293 + .106*toe + .022*open;
        // The outer cuff and nail alone (237,165)..(252,198), clear
        // of the stone drum. Rotate down to forward and curl inward.
        if (sink.part && art && art.w === 320 && art.h === 209) {
          const a = .48*depth - (u + .43)*reach, b = side*v*width;
          const px = x + a*c - b*s, py = y + a*s + b*c;
          const scale = .86*reach/33;
          if (!cuttingCrop(sink, px, py, 7.5*scale, 16.5*scale, angle - Math.PI/2)) {
            sink.part(talon, px, py, -side*art.w*scale, art.h*scale, angle - Math.PI/2, 0xffffff, 1,
              244.5/art.w, 181.5/art.h, false, px-7.5*scale, py-16.5*scale, px+7.5*scale, py+16.5*scale);
            continue;
          }
        }
        cut(u + .45, v, .65, .125, ink);
        cut(u + .48, v, .51, .086, bronze);
        cut(u + .52, v + .014, .36, .031, ivory);
        cut(u + .15, v - .039, .30, .155, ink, true);
        cut(u + .16, v - .028, .18, .095, 0x776051, true);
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
