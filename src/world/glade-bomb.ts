import type { PictureBend, WorldItem, WorldSink } from '../contracts/world';
import { kitCardDurationS, kitCardNumber, kitNumber, settingNumber } from '../data/index';
import { TRAMPLE_KEY } from '../sim/boss/bombardier-la7';
import { ticksOf, type State } from '../sim/contract/index';
import { KEGS, kegLobAt } from './effects/kegs';
import { frameInfo } from './sheets/pack';
import { FLAG } from './sheets/words';
import { duchessBonnet } from './spore-buds';

type Bomb = Pick<WorldItem, 'look' | 'form' | 'id' | 'x' | 'y' | 'x2' | 'y2' | 't' | 'size' | 'angle' | 'flown'> & { readonly kind: string };
const ink = 0x1b101a, rust = 0x983f19, ochre = 0xe8942e, bone = 0xffe4af;
const turn = 2 * Math.PI;

// Trace the front skirt tier on the 265 x 320 Duchess. The two columns
// sample only the russet crown and its ivory gills, never the glove or hem.
const skirt = 'field-la7/enemy_la7_spore_duchess';
function skirtCut(round: boolean): PictureBend {
  const points = [];
  for (const [row, left, right, height, width] of [
    [173, 134, 140, -.72, .05], [177, 128, 146, -.65, .31],
    [184, 118, 157, -.51, .53], [194, 107, 170, -.28, .72],
    [202, 99, 184, -.06, .89], [209, 91, 177, .13, .98],
    [215, 96, 168, .26, .88], [222, 116, 153, .41, .58],
    [226, 124, 142, .49, .3], [228, 128, 132, .52, .05],
  ] as const) {
    const v = row / 320;
    const y = round ? (height + .1) / .62 : height;
    const half = round ? .94 * Math.sqrt(Math.max(0, 1 - y*y)) : width;
    for (const side of [-1, 1]) {
      const u = (side < 0 ? left : right) / 265;
      points.push({ u, v, du: .5 + side * half / 2 - u, dv: .5 + y / 2 - v });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 2, points } };
}
const crown = skirtCut(false), ball = skirtCut(true);
function hasSkirt(): boolean {
  const frame = frameInfo(skirt);
  return frame?.w === 265 && frame.h === 320;
}
function painted(sink: WorldSink, x: number, y: number, r: number, angle: number, cut: PictureBend, alpha = 1) {
  sink.picture(skirt, x, y, 2*r, 2*r, angle, 0xffffff, alpha, .5, .5, false, 0, cut);
}

// The Duchess's hem caps: a russet bonnet over a fluted ivory underside.
function cap(sink: WorldSink, x: number, y: number, r: number, angle: number, cracks = -1, planted = false) {
  const c = Math.cos(angle), s = Math.sin(angle);
  function oval(u: number, v: number, w: number, h: number, colour: number, tilt = 0) {
    sink.add('disc', x + r * (u*c - v*s), y + r * (u*s + v*c), w*r, h*r, angle + tilt, colour, 1);
  }
  const usePaint = (planted || cracks >= 0) && hasSkirt();
  if (!usePaint) oval(0, 0, 1, .74, ink);
  oval(0, .57, .31, .47, ink);
  oval(0, .56, .19, .37, bone);
  if (usePaint) {
    sink.picture(skirt, x, y, 2.1*r, 2.17*r, angle, ink, 1, .5, .5, false, 0, crown);
    painted(sink, x, y, r, angle, crown);
  } else {
    oval(0, -.02, .9, .62, rust);
    oval(-.06, -.14, .74, .47, ochre);
    oval(0, .28, .96, .33, ink);
    oval(0, .28, .84, .23, bone);
    for (let i = -2; i <= 2; i++) oval(i*.25, .28, .042, .19, 0x98603d, i*.38);
    oval(-.34, -.35, .18, .1, bone, -.45);
    oval(.38, -.22, .09, .075, bone);
  }
  if (cracks < 0) return;
  // The Great Cap stays planted. Three seams light in the same order as
  // the kit's audible taps; no extra fuse or ring on the ground.
  for (let i = 0; i < 3; i++) {
    const u = (i - 1) * .42;
    for (const edge of [true, false]) {
      const colour = edge ? ink : i < cracks ? 0xffed78 : 0x70341c;
      const wide = (edge ? .15 : .076) * r;
      sink.add('box', x + u*r, y - .37*r, .36*r, wide, 1.92, colour, 1);
      sink.add('box', x + u*r, y - .10*r, .32*r, wide, 1.17, colour, 1);
    }
  }
}

