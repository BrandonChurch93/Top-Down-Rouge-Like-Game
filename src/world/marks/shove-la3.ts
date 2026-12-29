import type { WorldSink } from '../../contracts/world';

// LA3's Giant Shield Shove is a log chop. The painted body keeps the
// planks on its other arm; only the club's wet impact belongs on the fan.
export function shoveLA3(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const along = span * Math.cos(angle), across = span * Math.sin(angle);
  const fade = 1 - .75 * t * t;
  const ink = 0x191612;
  // A tapered furrow from the troll toward the leading splash.
  const length = span * (.56 + .2 * t);
  const cx = x - .18 * along, cy = y - .18 * across;
  sink.add('tri', cx, cy, length, .26 * span, angle + Math.PI, ink, fade);
  sink.add('tri', cx, cy, .91 * length, .18 * span, angle + Math.PI, 0xb47a48, fade);
  const r = span * (.23 + .13 * t);
  sink.add('sector', x, y, r, r, angle, ink, fade, 1.32, .56);
  sink.add('sector', x, y, .94 * r, .94 * r, angle, 0xb3d5c5, fade, 1.23, .76);
  for (const side of [-1, 1]) {
    const out = side * (.23 + .2 * t);
    const dx = x + .15 * along - out * across, dy = y + .15 * across + out * along;
    sink.add('disc', dx, dy, .07 * span, .035 * span, angle + side, ink, fade);
    sink.add('disc', dx, dy, .05 * span, .02 * span, angle + side, 0xe6edcf, fade);
  }
}
