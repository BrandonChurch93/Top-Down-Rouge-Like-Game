import type { WorldSink } from '../../contracts/world';

// Giant Hook is a broadsword cleave. The steel points out; only the
// frost torn off its notched edge trails across the swing.
export function hookLA5(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const u = Math.cos(angle) * span, v = Math.sin(angle) * span;
  const ink = 0x0b111a;
  const trail = .13 + .08 * Math.min(1, Math.max(0, t));
  const across = angle - Math.PI / 2 - .24;
  sink.add('tri', x + trail * v, y - trail * u, .39 * span, .19 * span, across, ink, 1);
  sink.add('tri', x + trail * v, y - trail * u, .29 * span, .106 * span, across, 0x82cce6, 1);

  const bx = x - .105 * u, by = y - .105 * v;
  sink.add('box', bx, by, .57 * span, .25 * span, angle, ink, 1);
  sink.add('tri', x + .278 * u, y + .278 * v, .31 * span, .25 * span, angle, ink, 1);
  sink.add('box', bx, by, .49 * span, .162 * span, angle, 0x676775, 1);
  sink.add('tri', x + .22 * u, y + .22 * v, .28 * span, .162 * span, angle, 0xa3bfd2, 1);
  sink.add('box', bx - .056 * v, by + .056 * u, .49 * span, .05 * span, angle, 0xd1f4fc, 1);
  sink.add('tri', bx - .08 * v, by + .08 * u, .14 * span, .116 * span, angle - Math.PI / 2, ink, 1);
}
