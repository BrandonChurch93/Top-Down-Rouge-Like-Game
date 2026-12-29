import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cuttingCrop } from './hole';

const ink = 0x100b09;
type Sink = WorldSink & Pick<PictureSink, 'part'>;
const queen = 'field-la3/enemy_la3_bloodfen_mosquito_queen_strike';
const toad = 'field-la3/enemy_la3_toadback_smuggler_strike';
const beak = { key: queen, left: 205, top: 126, w: 81, h: 74, turn: -.76 };
const leg = { key: queen, left: 76, top: 150, w: 82, h: 55, turn: -2.60 };
const foot = { key: toad, left: 204, top: 231, w: 88, h: 50, turn: -.52 };

// Keep each rotated crop inside a disc on the moving front. Its diameter
// limits both projections even as the limb turns. Pictures bypass cuts.
function limb(sink: Sink, crop: typeof beak, x: number, y: number, angle: number, front: number,
  across: number, diameter: number, side: number): boolean {
  const { key, left, top, w, h, turn } = crop;
  const art = sink.part && frameInfo(key);
  if (!sink.part || !art || art.w !== 320 || art.h !== (key === queen ? 206 : 292)) return false;
  const d = front - diameter / 2;
  const px = x + d*Math.cos(angle) - across*Math.sin(angle);
  const py = y + d*Math.sin(angle) + across*Math.cos(angle);
  const scale = diameter / Math.hypot(w, h);
  const hw = w*scale/2, hh = h*scale/2;
  const rotation = angle + side*turn;
  if (cuttingCrop(sink, px, py, hw, hh, rotation)) return false;
  sink.part(key, px, py, art.w*scale, side*art.h*scale, rotation, 0xffffff, 1,
    (left+w/2)/art.w, (top+h/2)/art.h, false, px-hw, py-hh, px+hw, py+hh);
  return true;
}

// Work back from the leading face. The two axes scale separately so even
// the first sliver entering the lane contains the entire contact.
function contact(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number) {
  const u = Math.cos(angle), v = Math.sin(angle);
  const reach = Math.min(depth, width * .65);
  return (shape: 'disc' | 'tri', back: number, side: number, length: number, breadth: number, colour: number) => {
    const d = depth / 2 - back * reach, w = side * width;
    sink.add(shape, x + u * d - v * w, y + v * d + u * w, length * reach, breadth * width, angle, colour, 1);
  };
}

// Feeding Reach hits the whole locked fan at once. Keep the needle fixed
// on its axis, not the rider; the forelegs brace with the two sac pulses.
export function feedingThrust(sink: Sink, x: number, y: number, angle: number,
  r: number, half: number, t: number): void {
  const pulse = Math.cos(4 * Math.PI * t);
  const front = .94 * r;
  const diameter = Math.min(.58 * r, front * 2 * Math.sin(half) / (1 + Math.sin(half)));
  if (!limb(sink, beak, x, y, angle, front, 0, diameter, 1)) {
    const cx = x + (front - diameter/2) * Math.cos(angle);
    const cy = y + (front - diameter/2) * Math.sin(angle);
    sink.add('tri', cx, cy, diameter, .14 * diameter, angle, ink, 1);
    sink.add('tri', cx, cy, .88 * diameter, .06 * diameter, angle, 0xc5a483, 1);
  }
  for (const side of [-1, 1]) {
    const across = (.205 + .024 * pulse) * r;
    const room = .61 * r * Math.sin(half) - across * Math.cos(half);
    const radius = Math.min(.115 * r, room);
    if (radius > 0) limb(sink, leg, x, y, angle, .61 * r + radius, side * across, 2 * radius, side);
  }
}

// Lance-Beak Dive and each Double-Whine Cross: one needle, forelegs
// folding towards it. Only the tip breaks the clear strip between them.
export function swoopLA3(sink: Sink, x: number, y: number, angle: number,
  depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0)) return;
  const dab = contact(sink, x, y, angle, depth, width);
  const tuck = Math.sin(Math.PI * t);
  // Level the diagonal proboscis below the wing, then fold the two
  // jointed legs from the opposite side of the same strike towards it.
  const needle = Math.min(depth, .50*width);
  if (needle < .26*width || !limb(sink, beak, x, y, angle, depth/2, 0, needle, 1)) {
    dab('tri', .169, 0, .324, .093, ink);
    dab('tri', .19, 0, .259, .042, 0xc5a483);
  }
  for (const side of [-1, 1]) {
    const off = side * (.325 - .046 * tuck);
    if (depth >= .26*width && limb(sink, leg, x, y, angle, depth/2 - .075*width, off*width,
        Math.min(.30*width, depth-.075*width), side)) continue;
    dab('disc', .36, off, .173, .032, ink);
    dab('disc', .36, off, .144, .012, 0xa48165);
    dab('tri', .206, off - side * .021, .155, .084, ink);
    dab('tri', .218, off - side * .021, .092, .039, 0xdeb78a);
  }
}

// Toad Wheel Leap: speckled ochre wrists and three blunt, spreading pads.
export function goreLA3(sink: Sink, x: number, y: number, angle: number,
  depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0)) return;
  const dab = contact(sink, x, y, angle, depth, width);
  const stretch = Math.sin(Math.PI * t);
  for (const side of [-1, 1]) {
    // The forward webbed foot, stopping before the far wrist.
    const inset = (.045 - .035*stretch)*width;
    if (depth >= .26*width && limb(sink, foot, x, y, angle, depth/2 - inset, side*.335*width,
        Math.min(.31*width, depth-inset), side)) continue;
    const palm = .34 - .045 * stretch;
    dab('disc', palm, side * .335, .181, .099, ink);
    dab('disc', palm, side * .335, .155, .078, 0xbd792b);
    dab('disc', palm + .052, side * .36, .038, .019, 0x503514);
    for (const toe of [-1, 0, 1]) {
      const off = side * (.335 + toe * (.072 + .018 * stretch));
      const back = palm - (toe === 0 ? .157 : .098);
      dab('disc', back, off, .131, .039, ink);
      dab('disc', back, off, .104, .023, 0xf0b553);
    }
  }
}
