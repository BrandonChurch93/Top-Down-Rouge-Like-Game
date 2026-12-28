import type { WorldSink } from '../../contracts/world';

// The hooked cutting end of the Giant Redcap's pruning sickle. The hand
// and grip stay on the body; the caller moves this cut through the fan.
export function hookLA7(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const p = Math.max(0, Math.min(1, t));
  const turn = angle + .86 * (p - .5);
  const k = span * (1 - .26 * p * p);
  const u = Math.cos(turn) * k, v = Math.sin(turn) * k;
  const ink = 0x171319;
  // The blunt heel runs into a bowed iron back. Draw the tip inward,
  // thinning the steel and leaving the throat completely open.
  for (const outline of [true, false]) {
    const metal = outline ? ink : 0x967666;
    const radius = (outline ? .374 : .341) * k;
    sink.add('box', x - .124 * u + .293 * v, y - .124 * v - .293 * u,
      .29 * k, (outline ? .161 : .092) * k, turn, metal, 1);
    sink.add('sector', x, y, radius, radius, turn - .084, metal, 1, 1.53, (outline ? .215 : .249) * k / radius);
    sink.add('tri', x - .121 * u - .255 * v, y - .121 * v + .255 * u,
      (outline ? .42 : .312) * k, (outline ? .196 : .12) * k, turn + Math.PI + .24, metal, 1);
  }
  sink.add('sector', x, y, .281 * k, .281 * k, turn + .09, 0xe6d4b5, 1, 1.31, .89);
}
