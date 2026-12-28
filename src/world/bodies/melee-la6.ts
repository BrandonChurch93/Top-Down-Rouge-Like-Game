import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { cardTicks } from './plan';

const hook = cardTicks('Hook, Swarmer');
const cut = cardTicks('Cut-in, Pack Flanker');

function ease(t: number) {
  const p = Math.min(1, Math.max(0, t));
  return p*p*(3 - 2*p);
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
  };
}
