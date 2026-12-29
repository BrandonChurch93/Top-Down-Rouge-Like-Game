import type { PictureBend, WorldItem, WorldSink } from '../contracts/world';
import { settingNumber } from '../data/settings';
import { bombardierOwn } from '../sim/boss/bombardier';
import { FALSE_MOORINGS_KEY } from '../sim/boss/bombardier-la3';
import type { State } from '../sim/contract/index';
import { KEGS, kegLobAt } from './effects/kegs';
import { fuseCard } from './marks/numbers';
import { frameInfo } from './sheets/pack';

type Bomb = Pick<WorldItem, 'look' | 'form' | 'id' | 'x' | 'y' | 'x2' | 'y2' | 't' | 'size' | 'angle' | 'flown' | 'until'> & { readonly kind: string };
const edge = 0x161312, bronze = 0x996437, brass = 0xe4bc72;
const glass = 0x405543, gas = 0xb3de4c, glint = 0xf4ffce;
const bottle = 'field-la3/ferry_jar', skin = 'field-la3/ferry_skin';
const shelves = ['field-la3-dread/ferry_shelf_top', 'field-la3-dread/ferry_shelf_mid',
  'field-la3-dread/ferry_shelf_low'] as const;

// Both 196 x 320 opening cuts carry the rack above the shoulder. The
// pressure goes up from the lids; no new danger mark under the Ferryman.
export function paintRackVent(s: WorldSink, progress: number, quiet: boolean,
  x: number, y: number, w: number, h: number, rot: number, bend?: PictureBend): void {
  const t = quiet ? (progress < .25 ? .32 : 1) : Math.min(1, progress * 4);
  for (const side of [-1, 1]) {
    const dx = (side * 12 - 8) * w / 196, dy = (side * 5 - 257) * h / 320;
    const u = x + (bend?.dx ?? 0) + dx*Math.cos(rot) - dy*Math.sin(rot);
    const v = y + (bend?.dy ?? 0) + dx*Math.sin(rot) + dy*Math.cos(rot);
    const a = rot + Math.sign(w)*.36;
    s.add('disc', u, v, h*.031, h*.014, a, edge, 1);
    if (t === 1) continue;
    const lift = h*(.025 + .09*t);
    s.add('box', u + lift*Math.sin(a), v - lift*Math.cos(a), h*.055, h*.013, a + side*t, brass, 1-t);
    s.add('disc', u, v, h*.024, h*.009, a, glint, 1-t);
    for (let i = 0; i < 3; i++) {
      const px = u + side*w*(.01 + .06*t)*i;
      const py = v - h*(.02 + i*.034 + .12*t);
      const r = h*(.016 + .008*i + .015*t);
      s.add('disc', px, py, r, r, 0, glass, 1-t);
      s.add('disc', px, py, r*.8, r*.8, 0, gas, 1-t);
    }
  }
}

// The Ferryman's rack: round shoulders, a brass foot, a short neck and
// a loose lid. The gas stays at one level; the landing mark owns all timing.
function jar(s: WorldSink, x: number, y: number, r: number, angle: number, lid: number): void {
  const u = r * Math.cos(angle), v = r * Math.sin(angle);
  function part(shape: 'disc' | 'box', a: number, b: number, w: number, h: number, colour: number, tilt = 0): void {
    s.add(shape, x + a*u - b*v, y + a*v + b*u, w*r, h*r, angle + tilt, colour, 1);
  }
  part('disc', 0, 0, .87, .93, edge);
  if (frameInfo(bottle)) {
    // Straighten the rack's sloping strap into the foot of the loose jar.
    s.picture(bottle, x, y, 1.76*r, 1.85*r, angle - .29, 0xffffff, 1, .5, .5);
    part('disc', -.04, .29, .38, .24, gas);
    part('disc', -.23, .19, .1, .09, glint);
  } else {
    part('disc', 0, 0, .74, .79, glass);
    part('disc', -.05, .23, .49, .4, gas);
    part('disc', -.39, -.31, .11, .27, glint, .46);
  }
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
  if (frameInfo(skin)) {
    // The tied hide on the Ferryman's belt travels with the knot, not the shadow.
    s.picture(skin, x, y, 1.64*r, 1.72*tall, turn - .32, 0xffffff, 1, .5, .5);
    s.add('disc', x, y, r*.81, tall*.81, 0, gas, .38);
  } else {
    s.add('disc', x, y, r*.91, tall*.91, 0, 0x76502d, 1);
    s.add('disc', x - .1*r, y - .1*tall, r*.73, tall*.72, 0, 0x919434, 1);
    s.add('disc', x - .17*r, y - .22*tall, r*.5, tall*.51, 0, gas, 1);
  }
  s.add('disc', x, y, r*.3, tall*.91, turn, 0x493223, 1);
  s.add('disc', x, y, r*.19, tall*.89, turn, bronze, 1);
  for (const d of [-.5, 0, .5]) s.add('box', x + u*r*d, y + v*tall*d, r*.51, r*.1, turn - .18, brass, 1);
  s.add('disc', x - .4*r, y - .42*tall, r*.19, r*.09, -.75, glint, 1);
}

