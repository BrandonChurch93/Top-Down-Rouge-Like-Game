import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting, cuttingCrop } from './hole';

type TravelSink = WorldSink & Pick<PictureSink, 'part'>;

// The two poses share their crops with their Dread forms. Both the teeth
// and the hanging foreclaws point down in the sheet, forward on the lane.
function strike(sink: TravelSink, x: number, y: number, angle: number, depth: number, width: number,
  actor: 'ember_wyrm' | 'ashen_tithe_rider') {
  if (!sink.part || depth < .3 * width) return;
  if (actor === 'ember_wyrm' && cutting(sink, x, y, Math.hypot(depth, width) / 2)) return;
  const normal = 'field-la6/enemy_la6_' + actor + '_strike';
  const key = frameInfo(normal) ? normal : 'field-la6-dread/enemy_la6_' + actor + '_strike';
  const art = frameInfo(key);
  if (!art || art.w !== 320 || art.h !== (actor === 'ember_wyrm' ? 213 : 273)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  return (tip: number, side: number, length: number, breadth: number,
    left: number, top: number, w: number, h: number): boolean => {
    const u = tip - length / 2;
    const cx = x + c*u - s*side, cy = y + s*u + c*side;
    // The Hound grazes the ring tangentially. Only the outside fang
    // needs a cuttable substitute when its partner still fits on basalt.
    if (actor === 'ashen_tithe_rider' && cuttingCrop(sink, cx, cy, breadth / 2, length / 2, angle - Math.PI / 2)) return false;
    sink.part!(key, cx, cy, art.w * breadth / w, art.h * length / h, angle - Math.PI / 2,
      0xffffff, 1, (left + w / 2) / art.w, (top + h / 2) / art.h, false,
      cx - breadth / 2, cy - length / 2, cx + breadth / 2, cy + length / 2);
    return true;
  };
}

// Both strikes face down the live box. Keep every taper on its local axes:
// at the start of a run even the black edge must fit the first sliver.
function points(sink: WorldSink, x: number, y: number, angle: number) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return (tip: number, side: number, length: number, breadth: number, colour: number): void => {
    const u = tip - length / 2;
    sink.add('tri', x + c*u - s*side, y + s*u + c*side, length, breadth, angle, colour, 1);
  };
}

/** Ember Wyrm S1/S4. The shorter outside talons spread at the braking rake. */
export function swoopLA6(sink: TravelSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0)) return;
  const point = points(sink, x, y, angle);
  const reach = Math.min(.55 * depth, .32 * width);
  const flare = Math.max(0, 4 * t - 3);
  const claw = strike(sink, x, y, angle, depth, width, 'ember_wyrm');
  for (const side of [-1, 1]) {
    for (const outer of [false, true]) {
      const v = side * width * (outer ? .408 + .03 * flare : .30);
      const length = reach * (outer ? .74 : 1);
      const tip = .45 * depth - (reach - length);
      if (claw) {
        if (outer) claw(tip, v, length, .107 * width, 212, 119, 17, 24);
        else claw(tip, v, length, .107 * width, 201, 131, 17, 25);
        continue;
      }
      point(tip, v, length, .107 * width, 0x000000);
      point(tip - .15 * length, v, .77 * length, .063 * width, 0xb45a32);
      point(tip - .21 * length, v - side * .009 * width, .68 * length, .028 * width, 0xffd593);
    }
  }
}

/** Ashen Tithe-Rider R3. The hound's ember jaws close around two bone fangs. */
export function goreLA6(sink: TravelSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0)) return;
  const point = points(sink, x, y, angle);
  const bite = Math.max(0, 3 * t - 2);
  const length = Math.min(.67 * depth, .37 * width);
  const tip = .46 * depth;
  const fang = strike(sink, x, y, angle, depth, width, 'ashen_tithe_rider');
  for (const side of [-1, 1]) {
    const v = side * width * (.385 - .072 * bite);
    if (fang?.(tip, v, length, .19 * width, side < 0 ? 278 : 294, 135, 10, side < 0 ? 22 : 30)) continue;
    point(tip, v, length, .19 * width, 0x000000);
    point(tip - .11 * length, v, .82 * length, .119 * width, 0xef741b);
    point(tip - .15 * length, v, .57 * length, .069 * width, 0xfff0cc);
  }
}
