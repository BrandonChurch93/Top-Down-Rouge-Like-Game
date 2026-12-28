import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { kitNumber, settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const behemoth = 'enemy_la6_basalt_behemoth';
const bow = 'enemy_la6_ruin_arbalester';
const marshal = 'enemy_la6_marshal_of_ruin';
const gap = settingNumber('marksman.burst.gap_s');
const releases = Array.from({ length: kitNumber('M2', 'Tell', 'count') }, (_, i) => ticksOf(i*gap));

function ease(t: number) {
  const v = Math.max(0, Math.min(1, t));
  return v*v*(3 - 2*v);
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
