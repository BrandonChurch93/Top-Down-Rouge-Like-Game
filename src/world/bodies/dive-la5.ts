import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { frameInfo } from '../sheets/pack';
import { FLAG } from '../sheets/words';
import { wingBeat } from './wing-clock';
import { ramBend } from './ram-field';

const dive = 'Dive, Flier';
const cut = 'enemy_la5_crag_wyvern';
const descent = ticksOf(behaviourAttackNumber(dive, 'descent_s'));
const span = ticksOf(behaviourAttackNumber(dive, 'strike_s'));

// The mount can hide the entire flier, and a hit spends the ring before
// paint. Keep the wing wash aloft until the feet actually reach the snow.
export function wyvernDrop(item: WorldItem, sink: WorldSink): void {
  if (item.card !== dive || item.state !== 'strike' || item.until === undefined || sink.now === undefined) return;
  const age = span - (item.until - sink.now);
  if (age < 0 || age >= span) return;
  const quiet = item.flags & FLAG.reduceMotion;
  for (const side of [-1, 1]) {
    if (age < descent) {
      const drop = quiet ? .5 : (age / descent) ** 2;
      sink.picture('fx-pulse/streak', item.x + side * (.77 - .21 * drop), item.y - .87 + .56 * drop,
        .52, .12, Math.PI / 2 + side * .34, 0xdaf6ff, .9, .5, .5);
    } else {
      const t = (age - descent) / (span - descent);
      const spread = quiet ? .5 : t;
      sink.picture('fx-steel/dust-1', item.x + side * (.53 + .18 * spread), item.y,
        side * .65, .26 - .1 * spread, -.1 * side, 0x76ceff, 1 - t * t, .5, .5);
      sink.picture('body-ice/chunk', item.x + side * (.64 + .19 * spread), item.y - .07 - .1 * spread,
        side * .25, .185, side * (.22 + spread), 0xffffff, 1 - t * t, .5, .5);
    }
  }
}
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));

// S1/S4: the fourth wind-up key is a held launch crouch. Track the
// moving shadow but keep the feet clear until the live skim takes over.
export function matriarchDescent(item: WorldItem, sink: WorldSink, key: string, length: number): void {
  const { stateSince, until } = item;
  const now = sink.now;
  if (stateSince === undefined || until === undefined || now === undefined ||
      until <= stateSince || now >= until) return;
  const p = 1 - 4 * (until - now) / (until - stateSince);
  if (p <= 0) return;
  const tell = (item.picture === 2 ? key.replace('/', '-dread/') : key) + '_tell';
  const pose = frameInfo(tell) ? tell : key;
  const cut = frameInfo(pose);
  if (!cut) return;
  const scale = length / Math.max(cut.h, cut.w / 1.3);
  const quiet = item.flags & FLAG.reduceMotion;
  const lift = quiet ? .38 : .18 + .98 * (1 - ease(p));
  sink.picture(pose, item.x, item.y - length * lift, item.facing * cut.w * scale, cut.h * scale,
    0, 0xffffff, quiet ? 1 : ease(4*p), cut.ax, cut.ay);
}

// Lower canvas: reach, downstroke, bottom flex. Raised: sweep back,
// lift, high pause. The tail and claws follow less than the wing tips.
const orbit = [
  [.055, .30], [.015, .21], [-.075, .18],
  [-.095, .26], [-.025, .39], [.045, .38],
] as const;

/** EN19-4's 192 x 108 canvases share the boot anchor. The wings occupy the
 * top half; on the strike the jaws and tucked feet end about .27h above
 * the bottom. Bend the picture alone, never the drifting ground shadow. */