// The Dread rack has three paired shelves. Keep the cage planted as each
// fuse expires; the scene already holds it back until the pole sets it down.
function cage(s: WorldSink, x: number, y: number, r: number, t: number, until?: number): void {
  // The first-loop hold lengthens the tell, not each rim fuse. Count
  // back from the same release tick as the cords on the landing ring.
  const fuse = fuseCard();
  const spent = fuse && until !== undefined && s.now !== undefined
    ? Math.max(0, Math.min(2, fuse.count - Math.ceil((until - s.now) / fuse.ticks)))
    : Math.min(2, Math.floor(3*t));
  s.add('disc', x, y, r*1.1, r*.33, 0, edge, .5);
  s.add('annulus', x, y - 2.32*r, .34*r, .34*r, 0, edge, 1, .46);
  s.add('annulus', x, y - 2.32*r, .29*r, .29*r, 0, brass, 1, .72);
  s.add('box', x, y - 1.15*r, 1.68*r, 2.4*r, 0, edge, 1);
  for (let row = 0; row < 3; row++) {
    const cy = y - (1.9 - row*.73)*r;
    const shelf = shelves[row]!;
    const tint = row < spent ? 0x45453e : 0xffffff;
    if (frameInfo(shelf)) {
      // Each pair is a separate cut so a spent fuse darkens its own glass only.
      s.picture(shelf, x, cy, 1.53*r, .79*r, -.16, tint, 1, .5, .5);
      continue;
    }
    for (const side of [-1, 1]) {
      const cx = x + side*.365*r;
      // Until the paired cut arrives, stand two resident jars between the rails.
      if (frameInfo(bottle)) {
        s.picture(bottle, cx, cy, .63*r, .59*r, -.29, tint, 1, .5, .5);
        continue;
      }
      s.add('box', cx, cy, .53*r, .54*r, 0, glass, 1);
      s.add('box', cx, cy - .29*r, .38*r, .09*r, 0, bronze, 1);
      if (row < spent) continue;
      s.add('disc', cx, cy + .04*r, .22*r, .21*r, 0, gas, 1);
      s.add('disc', cx - .08*r, cy - .03*r, .075*r, .075*r, 0, glint, 1);
    }
  }
  for (const side of [-1, 0, 1]) s.add('box', x + side*.737*r, y - 1.15*r, .09*r, 2.25*r, 0, bronze, 1);
  for (let i = 0; i <= 3; i++) {
    const cy = y - (.08 + .73*i)*r;
    s.add('box', x, cy, 1.73*r, .12*r, 0, bronze, 1);
    s.add('box', x, cy - .04*r, 1.62*r, .04*r, 0, brass, 1);
  }
}

export function mireBomb(state: State, it: Bomb, sink: WorldSink): boolean {
  const fight = state.boss;
  if (it.kind !== 'burst' || fight?.stage !== 'fight' || !fight.own[FALSE_MOORINGS_KEY]) return false;
  const { x, y, size, angle } = it;
  if (!(size > 0) || it.form === 'shadow') return false;
  const great = it.look === 'great_barrel' || it.look === 'great_burst';
  if (great && !bombardierOwn(fight).strong) return false;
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
      // Quayside Lamps: burn clockwise inside the landing rim. At the
      // fence, fit the full countdown to the arc the rider can reach.
      const t = Math.max(0, Math.min(1, it.t));
      const burnt = still ? Math.floor(t * 4) / 4 : t;
      const track = size * .79;
      const ring = fight.ring;
      const distance = ring ? Math.hypot(ring.x - x, ring.y - y) : 0;
      let middle = Math.PI / 2, halfArc = Math.PI;
      if (ring && distance > 0 && distance + track > ring.r - size*.1) {
        const limit = ring.r - size*.1;
        middle = Math.atan2(ring.y - y, ring.x - x);
        halfArc = Math.acos(Math.min(1, (distance*distance + track*track - limit*limit) / (2*distance*track)));
      }
      const sweep = halfArc * (1 - burnt);
      const start = middle + halfArc - 2*sweep;
      if (sweep > 0) {
        for (const ink of [true, false]) {
          const half = size * (ink ? .042 : .019);
          const outer = track + half;
          sink.add('sector', x, y, outer, outer, start + sweep, ink ? edge : brass, 1,
            sweep, (track - half) / outer);
        }
        const u = x + track * Math.cos(start), v = y + track * Math.sin(start);
        sink.add('disc', u, v, size*.094, size*.094, 0, edge, 1);
        sink.add('disc', u, v, size*.069, size*.069, 0, glint, 1);
      }
      const r = size*.23;
      sink.add('disc', x, y, r*1.24, r*.46, 0, edge, .46);
      jar(sink, x, y - .86*r, r, 0, 0);
      break;
    }
    case 'great_barrel':
      cage(sink, x, y, size*.21, Math.max(0, it.t), it.until);
      break;
    case 'great_burst':
    case 'keg_blast': {
      // Shared gas release for glass and skin. Leave the rim and the
      // separate False Moorings trench and pressure lids unobstructed.
      const t = Math.max(0, Math.min(1, it.t));
      if (t === 1) break;
      const p = still ? .5 : Math.sqrt(t);
      for (let i = 0; i < 7; i++) {
        const a = (i + it.id*.17)*Math.PI*2/7;
        const d = size*(.1 + .55*p), r = size*(i % 2 ? .13 : .18);
        const cx = x + Math.cos(a)*d, cy = y + Math.sin(a)*d - .11*p*size;
        if (great) {
          const dx = Math.cos(a)*r, dy = Math.sin(a)*r;
          sink.add('box', cx + dx, cy + dy, r*1.4, .46*r, a, edge, 1-t);
          sink.add('box', cx + dx, cy + dy, r*1.3, .26*r, a, brass, 1-t);
        }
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
