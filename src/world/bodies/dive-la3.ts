import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/views';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const dive = 'Dive, Flier';
const descent = ticksOf(behaviourAttackNumber(dive, 'descent_s'));
const cut = '/enemy_la3_plague_mosquito';
const clamp = (p: number) => Math.max(0, Math.min(1, p));

// The simulation already moves the ground shadow to the lock. Regulars
// don't receive the boss-only air lift. Lift the entire painted needle with
// the wings, then hold its tip at the foot anchor once the disk goes live.
export function diveBendLA3(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.card !== dive || item.form !== 'regular' || item.deadAt !== undefined ||
    item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion)) return;
  if (item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const t = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (t < 0 || t >= span) return;
  const p = t / span;
  const side = Math.sign(w);
  if (item.state === 'tell' || item.state === 'strike' && t < descent) {
    if (!key.endsWith(cut + '_' + item.state)) return;
    // W1 climb, W2 bank, W3 hold the angled proboscis; S1 drop faster
    // toward the end. A positive hinge gives even the bottom row lift.
    const tell = item.state === 'tell';
    const up = tell ? Math.sin(clamp(p * 3) * Math.PI / 2) : 1 - (t / descent) ** 2;
    const bank = tell ? clamp(3*p - 1) : 1;
    const along = Math.cos(item.angle - rot) * side;
    return { from: h, to: -.54*h, dx: -w * bank * up * (.11 + .06*along),
      dy: -h * up * (.46 + .09*(1 - bank)) };
  }
  if (item.state === 'strike' && key.endsWith(cut + '_strike')) {
    const press = Math.sin(Math.PI * (t - descent) / Math.max(1, span - descent));
    return { from: -.13*h, to: -.74*h, dx: side*.095*h*press, dy: .135*h*press };
  }
  // A root can go straight into recovery without an impact. The field
  // retains the strike cut briefly here: never replay the diving stroke.
  if (item.state === 'recover' && (key.endsWith(cut) || key.endsWith(cut + '_strike')) && p > .33) {
    const spread = Math.sin(Math.PI * (p - .33) / .67);
    return { from: -.13*h, to: -.79*h, dx: -.085*w*spread, dy: -.13*h*spread };
  }
}
