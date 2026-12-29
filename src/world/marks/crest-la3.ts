import type { WorldSink } from '../../contracts/world';
import { frameInfo, lay } from '../sheets/pack';
import { cutting } from './hole';

// One fork of water off the moving Mire band. The shorter jet folds back
// as the dark peat breaks loose from the taller one.
export function crestLA3(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const u = span * Math.cos(angle), v = span * Math.sin(angle);
  const lift = 4 * t * (1 - t);
  const ink = 0x100f0c;
  function dab(out: number, side: number, length: number, width: number, tilt: number, colour: number): void {
    sink.add('disc', x + out * u - side * v, y + out * v + side * u,
      span * length, span * width, angle + tilt, colour, 1);
  }
  const lean = .53 + .36 * t;
  dab(-.07, .13, .275, .119, lean, ink);
  dab(-.07, .13, .216, .065, lean, 0x83aaa2);
  const jet = .275 + .083 * lift;
  dab(-.04, -.07, jet, .158, -.36, ink);
  dab(-.04, -.07, jet - .048, .105, -.36, 0x67978f);
  dab(.005, -.118, jet * .57, .034, -.36, 0xe0eee2);
  const cap = .2 + .079 * lift + .036 * t;
  // The Queen's wet peat breaks off the taller jet. Keep its diagonal
  // inside the bearing's half-span even at peak lift; pictures don't clip.
  const key = 'field-la3/queen_peat';
  const peat = frameInfo(key);
  const px = x + cap * u + .19 * v, py = y + cap * v - .19 * u;
  const diameter = .28 * span;
  if (peat && !cutting(sink, px, py, diameter / 2)) {
    lay(sink, key, px, py, diameter / Math.hypot(peat.wL, peat.hL), false, angle + .57 + t);
    return;
  }
  dab(cap, -.19, .121, .097, .57 + t, ink);
  dab(cap, -.19, .078, .053, .57 + t, 0xa27947);
}
