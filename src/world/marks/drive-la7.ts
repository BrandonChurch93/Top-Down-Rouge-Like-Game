import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const boggart = 'field-la7/enemy_la7_briar_boggart';
const strike = boggart + '_strike';

// The forward stone and braced knuckles are common to both runs. The
// Dread flail trails the Boggart, not the leading edge of its charge.
export function driveLA7(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const u = Math.cos(angle), v = Math.sin(angle);
  const step = Math.sin(4 * Math.PI * Math.max(0, Math.min(1, t)));
  const ink = 0x17151b;
  // Size each axis separately so a clipped front keeps both shoulders.
  const d = Math.min(depth, .62 * width);
  const w = Math.min(width, 2.4 * d);
  const fist = -.045 + .055 * step;
  // Turn the carved cap forward, away from the grip. The far knuckles
  // on the strike are clear of the trailing chain in both costumes.
  if (sink.part && depth >= .2 * width) {
    const stone = frameInfo(boggart);
    const hand = frameInfo(strike) ? strike : 'field-la7-dread/enemy_la7_briar_boggart_strike';
    const hit = frameInfo(hand);
    const capScale = Math.min(.58 * d / 120, .218 * width / 72);
    const handScale = Math.min(.53 * d / 50, .216 * width / 54);
    const a = depth / 2 - .31 * d, b = .38 * width;
    const sx = x + a * u - b * v, sy = y + a * v + b * u;
    const fx = x + (a + fist * d) * u + b * v, fy = y + (a + fist * d) * v - b * u;
    // A picture bypasses wall cuts. Keep both shoulders on the original
    // trimmable path if either rotated crop could meet cover.
    if (stone?.w === 320 && stone.h === 304 && hit?.w === 320 && hit.h === 304 &&
        !cutting(sink, sx, sy, 70 * capScale) && !cutting(sink, fx, fy, 37 * handScale)) {
      sink.part(boggart, sx, sy, 320 * capScale, 304 * capScale, angle + Math.PI / 2, 0xffffff, 1,
        283 / 320, 114 / 304, false, sx - 36 * capScale, sy - 60 * capScale, sx + 36 * capScale, sy + 60 * capScale);
      sink.part(hand, fx, fy, 320 * handScale, 304 * handScale, angle, 0xffffff, 1,
        294 / 320, 261 / 304, false, fx - 25 * handScale, fy - 27 * handScale, fx + 25 * handScale, fy + 27 * handScale);
      return;
    }
  }
  function piece(shape: 'tri' | 'box' | 'disc', side: number, along: number, across: number,
    length: number, breadth: number, colour: number): void {
    const a = depth / 2 - (.31 - along) * d;
    const b = side * (.38 * width + across * w);
    sink.add(shape, x + a * u - b * v, y + a * v + b * u, length * d, breadth * w, angle, colour, 1);
  }
  // A dark broken bevel, grey face and pale lip on the levelled slab.
  piece('box', 1, -.105, 0, .32, .174, ink);
  piece('tri', 1, .058, 0, .466, .213, ink);
  piece('box', 1, -.108, 0, .23, .129, 0x777266);
  piece('tri', 1, .036, -.002, .335, .133, 0xbbb29b);
  piece('tri', 1, -.086, -.041, .256, .033, 0xeee0bf);

  piece('disc', -1, fist, 0, .21, .101, ink);
  piece('disc', -1, fist, 0, .165, .079, 0x68412c);
  piece('tri', -1, fist - .06, .036, .244, .068, 0x8d943a);
  for (const toe of [-.045, .035]) {
    piece('tri', -1, fist + .144, toe, .231, .088, ink);
    piece('tri', -1, fist + .134, toe, .142, .044, 0xe1c59a);
  }
}
