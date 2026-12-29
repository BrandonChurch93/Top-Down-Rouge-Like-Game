import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { attackCard } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { standingRally } from './rally-la5';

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

// EN18-2: both strike sheets leave the jaw open. Hinge at the back
// tooth, compressing the dark mouth between the fangs, not the eye or
// lead paw. The lower lip follows the sloping gum rather than a flat row.
function hamstring(beat: number, drive: PictureBend, w: number, h: number, rot: number): PictureBend['pins'] {
  const gape = ease(beat/.65) - ease((beat-.85)/.52);
  const snap = ease((beat-.85)/.52) - ease((beat-2.12)/.88);
  const turn = .32*gape - .42*snap;
  if (!turn) return;
  const c = Math.cos(turn), s = Math.sin(turn);
  // Carry the whole muzzle on the hinge row. Otherwise the torso bend
  // shears the open mouth shut on a downward cut.
  const weight = (y: number) => Math.max(0, Math.min(1, ((y/95-1)*h-drive.from)/(drive.to-drive.from)));
  const dx = (drive.dx*Math.cos(rot) + drive.dy*Math.sin(rot))/w;
  const dy = (drive.dy*Math.cos(rot) - drive.dx*Math.sin(rot))/h;
  const xs = [0, 159, 166, 175, 181, 192];
  const points = [0, 1, 2, 3, 4, 5].flatMap(row => xs.map(x => {
    const d = Math.max(0, Math.min(15, x-166));
    const y = [0, 42, 51 + .20*d, 56 + .51*d, 73, 95][row]!;
    const jaw = row >= 3 && row <= 4 && x > 166;
    const carry = x >= 166 && row > 0 && row < 5 ? weight(54)-weight(y) : 0;
    return { u: x/192, v: y/95,
      du: carry*dx + (jaw ? ((c-1)*d - s*(y-54))/192 : 0),
      dv: carry*dy + (jaw ? (s*d + (c-1)*(y-54))/95 : 0) };
  }));
  return { columns: xs.length, points };
}

// EN18-1 standing cut: the blade trails down-left from the fist at
// (70,80). Split through the clear strip between the arm and the coat,
// then behind the rear boot. Draw right-to-left so the sword passes over it.
function standingHook(item: WorldItem, now: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { state, stateSince, until } = item;
  const regular = item.form === 'regular';
  if (item.card !== (regular ? hook.heading : 'Giant Hook, inherited giant Swarmer move') || item.deadAt !== undefined ||
      item.pale !== undefined || item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  const t = (now - stateSince) / (until - stateSince);
  const aim = Math.atan2(Math.sin(item.angle - rot), Math.sign(w) * Math.cos(item.angle - rot));
  // The regular stroke is narrower. Centre the sweep on the locked
  // bearing using the actual stretched tip-to-fist vector of this cut.
  const impact = regular ? aim - .24 - Math.atan2(64*h/157, -65*Math.abs(w)/192)
    : .28 + .68 * aim - Math.atan2(67, -68);
  let turn: number;
  if (state === 'tell') turn = .85 * ease(t / .72);
  else if (state === 'strike') turn = impact + .48 * ease(t);
  else if (state === (regular ? 'recover' : 'recovery')) turn = (impact + .48) * (1 - ease(t / .72));
  else return;
  return standingSword(w, h, turn);
}

function standingSword(w: number, h: number, turn: number): PictureBend {
  const c = Math.cos(turn), s = Math.sin(turn);
  const rows = [[157, 60], [112, 64], [92, 85], [80, 85], [72, 89], [57, 98], [53, 99], [53, 99], [0, 99]] as const;
  const points = rows.flatMap(([y, seam], row) => [192, seam, seam, 0].map((x, col) => {
    const u = x / 192, v = y / 157;
    if (row >= 7 || col < 2) return { u, v, du: 0, dv: 0 };
    // Turn in world proportions even while the charge compresses the torso.
    const dx = (x - 91) * Math.abs(w) / 192, dy = (y - 53) * h / 157;
    return { u, v, du: ((c - 1) * dx - s * dy) / Math.abs(w), dv: (s * dx + (c - 1) * dy) / h };
  }));
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 4, points } };
}

// These unmarked attacks still need a warning when only the upright
// painting is resident. Undo even the reduced field lean and stretch so
// the loaded sword or crouch holds still, with the feet on the ground.
function quietTell(item: WorldItem, now: number, w: number, h: number, rot: number): PictureBend | undefined {
  const wolf = item.look === 'enemy_la5_snow_stalker';
  if ((!wolf && item.look !== 'enemy_la5_frost_draugr') || item.card !== (wolf ? cut : hook).heading ||
      item.deadAt !== undefined || item.pale !== undefined || item.heldSince !== undefined || item.glamour ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      item.stateSince === undefined || item.until === undefined || now < item.stateSince || now >= item.until) return;
  const height = Math.abs(w)*(wolf ? 95 : 157)/192;
  const c = Math.cos(rot), s = Math.sin(rot);
  const pins = wolf ? {
    columns: 4,
    points: [0, 54, 80, 95].flatMap(y => [0, 66, 150, 192].map(x => {
      const front = x >= 150 && y < 80 ? 1 : 0;
      return { u: x/192, v: y/95, du: -.13*height*front*Math.cos(item.angle)/w,
        dv: .1*(1-y/95) - .13*front*Math.sin(item.angle) };
    })),
  } : standingSword(w, height, .85).pins!;
  for (const p of pins.points) {
    const x = (p.u-.5+p.du)*w, y = (p.v-1+p.dv)*height;
    p.du = (c*x+s*y)/w - (p.u-.5);
    p.dv = (c*y-s*x)/h - (p.v-1);
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins };
}

