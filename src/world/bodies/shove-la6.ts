import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { cardTicks } from './plan';

const knight = 'enemy_la6_obsidian_knight';
const shove = 'Shield Shove, Heavy Shieldbearer';
const clock = cardTicks(shove);

function ease(t: number) {
  const p = Math.min(1, Math.max(0, t));
  return p*p*(3 - 2*p);
}

/** The top lip of the obsidian slab shares the visor row. Hinge from
 * above the planted greaves and low hammer head on both 176 x 192 cuts. */
export function shoveBendLA6(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.look !== knight || item.card !== shove || item.deadAt !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion)) return;
  const { state, stateSince, until } = item;
  if ((state !== 'tell' && state !== 'strike') || !key.endsWith('/' + knight + '_' + state)) return;
  const now = sink.now;
  if (now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  // Stun advances until but not since. The remaining authored ticks, not
  // wall time since the lock, determine how far back the shield is held.
  const tell = state === 'tell';
  const span = Math.min(until - stateSince, tell ? clock.tell : clock.strike);
  const p = Math.max(0, 1 - (until - now)/span);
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