function fissures(left: number): number {
  const count = kitNumber('Bo4', 'Tell', 'count');
  const every = ticksOf(kitCardNumber('Bo4', 'Tell', 'time_s'));
  return Math.max(0, Math.min(count, count + 1 - Math.ceil(left / every)));
}

// The first fuse burns while the Duchess still holds the cap. Pass it to
// the standing object at release, not one beat later on the next crack.
export function lowerGreatCap(it: WorldItem, sink: WorldSink, now: number, x: number, y: number, w: number, h: number): void {
  if (it.stateSince === undefined || it.until === undefined) return;
  const age = now - it.stateSince;
  const wind = ticksOf(kitCardDurationS('Bo4', 'Wind-up'));
  if (age < 0 || age >= wind) return;
  const t = it.flags & FLAG.reduceMotion ? 1 : age / wind;
  const lift = Math.sin(Math.PI * t);
  const drop = t * t * (3 - 2 * t);
  const r = kitCardNumber('Bo4', 'Tell', 'radius_L') * .27;
  const cx = x + w * (.61 * lift - .05 * (1 - drop));
  const cy = y - h * (.98 * (1 - drop) + .23 * lift) - 1.42 * r * drop;
  cap(sink, cx, cy, .87 * r * (.55 + .45 * drop), 0, fissures(it.until - now));
}

// The small caps push out of the moss on the first entry key and tuck
// under the hem as the skirts unfold. No growth circles or trample buds.
export function duchessHem(it: WorldItem, sink: WorldSink, front: boolean): void {
  if (it.stateSince === undefined || it.until === undefined || it.until <= it.stateSince || sink.now === undefined) return;
  const t = (sink.now - it.stateSince) / (it.until - it.stateSince);
  if (t < 0 || t >= 1) return;
  const still = it.flags & FLAG.reduceMotion;
  const rise = still ? 1 : Math.min(1, t * 4);
  const fold = still ? 0 : Math.max(0, Math.min(1, 2 * t - .75));
  const radius = it.size * (1.27 - .46 * fold);
  for (let i = 0; i < 6; i++) {
    const a = (i + .5) * Math.PI / 6 + (front ? 0 : Math.PI);
    const r = it.size * (i % 2 ? .16 : .2) * rise * (1 - fold);
    if (r > 0) cap(sink, it.x + radius * Math.cos(a), it.y + .34 * radius * Math.sin(a) - .7 * r,
      r, .2 * Math.cos(a));
  }
}

function puffball(sink: WorldSink, x: number, y: number, r: number, spin: number) {
  sink.add('disc', x, y, r, r, 0, ink, 1);
  if (hasSkirt()) painted(sink, x, y, r, spin, ball);
  else {
    sink.add('disc', x, y, .91*r, .91*r, 0, rust, 1);
    sink.add('disc', x-.06*r, y-.09*r, .81*r, .78*r, 0, ochre, 1);
    sink.add('disc', x-.12*r, y-.24*r, .67*r, .56*r, -.46, bone, 1);
  }
  for (let i = 0; i < 7; i++) {
    const a = spin + i*turn/7, d = r*(i % 2 ? .43 : .68);
    const px = x + d*Math.cos(a), py = y + d*Math.sin(a);
    sink.add('disc', px, py, .115*r, .16*r, a, rust, 1);
    sink.add('disc', px, py, .06*r, .09*r, a, ink, 1);
  }
}

