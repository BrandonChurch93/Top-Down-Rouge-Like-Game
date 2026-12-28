import type { WorldItem, WorldSink } from '../contracts/world';
import { FILE_CARD } from '../sim/director/file';
import { CUE, NEUTRAL } from './marks/numbers';

type Entry = Pick<WorldItem, 'look' | 'card' | 'shape' | 'form' | 'x' | 'y' | 'x2' | 'y2' | 'size'>;

// ENEMIES-behaviours 606: the simulator lists this neutral capsule only for visible
// arrival grace. Replace the plain side dashes, never paint a second footprint.
// Use the already clipped sink in warningOf. No clock, pulse or projected travel.
export function formationStep(it: Entry, sink: Pick<WorldSink, 'add'>, dark: number): boolean {
  if (it.card !== FILE_CARD || it.look !== 'neutral' || it.shape !== 'capsule' || it.form !== 'tell') return false;
  const r = it.size;
  if (!(r > 0)) return true;
  const dx = it.x2 - it.x, dy = it.y2 - it.y;
  const span = Math.hypot(dx, dy);
  const ux = span ? dx / span : 1, uy = span ? dy / span : 0;
  const turn = Math.atan2(uy, ux);
  const width = Math.min(r * 0.36, dark * CUE.widthInDarks);
  const edge = width / CUE.widthInDarks;
  function stroke(x: number, y: number, length: number, angle: number): void {
    sink.add('box', x, y, length, width, angle, NEUTRAL.outer, 1);
    sink.add('box', x, y, length - edge * 2, width - edge * 2, angle, NEUTRAL.inner, 1);
  }
  // Short end bars inside the round caps. A singleton has no bearing: use
  // four equal ticks at its actual foot, not a guess at the next member.
  for (const sign of [-1, 1]) {
    const x = sign < 0 ? it.x : it.x2, y = sign < 0 ? it.y : it.y2;
    const cap = sign * (0.8 * r - width / 2);
    stroke(x + ux * cap, y + uy * cap, span ? r : 0.76 * r, turn + Math.PI / 2);
    if (!span) {
      stroke(x - uy * cap, y + ux * cap, 0.76 * r, turn);
      continue;
    }
    // Stop short of the middle so the open sides never read as rails.
    const arm = Math.min(span * 0.38, 1.6 * r);
    if (arm <= edge * 2) continue;
    for (const side of [-1, 1]) {
      const off = side * (r - width / 2);
      stroke(x - sign * ux * arm / 2 - uy * off, y - sign * uy * arm / 2 + ux * off, arm, turn);
    }
  }
  return true;
}
