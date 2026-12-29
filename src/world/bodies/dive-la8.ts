import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { ticksOf } from '../../sim/contract/ticks';
import { num } from '../../sim/enemies/reads';
import { FLAG } from '../sheets/words';
import { wingBeat } from './wing-clock';

const dive = 'Dive, Flier';
const sentinel = 'enemy_la8_winged_sentinel';
const smooth = (t: number) => t*t*(3-2*t);

export function sentinelLanding(item: WorldItem): boolean {
  return item.look === sentinel && item.form === 'regular' && item.card === dive;
}

// R1 holds the folded fan on the marble. R2 opens it in place; only
// R3 lifts the painting back to orbit height, leaving the shadow behind.
export function sentinelRelease(phase: number) {
  const kick = smooth(Math.max(0, 3*phase - 2));
  return { folded: phase < 1/3 || (kick > .26 && kick < .9), lift: .16*kick,
    bend: (h: number) => releaseWings(phase, h) };
}

// The two 192×129 fans hinge outside the shoulders. Keep the centre
// column rigid so the spear doesn't swing through the expired disk.
function releaseWings(phase: number, h: number): PictureBend {
  const rise = smooth(Math.min(1, Math.max(0, 3*phase - 1)));
  const sweep = Math.sin(Math.PI * Math.max(0, 3*phase - 2));
  const fold = .14*(1-rise) + .18*sweep;
  const points = [];
  for (const y of [0, 38, 76, 129]) {
    for (const x of [0, 45, 76, 117, 148, 192]) {
      const span = x < 76 ? x - 76 : x > 117 ? x - 117 : 0;
      const weight = y === 129 ? 0 : fold * span/76;
      points.push({ u: x/192, v: y/129, du: -.46*weight, dv: Math.abs(weight) });
    }
  }
  return { from: -.12*h, to: -.72*h, dx: 0, dy: .105*h*(1-rise),
    pins: { columns: 6, points } };
}

/** Move the Sentinel's painted wing roots, not the simulation's travelling shadow. */
export function diveBendLA8(item: WorldItem, sink: WorldSink, key: string,
  _x: number, y: number, w: number, h: number, rot: number): PictureBend | undefined {
  // Rookery Call sends the land's own Flier, not a part of the Seraph.
  if (item.kind !== 'enemy' || item.look !== sentinel ||
      (item.form !== 'regular' && !(item.form === 'helper' && 'fieldRecruit' in item && item.fieldRecruit === true))) return;
  const base = (key.startsWith('field-la8-tough/') ? 'field-la8-tough/' : 'field-la8/') + sentinel;
  // The orbit has no act. Only bosses carry the simulation's air pose
  // through SceneModel; regular fliers can also hover at zero speed.
  if (!item.card && item.state === undefined) {
    if (item.deadAt !== undefined || item.pale !== undefined || item.heldSince !== undefined ||
        item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
        sink.now === undefined) return;
    if (key !== base && key !== base+'_stride') return;
    const { cycle, arrival } = wingBeat(item, sink.now);
    // Both 192×129 tiers share the pauldrons. The low fan folds at row
    // 27 and crests at 13; the spread fan climbs from 30 to 5. Let the
    // painted feather tips change sides, not the hand or the spear.
    const low = key === base+'_stride';
    const root = low ? 27 : 30;
    const crest = low ? 13 : 5;
    // Meet halfway between the two crests at each cut change. Flex down
    // under load, then hang briefly at the top before the next downbeat.
    const beat = cycle * 2 * Math.PI;
    const stroke = Math.sin(beat);
    const flex = stroke > 0 ? stroke * stroke : stroke * (1.4 + .4 * stroke);
    const sweep = Math.sin(2 * beat);
    // The entering wings reach forward and then bank back into orbit.
    // Keep the shared phase running so grace never restarts the stroke.
    const open = smooth(Math.min(1, arrival * 2));
    const turn = smooth(Math.max(0, arrival * 2 - 1));
    const bank = -.075 * (1 - open) + .055 * (open - turn);
    const reach = .4 + .6 * open;
    const dx = Math.sign(w) * h * (bank + .032 * sweep * reach);
    const dy = h * ((9 - crest)/129 + .062 * flex * reach - .04 * (open - turn));
    return { from: -h*(1-root/129), to: -h*(1-crest/129),
      dx: dx*Math.cos(rot) - dy*Math.sin(rot), dy: dx*Math.sin(rot) + dy*Math.cos(rot) };
  }
  const tell = item.state === 'tell';
  // The standing fan shares the action cuts' footprint. Regular Dive
  // carries the air lift even when neither action sheet has arrived.
  const standing = item.form === 'regular' && key === base;
  if (item.card !== dive || (!tell && item.state !== 'strike') ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving) ||
      item.deadAt !== undefined || item.stateSince === undefined || item.until === undefined ||
      (!standing && key !== base + (tell ? '_tell' : '_strike'))) return;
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
