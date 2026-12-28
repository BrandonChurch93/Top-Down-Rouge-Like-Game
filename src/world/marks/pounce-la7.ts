import type { WorldSink } from '../../contracts/world';

// One snap per bound. The leading canines reach forward together, then
// close on landing; their roots stay apart so the bite reads in profile.
export function pounceLA7(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const p = Math.min(1, Math.max(0, t));
  const reach = 4 * p * (1 - p);
  const close = Math.max(0, (p - .5) * 2);
  const u = span * Math.cos(angle), v = span * Math.sin(angle);
  for (const side of [-1, 1]) {
    const hook = .72 + .48 * close;
    const joint = .10 + .12 * reach + (side < 0 ? .025 : 0);
    const gap = .188 - .048 * close;
    function tooth(a: number, b: number, length: number, width: number, tilt: number, colour: number): void {
      sink.add('tri', x + a * u - side * b * v, y + a * v + side * b * u,
        span * length, span * width, angle - side * tilt, colour, 1);
    }
    const tip = joint + .057 * Math.cos(hook);
    const inner = gap - .057 * Math.sin(hook);
    tooth(joint - .176, gap + .027, .52, .245, .15, 0x14121a);
    tooth(tip, inner, .36, .175, hook, 0x14121a);
    tooth(joint - .18, gap + .026, .35, .137, .15, 0xb7afaa);
    tooth(tip, inner, .225, .091, hook, 0xf6e6cd);
  }
}
