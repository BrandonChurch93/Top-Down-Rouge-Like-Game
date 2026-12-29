import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { attackCard } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const look = 'enemy_la5_icebound_huskarl';
const shove = 'Shield Shove, Heavy Shieldbearer';
const card = attackCard('behaviours', shove);
const span = {
  tell: ticksOf(card.tell_s!), strike: ticksOf(card.strike_s!), recover: ticksOf(card.recovery_s!),
};
function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p*p*(3-2*p);
}

// EN18-3 standing: the round shield overlaps the leading boot. Follow its
// inner rim down to the clear strip beside the toe instead of pinning the
// bottom of the shield to the boot when the upper edge punches forward.
function standingShield(w: number, h: number, rot: number, angle: number, reach: number, drop: number): PictureBend {
  const c = Math.cos(rot), s = Math.sin(rot), height = Math.abs(w)*192/189;
  const dx = height*reach*Math.cos(angle);
  const dy = height*(reach*Math.sin(angle) + drop*Math.abs(Math.cos(angle)));
  const rows = [[0, 144], [55, 141], [75, 121], [112, 114], [140, 119],
    [155, 128], [165, 140], [171, 151], [179, 151], [192, 151]] as const;
  const points = rows.flatMap(([y, rim]) => [0, 19, 65, Math.min(119, rim-6), rim, 151, 161, 189].map(x => {
    const u = x/189, v = y/192;
    // Blend over the whole sleeve, narrowing only where the boot starts.
    const fixed = 48 + 71*ease((y-128)/43);
    const carry = Math.max(0, Math.min(1, (x-fixed)/(rim-fixed))) * (.45 + .55*ease(y/55));
    const px = (u-.5)*w + carry*dx, py = (v-1)*height + carry*dy;
    return { u, v, du: (c*px + s*py)/w - (u-.5), dv: (c*py - s*px)/h - (v-1) };
  }));
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 8, points } };
}

/** EN18-3: load the timber shield over the rear heel, then drive it on the
 * original cone axis. The low mace and the stance are not a second attack. */
export function shoveBendLA5(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form === 'giant' && item.look === 'enemy_la5_giant_glacial_ram' &&
      item.card === 'Giant Ram, inherited giant Telegraphed Charger move' &&
      key === 'field-la5/enemy_la5_glacial_ram') {
    const { state, stateSince, until } = item;
    if ((state !== 'tell' && state !== 'strike') || item.deadAt !== undefined || item.pale !== undefined ||
        item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion | FLAG.untargetable) ||
        sink.now === undefined || stateSince === undefined || until === undefined ||
        sink.now < stateSince || sink.now >= until || !(h > 0)) return;
    // The standing cut's outer horn (182,76) pitches down even on an
    // uphill charge. Undo the generic rotation and stretch at the horn,
    // then brace and drive along the locked lane, not toward the rider.
    const t = (sink.now - stateSince) / (until - stateSince);
    const load = ease(1.5*t);
    const reach = state === 'tell' ? -.075*load : .105;
    const drop = state === 'tell' ? .055*load : .055 - .12*ease(5*t - 4);
    const length = Math.abs(w)*149/192;
    const u = (182/192 - .5)*w, v = (76/149 - 1)*h;
    const c = Math.cos(rot), s = Math.sin(rot);
    return {
      from: -.14*h, to: -.48*h,
      dx: u*(1-c) + v*s + length*reach*Math.cos(item.angle),
      dy: length*(76/149 - 1 + drop + reach*Math.sin(item.angle)) - u*s - v*c,
    };
  }
  if (item.form !== 'regular' && !(item.form === 'helper' && item.fieldRecruit)) return;
  if (item.look !== look || item.card !== shove ||
      item.deadAt !== undefined || item.pale !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const state = item.state, now = sink.now, end = item.until;
  if (state !== 'tell' && state !== 'strike' && state !== 'recover') return;
  if (!(h > 0) || now === undefined || item.stateSince === undefined || now < item.stateSince ||
      end === undefined || now >= end) return;
  const base = (key.startsWith('field-la5-tough/') ? 'field-la5-tough/' : 'field-la5/') + look;
  const raised = key === base + '_strike';
  const standing = item.form === 'regular' && key === 'field-la5/' + look && state !== 'recover' && w !== 0;
  if (item.flags & FLAG.reduceMotion) {
    // Match the painted tell's boss (134,99) from standing (161,112).
    // Mirror the brace with the plate, cancelling the generic tell lean.
    if (standing && state === 'tell')
      return standingShield(w, h, rot, w < 0 ? Math.PI : 0, -27/192, -13/192);
    return;
  }
  if (!standing && (state === 'tell' ? key !== base + '_tell' : state === 'strike' ? !raised : !raised && key !== base)) return;

  // standStill shifts the deadline without restarting the tell. Count back
  // from that deadline so a held arm resumes on the same key after a stun.
  const p = 3 * (1 - (end - now) / span[state]);
  let reach: number, drop: number;
  if (state === 'tell') {
    const set = ease(p), rock = ease(p-1);
    reach = .035*set - .145*rock;
    drop = .075*set - .10*rock;
  } else if (state === 'strike') {
    reach = .055 + .115*ease(p) + .015*ease(p-1);
    drop = .038*ease(p-1);
  } else {
    const close = 1 - ease(p-2);
    reach = (.12 - .07*ease(p))*close;
    drop = (.045 + .045*ease(p-1))*close;
  }

  if (standing) return standingShield(w, h, rot, item.angle, reach, drop);
  // Boss of the round shield on the 189 x 192 normal and tough cuts.
  // Remove the generic lean at that rivet before applying the locked reach.
  // The boots start below row 158, and the hanging fist stays near row 135.
  const u = ((raised ? 164 : state === 'tell' ? 134 : 161)/189 - .5)*w;
  const v = ((raised ? 89 : state === 'tell' ? 99 : 112)/192 - 1)*h;
  const c = Math.cos(rot), s = Math.sin(rot);
  const from = -.22*h, to = -.52*h;
  const weight = Math.min(1, (v - from)/(to - from));
  return {
    from, to,
    dx: (u*(1-c) + v*s + h*reach*Math.cos(item.angle))/weight,
    dy: (v*(1-c) - u*s + h*(drop + reach*Math.sin(item.angle)))/weight,
  };
}
