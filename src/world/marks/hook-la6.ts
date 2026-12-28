import type { WorldSink } from '../../contracts/world';

/** Giant Hook: one hot trace of the cleaver's hooked edge, not another weapon. */
export function hookLA6(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const dx = Math.cos(angle) * span, dy = Math.sin(angle) * span;
  const ink = 0x100d0d;
  const heat = 1 - .72 * t;
  // Positions in radial and tangential shares of the contact diameter.
  function cut(out: number, across: number, length: number, width: number, tilt: number,
    colour: number, alpha: number): void {
    sink.add('disc', x + dx * out - dy * across, y + dy * out + dx * across,
      length * span, width * span, angle + Math.PI / 2 + tilt, colour, alpha);
  }

  // Turn the leading tip inward. Lay both black silhouettes before the coal seam.
  cut(.025, -.07, .404, .092, -.13, ink, 1);
  cut(.005, .295, .17, .076, .89, ink, 1);
  cut(.025, -.07, .369, .058, -.13, 0xc55526, 1);
  cut(.005, .295, .134, .043, .89, 0xdf6729, 1);
  cut(.049, -.06, .268, .026, -.13, 0xffca70, heat);
  cut(.023, .292, .089, .018, .89, 0xffde90, heat);
  cut(-.018, .161, .066, .041, 1.08, ink, 1);
}
