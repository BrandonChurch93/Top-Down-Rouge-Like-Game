import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { FLAG } from '../sheets/words';

const ink = 0x140e13;

const banner = 'enemy_la6_banner_of_ruin';
const herald = 'enemy_la6_dread_herald';

export function ruinSupport(item: WorldItem): boolean {
  return item.look === banner || item.look === herald;
}

function standingRally(item: WorldItem, key: string): boolean {
  return item.look === banner && item.form === 'regular' && item.card === 'Rally, War Banner' &&
    key === 'field-la6/' + banner;
}

export function ruinBend(item: WorldItem, sink: WorldSink, key: string, w: number, h: number, rot: number): PictureBend | undefined {
  const { state, stateSince, until } = item, now = sink.now;
  if (!standingRally(item, key) || item.glamour || item.deadAt !== undefined ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      (state !== 'tell' && state !== 'strike') || now === undefined || stateSince === undefined ||
      until === undefined || now < stateSince || now >= until) return;
  // EN21-4: the upper fist at (145,103) sits lower than the raised grip.
  // Keep both hands planted as the cloth draws taut and cracks back.
  const t = (now - stateSince)/(until - stateSince);
  const tell = state === 'tell';
  const pull = tell ? Math.sin(Math.min(1, t*1.35)*Math.PI/2) : (1-t)**2;
  const u = w*(tell ? .066 : -.13)*pull, v = h*(tell ? -.04 : -.055)*pull;
  return { from: (103/192 - 1)*h, to: -.92*h,
    dx: u*Math.cos(rot) - v*Math.sin(rot), dy: u*Math.sin(rot) + v*Math.cos(rot) };
}

// EN21-3 and EN21-4. Local coals identify the caster, not a damaging
// circle. The raised halo clears the shoulder hinge; the cage on the
// standard sits part way between the grip and the tip of the pole.
export function citadelSignal(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number, bend?: PictureBend): void {
  const { card, stateSince, until } = item, now = sink.now;
  const pole = item.look === banner;
  const lit = pole && item.litStandard;
  const standing = standingRally(item, key);
  let t = 0;
  if (!lit) {
    if (item.state !== 'tell' || (!standing && !key.endsWith('/' + item.look + '_tell')) ||
        stateSince === undefined || until === undefined || now === undefined || now < stateSince || now >= until) return;
    if (pole ? card !== 'Rally, War Banner' && card !== 'Marching Rally, elite War Banner'
      : card !== 'Raise, Summoner' && card !== 'Rank Raise, elite Summoner') return;
    const quiet = item.flags & FLAG.reduceMotion || sink.flashing === 'off' || sink.flashing === 'reduced';
    t = quiet ? .8 : (now - stateSince)/(until - stateSince);
  }
  const coal = 'fx-cinder/cinder';
  if (!frameInfo(coal)) return;
  const shoulder = standing || (lit && !key.endsWith('_strike') && !key.endsWith('_tell'));
  const u = ((shoulder ? 165/188 : pole ? 149/188 : 72/155) - .5)*w;
  const v = ((shoulder ? 29 : 40)/192 - 1)*h;
  const k = bend && bend.to !== bend.from ? Math.max(0, Math.min(1, (v-bend.from)/(bend.to-bend.from))) : 0;
  const cx = x + u*Math.cos(rot) - v*Math.sin(rot) + k*(bend?.dx ?? 0);
  const cy = y + u*Math.sin(rot) + v*Math.cos(rot) + k*(bend?.dy ?? 0);
  // The packed coal's head is on its right. Seat it in the cage with
  // the tail upright, distinct from the three spreading wind-up sparks.
  if (lit) {
    sink.picture(coal, cx, cy, .34*h, .115*h, rot + Math.PI/2, 0xffffff, 1, .84, .5);
    return;
  }
  for (const side of [-1, 0, 1]) {
    const a = rot + side * (pole ? .42 : .72) - Math.PI/2;
    const length = h * (.06 + .12*t) * (side ? .75 : 1);
    sink.picture(coal, cx + .52*length*Math.cos(a), cy + .52*length*Math.sin(a),
      length, length*.32, a, 0xffffff, 1, .5, .5);
  }
}

/** Both tiers keep the same packed tell canvases and foot anchors. */
export function rangedLA6(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number): void {
  if (item.state !== 'tell' || item.deadAt !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const bolt = item.look === 'enemy_la6_cinder_acolyte' && item.card === 'Single Bolt, Skirmisher';
  const fuse = item.look === 'enemy_la6_magma_imp' && item.card === 'Lit Fuse, Sapper';
  // EN20-5 keeps the boiler lip at (73,37) when the arms close over the belly.
  const standingFuse = fuse && key === 'field-la6/' + item.look;
  if (!standingFuse && ((!bolt && !fuse) || !key.endsWith('/' + item.look + '_tell'))) return;
  const from = item.stateSince, until = item.until, now = sink.now ?? from;
  if (from === undefined || until === undefined || now === undefined || now < from || now >= until) return;
  const t = (now - from)/(until - from);
  const quiet = !!(item.flags & FLAG.reduceMotion) || sink.flashing === 'off' || sink.flashing === 'reduced';
  const sx = w/(bolt ? 175 : 178), sy = h/192, unit = Math.min(Math.abs(sx), sy);
  const c = Math.cos(rot), s = Math.sin(rot);
  const u = (bolt ? 140 : 73)*sx - w/2, v = ((bolt ? 47 : 37) - 192)*sy;
  const cx = x + u*c - v*s, cy = y + u*s + v*c;
  if (bolt) {
    // The raised palm holds the only warning. Keep the cage's outer spines
    // exposed and let the core stretch down the locked world bearing.
    const a = item.angle, r = (quiet ? 11 : 6 + 6*t)*unit;
    const dx = Math.cos(a)*r, dy = Math.sin(a)*r;
    sink.add('disc', cx, cy, r, r, 0, ink, 1);
    sink.add('disc', cx, cy, .81*r, .81*r, 0, 0xcd2449, 1);
    sink.add('disc', cx + .16*dx, cy + .16*dy, .54*r, .39*r, a, 0xff7080, 1);
    sink.add('diamond', cx + .49*dx, cy + .49*dy, 2.3*r, .47*r, a, 0xffedd5, 1);
    return;
  }

  // A pressure jet at the boiler lip, inside the cut's smoke plume.
  // No flight or flash in quiet mode, and no fuse on a fallen Imp.
  const tilt = rot - Math.sign(w)*.21;
  const pressure = quiet ? .8 : t;
  sink.add('disc', cx, cy, 13*unit, 5*unit, tilt, ink, 1);
  sink.add('disc', cx, cy, 10*unit, 3.2*unit, tilt, 0xe64d10, 1);
  sink.add('disc', cx, cy, (3 + 6*pressure)*unit, 2*unit, tilt, 0xffeb91, 1);
  for (let i = -1; i <= 1; i++) {
    const age = quiet ? .55 : (t*2 + (i + 1)/3) % 1;
    const high = (6 + age*(10 + 13*pressure))*unit;
    const a = tilt + Math.sign(w)*i*.48;
    const px = cx + high*Math.sin(a), py = cy - high*Math.cos(a);
    const len = (8 + 10*pressure)*(1 - .45*age)*unit;
    sink.add('diamond', px, py, len, 6*unit, a - Math.PI/2, ink, 1);
    sink.add('diamond', px, py, .76*len, 3.6*unit, a - Math.PI/2, i ? 0xff9926 : 0xffefac, 1);
  }
}
