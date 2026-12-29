import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { cutting } from './hole';

/** Cardinal Bastion March. The live crest can occupy the front quarter
 * of the box; even the corners of the raised horns stay behind it. */
export function eliteLA8(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0 && t >= 0 && t <= 1)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const d = Math.min(depth * 0.64, width * 0.45), w = width * 0.85;
  const mid = depth * 0.22 - d * (0.5 + 0.05 * (1 - t) ** 2);
  const cx = x + c * mid, cy = y + s * mid;
  // The horned plate on the Judicator's 228x320 tell. Mirror a westward
  // charge rather than turning the horns down. Leave the bright front clear.
  if (sink.part && !cutting(sink, cx, cy, Math.hypot(d, w)/2)) {
    const face = c < -.5 ? -1 : 1;
    const turn = face < 0 ? angle - Math.PI : angle;
    const u = face*d/64, v = w/180;
    // Step around the pauldron and the greave behind the shield.
    const plate = (left: number, top: number, bottom: number) =>
      sink.part!('field-la8/enemy_la8_judicator_of_the_gate_tell', cx, cy, 228*u, 320*v,
        turn, 0xffffff, 1, 190/228, 167/320, false,
        cx + (left-190)*u, cy + (top-167)*v, cx + 32*u, cy + (bottom-167)*v);
    plate(183, 77, 90);
    plate(171, 90, 106);
    plate(158, 106, 165);
    plate(162, 165, 201);
    plate(166, 201, 218);
    plate(172, 218, 228);
    plate(181, 228, 240);
    plate(189, 240, 257);
    return;
  }
  const down = angle + Math.PI / 2;
  // Nested pointed plates: ink silhouette, bronze binding, veined stone.
  const plate = (h: number, breadth: number, colour: number): void => {
    sink.add('box', cx + s * w * 0.06, cy - c * w * 0.06, breadth * d, h * w, angle, colour, 1);
    sink.add('tri', cx - s * w * (h / 2 + 0.01), cy + c * w * (h / 2 + 0.01),
      w * 0.18, breadth * d, down, colour, 1);
  };
  plate(0.7, 1, 0x000000);
  plate(0.61, 0.84, 0xc2823d);
  plate(0.52, 0.68, 0x262332);
  for (const side of [-1, 1]) {
    const u = cx + c * side * d * 0.34, v = cy + s * side * d * 0.34;
    sink.add('tri', u + s * w * 0.405, v - c * w * 0.405, w * 0.27, d * 0.32, down + Math.PI, 0x000000, 1);
    sink.add('tri', u + s * w * 0.39, v - c * w * 0.39, w * 0.18, d * 0.2, down + Math.PI, 0xf4c06c, 1);
  }
  // The small embossed cross belongs to the plate, not the follow-up attack.
  sink.add('box', cx, cy, d * 0.12, w * 0.48, angle, 0xd69342, 1);
  sink.add('box', cx + s * w * 0.12, cy - c * w * 0.12, d * 0.52, w * 0.07, angle, 0xffda88, 1);
}
