import type { WorldSink } from '../../contracts/world';
import { frameInfo, lay } from '../sheets/pack';
import { cutting } from './hole';

// Dread Toadback R4. Keep the links on the pivot bearing while the weight
// cants across it. The moving contact owns the sweep, not this drawing.
export function swingLA3(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const u = span * Math.cos(angle), v = span * Math.sin(angle);
  const ink = 0x100e0d;
  for (let i = 0; i < 4; i++) {
    const d = .412 - .103 * i;
    const px = x - u * d, py = y - v * d;
    const h = span * (i % 2 ? .036 : .056);
    sink.add('disc', px, py, span * .078, h, angle, ink, 1);
    sink.add('disc', px, py, span * .059, h * .61, angle, 0xb1a48a, 1);
    if (!(i % 2)) sink.add('disc', px, py, span * .034, h * .29, angle, ink, 1);
  }
  const a = angle - Math.PI / 2 + .19 * (1 - 2 * t);
  const c = span * Math.cos(a), s = span * Math.sin(a);
  const cx = x + u * .099, cy = y + v * .099;
  // The chained war chest is anchored at its feet on the field. Swing
  // about its centre instead. Pictures bypass cuts, so keep the planks
  // when even a tilted corner could reach through a wall.
  const key = 'field-loot/chest_war';
  const chest = frameInfo(key);
  if (chest) {
    const scale = .65 * span / chest.wL;
    const reach = Math.hypot(chest.wL, chest.hL) * scale / 2;
    const foot = (chest.ay - .5) * chest.hL * scale;
    if (!cutting(sink, cx, cy, reach) &&
        lay(sink, key, cx - foot * Math.sin(a), cy + foot * Math.cos(a), scale, false, a)) return;
  }
  function plank(dx: number, dy: number, w: number, h: number, colour: number): void {
    sink.add('box', cx + dx * c - dy * s, cy + dx * s + dy * c, w * span, h * span, a, colour, 1);
  }
  plank(0, 0, .65, .425, ink);
  plank(0, .061, .59, .237, 0x553523);
  plank(0, .113, .59, .021, 0x311f17);
  plank(0, -.134, .59, .098, 0x956a43);
  plank(0, -.164, .54, .018, 0xc6ae80);
  for (const side of [-1, 1]) {
    plank(.214 * side, 0, .082, .39, ink);
    plank(.214 * side, 0, .046, .36, 0x51514a);
    plank(.214 * side, -.117, .046, .044, 0xacb4a6);
  }
  plank(0, -.061, .134, .128, ink);
  plank(0, -.066, .094, .077, 0xc69956);
  plank(0, -.038, .031, .05, ink);
  // Shells cling to the low corners of the painted box.
  for (const [dx, dy, r] of [[-.25, .1, .053], [.24, .124, .061], [.145, .14, .038]] as const) {
    const px = cx + dx * c - dy * s, py = cy + dx * s + dy * c;
    sink.add('disc', px, py, r * span, r * span, a, ink, 1);
    sink.add('disc', px, py, r * span * .77, r * span * .77, a, 0xc2b18e, 1);
    sink.add('disc', px, py, r * span * .38, r * span * .38, a, 0x514332, 1);
  }
}