// EN18-2 standing cut: keep the hind pads planted and move the ruff,
// muzzle and leading paw together. The body already travels with the sim.
function stalkerSpring(item: WorldItem, now: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { stateSince, until } = item;
  if (item.card !== 'Giant Cut-in, inherited giant Pack Flanker move' ||
      (item.state !== 'tell' && item.state !== 'strike') || item.deadAt !== undefined || item.pale !== undefined ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      stateSince === undefined || until === undefined ||
      now < stateSince || now >= until) return;
  const t = (now - stateSince) / (until - stateSince);
  const tell = item.state === 'tell';
  const reach = tell ? -.13*ease(1.5*t) : .17 - .12*ease(3*t - 2);
  const low = tell ? .09*ease(3*t) : .08*ease(3*t - 2);
  const c = Math.cos(rot), s = Math.sin(rot), height = Math.abs(w)*95/192;
  const xs = [0, 66, 115, 150, 184, 192];
  const points = [0, 55, 95].flatMap(y => xs.map(x => {
    const u = x/192, v = y/95, front = ease((x - 66)/84);
    // Undo the whole-body pitch so an uphill launch doesn't tip the nose down.
    const dx = (u - .5)*w + height*front*reach*Math.cos(item.angle);
    const dy = height*(v - 1 + front*(reach*Math.sin(item.angle) + low));
    return { u, v, du: (c*dx + s*dy)/w - (u - .5), dv: (c*dy - s*dx)/h - (v - 1) };
  }));
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: xs.length, points } };
}

export function meleeBendLA5(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.flags & FLAG.reduceMotion && item.form === 'regular' && item.state === 'tell' &&
      key === 'field-la5/' + item.look && sink.now !== undefined && w && h)
    return quietTell(item, sink.now, w, h, rot);
  if (item.look === 'enemy_la5_runecarver') return standingRally(item, sink.now, key, w, h, rot);
  if (item.look === 'enemy_la5_giant_snow_stalker' && item.form === 'giant' &&
      key === 'field-la5/enemy_la5_snow_stalker' && sink.now !== undefined && w && h)
    return stalkerSpring(item, sink.now, w, h, rot);
  if (key === 'field-la5/enemy_la5_frost_draugr' && sink.now !== undefined && w && h &&
      ((item.look === 'enemy_la5_giant_frost_draugr' && item.form === 'giant') ||
       (item.look === 'enemy_la5_frost_draugr' && item.form === 'regular')))
    return standingHook(item, sink.now, w, h, rot);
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
  // The 192×95 standing Stalker shares the crouch rows and the strike's
  // tooth hinge. Keep its Cut-in live before either action sheet arrives.
  const standing = wolf && item.form === 'regular' && key === base;
  if (state === 'tell' ? key !== base + '_tell' && !standing && !(freed && key === base) :
      state === 'strike' ? key !== base + '_strike' && !standing :
      key !== base && key !== base + '_strike') return;

  // The sim slides the deadline during holds. Use thirds of the unheld
  // duration, not elapsed time since the first frame of the wind-up.
  const beat = 3*(1 - (item.until - now)/move[state]);
  const a = ease(beat), b = ease(beat-1), c = ease(beat-2);
  const face = Math.sign(w);
  function bend(from: number, to: number, reach: number, drop: number): PictureBend {
    if (standing && state !== 'recover') {
      // Without a crouch cut the field pitch lifts the nose instead.
      // Cancel it at the upper fang; the chin still hinges under it.
      const u = (181/192-.5)*w, v = 54/95-1;
      const k = (-v-from)/(to-from);
      const dx = u*(Math.cos(rot)-1) - v*h*Math.sin(rot);
      const dy = u*Math.sin(rot) + v*h*(Math.cos(rot)-1);
      return { from: -from*h, to: -to*h,
        dx: (h*reach*Math.cos(item.angle) - dx)/k,
        dy: (h*(drop*Math.abs(Math.cos(item.angle)) + reach*Math.sin(item.angle)) - dy)/k };
    }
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
    if (state === 'strike') {
      const drive = bend(.13, .56, .045 + .095*a + .02*b - .13*c, .035 - .07*a + .115*c);
      const pins = hamstring(beat, drive, w, h, rot);
      return pins ? { ...drive, pins } : drive;
    }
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
