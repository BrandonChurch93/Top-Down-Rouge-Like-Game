import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { enemyCardNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

function clock(card: string) {
  const ticks = (field: string) => ticksOf(enemyCardNumber(card, field, 'time_s'));
  return { card, tell: ticks('Tell'), strike: ticks('Strike'), recover: ticks('Recovery') };
}
const hook = clock('Hook, Swarmer');
const cut = clock('Cut-in, Pack Flanker');

function ease(t: number) {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

// EN16-2 and EN82-2 share the 192 × 127 grips. The rear blade lifts across the sash
// while the leading tip sweeps down past the muzzle. Work in sheet space
// so the two wrists change sides with the fighter, not with the camera.
function scimitars(p: number): PictureBend['pins'] {
  const slash = ease((p - .04) / .58) - ease((p - .66) / .34);
  const columns = [0, 43, 67, 91, 116, 133, 155, 170, 192];
  const points = [];
  for (const y of [0, 27, 43, 58, 71, 89, 108, 127]) {
    for (const x of columns) {
      const back = Math.max(0, 1 - Math.abs(y - (42 + .62 * (x - 43))) / 32);
      const wrist = Math.max(0, 1 - Math.abs(y - 69) / 15);
      let dx = 0, dy = 0;
      if (x === 43 || x === 67 || x === 91) {
        dx = back * (5 + (x - 43) * .15);
        dy = back * (2 - (x - 43) * .32);
      } else if (x === 155 || x === 170) {
        dx = 6 * wrist;
        dy = (x === 155 ? 1 : 6) * wrist;
      } else if (x === 192) {
        const tip = Math.min(1, Math.max(0, (108 - y) / 50));
        dx = 10 * tip;
        dy = 26 * tip;
      }
      points.push({ u: x / 192, v: y / 127, du: dx * slash / 192, dv: dy * slash / 127 });
    }
  }
  return { columns: columns.length, points };
}

// EN16-1: on the raised head the long near mandible hangs lower than
// its mate. On the dipped strike cut the two tips are nearly level.
function mandibles(raised: boolean, close: number): PictureBend['pins'] {
  const columns = raised ? [0, 115, 132, 145, 160, 192] : [0, 118, 135, 148, 166, 192];
  const points = [];
  for (const y of raised ? [0, 40, 54, 74, 95] : [0, 66, 76, 80, 95]) {
    for (const x of columns) {
      const side = x === columns[2] ? 1 : x === columns[3] ? -1 : 0;
      const hinge = raised ? (y === 54 || y === 74) : (y === 76 || y === 80);
      const curl = hinge && side ? close : 0;
      points.push({ u: x / 192, v: y / 95, du: 5.5 * side * curl / 192,
        dv: raised ? (64 - y) * .6 * curl / 95 : 0 });
    }
  }
  return { columns: columns.length, points };
}

export function meleeBendLA4(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, _w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form === 'giant' && item.look === 'enemy_la4_giant_jackal_raider' &&
    item.card === 'Giant Cut-in, inherited giant Pack Flanker move' && key === 'field-la4/enemy_la4_jackal_raider') {
    const { state, stateSince, until } = item, now = sink.now;
    if (item.deadAt !== undefined || item.pale !== undefined || !_w || !h ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.open) ||
      (state !== 'tell' && state !== 'strike' && state !== 'recovery') ||
      now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
    const t = (now - stateSince) / (until - stateSince);
    // Follow the locked lane in world space, even when the body leans
    // back out of a steep dive. The signed width accounts for mirroring.
    const thrust = Math.abs(_w) * (state === 'tell' ? -.045 * ease(t * 1.5) :
      state === 'strike' ? .11 + .04 * Math.sin(Math.PI * t) : .11 * (1 - ease(3 * t)));
    const du = thrust * Math.cos(item.angle - rot) / _w;
    const dv = thrust * Math.sin(item.angle - rot) / h;
    const points = [];
    // Base cut only: the grip is below the muzzle; the foremost toe
    // ends before the gold edge curves out to (190,104).
    for (const y of [0, 53, 72, 91, 105, 127]) {
      for (const x of [0, 126, 150, 166, 178, 192]) {
        const weight = ease((x - 126) / 52) * ease((y - 53) / 38);
        points.push({ u: x / 192, v: y / 127, du: weight * du, dv: weight * dv });
      }
    }
    return { from: 0, to: -h, dx: 0, dy: 0, pins: { columns: 6, points } };
  }
  // Both Hooks borrow the same standing jaws until their own cuts arrive.
  const regularHook = item.form === 'regular' && item.look === 'enemy_la4_sand_skitterer' &&
    item.card === hook.card && (item.state === 'tell' || item.state === 'strike');
  const giantHook = item.form === 'giant' && item.look === 'enemy_la4_giant_sand_skitterer' &&
    item.card === 'Giant Hook, inherited giant Swarmer move';
  if ((regularHook || giantHook) && key === 'field-la4/enemy_la4_sand_skitterer') {
    const { state, stateSince, until } = item, now = sink.now;
    const quiet = (item.flags & FLAG.reduceMotion) !== 0;
    if (quiet && !(regularHook && state === 'tell')) return;
    if (item.deadAt !== undefined || item.pale !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.open) ||
      (state !== 'tell' && state !== 'strike' && state !== 'recovery') ||
      now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
    const t = regularHook && state !== 'recovery'
      ? 1 - (until - now) / hook[state] : (now - stateSince) / (until - stateSince);
    // The standing cut tilts down on contact, even for a northbound Hook.
    // Drive the head along the locked cone while the feet stay planted.
    // The regular Hook has no ground mark. Hold its loaded jaws without a wind-up.
    const wind = quiet ? 1 : ease(t * 1.6), release = 1 - ease(t * 3);
    const reach = Math.abs(_w) * (state === 'tell' ? -.065 * wind :
      state === 'strike' ? .105 + .035 * Math.sin(Math.PI * t) : .105 * release);
    // Separate the two ivory tips (141,75 and 152,66) around the dark cleft.
    const spread = state === 'tell' ? wind : state === 'strike' ? 1 - 1.6 * ease(t * 2) : -.6 * release;
    const points = [];
    for (const y of [0, 50, 64, 76, 87, 95]) {
      for (const x of [0, 122, 140, 153, 166, 192]) {
        const shift = (y === 64 || y === 76) ? (x === 140 ? -1 : x === 153 ? 1 : 0) * spread : 0;
        points.push({ u: x / 192, v: y / 95, du: 3 * shift / 192, dv: -3 * shift / 95 });
      }
    }
    return { from: -.08 * h, to: -.24 * h, dx: reach * Math.cos(item.angle),
      dy: reach * Math.sin(item.angle), pins: { columns: 6, points } };
  }
  const jackal = item.look === 'enemy_la4_jackal_raider';
  if (!jackal && item.look !== 'enemy_la4_sand_skitterer') return;
  const beat = jackal ? cut : hook;
  const state = item.state;
  const standingJackal = jackal && item.form === 'regular' && key === 'field-la4/enemy_la4_jackal_raider' &&
    item.pale === undefined && _w && h;
  const quiet = (item.flags & FLAG.reduceMotion) !== 0;
  if (quiet && !(standingJackal && state === 'tell')) return;
  if ((item.form !== 'regular' && item.form !== 'helper' && item.form !== 'event') ||
    item.card !== beat.card || item.deadAt !== undefined ||
    item.flags & (FLAG.stunned | FLAG.leaving | FLAG.open) ||
    (state !== 'tell' && state !== 'strike' && state !== 'recover') ||
    item.stateSince === undefined || item.until === undefined || sink.now === undefined ||
    sink.now < item.stateSince || sink.now >= item.until) return;
  const base = (key.startsWith('field-la4-tough/') ? 'field-la4-tough/' : 'field-la4/') + item.look;
  // Holds move the deadline. A stopped Cut-in enters recovery even when
  // field-motion is still showing the strike cut: don't thrust again.
  const p = 1 - (item.until - sink.now) / beat[state];
  if (standingJackal && state !== 'recover') {
    // The standing blades hang below the wrists at (49,43) and (153,84).
    // Scissor across the locked dash, not the direction the rider has moved to.
    const load = quiet ? 1 : ease(p * 1.5);
    const drive = state === 'tell' ? -.105 * load : .09 + .04 * Math.sin(Math.PI * p);
    const cross = state === 'tell' ? .055 * load : .055 - .13 * ease(p);
    const c = Math.cos(item.angle - rot), s = Math.sin(item.angle - rot);
    const columns = [0, 21, 40, 55, 84, 122, 145, 161, 187, 192];
    const points = [];
    for (const y of [0, 22, 43, 61, 77, 90, 105, 115, 127]) {
      for (const x of columns) {
        const rear = ease((84 - x)/63) * ease((y - 22)/55) * ease((115 - y)/25);
        const front = ease((x - 122)/65) * ease((y - 61)/44);
        const along = drive * (front + .55 * rear), across = cross * (front - .4 * rear);
        points.push({ u: x/192, v: y/127, du: (along*c - across*s) * Math.sign(_w),
          dv: (along*s + across*c) * Math.abs(_w)/h });
      }
    }
    return { from: 0, to: -h, dx: 0, dy: 0, pins: { columns: columns.length, points } };
  }
  if (state === 'recover' ? key !== base && key !== base + '_strike' : key !== base + '_' + state) return;
  let drive: number, sag: number;
  let jaws: PictureBend['pins'];
  if (state === 'tell') {
    const gather = ease((p - .12) / .54), set = ease((p - .68) / .32);
    if (jackal) {
      // Draw both scimitars back with the bone shoulder; sink onto the rear paw.
      drive = .045 - .21 * gather + .07 * set;
      sag = -.03 + .13 * gather + .055 * set;
    } else {
      // Raise the fore-shell, then a short jaw click before the loaded hold.
      const click = ease((p - .57) / .09) - ease((p - .66) / .11);
      if (key === 'field-la4/enemy_la4_sand_skitterer_tell') jaws = mandibles(true, click);
      drive = -.11 * gather + .068 * click + .024 * set;
      sag = .044 - .24 * gather + .074 * click + .035 * set;
    }
  } else if (state === 'strike') {
    const through = ease(2 * p), tuck = ease(2 * p - 1);
    if (key === 'field-la4/enemy_la4_sand_skitterer_strike') jaws = mandibles(false, through - tuck);
    drive = jackal ? .08 + .09 * through - .16 * tuck : .092 + .044 * through - .11 * tuck;
    sag = jackal ? .035 - .11 * through + .16 * tuck : -.045 + .105 * through;
  } else {
    const turn = ease(p / .45), reset = 1 - ease((p - .45) / .55);
    drive = (jackal ? -.125 : -.047) * turn * reset;
    sag = (jackal ? .1 - .17 * turn : .15 - .06 * turn) * reset;
  }
  // 127px jackal: scimitar grips around the waist. 95px scarab: jaws
  // descend from row 40 to 70. Keep the last leg rows out of the bend.
  const nip = !jackal && key === base + '_strike';
  const push = drive * h;
  return {
    ...(jaws ? { pins: jaws } : {}),
    ...(jackal && state === 'strike' && key === base + '_strike'
      ? { pins: scimitars(p) } : {}),
    dx: push * Math.cos(item.angle) - sag * h * Math.sin(rot),
    dy: push * Math.sin(item.angle) + sag * h * Math.cos(rot),
    from: -(jackal ? .16 : .08) * h, to: -(jackal ? .51 : nip ? .29 : .5) * h,
  };
}
