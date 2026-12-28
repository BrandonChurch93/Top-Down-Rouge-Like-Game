import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/views';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

function ease(t: number) {
  const k = Math.max(0, Math.min(1, t));
  return k*k*(3-2*k);
}

/** Bend the barred primaries of the actual cut. Both tiers have the same
 * 192 x 141 layout: the harness is 40% up, the talons are at the anchor. */
export function diveBendLA2(item: WorldItem, sink: WorldSink, key: string, _x: number, _y: number,
  w: number, h: number, rot: number): PictureBend | undefined {
  const { card, state, stateSince, until } = item;
  if (item.look !== 'enemy_la2_night_owlkin' || (card !== 'Dive, Flier' && card !== 'Echo Dive, elite Flier')) return;
  if (item.deadAt !== undefined || item.flags & (FLAG.stunned | FLAG.leaving) || key.endsWith('_fall')) return;
  if (stateSince === undefined || until === undefined || h <= 0) return;
  const now = sink.now ?? stateSince;
  if (now < stateSince || now >= until) return;
  const age = now - stateSince, t = age / (until - stateSince);
  const quiet = (item.flags & FLAG.reduceMotion) !== 0;
  const face = Math.sign(w);
  const aim = Math.cos(item.angle - rot);
  // Moving the lower hinge below the frame lifts the talons by a fraction
  // of the wing stroke. The shadow remains on the sim's drifting ground point.
  if (state === 'tell') {
    const brake = quiet ? .6 : ease(t*3) - ease((t-.45)*2);
    const bank = quiet ? 0 : ease((t-.2)*2);
    return { from: h*.62, to: -h*.84, dx: h*(.045*face - .2*bank*aim), dy: -h*(.32 + .18*brake) };
  }
  if (state === 'strike') {
    const down = ticksOf(behaviourAttackNumber(card, 'descent_s'));
    if (age < down) {
      const left = 1 - age/down;
      return { from: h*.62, to: -h*.84, dx: quiet ? 0 : -h*.19*aim*left, dy: -h*(quiet ? .2 : .34)*left };
    }
    const sweep = quiet ? .5 : (age-down) / Math.max(1, until-stateSince-down);
    return { from: -h*.4, to: -h*.76, dx: h*face*(.05 + .12*sweep), dy: h*(.18 - .09*sweep) };
  }
  if (state === 'recover' && !quiet) {
    // Root may skip directly here. Never infer a touchdown from recovery.
    const rise = ease((t-.22)*2.1), settle = 1 - ease((t-.72)*3.6);
    return { from: -h*.4, to: -h*.81, dx: -face*h*.14*rise*settle, dy: h*(.09 - .33*rise)*settle };
  }
  return;
}
