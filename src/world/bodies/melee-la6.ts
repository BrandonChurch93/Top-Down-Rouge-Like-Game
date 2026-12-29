import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { cardTicks } from './plan';
import { hellhoundPounce } from './hellhound-pounce';

const hook = cardTicks('Hook, Swarmer');
const cut = cardTicks('Cut-in, Pack Flanker');

function ease(t: number) {
  const p = Math.min(1, Math.max(0, t));
  return p*p*(3 - 2*p);
}

// EN20-2 strike, measured on the 509 × 316 source. Follow the diagonal
// bite from the hinge to the canines; the forepaw runs right under the chin.
// Each column gives x, upper teeth, lower teeth, chin and first fixed row.
const jaws = [
  [0, 119, 137, 146, 154], [417, 119, 137, 146, 154],
  [428, 123, 135, 145, 152], [445, 125, 143, 151, 157],
  [462, 130, 153, 165, 176], [477, 130, 154, 166, 178],
  [495, 130, 154, 166, 178], [509, 130, 154, 166, 178],
] as const;

const clampPose = Array.from({ length: 7 }, (_, row) =>
  jaws.map(([x, top, bottom, chin, paw]) => {
    const v = [0, 106, top, bottom, chin, paw, 316][row]!;
    const turn = ease((x - 417) / 48);
    const lower = row === 3 || row === 4;
    return { u: x / 509, v: v / 316, du: lower ? 5 * turn / 509 : 0,
      dv: (row === 2 ? .29 : lower ? -.53 : 0) * (bottom - top) * turn / 316 };
  })).flat();

function bite(p: number): PictureBend['pins'] {
  // Open on push-off, clamp on extension and release into the skid.
  const snap = ease((p - .18) / .32) - ease((p - .65) / .35);
  if (!snap) return;
  return { columns: jaws.length, points: clampPose.map(({ u, v, du, dv }) =>
    ({ u, v, du: du * snap, dv: dv * snap })) };
}

// The resident 192×164 Thrall grips the cleaver at (49,94). Sweep the
// hooked end across the locked aim, not toward the rider's current side.
function giantHook(state: string, t: number, angle: number, w: number, h: number, rot: number): PictureBend {
  const settle = 1 - ease(t * 1.8);
  const drive = state === 'tell' ? -.105 * ease(2.2*t)
    : state === 'strike' ? .045 + .092 * Math.sin(Math.PI*t) : .045 * settle;
  const swing = state === 'tell' ? -ease(2*t)
    : state === 'strike' ? 2*ease(1.25*t)-1 : settle;
  const points = [];
  for (const y of [0, 38, 64, 94, 109, 144, 164]) {
    const blade = ease((y-38)/26) * (1-ease((y-109)/35));
    for (const x of [0, 49, 112, 149, 181, 192]) {
      const arc = .12 * (x-49)/192 * swing * blade;
      points.push({ u: x/192, v: y/164, du: -arc*Math.sin(angle-rot),
        dv: arc*Math.cos(angle-rot)*w/h });
    }
  }
  return { dx: Math.abs(w)*drive*Math.cos(angle), dy: Math.abs(w)*drive*Math.sin(angle),
    from: -20*h/164, to: -55*h/164, pins: { columns: 6, points } };
}

// Standing EN20-1: x, spine and cutting edge. Close the shirt behind
// the blade, then lay the same steel over it, turning about the fist.
const cleaver = [
  [0, 94, 94], [49, 94, 94], [60, 89, 99], [84, 87, 103],
  [112, 83, 102], [134, 77, 101], [162, 72, 99], [181, 63, 110], [192, 62, 110],
] as const;

const cleaverMesh = Array.from({ length: 9 }, (_, row) =>
  cleaver.map(([x, top, bottom]) => {
    const y = [0, 38, top, bottom, 144, 164, top, 94, bottom][row]!;
    const seam = row === 2 || row === 3;
    return { u: x/192, v: y/164, blade: row >= 6, close: seam ? ((top + bottom)/2 - y)/164 : 0 };
  })).flat();

