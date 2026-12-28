import type { WorldItem, WorldSink } from '../../contracts/world';
import { enemyCardNumber } from '../../data/index';
import type { Hazard } from '../../sim/contract/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const breach = ticksOf(enemyCardNumber('W3. Root Snare, The Horned Warden', 'Keys', 'time_s'));

// Capture the lock before a successful hit removes the hazard. liveAt is
// the strike start, not the one tick on which stampCard raises the roots.
export function flatRootLock(h: Hazard) {
  if (h.owner !== 'boss' || h.card !== 'W3' || h.attack !== 'Root Snare' || h.shape.kind !== 'circle') return;
  return {
    kind: 'burst' as const, look: 'warden.flatRoots', id: h.id,
    x: h.shape.x, y: h.shape.y, size: h.shape.r,
    stateSince: h.liveAt + breach + 1, until: h.endAt,
  };
}

/** Ground only. No rim, danger fill or upright tips after the breach. */
export function flatRoots(it: WorldItem, sink: WorldSink): void {
  const { stateSince, until, size } = it;
  const now = sink.now;
  if (it.kind !== 'burst' || it.look !== 'warden.flatRoots' || !(size > 0) ||
    stateSince === undefined || until === undefined || now === undefined || now < stateSince || now >= until) return;
  const t = (now-stateSince)/(until-stateSince);
  const fall = it.flags & FLAG.reduceMotion ? 1 : 1-(1-t)**4;
  const alpha = .82*(1-t*t);
  // Same three fork bases as wealdStrike, collapsing outwards into
  // the soil. The shallow silhouettes leave the riding line clear.
  for (const angle of [-.36, 1.82, 3.51]) {
    const dx = size*Math.cos(angle), dy = size*Math.sin(angle);
    function wood(a: number, b: number, c: number, d: number, width: number) {
      const u = (c-a)*dx - (d-b)*dy, v = (c-a)*dy + (d-b)*dx;
      const x = it.x + a*dx - b*dy + u/2, y = it.y + a*dy + b*dx + v/2;
      const length = Math.hypot(u, v), turn = Math.atan2(v, u);
      sink.add('diamond', x, y, length, size*width, turn, 0x493522, alpha);
      sink.add('diamond', x, y, length*.86, size*width*.54, turn, 0x956641, alpha);
    }
    const elbow = .52 + .08*fall;
    wood(.81, -.19, elbow, .04, .105);
    wood(elbow, .04, .25+.13*fall, -.11, .073);
    wood(elbow, .04, .61+.12*fall, .24, .062);
  }
}
