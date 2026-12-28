import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const dive = 'Dive, Flier';
const cut = 'enemy_la5_crag_wyvern';
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));

/** EN19-4's 192 x 108 canvases share the boot anchor. The wings occupy the
 * top half; on the strike the jaws and tucked feet end about .27h above
 * the bottom. Bend the picture alone, never the drifting ground shadow. */
export function diveBendLA5(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form !== 'regular' || item.look !== cut || item.deadAt !== undefined ||
      item.pale !== undefined || item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const base = (key.startsWith('field-la5-tough/') ? 'field-la5-tough/' : 'field-la5/') + cut;
  const now = sink.now;
  if (now === undefined || !(h > 0)) return;

  // A start below the canvas lifts the whole silhouette while giving the
  // long wing tips more travel. At touchdown the lower rows stay planted.
  function bend(bank: number, lift: number, from: number): PictureBend {
    const shear = bank * Math.sign(w) * h;
    return { from: from*h, to: -.86*h, dx: shear*Math.cos(rot), dy: shear*Math.sin(rot) - lift*h };
  }
  if (item.state === undefined && !item.card && (key === base || key === base + '_stride')) {
    // Regular fliers carry no boss pose. The uncommitted orbit has no act.
    const cycle = (now - (item.since ?? 0) - (item.heldTicks ?? 0)) / ticksOf(.72);
    const beat = Math.sin(2*Math.PI*cycle + item.id);
    return bend(-.03*beat, .29 + .085*beat, .56);
  }
  const end = item.until, start = item.stateSince;
  if (item.card !== dive || end === undefined || start === undefined || now < start || now >= end) return;
  // A hold extends until but not since. Count back from that shifted end,
  // exactly as the flier shifts its touchdown when the flight is held.
  if (item.state === 'tell' && key === base + '_tell') {
    const p = clamp(1 - (end - now) / ticksOf(behaviourAttackNumber(dive, 'tell_s')));
    const stall = ease(p*3), bank = ease(p*3 - 1);
    const toward = Math.cos(item.angle) * Math.sign(w);
    return bend(-.05*stall + .17*bank*toward, .29 + .29*stall - .15*bank, .42 + .6*bank);
  }
  if (item.state === 'strike' && key === base + '_strike') {
    const descent = ticksOf(behaviourAttackNumber(dive, 'descent_s'));
    const span = ticksOf(behaviourAttackNumber(dive, 'strike_s'));
    const age = Math.max(0, span - (end - now));
    if (age < descent) {
      const drop = (age / descent) ** 2;
      return bend(.12 + .075*drop, .43*(1-drop), 1.02);
    }
    const sweep = ease((age - descent) / (span - descent));
    return bend(.09 - .17*sweep, -.16 + .06*sweep, -.29);
  }
  // The field holds the strike cut briefly even for an interrupted dive.
  // Recovery means no more descent, whether or not the disk ever went live.
  if (item.state === 'recover' && (key === base || key === base + '_strike')) {
    const p = clamp(1 - (end - now) / ticksOf(behaviourAttackNumber(dive, 'recovery_s')));
    const spread = ease(3*p - 1), launch = ease(3*p - 2);
    return bend(-.08*(1-launch), -.10 + .20*spread + .19*launch, -.29 + .85*launch);
  }
  return;
}
