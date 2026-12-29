import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/views';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { frameInfo } from '../sheets/pack';
import { wingBeat } from './wing-clock';

const dive = 'Dive, Flier';
const descent = ticksOf(behaviourAttackNumber(dive, 'descent_s'));
const cut = '/enemy_la3_plague_mosquito';
const clamp = (p: number) => Math.max(0, Math.min(1, p));

// S1/S4: leave the middle of the bank to the moving shadow. The last
// quarter brings the needle to the same height and lean as strike tick zero.
export function queenDescent(item: WorldItem, sink: WorldSink, key: string, length: number): void {
  const { stateSince, until } = item, now = sink.now;
  if (stateSince === undefined || until === undefined || now === undefined ||
      now < stateSince || now >= until) return;
  const phase = (now - stateSince) / (until - stateSince);
  const rise = phase < .25;
  if (!rise && phase <= .75) return;
  const base = item.picture === 2 ? key.replace('/', '-dread/') : key;
  const action = base + (rise ? '_tell' : '_strike');
  const pose = frameInfo(action) ? action : frameInfo(base) ? base : key;
  const f = frameInfo(pose);
  if (!f) return;
  const scale = length / Math.max(f.h, f.w / 1.3);
  const quiet = item.flags & FLAG.reduceMotion;
  const altitude = 4 * (rise ? phase : 1 - phase);
  const lift = (rise ? .42 : 0) + (quiet ? 0 : 1.3 * altitude * altitude);
  const pitch = rise ? 0 : (quiet ? .35 : 1 - altitude);
  sink.picture(pose, item.x, item.y - lift * length, item.facing * f.w * scale,
    f.h * scale * (1 + .07 * pitch), item.facing * .24 * pitch,
    0xffffff, clamp(3 * (1 - altitude)), f.ax, f.ay);
}

// A bite spends the ring before paint. Kick up wet silt at the planted
// shadow for S2–S3 only, never along the descent or on a rooted recovery.
export function mosquitoLanding(item: WorldItem, sink: WorldSink, elapsed: number, duration: number): void {
  if (item.card !== dive || item.state !== 'strike' || elapsed < descent || elapsed >= duration) return;
  const t = (elapsed - descent) / (duration - descent);
  const spread = item.flags & FLAG.reduceMotion ? .5 : t;
  const alpha = 1 - t * t;
  for (const side of [-1, 1]) {
    const x = item.x + side * (.4 + .14 * spread);
    sink.picture('fx-steel/dust-1', x, item.y, side * .64, .26 - .1 * spread,
      -.09 * side, 0xbdd6cf, alpha, .5, .5);
    sink.add('disc', x, item.y, .23, .032, 0, 0xdee4c6, .82 * alpha);
    sink.add('disc', x + side * .14, item.y - .07 - .09 * spread,
      .08, .03, -.42 * side, 0xbdd6cf, alpha);
  }
}

// The simulation already moves the ground shadow to the lock. Regulars
// don't receive the boss-only air lift. Lift the entire painted needle with
// the wings, then hold its tip at the foot anchor once the disk goes live.
export function diveBendLA3(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const recruit = item.fieldRecruit && (item.form === 'helper' || item.form === 'event');
  if (item.kind !== 'enemy' || '/' + item.look !== cut || (item.form !== 'regular' && !recruit) ||
    item.deadAt !== undefined ||
    item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion)) return;
  if (!item.card && !item.state) {
    if (item.pale !== undefined ||
      item.flags & FLAG.untargetable || sink.now === undefined || !w || !(h > 0)) return;
    const base = (key.startsWith('field-la3-tough/') ? 'field-la3-tough' : 'field-la3') + cut;
    if (key !== base && key !== base + '_stride') return;
    // EN15-3: rows 3 and 25 on the 174px canvas are the two wing tips.
    // Split that gap across the cut change. Both roots stay at row 59;
    // the legs and proboscis never take the wing stroke.
    const { cycle, arrival } = wingBeat(item, sink.now);
    const folded = key !== base;
    const angle = 2*Math.PI*cycle;
    const idle = !(item.speed && item.speed > 0);
    const stroke = Math.sin(angle) * (idle ? .126 : .15);
    // Enter tucked, spread to brake, then bank into the orbit. The bank
    // runs once over grace, independent of the speed of the wing clock.
    const enter = 1 - arrival;
    const bank = Math.sin(Math.PI*arrival) * enter;
    const sweep = .046*Math.cos(angle) + .021*Math.sin(2*angle);
    const x = w * (sweep*(idle ? .54 : 1) + .116*enter*enter - .137*bank);
    const y = h * (stroke + (folded ? -11 : 11)/174 + .043*enter - .106*bank);
    return { from: -115/174*h, to: (folded ? -149 : -171)/174*h,
      dx: x*Math.cos(rot) - y*Math.sin(rot), dy: x*Math.sin(rot) + y*Math.cos(rot) };
  }
  if (item.card !== dive || item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const t = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (t < 0 || t >= span) return;
  const p = t / span;
  const side = Math.sign(w);
  // The standing cut can outlast either action sheet. Keep the same
  // flight clock across a late pose swap, without moving the shadow.
  const standing = item.form === 'regular' && key.endsWith(cut);
  if (item.state === 'tell' || item.state === 'strike' && t < descent) {
    if (!standing && !key.endsWith(cut + '_' + item.state)) return;
    // W1 climb, W2 bank, W3 hold the angled proboscis; S1 drop faster
    // toward the end. A positive hinge gives even the bottom row lift.
    const tell = item.state === 'tell';
    const up = tell ? Math.sin(clamp(p * 3) * Math.PI / 2) : 1 - (t / descent) ** 2;
    const bank = tell ? clamp(3*p - 1) : 1;
    const along = Math.cos(item.angle - rot) * side;
    return { from: h, to: -.54*h, dx: -w * bank * up * (.11 + .06*along),
      dy: -h * up * (.46 + .09*(1 - bank)) };
  }
  if (item.state === 'strike' && (standing || key.endsWith(cut + '_strike'))) {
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
