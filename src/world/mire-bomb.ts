import type { WorldItem, WorldSink } from '../contracts/world';
import { settingNumber } from '../data/settings';
import { FALSE_MOORINGS_KEY } from '../sim/boss/bombardier-la3';
import type { State } from '../sim/contract/index';
import { KEGS, kegLobAt } from './effects/kegs';

type Bomb = Pick<WorldItem, 'look' | 'form' | 'id' | 'x' | 'y' | 'x2' | 'y2' | 't' | 'size' | 'angle' | 'flown'> & { readonly kind: string };
const edge = 0x161312, bronze = 0x996437, brass = 0xe4bc72;
const glass = 0x405543, gas = 0xb3de4c, glint = 0xf4ffce;

// The Ferryman's rack: round shoulders, a brass foot, a short neck and
// a loose lid. The gas stays at one level; the landing mark owns all timing.
function jar(s: WorldSink, x: number, y: number, r: number, angle: number, lid: number): void {
  const u = r * Math.cos(angle), v = r * Math.sin(angle);
  function part(shape: 'disc' | 'box', a: number, b: number, w: number, h: number, colour: number, tilt = 0): void {
    s.add(shape, x + a*u - b*v, y + a*v + b*u, w*r, h*r, angle + tilt, colour, 1);
  }
  part('disc', 0, 0, .87, .93, edge);
  part('box', 0, .37, 1.66, .98, edge);
  part('box', 0, -.81, .94, .61, edge);
  part('disc', 0, 0, .74, .79, glass);
  part('box', 0, .34, 1.41, .78, glass);
  part('disc', 0, .17, .6, .51, 0x7da134);
  part('disc', -.05, .23, .49, .4, gas);
  part('disc', .23, -.4, .14, .14, gas);
  part('disc', -.39, -.31, .11, .27, glint, .46);
  part('disc', -.27, .15, .1, .1, glint);
  part('box', 0, .78, 1.53, .16, bronze);
  part('box', -.3, .74, .66, .07, brass);
  part('box', 0, -1.04, 1.22, .43, edge, lid);
  part('box', 0, -1.04, 1.02, .24, bronze, lid);
  part('box', 0, -1.1, .95, .07, brass, lid);
}

// The punt is a tied skin, not another rolling jar. Keep its footprint
// at the lane's front and carry the knot and seam around by travel.
function bladder(s: WorldSink, x: number, y: number, r: number, turn: number): void {
  const tall = r * (.92 + .08 * Math.cos(2 * turn));
  const u = Math.sin(turn), v = -Math.cos(turn);
  s.add('tri', x + u*r, y + v*tall, r*.54, r*.54, turn + Math.PI/2, edge, 1);
  s.add('tri', x + u*r, y + v*tall, r*.4, r*.35, turn + Math.PI/2, brass, 1);
  s.add('disc', x, y, r, tall, 0, edge, 1);
  s.add('disc', x, y, r*.91, tall*.91, 0, 0x76502d, 1);
  s.add('disc', x - .1*r, y - .1*tall, r*.73, tall*.72, 0, 0x919434, 1);
  s.add('disc', x - .17*r, y - .22*tall, r*.5, tall*.51, 0, gas, 1);
  s.add('disc', x, y, r*.3, tall*.91, turn, 0x493223, 1);
  s.add('disc', x, y, r*.19, tall*.89, turn, bronze, 1);
  for (const d of [-.5, 0, .5]) s.add('box', x + u*r*d, y + v*tall*d, r*.51, r*.1, turn - .18, brass, 1);
  s.add('disc', x - .4*r, y - .42*tall, r*.19, r*.09, -.75, glint, 1);
}

export function mireBomb(state: State, it: Bomb, sink: WorldSink): boolean {
  const fight = state.boss;
  if (it.kind !== 'burst' || fight?.stage !== 'fight' || !fight.own[FALSE_MOORINGS_KEY]) return false;
  const { x, y, size, angle } = it;
  if (!(size > 0) || it.form === 'shadow') return false;
  const still = state.options?.reduceMotion;
  switch (it.look) {
    case 'keg_lob': {
      const up = KEGS.pawRadii * settingNumber('enemy_boss_body_radius_L');
      const at = kegLobAt({ id: it.id, from: { x: it.x2, y: it.y2, up }, to: { x, y }, ringL: size, share: it.t });
      jar(sink, at.x, at.y, size*.23*at.scale, still ? 0 : at.rot, still ? -.16 : -.26*Math.sign(at.rot));
      break;
    }
    case 'keg_roll': {
      const cx = x - size*Math.cos(angle), cy = y - size*Math.sin(angle);
      sink.add('disc', cx, cy, size, size*.43, 0, edge, .46);
      bladder(sink, cx, cy - 2*size*KEGS.rollLift, size, still ? 0 : (it.flown ?? 0)/size);
      break;
    }
    case 'keg_set': {
      const r = size*.23;
      sink.add('disc', x, y, r*1.24, r*.46, 0, edge, .46);
      jar(sink, x, y - .86*r, r, 0, 0);
      break;
    }
    case 'keg_blast': {
      // Shared gas release for glass and skin. Leave the rim and the
      // separate False Moorings trench and pressure lids unobstructed.
      const t = Math.max(0, Math.min(1, it.t));
      const p = still ? .5 : Math.sqrt(t);
      for (let i = 0; i < 7; i++) {
        const a = (i + it.id*.17)*Math.PI*2/7;
        const d = size*(.1 + .55*p), r = size*(i % 2 ? .13 : .18);
        const cx = x + Math.cos(a)*d, cy = y + Math.sin(a)*d - .11*p*size;
        sink.add('disc', cx, cy, r, r, 0, glass, .82*(1-t));
        sink.add('disc', cx, cy - .11*r, .78*r, .77*r, 0, gas, .85*(1-t));
        sink.add('disc', cx - .28*r, cy - .44*r, .32*r, .18*r, -.5, glint, 1-t);
      }
      break;
    }
    default: return false;
  }
  return true;
}