export function gladeBomb(state: State, it: Bomb, sink: WorldSink): boolean {
  const fight = state.boss;
  if (it.kind !== 'burst' || fight?.stage !== 'fight' || !fight.own[TRAMPLE_KEY] ||
      it.form === 'shadow' || !(it.size > 0)) return false;
  const { x, y, size, angle, look } = it;
  const still = state.options?.reduceMotion;
  const t = Math.max(0, Math.min(1, it.t));
  if (look === 'keg_lob') {
    const up = KEGS.pawRadii * settingNumber('enemy_boss_body_radius_L');
    const at = kegLobAt({ id: it.id, from: { x: it.x2, y: it.y2, up }, to: { x, y }, ringL: size, share: t });
    const r = .25 * size * at.scale, a = still ? 0 : at.rot;
    const bonnet = 'field-la7/lob-cap';
    const streamed = frameInfo(bonnet);
    if (!streamed && !hasSkirt()) cap(sink, at.x, at.y, r, a);
    else {
      // The painted stem is occluded by her hand; expose it under the
      // released cap and rotate both about the same point on the arc.
      const sx = at.x - .59*r*Math.sin(a), sy = at.y + .59*r*Math.cos(a);
      sink.add('disc', sx, sy, .31*r, .51*r, a, ink, 1);
      sink.add('disc', sx, sy, .19*r, .4*r, a, bone, 1);
      sink.add('disc', at.x, at.y, 1.04*r, .62*r, a-.2, ink, 1);
      sink.picture(streamed ? bonnet : skirt, at.x, at.y, 2*r, 1.29*r, a, 0xffffff, 1, .5, .56,
        false, 0, streamed ? undefined : duchessBonnet);
    }
  } else if (look === 'keg_roll') {
    const cx = x - Math.cos(angle)*size, cy = y - Math.sin(angle)*size;
    const spin = still ? 0 : (it.flown ?? 0) / size;
    sink.add('disc', cx, cy, size, .44*size, 0, ink, .45);
    puffball(sink, cx, cy - size*(2*KEGS.rollLift + .07*Math.sin(3*spin)), size, spin);
  } else if (look === 'keg_set') {
    const r = size * (still ? .25 : .18 + .11*t);
    sink.add('disc', x, y, 1.12*r, .45*r, 0, ink, .45);
    if (t < .34) cap(sink, x, y - .83*r, r, 0, -1, true);
    else puffball(sink, x, y - .68*r, r, 0);
  } else if (look === 'great_barrel') {
    const r = size*.27;
    const ring = state.hazards.find(h => h.id === it.id);
    const left = ring ? ring.liveAt - state.clock.tick : (1-t)*ticksOf(settingNumber('bombardier.barrel.tell_s'));
    const lit = fissures(left);
    sink.add('disc', x, y, 1.1*r, .42*r, 0, ink, .45);
    cap(sink, x, y - .68*r, r, 0, -1, true);
    cap(sink, x, y - 1.42*r, .87*r, 0, lit);
  } else if (look === 'keg_blast' || look === 'great_burst') {
    // Puffs separate away from the centre so a missed cap's trample bud
    // can be seen immediately. Never alter the bud list or the danger rim.
    const n = look === 'great_burst' ? 13 : 9, fragments = hasSkirt();
    for (let i = 0; i < n && t < 1; i++) {
      const a = turn*(i + .13*it.id)/n, c = Math.cos(a), s = Math.sin(a);
      const d = size*(still ? .53 : .32 + .36*Math.sqrt(t));
      const r = size*(i % 2 ? .13 : .19);
      sink.add('disc', x+d*c, y+d*s, r, .78*r, a, rust, .68*(1-t));
      sink.add('disc', x+d*c, y+d*s-.22*r, .92*r, .64*r, a, ochre, .94*(1-t));
      if (fragments && i % 2 === 0) painted(sink, x+d*c, y+d*s, .91*r, a, crown, 1-t);
      sink.add('disc', x+(d+r)*c, y+(d+r)*s, .22*r, .22*r, 0, bone, 1-t);
    }
  } else return false;
  return true;
}
