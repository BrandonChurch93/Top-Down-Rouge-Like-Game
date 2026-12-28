import type { WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const ink = 0x140e13;

/** Both tiers keep the same packed tell canvases and foot anchors. */
export function rangedLA6(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number): void {
  if (item.state !== 'tell' || item.deadAt !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const bolt = item.look === 'enemy_la6_cinder_acolyte' && item.card === 'Single Bolt, Skirmisher';
  const fuse = item.look === 'enemy_la6_magma_imp' && item.card === 'Lit Fuse, Sapper';
  if ((!bolt && !fuse) || !key.endsWith('/' + item.look + '_tell')) return;
  const from = item.stateSince, until = item.until, now = sink.now ?? from;
  if (from === undefined || until === undefined || now === undefined || now < from || now >= until) return;
  const t = (now - from)/(until - from);
  const quiet = !!(item.flags & FLAG.reduceMotion) || sink.flashing === 'off' || sink.flashing === 'reduced';
  const sx = w/(bolt ? 175 : 178), sy = h/192, unit = Math.min(Math.abs(sx), sy);
  const c = Math.cos(rot), s = Math.sin(rot);
  const u = (bolt ? 140 : 73)*sx - w/2, v = ((bolt ? 47 : 37) - 192)*sy;
  const cx = x + u*c - v*s, cy = y + u*s + v*c;
  if (bolt) {
    // The raised palm holds the only warning. Keep the cage's outer spines
    // exposed and let the core stretch down the locked world bearing.
    const a = item.angle, r = (quiet ? 11 : 6 + 6*t)*unit;
    const dx = Math.cos(a)*r, dy = Math.sin(a)*r;
    sink.add('disc', cx, cy, r, r, 0, ink, 1);
    sink.add('disc', cx, cy, .81*r, .81*r, 0, 0xcd2449, 1);
    sink.add('disc', cx + .16*dx, cy + .16*dy, .54*r, .39*r, a, 0xff7080, 1);
    sink.add('diamond', cx + .49*dx, cy + .49*dy, 2.3*r, .47*r, a, 0xffedd5, 1);
    return;
  }

  // A pressure jet at the boiler lip, inside the cut's smoke plume.
  // No flight or flash in quiet mode, and no fuse on a fallen Imp.
  const tilt = rot - Math.sign(w)*.21;
  const pressure = quiet ? .8 : t;
  sink.add('disc', cx, cy, 13*unit, 5*unit, tilt, ink, 1);
  sink.add('disc', cx, cy, 10*unit, 3.2*unit, tilt, 0xe64d10, 1);
  sink.add('disc', cx, cy, (3 + 6*pressure)*unit, 2*unit, tilt, 0xffeb91, 1);
  for (let i = -1; i <= 1; i++) {
    const age = quiet ? .55 : (t*2 + (i + 1)/3) % 1;
    const high = (6 + age*(10 + 13*pressure))*unit;
    const a = tilt + Math.sign(w)*i*.48;
    const px = cx + high*Math.sin(a), py = cy - high*Math.cos(a);
    const len = (8 + 10*pressure)*(1 - .45*age)*unit;
    sink.add('diamond', px, py, len, 6*unit, a - Math.PI/2, ink, 1);
    sink.add('diamond', px, py, .76*len, 3.6*unit, a - Math.PI/2, i ? 0xff9926 : 0xffefac, 1);
  }
}
