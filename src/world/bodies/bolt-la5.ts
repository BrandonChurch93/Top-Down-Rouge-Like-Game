import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { num } from '../../sim/enemies/reads';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const card = 'Single Bolt, Skirmisher';
const duration = { tell: ticksOf(num(card, 'tell_s')), strike: ticksOf(num(card, 'strike_s')), recover: ticksOf(num(card, 'recovery_s')) };

export function rimeDraw(item: WorldItem, key: string): boolean {
  return item.state === 'tell' && item.card === card && item.look === 'enemy_la5_rime_javelineer' &&
    (item.form === 'regular' || item.form === 'event' || item.form === 'helper') &&
    key.endsWith('_tell');
}

function ease(t: number): number {
  const p = Math.min(1, Math.max(0, t));
  return p*p*(3 - 2*p);
}

export function boltBendLA5(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { state, stateSince, until } = item, now = sink.now;
  if (item.kind !== 'enemy' || item.look !== 'enemy_la5_rime_javelineer' ||
      item.card !== card || (state !== 'tell' && state !== 'strike' && state !== 'recover') ||
      (item.form !== 'regular' && item.form !== 'event' && item.form !== 'helper') ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      now === undefined || stateSince === undefined || until === undefined ||
      now < stateSince || now >= until || !w || h <= 0) return;
  const base = (key.startsWith('field-la5-tough/') ? 'field-la5-tough/' : 'field-la5/') + item.look;
  if (state === 'tell' ? key !== base + '_tell' : key !== base + '_strike' && !(state === 'recover' && key === base)) return;

  // A hold moves the deadline, not the amount of throwing time left.
  const span = Math.min(duration[state], until - stateSince);
  const beat = 3*(1 - (until - now)/span);
  const a = ease(beat), b = ease(beat - 1), c = ease(beat - 2);
  const cos = Math.cos(rot), sin = Math.sin(rot);
  function bend(pin: number, row: number, reach: number, drop: number): PictureBend {
    const u = reach*w, v = drop*h;
    return { from: (pin/192 - 1)*h, to: (row/192 - 1)*h,
      dx: u*cos - v*sin, dy: u*sin + v*cos };
  }
  if (state === 'tell') {
    // EN18-4: keep the entire shaft (row 42), grip and sight rigid.
    // Set the shoulder, lift the elbow, then hold the authored W3 cut.
    return bend(123, 54, .055*(1-a) - .035*(a-b), .09*(1-b) + .018*(a-b));
  }
  // EN18-4 already paints the open fingers. Carry the whole cuff and hand
  // through release, then let the wrist fall while the shoulder recoils.
  function arm(reach: number, drop: number) {
    const cols = [0, 123, 161, 192];
    const points = [0, 68, 101, 192].flatMap(py => cols.map(px => {
      const weight = px <= 123 || py === 0 || py === 192 ? 0 : 1;
      return { u: px/192, v: py/192, du: reach*weight/192, dv: drop*weight/192 };
    }));
    return { columns: cols.length, points };
  }
  if (state === 'strike') {
    const aim = item.angle - rot, kick = 9*(1-b);
    return { ...bend(78, 45, .035 + .035*a - .137*b + .018*c, .025*a - .038*b - .04*c),
      pins: arm(kick*Math.sign(w)*Math.cos(aim) - 5*b, kick*Math.sin(aim) + 6*c) };
  }
  // Sink the outstretched arm, reach back for the next shaft, settle.
  // The strike cut persists briefly into recovery before the shaft returns.
  const lower = ease(beat*2);
  const recover = bend(78 + 57*lower, 45, (-.049 - .04*a - .034*b)*(1-c),
    (-.053 + .137*a - .103*b)*(1-c));
  if (key !== base) return { ...recover, pins: arm(-5 - 10*a, 6 + 18*a) };

  // The standing EN18-4 cut already holds the replacement javelin.
  // Pull that shaft up from behind the fur shoulder during R2 rather
  // than popping straight back to a fully armed throwing silhouette.
  // Both tiers share the diagonal shaft and the grip at (65, 34).
  const pull = 1 - b, tilt = -.32 * pull - .10 * (b-c);
  const co = Math.cos(tilt), si = Math.sin(tilt);
  const xs = [0, 47, 65, 80, 119, 155, 192];
  const points = [0, 1, 2, 3].flatMap(row => xs.map(px => {
    const py = row === 0 ? 0 : row === 1 ? 61 - px*.246 : row === 2 ? 92 : 192;
    const dx = px-65, dy = py-34;
    return { u: px/192, v: py/192,
      du: row < 2 ? ((co-1)*dx - si*dy - 20*pull)/192 : 0,
      dv: row < 2 ? (si*dx + (co-1)*dy + 9*pull - 9*(b-c))/192 : 0 };
  }));
  return { ...recover, pins: { columns: xs.length, points } };
}
