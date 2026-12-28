import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { ticksOf } from '../../sim/contract/ticks';
import { num } from '../../sim/enemies/reads';
import { FLAG } from '../sheets/words';

const dive = 'Dive, Flier';
const smooth = (t: number) => t*t*(3-2*t);

/** Move the Sentinel's painted wing roots, not the simulation's travelling shadow. */
export function diveBendLA8(item: WorldItem, sink: WorldSink, key: string,
  _x: number, y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const tell = item.state === 'tell';
  if (item.card !== dive || (!tell && item.state !== 'strike') ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving) ||
      item.deadAt !== undefined || item.stateSince === undefined || item.until === undefined ||
      !key.endsWith('/enemy_la8_winged_sentinel' + (tell ? '_tell' : '_strike'))) return;
  const age = (sink.now ?? item.stateSince) - item.stateSince;
  const span = item.until - item.stateSince;
  if (age < 0 || age >= span) return;

  // The locked bearing is already in world space. Only the painted wing's
  // asymmetric bank follows the signed cut; the spear stays below the hinge.
  const bank = Math.sign(w)*.065 + Math.cos(item.angle)*.09;
  if (tell) {
    const t = age/span;
    const rise = Math.sin(Math.PI*Math.min(1, t/.78));
    const turn = smooth(Math.min(1, t/.72));
    return { from: -.09*h, to: -.68*h,
      dx: h*(bank*turn - .38*Math.sin(rot)), dy: -h*(.14*rise + .045*turn) };
  }

  const down = ticksOf(num(dive, 'descent_s'));
  if (age < down) {
    // field-motion keeps the full flight lift until the sim drops pose=air.
    // Bring the foot row into the bend during descent, paying back precisely
    // that lift, not a second displacement along the locked ground route.
    const t = age/down;
    const drop = t*t;
    return { from: h*t, to: -.45*h*(1-t),
      dx: -h*(bank + .48*Math.sin(rot))*(1-drop),
      dy: (item.y-y)*drop - .045*h*(1-t) };
  }
  // Touchdown: the point is planted while the upper feathers settle.
  const settle = 1-smooth((age-down)/(span-down));
  return { from: -.12*h, to: -.75*h, dx: bank*h*.45*settle, dy: .105*h*settle };
}
