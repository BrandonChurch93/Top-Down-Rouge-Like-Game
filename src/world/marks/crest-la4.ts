import type { WorldSink } from '../../contracts/world';

// A split edge of the court's ochre paving. The band carries it outward;
// the two pieces lever apart at the fracture and settle on the same beat.
export function crestLA4(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const p = Math.max(0, Math.min(1, t));
  const lift = 4*p*(1-p);
  const c = Math.cos(angle)*span, s = Math.sin(angle)*span;
  const ink = 0x120f10, ochre = 0xc5814c, sun = 0xffda97;
  const cut = (shape: 'tri'|'box', u: number, v: number, w: number, h: number, tilt: number, colour: number) =>
    sink.add(shape, x + u*c - v*s, y + u*s + v*c, w*span, h*span, angle + tilt, colour, 1);
  const lean = -.13 - .24*lift;
  const face = .022 + .055*lift;
  cut('box', face, -.132, .399, .43, lean, ink);
  cut('box', face, -.132, .285, .318, lean, ochre);
  cut('box', face + .098*Math.cos(lean), -.132 + .098*Math.sin(lean), .084, .318, lean, sun);
  cut('tri', face - .073, -.022, .18, .095, lean - .6, ink);

  const tilt = .19 + .30*lift;
  cut('tri', -.044, .192, .51, .354, tilt, ink);
  cut('tri', -.057, .192, .338, .211, tilt, ochre);
  cut('tri', -.048, .168, .255, .085, tilt, sun);
}
