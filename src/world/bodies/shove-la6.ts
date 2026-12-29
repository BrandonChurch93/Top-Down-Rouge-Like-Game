import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { FLAG } from '../sheets/words';
import { cardTicks } from './plan';

const knight = 'enemy_la6_obsidian_knight';
const shove = 'Shield Shove, Heavy Shieldbearer';
const clock = cardTicks(shove);

export function shieldDown(it: WorldItem): boolean {
  return it.look === knight && it.state === 'recover' && it.deadAt === undefined &&
    (it.card === shove || it.card === 'Braced Shove, elite Heavy Shieldbearer');
}

function ease(t: number) {
  const p = Math.min(1, Math.max(0, t));
  return p*p*(3 - 2*p);
}

// EN20-3: the slab hangs from the forward arm on the standing cut.
// Keep the low hammer and the front boot clear of its moving bottom tip.
export function lowerObsidian(it: WorldItem, sink: WorldSink, key: string): PictureBend | undefined {
  if (!key.endsWith('/' + knight) || it.stateSince === undefined || it.until === undefined ||
      it.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const now = sink.now ?? it.stateSince;
  if (now < it.stateSince || now >= it.until) return;
  const t = (now - it.stateSince) / (it.until - it.stateSince);
  const quiet = it.flags & FLAG.reduceMotion;
  const hang = quiet ? 1 : 1 - ease(3*t - 2);
  const lean = quiet ? 0 : Math.sin(Math.PI*t);
  const points = [];
  for (const y of [0, 26, 56, 108, 156, 175, 192]) {
    for (const x of [0, 62, 96, 111, 131, 152, 176]) {
      const edge = y === 175 ? 152 : y === 56 ? 111 : 131;
      const slab = y >= 26 && y <= 175 && x >= edge;
      const shoulder = x >= 62 && x <= 96 && y <= 56;
      const dx = slab ? hang * (22 - y*.055) : shoulder ? 6*lean : 0;
      const dy = slab ? hang * (y < 156 ? 20 + 4*lean : 10) : shoulder ? 9*lean : 0;
      points.push({ u: x/176, v: y/192, du: dx/176, dv: dy/192 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 7, points } };
}

// EN21-1: the furnace wedge ends at (190,65). The generic strike lean
// throws it past the moving Ram front. Pull the shoulders in with it,
// leaving the greaves on the simulation stride and the shadow untouched.
function ironRam(item: WorldItem, t: number, w: number, h: number, rot: number): PictureBend {
  const tell = item.state === 'tell';
  const load = tell ? ease(2*t) : 1;
  const heave = tell ? 0 : ease((t-.78)/.22);
  const c = Math.cos(rot), s = Math.sin(rot);
  const aim = Math.cos(item.angle), down = Math.sin(item.angle);
  const tip = (190/192-.5)*w*c + (1-65/166)*h*s;
  const front = settingNumber('enemy_giant_hurt_radius_L');
  // A side-view sprite keeps its width on a vertical run. Only take
  // out the overhang along the horizontal share of the locked lane.
  const dx = tell ? -.105*Math.abs(w)*aim : (front*Math.sign(w)-tip)*Math.abs(aim);
  const dy = h*((tell ? .105 : .07-.09*heave)*Math.abs(aim) + (tell ? -.12 : .14)*down);
  const points = [];
  for (const y of [0, 40, 65, 94, 119, 144, 166]) {
    for (const x of [0, 48, 99, 138, 166, 190, 192]) {
      const fist = (x <= 48 || x >= 166) && y >= 94 && y <= 119;
      const weight = load * (fist ? 1 : 1-ease((y-94)/50));
      const push = dx * (.45 + .55*Math.min(1,x/190));
      const lift = dy - (fist ? h*(tell ? .13 : .11*heave) : 0);
      points.push({ u: x/192, v: y/166, du: weight*(push*c + lift*s)/w,
        dv: weight*(lift*c - push*s)/h });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 7, points } };
}

// EN20-3 standing: the slab slopes from the visor to the outside of
// the forward boot. Cancel the generic lean so it cannot swing the low
// hammer or turn the shield away from a diagonal lock.
function standingShove(tell: boolean, p: number, angle: number, w: number, h: number, rot: number): PictureBend {
  const brace = tell ? ease(2*p) : 0;
  const drive = tell ? -.09*brace : .12 + .095*ease(1.8*p) - .035*ease(3*p-2);
  const dip = tell ? .075*ease(3*p) - .055*ease(3*p-1) : .02*ease(3*p-2);
  const c = Math.cos(rot), s = Math.sin(rot), scale = Math.abs(w)/176;
  const points = [];
  for (const y of [0, 26, 56, 108, 144, 156, 175, 192]) {
    const edge = 112 + 40*ease((y-56)/119);
    for (const x of [0, 62, 96, 112, 131, 152, 176]) {
      const slab = ease((x-edge+42)/42) * (x <= 131 ? 1-ease((y-144)/31) : 1);
      const shoulder = .38*ease((x-24)/72)*(1-ease((y-56)/88));
      const weight = Math.max(slab, shoulder);
      const dx = (x-88)*w/176 + weight*Math.abs(w)*drive*Math.cos(angle);
      const dy = (y-192)*scale + weight*Math.abs(w)*(drive*Math.sin(angle)+dip);
      points.push({ u: x/176, v: y/192, du: (dx*c + dy*s)/w - (x-88)/176,
        dv: (dy*c - dx*s)/h - (y-192)/192 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 7, points } };
}

/** The top lip of the obsidian slab shares the visor row. Hinge from
 * above the planted greaves and low hammer head on both 176 x 192 cuts. */
export function shoveBendLA6(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.deadAt !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const { state, stateSince, until } = item;
  if (state !== 'tell' && state !== 'strike') return;
  const now = sink.now;
  if (now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  const standing = item.look === knight && item.card === shove && item.form === 'regular' &&
    key === 'field-la6/' + knight && item.pale === undefined && w && h;
  if (item.flags & FLAG.reduceMotion) {
    // No floor mark: hold the fully braced slab from the first warning tick.
    if (!standing || state !== 'tell' || (item.heldUntil !== undefined && now < item.heldUntil)) return;
    return standingShove(true, 1, item.angle, w, h, rot);
  }
  if (item.look === 'enemy_la6_giant_iron_juggernaut' && item.form === 'giant' &&
      item.card === 'Giant Ram, inherited giant Telegraphed Charger move' &&
      key.endsWith('/enemy_la6_iron_juggernaut') && item.pale === undefined && w && h)
    return ironRam(item, (now-stateSince)/(until-stateSince), w, h, rot);
  if (item.look !== knight || item.card !== shove) return;
  // Stun advances until but not since. The remaining authored ticks, not
  // wall time since the lock, determine how far back the shield is held.
  const tell = state === 'tell';
  const span = Math.min(until - stateSince, tell ? clock.tell : clock.strike);
  const p = Math.max(0, 1 - (until - now)/span);
  if (standing) return standingShove(tell, p, item.angle, w, h, rot);
  if (!key.endsWith('/' + knight + '_' + state)) return;
  let reach: number, dip: number;
  if (tell) {
    const drop = ease(3*p), rock = ease(3*p - 1), brace = ease(4*(p - .64));
    reach = -.084*drop + .146*rock + .043*brace;
    dip = .077*drop - .104*rock + .075*brace;
  } else {
    const punch = ease(1.65*p), settle = ease(3*p - 2);
    reach = .038 + .104*punch - .018*settle;
    dip = -.026 + .058*settle;
  }
  // The local dip follows the leaned cut. Aim is already in world axes;
  // mirroring it a second time would shove back through his own chest.
  const forward = Math.abs(w)*reach;
  return {
    dx: forward*Math.cos(item.angle) - h*dip*Math.sin(rot),
    dy: forward*Math.sin(item.angle) + h*dip*Math.cos(rot),
    from: -.31*h, to: -.78*h,
  };
}
