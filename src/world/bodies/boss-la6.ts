import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { kitNumber, settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const behemoth = 'enemy_la6_basalt_behemoth';

/** Magma Rush: the rear heel digs in on the third key. Keep the sparks
 * on the braced cut, not on the lane that will burn after the run. */
export function rushHeel(sink: WorldSink, x: number, y: number, w: number, h: number,
  rot: number, phase: number, still: boolean): void {
  if (phase < .5 || phase >= 1) return;
  const t = still ? 1 : ease((phase - .5) * 4);
  const u = -.36*w, v = -.035*h;
  const px = x + u*Math.cos(rot) - v*Math.sin(rot);
  const py = y + u*Math.sin(rot) + v*Math.cos(rot);
  const size = h*(.25 + .24*t);
  sink.picture('fx-steel/spark-1', px, py, size, size*.65, rot,
    0xffb448, t, .5, .55, true);
}
const bow = 'enemy_la6_ruin_arbalester';
const fanCount = kitNumber('M1', 'Tell', 'count');
const fanArc = settingNumber('marksman.fan.angle_deg') * Math.PI / 180;
const marshal = 'enemy_la6_marshal_of_ruin';
const gap = settingNumber('marksman.burst.gap_s');
const releases = Array.from({ length: kitNumber('M2', 'Tell', 'count') }, (_, i) => ticksOf(i*gap));

function ease(t: number) {
  const v = Math.max(0, Math.min(1, t));
  return v*v*(3 - 2*v);
}

/** The approved stock has one point even on the recoil cut. Show the
 * loaded spreader at the bow and the spent iron socket as it kicks. */
export function slagFan(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number, bend?: PictureBend): void {
  const tell = item.state === 'tell';
  const wall = item.card === 'M4';
  if (item.look !== bow || (!wall && item.card !== 'M1') || (!tell && item.state !== 'strike' && item.state !== 'recovery') ||
      !key.endsWith('/' + bow + (tell ? '_tell' : '_strike')) || item.deadAt !== undefined ||
      item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const { stateSince, until } = item, now = sink.now;
  if (now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  // Signed muzzle on the two 508 x 425 cuts. Only the socket mirrors;
  // the tips follow the same world bearings as the locked Bolt lines.
  const u = ((tell ? 407 : 424)/508 - .5)*w, v = ((tell ? 102 : 91)/425 - 1)*h;
  const k = bend && bend.to !== bend.from ? Math.max(0, Math.min(1, (v - bend.from)/(bend.to - bend.from))) : 0;
  const px = x + u*Math.cos(rot) - v*Math.sin(rot) + k*(bend?.dx ?? 0);
  const py = y + u*Math.sin(rot) + v*Math.cos(rot) + k*(bend?.dy ?? 0);
  const unit = Math.min(Math.abs(w)/508, h/425);
  // Blank the baked-in single tip even on a steep lock, and keep it
  // spent while the recoil painting carries over into recovery.
  const rail = rot + Math.atan2((tell ? .03 : -.14)*h/425, w/508);
  const mx = px + (tell ? 51 : 0)*w/508*Math.cos(rot);
  const my = py + (tell ? 51 : 0)*w/508*Math.sin(rot);
  sink.add('disc', mx, my, (tell ? 46 : 35)*unit, 13*unit, rail, 0x20181a, 1);
  sink.add('disc', mx, my, 30*unit, 4*unit, rail, 0x836254, 1);
  if (!tell) return;
  const heat = item.flags & FLAG.reduceMotion ? 1 : ease(1.5*(now - stateSince)/(until - stateSince));
  // Furnace Fan can switch sides or widen its two-slot opening at lock.
  // Fan the longer Dread rail only along the accepted world-space rays.
  const rays = wall ? item.horizonBarrage : undefined;
  if (wall && !rays) return;
  const tip = wall ? 122 : 97;
  for (let i = 0; i < (rays?.length ?? fanCount); i++) {
    const a = rays ? rays[i]! : item.angle + (i/(fanCount - 1) - .5)*fanArc;
    const dx = unit*Math.cos(a), dy = unit*Math.sin(a);
    const shaft = wall ? 62 : 51;
    sink.add('disc', px + shaft*dx, py + shaft*dy, (shaft+1)*unit, 6*unit, a, 0x231719, 1);
    sink.add('diamond', px + tip*dx, py + tip*dy, 53*unit, 22*unit, a, 0x231719, 1);
    sink.add('diamond', px + tip*dx, py + tip*dy, 44*unit, 16*unit, a, 0xf36721, 1);
    sink.add('diamond', px + tip*dx, py + tip*dy, (14 + 18*heat)*unit, 10*unit, a, 0xffebae, 1);
  }
}

/** Each B4 lane starts a new act. In contrast M2 keeps one strike clock
 * from first release through the end of the last surviving bolt. */
export function bossBendLA6(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { look, state, card, stateSince, until } = item;
  if (look !== behemoth && look !== bow && look !== marshal) return;
  if (item.deadAt !== undefined || item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.open | FLAG.leaving | FLAG.untargetable)) return;
  if ((state !== 'tell' && state !== 'strike') || !key.endsWith('/' + look + '_' + state)) return;
  const now = sink.now;
  if (now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  const t = now - stateSince, span = until - stateSince, p = t/span;
  const tell = state === 'tell', load = ease(p*1.55), arc = Math.sin(Math.PI*p);
  const c = Math.cos(rot), s = Math.sin(rot);
  // Local shifts for the painted prop, world-space drive for locked travel.
  function hinge(side: number, down: number, from: number, to: number, drive = 0): PictureBend {
    const u = side*w, v = down*h, push = drive*Math.abs(w);
    return { dx: c*u - s*v + push*Math.cos(item.angle), dy: s*u + c*v + push*Math.sin(item.angle),
      from: -from*h, to: -to*h };
  }
  if (look === behemoth) {
    // Column and gauntlets span the middle of both cuts. Keep them rigid
    // above the belt for the ram and overhead stroke; pivot lower for stomp.
    switch (card) {
      case 'B1': case 'B4': {
        const brace = card === 'B4' ? .14 : .105;
        return tell ? hinge(-.043*arc, brace*load, .22, .46, .06*load)
          : hinge(0, .063 - .045*arc, .22, .46, brace*(1 - .6*ease((p - .78)/.22)));
      }
      case 'B2':
        return tell ? hinge(-.065*load, .038 - .204*load, .16, .43)
          : hinge(.045, .165*(1 - ease(p)), .16, .43);
      case 'B3':
        return tell ? hinge(.092*load, -.095*load, .06, .38)
          : hinge(-.067*(1 - p), .122*(1 - ease(3*p)), .06, .38);
    }
  }
  if (look === bow) {
    switch (card) {
      case 'M1':
        return tell ? hinge(-.073*load, -.04*load, .27, .61)
          : hinge(-.116*(1 - ease(2*p)), -.048*(1 - p), .27, .61);
      case 'M2': {
        // Hinge below the rail (lowest groove endpoint y=76/268), so the
        // existing Slag-Fused Groove remains seated through each kick.
        if (tell) return hinge(.076*load, .046*load, .66, .23);
        let age = t;
        for (const at of releases) if (at <= t) age = t - at;
        const kick = 1 - ease(age / ticksOf(gap*.62));
        return hinge(.018 + .096*kick, .048*kick, .66, .23);
      }
      case 'M3':
        return tell ? hinge(-.055*load, .157*load, .18, .56)
          : hinge(.048*arc, -.128*arc, .18, .56);
      case 'M4':
        return tell ? hinge(.095*Math.sin(2*Math.PI*p), -.103*load, .26, .57)
          : hinge(-.153*(1 - ease(1.6*p)), .064*arc, .26, .57);
    }
  }
  if (look === marshal) {
    switch (card) {
      case 'W1': // Hoist and whirl the banner head, then plant it.
        return tell ? hinge(.15*Math.sin(2*Math.PI*p), -.115*load, .53, .9)
          : hinge(0, .136*(1 - ease(2*p)), .53, .9);
      case 'W2': // Chest draws back, then leans into the warcry.
        return tell ? hinge(-.088*load, -.093*load, .22, .54)
          : hinge(.12*(1 - ease(p)), .057*arc, .22, .54);
      case 'W3':
        return tell ? hinge(-.158*load, .092*load, .16, .43)
          : hinge(.16 - .117*ease(p), -.058*arc, .16, .43);
      case 'W4':
        return tell ? hinge(0, .083*load, .45, .88, .2*load)
          : hinge(0, .072*(1 - p), .45, .88, .178*(1 - ease(p)));
    }
  }
  return undefined;
}
