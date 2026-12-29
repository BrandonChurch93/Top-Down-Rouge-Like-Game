import type { WorldItem, WorldSink } from '../contracts/world';
import { kitCardNumber, settingNumber } from '../data/index';
import { bombardierOwn } from '../sim/boss/bombardier';
import { ticksOf } from '../sim/contract/ticks';
import { cannonMuzzle } from './bodies/release-la6';
import { CROSSFIRE_KEY } from '../sim/boss/bombardier-la6';
import type { State } from '../sim/contract/index';
import { KEGS, kegLobAt } from './effects/kegs';

type Bomb = Pick<WorldItem, 'look' | 'form' | 'id' | 'x' | 'y' | 'x2' | 'y2' | 't' | 'size' | 'angle' | 'flown' | 'stateSince' | 'until'> & { readonly kind: string };
const ink = 0x100e12, iron = 0x463439, brass = 0xbf7841, slag = 0xb43613, orange = 0xff7920, core = 0xffedac;

/** A caged shot with the round furnace mouth of the Cannon Warden. */
function shell(sink: WorldSink, x: number, y: number, r: number, a: number) {
  sink.add('disc', x, y, r, r, 0, ink, 1);
  sink.add('disc', x, y, .89*r, .89*r, 0, iron, 1);
  sink.add('disc', x, y, .75*r, .75*r, 0, brass, 1);
  sink.add('disc', x, y, .63*r, .63*r, 0, ink, 1);
  sink.add('disc', x, y, .53*r, .53*r, 0, orange, 1);
  sink.add('disc', x, y, .36*r, .36*r, 0, core, 1);
  for (const offset of [-.22*r, .22*r]) {
    sink.add('box', x + offset*Math.cos(a), y + offset*Math.sin(a), .16*r, 1.2*r, a, ink, 1);
  }
}

/** A low split vent on each Bo3 spot, or a deep iron pot with three
 * successive fuses when the scene supplies the Dread-only Bo4 object. */
function furnace(sink: WorldSink, x: number, y: number, r: number, t: number, lit?: number) {
  const pot = lit !== undefined;
  const lip = y - r*(pot ? 1.28 : .14);
  sink.add('disc', x, y, 1.14*r, .39*r, 0, ink, .66);
  if (pot) {
    sink.add('box', x, y - .65*r, 1.7*r, 1.37*r, 0, ink, 1);
    sink.add('box', x, y - .69*r, 1.45*r, 1.15*r, 0, iron, 1);
    sink.add('box', x, y - .27*r, 1.55*r, .12*r, 0, brass, 1);
    for (let i = 0; i < 3; i++) {
      const px = x + (i - 1)*.44*r;
      sink.add('box', px, y - .62*r, .36*r, .55*r, 0, ink, 1);
      if (i >= 3 - lit) sink.add('box', px, y - .62*r, .21*r, .39*r, 0, core, 1);
    }
  }
  sink.add('disc', x, lip, r, .48*r, 0, ink, 1);
  sink.add('disc', x, lip, .91*r, .38*r, 0, pot ? brass : iron, 1);
  sink.add('disc', x, lip, .76*r, .27*r, 0, slag, 1);
  sink.add('disc', x, lip, .68*r, .19*r, 0, orange, 1);
  sink.add('disc', x, lip, (.14 + .46*t)*r, .09*r, 0, core, 1);
  if (!pot) {
    for (const side of [-1, 1]) {
      sink.add('diamond', x + side*.64*r, lip, .93*r, .38*r, side*.4, ink, 1);
    }
  }
}

export function forgeBomb(state: State, it: Bomb, sink: WorldSink): boolean {
  const fight = state.boss;
  if (it.kind !== 'burst' || fight?.stage !== 'fight' || !fight.own[CROSSFIRE_KEY] || it.size <= 0) return false;
  const { x, y, size, angle, look } = it;
  const still = state.options?.reduceMotion;
  const t = Math.min(1, Math.max(0, it.t));
  if (look === 'keg_lob' && it.form !== 'shadow') {
    const first = bombardierOwn(fight).lob.began;
    const lock = it.stateSince ?? first;
    const phase = (lock - first) / Math.max(1, (it.until ?? lock) - lock);
    const { dx, up } = cannonMuzzle(x < it.x2 ? -1 : 1, phase, !!still);
    const at = kegLobAt({ id: it.id, from: { x: it.x2, y: it.y2, up }, to: { x, y }, ringL: size, share: t });
    shell(sink, at.x + dx*(1-t), at.y, size*.22*at.scale, still ? 0 : at.rot);
  } else if (look === 'keg_roll') {
    // The scene gives the leading edge and lane half-width. Tumble the
    // square billet inside that width, without rotating its flight path.
    // The live band is clipped at Hammer's front foot until it has
    // travelled its full depth. At rest the billet sits on that same root.
    const back = Math.min(it.flown ?? 0, settingNumber('boss_leading_edge_L')) / 2;
    const cx = x - Math.cos(angle)*back, gy = y - Math.sin(angle)*back;
    const cy = gy - 2*size*KEGS.rollLift;
    const a = angle + (still ? 0 : (it.flown ?? 0)/size);
    sink.add('disc', cx, gy, size, size*.4, 0, ink, .55);
    sink.add('box', cx, cy, 1.6*size, 1.16*size, a, ink, 1);
    sink.add('box', cx, cy, 1.43*size, .98*size, a, slag, 1);
    sink.add('box', cx, cy, 1.25*size, .81*size, a, orange, 1);
    sink.add('box', cx, cy, 1.09*size, .57*size, a, core, 1);
    sink.add('box', cx - .47*size*Math.cos(a), cy - .47*size*Math.sin(a), .19*size, size, a, iron, 1);
  } else if (look === 'keg_set') {
    furnace(sink, x, y, size*.28, t);
  } else if (look === 'great_barrel') {
    // The extra first-loop tell precedes the first fuse. Count backwards
    // from impact like the rim, rather than dividing that longer tell by three.
    const each = ticksOf(kitCardNumber('Bo4', 'Tell', 'time_s'));
    const left = it.until === undefined ? (1-t)*3*each : it.until - (sink.now ?? state.clock.tick);
    furnace(sink, x, y, size*.22, t, Math.ceil(left / each));
  } else if (look === 'keg_blast' || look === 'great_burst') {
    if (t === 1) return true;
    // The scene retains only the locked radius after hazard retirement.
    // Bo3's four vents throw slag vertically; other shells split radially.
    const vent = look === 'keg_blast' && size === kitCardNumber('Bo3', 'Tell', 'radius_L');
    const travel = still ? .56 : Math.sqrt(t);
    for (let i = 0; i < 8; i++) {
      const a = (i + (it.id % 7)/7)*Math.PI/4;
      const d = size*(.11 + .61*travel);
      const px = x + Math.cos(a)*d*(vent ? .38 : 1);
      const py = y + (vent ? -d*(.5 + (i%3)*.37) : Math.sin(a)*d);
      const tilt = vent ? -Math.PI/2 + .24*Math.cos(a) : a;
      const len = size*(vent ? .53 : .32);
      sink.add('diamond', px, py, len, size*.15, tilt, ink, 1-t);
      sink.add('diamond', px, py, len*.8, size*.09, tilt, i%3 ? orange : core, 1-t);
    }
  } else return false;
  return true;
}
