import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { cardTicks } from './plan';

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

export function meleeBendLA6(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const dog = item.look === 'enemy_la6_hellhound';
  if (!dog && item.look !== 'enemy_la6_ash_thrall') return;
  const clock = dog ? cut : hook;
  if (item.card !== clock.card || item.deadAt !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion)) return;
  const { state, stateSince, until } = item;
  const now = sink.now;
  if (now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  if (state !== 'tell' && state !== 'strike' && state !== 'recover') return;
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