export function diveBendLA5(item: WorldItem, sink: WorldSink, key: string,
  _x: number, y: number, w: number, h: number, rot: number): PictureBend | undefined {
  // Catch the standing Ram before the shared charge pose. The far horn
  // (188,76 on 192×149) receives three quarters of the shoulder bend:
  // tuck it 24 painted pixels into the stripe, leaving the hooves fixed.
  if (key === 'field-la5/enemy_la5_glacial_ram' && item.form === 'regular' &&
      item.card === 'Ram, Telegraphed Charger' && (item.state === 'tell' || item.state === 'strike') &&
      Math.abs(Math.sin(item.angle)) > .99) {
    const ram = ramBend(item, sink, key, _x, y, w, h, rot);
    if (ram) return { ...ram, dx: ram.dx - w*32/192 };
  }
  if (item.look !== cut || item.deadAt !== undefined ||
      item.pale !== undefined || item.flags & (FLAG.stunned | FLAG.leaving)) return;
  // Once committed, the Dive clock sets touchdown, not targetability.
  if ((item.flags & FLAG.untargetable) && item.state !== 'strike') return;
  const base = (key.startsWith('field-la5-tough/') ? 'field-la5-tough/' : 'field-la5/') + cut;
  const standing = item.form === 'regular' && key === 'field-la5/' + cut;
  const plantLine = standing ? -.31 : -.29;
  const now = sink.now;
  if (now === undefined || !(h > 0)) return;

  // A start below the canvas lifts the whole silhouette while giving the
  // long wing tips more travel. At touchdown the lower rows stay planted.
  function bend(bank: number, lift: number, from: number): PictureBend {
    const shear = bank * Math.sign(w) * h;
    return { from: from*h, to: -.86*h, dx: shear*Math.cos(rot), dy: shear*Math.sin(rot) - lift*h };
  }
  // EN19-4: the standing rear claw hangs lower and the other curls
  // under the belly. Neither cut's talons reach the canvas baseline.
  function land(pose: PictureBend, plant: number): PictureBend {
    if (!plant) return pose;
    const c = Math.cos(rot), s = Math.sin(rot);
    const rear = standing ? 62 : 61, fore = standing ? 79 : 95;
    const xs = [0, 33, rear, fore, 122, 152, 192];
    const points = [0, 27, 59, 78, 108].flatMap(row => xs.map(x => {
      const foot = x === rear || x === fore;
      const toe = x === fore ? (standing ? 75 : 79) : (standing ? 83 : 78);
      const py = row === 78 && foot ? toe : row;
      const u = x/192, v = py/108;
      const spread = foot ? (x === rear ? -7 : 9) : 0;
      const weight = row <= 27 ? 0 : row === 59 ? .57 : 1;
      const reach = foot ? 1 : x === 122 ? .62 : x === 33 ? .23 : 0;
      const dx = spread*w/192;
      const floor = (item.y-y-((u-.5)*w+dx)*s)/c;
      const drop = floor/h + 1 - toe/108;
      return { u, v, du: plant*weight*spread/192, dv: plant*weight*reach*drop };
    }));
    return { ...pose, pins: { columns: xs.length, points } };
  }
  if (item.flags & FLAG.reduceMotion) {
    // The tucked strike cut floats above its anchor. Keep a fixed planted
    // pose from contact through the held recovery cut, without wing travel.
    if (item.form !== 'regular' || item.card !== dive || (!standing && key !== base + '_strike') ||
        item.until === undefined || now >= item.until) return;
    if (item.state === 'recover' || (item.state === 'strike' && item.until - now <= span - descent))
      return land(bend(0, 0, plantLine), 1);
    return;
  }
  if (item.state === undefined && !item.card && (key === base || key === base + '_stride')) {
    if (item.form !== 'regular' && item.form !== 'elite' && item.form !== 'event' && item.form !== 'helper') return;
    const { cycle, arrival } = wingBeat(item, now);
    const beat = cycle*orbit.length, i = Math.floor(beat), t = ease(beat - i);
    const a = orbit[i % orbit.length]!, b = orbit[(i + 1) % orbit.length]!;
    const turn = ease(arrival*1.6), settle = ease((arrival - .625)/.375);
    const bank = (-.23 + .38*turn)*(1-settle) + (a[0] + (b[0]-a[0])*t)*settle;
    const lift = a[1] + (b[1]-a[1])*t + .065*turn*(1-settle);
    // Near spar at row 16 on the downstroke and row 5 on the high cut.
    const low = key.endsWith('_stride');
    return { ...bend(bank, lift, low ? .62 : .46), to: ((low ? 16 : 5)/108 - 1)*h };
  }
  // Rookery Call brings Crag Wyverns; the ambush roster does not.
  if (item.form !== 'regular' && !(item.form === 'helper' && 'fieldRecruit' in item && item.fieldRecruit === true)) return;
  const end = item.until, start = item.stateSince;
  if (item.card !== dive || end === undefined || start === undefined || now < start || now >= end) return;
  // A hold extends until but not since. Count back from that shifted end,
  // exactly as the flier shifts its touchdown when the flight is held.
  if (item.state === 'tell' && (standing || key === base + '_tell')) {
    const p = clamp(1 - (end - now) / ticksOf(behaviourAttackNumber(dive, 'tell_s')));
    const stall = ease(p*3), bank = ease(p*3 - 1);
    const toward = Math.cos(item.angle) * Math.sign(w);
    return bend(-.05*stall + .17*bank*toward, .29 + .29*stall - .15*bank, .42 + .6*bank);
  }
  if (item.state === 'strike' && (standing || key === base + '_strike')) {
    const age = Math.max(0, span - (end - now));
    if (age < descent) {
      const drop = (age / descent) ** 2;
      return land(bend(.12 + .075*drop, .43*(1-drop), 1.02), ease(2*age/descent-1));
    }
    const sweep = ease((age - descent) / (span - descent));
    return land(bend(.09 - .17*sweep, -.16 + .06*sweep, plantLine), 1);
  }
  // The field holds the strike cut briefly even for an interrupted dive.
  // Recovery means no more descent, whether or not the disk ever went live.
  if (item.state === 'recover' && (key === base || key === base + '_strike')) {
    const p = clamp(1 - (end - now) / ticksOf(behaviourAttackNumber(dive, 'recovery_s')));
    const spread = ease(3*p - 1), launch = ease(3*p - 2);
    const rise = bend(-.08*(1-launch), -.10 + .20*spread + .19*launch, plantLine + .85*launch);
    return standing || key !== base ? land(rise, 1-ease(6*p)) : rise;
  }
  return;
}
