import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { attackCard } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

function motion(heading: string) {
  const c = attackCard('behaviours', heading);
  return { heading, tell: ticksOf(c.tell_s!), strike: ticksOf(c.strike_s!), recover: ticksOf(c.recovery_s!) };
}
const hook = motion('Hook, Swarmer');
const cut = motion('Cut-in, Pack Flanker');
function ease(t: number): number {
  const q = Math.max(0, Math.min(1, t));
  return q*q*(3-2*q);
}

// Both 192×157 strike cuts have the upright sword behind the pauldron.
// Double the seam at the wrist and in the clear column beside the guard:
// no stretched pixels join the moving grip to the hip. Traverse from
// bottom right so the sword crosses in front of the coat, not behind it.
function broadsword(body: PictureBend, w: number, h: number, rot: number, angle: number,
  swing: number, follow: number): PictureBend {
  const aim = Math.atan2(Math.sin(angle - rot), Math.sign(w)*Math.cos(angle - rot));
  const turn = swing * (1.66 + .72*aim) + .54*follow;
  const c = Math.cos(turn), s = Math.sin(turn);
  const xs = [192, 109, 109, 98, 80, 0];
  const points = [157, 78, 78, 56, 0].flatMap((y, row) => xs.map((x, col) => {
    const u = x/192, v = y/157;
    if (row < 2 || col < 2 || x === 0) return { u, v, du: 0, dv: 0 };
    // Undo the row lean on the blade only: tip to knuckle stays rigid.
    const share = Math.max(0, Math.min(1, ((v-1)*h-body.from)/(body.to-body.from)));
    const dx = share*(body.dx*Math.cos(rot) + body.dy*Math.sin(rot))/w;
    const dy = share*(body.dy*Math.cos(rot) - body.dx*Math.sin(rot))/h;
    const px = x-98, py = y-56;
    return { u, v,
      du: ((c-1)*px - s*py + swing*(29 + 23*Math.cos(aim)))/192 - dx,
      dv: (s*px + (c-1)*py + swing*(9 + 19*Math.sin(aim)) + 15*follow)/157 - dy };
  }));
  return { ...body, pins: { columns: xs.length, points } };
}

export function meleeBendLA5(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const wolf = item.look === 'enemy_la5_snow_stalker';
  if (!wolf && item.look !== 'enemy_la5_frost_draugr') return;
  const move = wolf ? cut : hook;
  const freed = wolf && item.form === 'helper' && !item.glamour;
  // Ring and ambush arrivals fight on their regular cards. Stampede
  // crossings share the bodies but never lock a Hook or Cut-in.
  const event = item.form === 'event' && !item.glamour;
  if ((item.form !== 'regular' && !freed && !event) || item.card !== move.heading || item.deadAt !== undefined ||
      item.pale !== undefined || item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const state = item.state, now = sink.now;
  if (state !== 'tell' && state !== 'strike' && state !== 'recover') return;
  if (now === undefined || item.stateSince === undefined || now < item.stateSince ||
      item.until === undefined || now >= item.until) return;
  const base = (key.startsWith('field-la5-tough/') ? 'field-la5-tough/' : 'field-la5/') + item.look;
  // Cut Loose helpers can keep the standing cut during the tell. Its
  // 192×95 paw and ruff rows match the dedicated crouch.
  if (state === 'tell' ? key !== base + '_tell' && !(freed && key === base) : state === 'strike' ? key !== base + '_strike' :
      key !== base && key !== base + '_strike') return;

  // The sim slides the deadline during holds. Use thirds of the unheld
  // duration, not elapsed time since the first frame of the wind-up.
  const beat = 3*(1 - (item.until - now)/move[state]);
  const a = ease(beat), b = ease(beat-1), c = ease(beat-2);
  const face = Math.sign(w);
  function bend(from: number, to: number, reach: number, drop: number): PictureBend {
    // Remove the generic lean at the working row before aiming in world space.
    const shear = -to*Math.sin(rot);
    return { from: -from*h, to: -to*h,
      dx: h*(reach*Math.cos(item.angle) + shear),
      dy: h*(drop + reach*Math.sin(item.angle)) };
  }

  // EN18-2, 192x95: muzzle on row 62, ruff high, front pads below row 80.
  // Plant, sink and hold; the sim itself supplies the travelling stride.
  if (wolf) {
    if (state === 'tell') return bend(.15, .55, .065*a - .17*b, .03*a + .095*b);
    if (state === 'strike') return bend(.13, .56, .045 + .095*a + .02*b - .13*c, .035 - .07*a + .115*c);
    return bend(.15, .55, (.05 - .12*a + .07*b)*(1-c), (.09 - .06*b)*(1-c));
  }

  // EN18-1: the drawn blade points back over the shoulder.
  if (state === 'tell') return bend(.24, .9, -.085*b, .065*a - .145*b);
  if (state === 'strike') {
    const chop = bend(.62, 1, .055 + .105*a + .045*b, .015 + .07*b + .035*c);
    return broadsword({ ...chop, dx: chop.dx + face*h*(.055*b + .035*c) },
      w, h, rot, item.angle, ease(beat/1.55), ease((beat-1.55)/.95));
  }
  const recover = bend(.22, .78, (.105 - .15*a + .045*b)*(1-c), (.09 - .07*b)*(1-c));
  return key === base ? recover : broadsword(recover, w, h, rot, item.angle, 1-a, 1-a);
}
