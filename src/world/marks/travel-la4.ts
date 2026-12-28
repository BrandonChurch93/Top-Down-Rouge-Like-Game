import type { WorldSink } from '../../contracts/world';

const ink = 0x140f10, bronze = 0xb96520, ivory = 0xffdfaa;

// Work in the two axes of the live slice. A dive entering the lane may
// have almost no depth yet, so even a curled tooth turns a full quarter.
function contact(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number, roc: boolean): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const reach = Math.min(.78*depth, (roc ? .26 : .37)*width);
  const open = Math.max(0, 1 - 2*Math.max(0, t)) ** 2;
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

export function swoopLA4(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  contact(sink, x, y, angle, depth, width, t, true);
}

export function goreLA4(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  contact(sink, x, y, angle, depth, width, t, false);
}
