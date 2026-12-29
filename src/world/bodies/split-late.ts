import type { WorldSink } from '../../contracts/world';

// The fallen parent's props, not the two landing points. W2 parts the seam;
// W3 folds the edges back towards the feet. Only grit lasts through R3.
export function splitLate(look: string, sink: WorldSink, x: number, y: number, h: number,
  t: number, fade: number, tough: boolean): void {
  const mirror = look === 'enemy_la7_glamour_changeling';
  if ((!mirror && look !== 'enemy_la8_shattered_idol') ||
      !(h > 0 && t >= 0 && t <= 1 && fade > 0 && fade <= 1)) return;
  const part = Math.min(1, Math.max(0, (t - .2) * 2.5));
  const fold = Math.max(0, (t - .6) * 2.5);
  const ink = 0x0b090f;
  const metal = tough ? 0x434453 : 0xb37738;
  const glint = tough ? 0xfff5d9 : 0xffda82;
  const solid = Math.max(0, Math.min(1, (fade - .28) * 2.5));
  for (const side of [-1, 1]) {
    // The gem and coin stack sit above the dead courtier's feet. Break
    // the glass to either side of that stack, inside the two birth marks.
    const spread = mirror ? .24 + .21 * part - .09 * fold : .083 + .096 * part - .058 * fold;
    const u = side * spread, v = .023 * side + (mirror ? -.29 * fade : .018);
    const tilt = side * (.19 + .53 * part - .58 * fold) * fade;
    const lift = fade * (.95 - .4 * fold);
    function piece(shape: 'tri' | 'box' | 'half' | 'diamond', dx: number, dy: number,
      w: number, d: number, angle: number, colour: number, alpha = solid): void {
      sink.add(shape, x + h * (u + side * dx), y + h * (v + dy * lift),
        h * w, h * d, angle, colour, fade * alpha);
    }
    // Chips stay below the break, never at the new children's feet.
    piece('diamond', .105, .055, .089, .041, -.3 * side, ink, 1);
    piece('diamond', .105, .052, .057, .025, -.3 * side, glint, 1);
    if (!solid) continue;
    if (mirror) {
      // Two torn tails of court silk, then opposing scalloped mirror fragments.
      const point = side < 0 ? Math.PI : 0;
      piece('tri', .057, .012, .246, .116 * lift, point - tilt * .4, ink);
      piece('tri', .047, .012, .191, .076 * lift, point - tilt * .4, tough ? 0xd9d6ce : 0x514264);
      piece('half', -.071, -.029, .255, .183 * lift, point + tilt, ink);
      piece('half', -.06, -.029, .218, .15 * lift, point + tilt, metal);
      piece('tri', .003, -.009, .226, .255 * lift, point + tilt, ink);
      piece('tri', 0, -.009, .184, .207 * lift, point + tilt, tough ? 0x898699 : 0xafc7d9);
      piece('tri', -.012, -.019, .132, .072 * lift, point + tilt, 0xf2f4ff);
    } else {
      // Slate slabs shear along an angled repair. The frame breaks at its
      // corners, leaving only two short rails with studded ends.
      piece('box', 0, -.024, .172, .15 * lift, tilt, ink);
      piece('box', 0, -.024, .146, .121 * lift, tilt, tough ? 0x252432 : 0x534b50);
      piece('tri', -.015, -.039, .14, .078 * lift, -1.4 * side, tough ? 0x484554 : 0x867364);
      piece('box', -.031, -.042, .021, .097 * lift, side * .5, glint);
      piece('box', -.052, .011, .021, .063 * lift, -side * .49, glint);
      piece('box', .018, .041, .21, .055 * lift, -tilt * .56, ink);
      piece('box', .018, .041, .187, .031 * lift, -tilt * .56, metal);
      piece('diamond', .089, .014, .075, .062 * lift, 0, ink);
      piece('diamond', .089, .014, .044, .039 * lift, 0, glint);
    }
  }
}