function regularHook(state: string, t: number, angle: number, w: number, h: number, rot: number): PictureBend {
  const load = ease(t * 1.6), settle = 1 - load;
  const aim = Math.atan2(Math.sin(angle - rot), Math.sign(w) * Math.cos(angle - rot));
  const turn = state === 'tell' ? .42 * load : state === 'strike'
    ? aim + .31 - .62 * ease(t) : (aim - .31) * settle;
  const drive = state === 'tell' ? -.105 * load : state === 'strike'
    ? .054 + .083 * Math.sin(Math.PI*t) : .054 * settle;
  const c = Math.cos(turn), s = Math.sin(turn);
  const points = cleaverMesh.map(({ u, v, blade, close }) => {
    if (!blade) return { u, v, du: 0, dv: close };
    const dx = (u-49/192)*Math.abs(w), dy = (v-94/164)*h;
    return { u, v, du: ((c-1)*dx - s*dy)/Math.abs(w), dv: (s*dx + (c-1)*dy)/h };
  });
  return { dx: Math.abs(w)*drive*Math.cos(angle), dy: Math.abs(w)*drive*Math.sin(angle),
    from: -20*h/164, to: -54*h/164, pins: { columns: cleaver.length, points } };
}

// EN20-2 standing cut. The regular's position travels with the front
// of the clipped box, not its centre. Turn about the nose (188,65).
function regularCut(state: string, t: number, angle: number, w: number, h: number, rot: number): PictureBend {
  const strike = state === 'strike';
  const load = state === 'tell' ? ease(t/.72) : strike ? 1 : 1-ease(t/.7);
  const spring = strike ? Math.sin(Math.PI*t) : 0;
  const snap = strike ? ease((t-.15)/.32) : state === 'recover' ? load : 0;
  const aim = angle-rot, face = Math.sign(w);
  const turn = load*Math.atan2(face*Math.sin(aim), face*Math.cos(aim));
  const c = Math.cos(turn), s = Math.sin(turn);
  const points = [];
  for (const y of [0, 43, 65, 75, 83, 94, 110, 119]) {
    for (const x of [0, 60, 95, 125, 155, 160, 175, 188, 192]) {
      const paw = ease((x-95)/60)*ease((y-83)/27);
      const jaw = ease((x-160)/15)*(y === 75 || y === 83 ? 7 : 0);
      // Gather the hind legs, reach out under the jaw and tuck on landing.
      const along = ((x-188)*(1-.23*load+.12*spring) + 14*paw*spring)*w/192;
      const across = (y-65-jaw*snap)*(1-.32*load)*h/119;
      const dx = (1-load)*92*w/192 + c*along - s*across;
      const dy = (1-load)*-54*h/119 + s*along + c*across;
      points.push({ u: x/192, v: y/119, du: dx/w - (x-96)/192, dv: dy/h - (y-119)/119 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 9, points } };
}

export function meleeBendLA6(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.look === 'enemy_la6_giant_hellhound' && key === 'field-la6/enemy_la6_hellhound')
    return hellhoundPounce(item, sink.now, w, h, rot);
  const dog = item.look === 'enemy_la6_hellhound';
  const giant = item.form === 'giant' && item.look === 'enemy_la6_giant_ash_thrall' &&
    item.card === 'Giant Hook, inherited giant Swarmer move' && key.endsWith('/enemy_la6_ash_thrall');
  if (!giant && !dog && item.look !== 'enemy_la6_ash_thrall') return;
  const clock = dog ? cut : hook;
  if ((!giant && item.card !== clock.card) || item.deadAt !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const { state, stateSince, until } = item;
  const now = sink.now;
  if (now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  if (item.flags & FLAG.reduceMotion) {
    if (state !== 'tell' || item.form !== 'regular' || key !== 'field-la6/' + item.look ||
        item.pale !== undefined || item.heldSince !== undefined || item.glamour || !w || !h) return;
    // Neither attack has a ground mark. Hold the loaded standing mesh
    // from W1, undoing even the field's reduced lean and compression.
    const height = Math.abs(w)*(dog ? 119 : 164)/192*(item.rallyRise ?? 1);
    const pose = (dog ? regularCut : regularHook)('tell', 1, item.angle, w, height, 0);
    const c = Math.cos(rot), s = Math.sin(rot);
    const points = pose.pins!.points.map(({ u, v, du, dv }) => {
      const x = (u + du - .5)*w, y = (v + dv - 1)*height;
      return { u, v, du: (c*x + s*y)/w - (u-.5), dv: (c*y - s*x)/h - (v-1) };
    });
    return { ...pose, from: pose.from*h/height, to: pose.to*h/height,
      pins: { columns: pose.pins!.columns, points } };
  }
  if (giant) {
    if (!h || item.pale !== undefined || (state !== 'tell' && state !== 'strike' && state !== 'recovery')) return;
    return giantHook(state, (now-stateSince)/(until-stateSince), item.angle, w, h, rot);
  }
  if (state !== 'tell' && state !== 'strike' && state !== 'recover') return;
  if (dog && item.form === 'regular' && key === 'field-la6/enemy_la6_hellhound' &&
      item.pale === undefined && w && h)
    return regularCut(state, (now-stateSince)/(until-stateSince), item.angle, w, h, rot);
  if (item.form === 'regular' && key === 'field-la6/enemy_la6_ash_thrall' && !dog &&
      item.pale === undefined && w && h)
    return regularHook(state, (now-stateSince)/(until-stateSince), item.angle, w, h, rot);
  // A stopped rush enters recovery immediately. The field may retain the
  // strike cut for its release, but that must never restart the jaw snap.
  const base = '/' + item.look;
  if (state === 'recover' ? !(key.endsWith(base) || key.endsWith(base + '_strike'))
    : !key.endsWith(base + '_' + state)) return;
  const duration = Math.min(until - stateSince, state === 'recover' ? clock.recovery : clock[state]);
  const p = Math.max(0, 1 - (until - now)/duration);
  let reach: number, low: number;
  if (dog) {
    // Keep the claws low. Only the upper rib cage coils; actual movement
    // along the intercept belongs to the simulation, not the painter.
    if (state === 'tell') {
      const turn = ease(3*p), gather = ease(3*p - 1);
      reach = .047*turn - .123*gather;
      low = .043*turn + .099*gather;
    } else if (state === 'strike') {
      const drive = ease(2*p), land = ease(2*p - 1);
      reach = .022 + .078*drive - .115*land;
      low = .074 - .116*drive + .162*land;
    } else {
      const skid = 1 - ease(1.75*p);
      reach = -.072*skid + .034*Math.sin(Math.PI*p);
      low = .122*skid + .042*Math.sin(Math.PI*p);
    }
  } else {
    // Draw the low cleaver back across the ribs, then lift the high tip
    // past the shoulder. The lower quarter, including both heels, is fixed.
    if (state === 'tell') {
      const load = ease(3*p), wind = ease(3*p - 1);
      reach = -.015*load - .09*wind;
      low = .103*load - .036*wind;
    } else if (state === 'strike') {
      reach = .054 + .083*Math.sin(Math.PI*p);
      low = .055 - .171*ease(1.3*p);
    } else {
      const stumble = 1 - ease(1.6*p);
      reach = .074*stumble - .045*Math.sin(Math.PI*p);
      low = .078*stumble + .064*Math.sin(Math.PI*p);
    }
  }
  // Aim already lives in world space. Only the vertical compression
  // follows the signed lean; keep a readable crouch even on vertical aim.
  const push = Math.abs(w)*reach;
  return {
    dx: push*Math.cos(item.angle) - h*low*Math.sin(rot),
    dy: push*Math.sin(item.angle)*.44 + h*low*Math.cos(rot),
    from: (dog ? -.13 : -.25)*h, to: (dog ? -.54 : -.69)*h,
    ...(dog && state === 'strike' ? { pins: bite(p) } : {}),
  };
}
