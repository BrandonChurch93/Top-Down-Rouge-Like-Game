import type { WorldItem, WorldSink } from '../../contracts/world';
import { frameInfo, lay } from '../sheets/pack';
import { FLAG } from '../sheets/words';

// Paired gate stones at opposite ends of the broken causeway, lower
// outcrops at the shoulders. Angles are fixed to the ground, not the camera.
const stands = [
  [-2.78, 1.05], [-2.29, .72], [-1.44, 1.08], [-.64, 1.16],
  [-.28, .8], [.18, 1.02], [.91, .75], [1.86, .9],
  [2.51, .87], [2.85, 1.13], [3.08, .68],
] as const;

function moonlight(item: WorldItem, now: number): number {
  // Phase is already advanced on the first tick of a break. Slowly expose
  // more of the moss as the mantle tears, without a flash or a moving edge.
  let phase = item.picture ?? 1;
  const { stateSince, until } = item;
  if (item.state === 'break' && !(item.flags & FLAG.reduceMotion) &&
      stateSince !== undefined && until !== undefined && until > stateSince) {
    phase -= Math.max(0, Math.min(1, (until - now) / (until - stateSince)));
  }
  return .23 + .065 * (phase - 1);
}

export function shrineFloor(item: WorldItem, sink: WorldSink, ring: NonNullable<WorldItem['lordRing']>,
  stones: readonly (readonly [string, number, number])[]): void {
  const { x, y, r } = ring;
  const light = moonlight(item, sink.now ?? 0);
  // Irregular pools of silver on the original painted moss, never a ring,
  // a warning stripe or a root-breach mark.
  for (const [key, dx, dy, w, h, turn] of [
    [0, -.34, .25, 1.27, .74, -.42], [3, .28, -.21, 1.03, .89, -.56],
    [2, -.48, -.49, .91, .65, -.18], [1, .54, .49, .94, .59, -.39],
  ] as const) {
    sink.picture('floor-la2/moss_' + key, x + dx*r, y + dy*r, w*r, h*r, turn, 0x99dfff, light, .5, .5, true);
  }
  for (const side of [-1, 1]) {
    for (const [name, dx, dy] of stones) {
      lay(sink, 'floor-la2/' + name, x + side * (.56*r + dx), y + side * (-.28*r + dy),
        1, false, side < 0 ? Math.PI : 0, 0xbcd6fb, .62);
    }
  }

  const pillar = frameInfo('props-la2/pillar');
  if (!pillar) return;
  for (const [i, [angle, scale]] of stands.entries()) {
    const u = Math.cos(angle), v = Math.sin(angle);
    const foot = scale * (pillar.wL * Math.abs(u) + pillar.hL * Math.abs(v)) / 2;
    // Support of each rotated rectangle along the outward normal. Even
    // the near corner of a southern stone must stay beyond the thorn wall.
    function outside(name: string, offset: number, down: number, turn: number, squash: number, tint: number) {
      const cut = frameInfo(name);
      if (!cut) return;
      const w = cut.wL * scale, h = cut.hL * scale * squash;
      const support = Math.abs(Math.cos(angle - turn))*w/2 + Math.abs(Math.sin(angle - turn))*h/2;
      const distance = r + Math.max(.19 + support - v * down, .52 + foot);
      const px = x + u*distance - v*offset, py = y + v*distance + u*offset + down;
      const reach = Math.hypot(w, h)/2;
      if (Math.abs(px - item.x) > item.x2/2 + reach || Math.abs(py - item.y) > item.y2/2 + reach) return;
      sink.picture(name, px, py, i % 2 ? -w : w, h, turn, tint, 1, .5, .5);
    }
    outside('props-la2/long', -.35, .71*scale, angle + 1.31, .48, 0x8397ba);
    outside('props-la2/pillar', 0, 0, 0, 1, 0xc3d9fc);
    outside('floor-la2/growth_' + (i % 2 ? 6 : 0), .14, .78*scale, 0, 1, 0xa8bde5);
    // A few flat, dry leaves caught on the inside of the thorns.
    for (let j = 0; j < 3; j++) {
      const d = r - .7 - .25 * ((i + 2*j) % 5);
      lay(sink, 'floor-la2/leaf_' + (i*3+j) % 9, x + u*d - v*j*.29, y + v*d + u*j*.29,
        1, false, angle + j, 0xe2ba95, .7);
    }
  }
}
