import type { WorldSink } from '../../contracts/world';

// Standard Reave: the pole is on the Herald. Only the loose moth silk
// trails across the sweep, with a single fold running out to the tip.
export function reaveLA7(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const u = Math.cos(angle), v = Math.sin(angle);
  const travel = Math.max(0, Math.min(1, t));
  const phase = Math.PI * 2 * travel;
  const fold = (s: number) => (.035 + .09 * s) * Math.sin(2 * Math.PI * s - phase);
  // Overlap the short hems at each bend. The furthest endpoint is
  // hypot(.40, .125) spans out; even the broadest corner adds < .08.
  for (const hem of [true, false]) {
    let a = fold(0);
    for (let i = 0; i < 6; i++) {
      const s = (i + .5) / 6;
      const b = fold((i + 1) / 6);
      const along = (a + b) / 2, across = .4 - .8 * s;
      const width = .126 - .099 * s + (hem ? .026 : 0);
      const length = Math.hypot(b - a, .8 / 6) + (hem ? .047 : .026);
      sink.add('box', x + span * (u * along - v * across), y + span * (v * along + u * across),
        length * span, width * span, angle + Math.atan2(-.8 / 6, b - a),
        hem ? 0x38202a : b > a ? 0xcf7940 : 0x98432c, 1);
      a = b;
    }
  }
  // The ivory wing pair rides the broad end, never the ground.
  for (const side of [-1, 1]) {
    const along = fold(1 / 6) + side * .022;
    sink.add('disc', x + span * (u * along - v * .267), y + span * (v * along + u * .267),
      .047 * span, .015 * span, angle + Math.PI / 2 + side * .45, 0xf1d7a0, 1);
  }
}
