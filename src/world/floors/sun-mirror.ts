import type { WorldPainter } from '../../contracts/world';
import { RAISED } from './look';

const ink = 0x100d12;

export const SUN_SHADE = 'sunMirrorShade';

// The counter is a side, not a marked target. Feather the cast shadow from
// the Archer's feet. Near the wall the reachable shade is off to the side.
// Each soft disc touches the shoulder plane and the outer reach:
// hypot(radius, lateral) + radius = reach.
export const sunShade: WorldPainter = (item, sink) => {
  const ux = Math.cos(item.angle), uy = Math.sin(item.angle);
  // Bridge the scallops between tangencies. Fade inward from the exact
  // half-disc, keeping the stronger, uneven shadow off the lit side.
  for (let i = 0; i < 6; i++) {
    const inset = item.size * .012 * i;
    const r = item.size - inset * 1.5;
    sink.add('half', item.x + ux * inset, item.y + uy * inset, r, r, item.angle, 0x101112, .032);
  }
  for (const side of [-.92, -.8, -.6, -.32, 0, .32, .6, .8, .92]) {
    const r = item.size * (1 - side * side) / 2;
    const x = item.x + ux * r - uy * side * item.size;
    const y = item.y + uy * r + ux * side * item.size;
    for (let i = 0; i < 6; i++) {
      const span = r * (1 - i * .08);
      sink.add('disc', x, y, span, span, 0, 0x101112, .04);
    }
  }
};

/** Sun-Mirror Flank. The field lays the spine a quarter turn past the gold normal.
 * Keep its sign: swapping ends would put the reflection on the slate side. */
export const sunMirror: WorldPainter = (item, sink) => {
  const half = Math.hypot(item.x2, item.y2);
  if (!half || item.brokenAt !== undefined || item.form === RAISED.foot) return;
  const ux = item.x2 / half, uy = item.y2 / half;
  const turn = Math.atan2(uy, ux);
  const alpha = item.state === RAISED.passing ? 0.35 : 1;
  const lit = item.value === 1;
  // Local coordinates: one unit along reaches the end of the frame; one
  // across reaches the actual shot contact at the centre of the gold lip.
  const span = half + item.size, r = item.size;
  function lay(shape: 'disc' | 'box' | 'diamond', along: number, across: number,
    w: number, h: number, colour: number, tilt = 0) {
    sink.add(shape, item.x + ux * along * span + uy * across * r,
      item.y + uy * along * span - ux * across * r, w * span, h * r, turn + tilt, colour, alpha);
  }

  // Foreshortened bronze sun disc, unpolished on the rider's escape side.
  lay('disc', 0, -0.26, 1, 0.92, ink);
  lay('disc', 0, -0.26, 0.93, 0.74, 0x343447);
  lay('disc', 0, 0.32, 1, 0.99, ink);
  lay('disc', 0, 0.32, 0.93, 0.83, 0xa65324);
  lay('disc', 0, 0.42, 0.87, 0.71, 0xf2a547);
  lay('disc', 0, 0.46, 0.78, 0.61, ink);
  lay('disc', 0, 0.48, 0.72, 0.51, lit ? 0xfff5a1 : 0xe89520);
  lay('disc', 0, 0.62, 0.65, 0.35, lit ? 0xffffea : 0xffda55);
  // Paired sky reflections and black-rimmed turquoise pivot pins.
  lay('box', -0.26, 0.49, 0.12, 0.79, 0xfffbe1, 0.54);
  lay('box', -0.08, 0.49, 0.045, 0.78, 0xfffbe1, 0.54);
  for (const end of [-0.82, 0.82]) {
    lay('disc', end, 0, 0.18, 0.6, ink);
    lay('disc', end, 0, 0.12, 0.4, 0xd58839);
    lay('disc', end, 0, 0.064, 0.21, 0x66dace);
  }
  if (lit) {
    lay('diamond', 0, 1, 0.66, 2.32, 0xffad14);
    lay('diamond', 0, 1, 1.13, 0.65, 0xffffb5);
    lay('diamond', 0, 1, 0.42, 1.97, 0xffffff);
  }
};
