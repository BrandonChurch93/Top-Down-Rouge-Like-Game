import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { cueNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const riseTicks = ticksOf(.3);
const breathTicks = ticksOf(.64);

// The last crushed bud can precede the next rest by a whole attack.
// Shed the bud's ochre and bone flecks DOWN the standing bonnet until
// the earned sit. Only the seated cut exhales upwards with each breath.
export function duchessSpores(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, h: number, rot: number, bend?: PictureBend): void {
  const now = sink.now;
  if (now === undefined || item.flags & (FLAG.stunned | FLAG.untargetable)) return;
  const sitting = item.state === 'beat' && !!(item.flags & FLAG.open) && key.endsWith('_open');
  if (!sitting && !item.wiltOwed) return;
  const age = sitting ? now - (item.stateSince ?? now) : now;
  const still = item.flags & FLAG.reduceMotion;
  const c = Math.cos(rot), s = Math.sin(rot);
  const top = sitting ? .62 : .87;
  const cx = x + h * top * s + (bend?.dx ?? 0);
  const cy = y - h * top * c + (bend?.dy ?? 0);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const time = still ? .32 : age / breathTicks;
      const p = (time + (sitting ? 0 : i / 5 + (side > 0 ? .13 : 0))) % 1;
      const drift = Math.sin(i * 4 + side);
      const u = side * h * (sitting ? .10 + .055 * drift + .18 * p : .21 + .1 * p + .044 * drift);
      const v = h * (sitting ? -.14 - .19 * p + .021 * i : .32 * p);
      const a = 1 - p * p;
      const r = h * (.032 - .004 * i) * (sitting ? 1.34 : 1);
      const px = cx + c * u - s * v, py = cy + s * u + c * v;
      sink.add('disc', px, py, r, r, 0, 0x221921, a);
      sink.add('disc', px, py, .74 * r, .74 * r, 0, i ? 0xffe2a0 : 0xdea340, a);
    }
  }
}
const fanKey = cueNumber('B317', 'lostInTheDustKey');
const eyesKey = cueNumber('B319', 'lostInTheDustKey');

// The final search turn lights the hindwing spots, not the skull or the
// cloud. Track both rows of the landed cut through the turn and hit bend.
export function mothSearchEyes(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number, bend?: PictureBend): void {
  if (item.state !== 'beat' || !(item.flags & FLAG.open) || !key.endsWith('_open') ||
      item.stateSince === undefined || item.until === undefined || sink.now === undefined ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned) || sink.flashing === 'off') return;
  const phase = (sink.now - item.stateSince) * fanKey / (item.until - item.stateSince) - (eyesKey - 1);
  if (!(phase > 0 && phase < 1)) return;
  const light = Math.sin(Math.PI * phase) * (sink.flashing === 'reduced' ? .35 : 1);
  // Keep the Dread pupil clear by catching the light on the iris.
  const offset = key.startsWith('field-la7-dread/') ? -10 : 0;
  for (const [u, v] of [[95, 114], [156, 206]] as const) {
    const a = ((u + offset) / 320 - .5) * w, b = (v / 232 - 1) * h;
    const share = bend && bend.from !== bend.to ? Math.max(0, Math.min(1, (b - bend.from) / (bend.to - bend.from))) : 0;
    const cx = x + a * Math.cos(rot) - b * Math.sin(rot) + (bend?.dx ?? 0) * share;
    const cy = y + a * Math.sin(rot) + b * Math.cos(rot) + (bend?.dy ?? 0) * share;
    sink.add('disc', cx, cy, .066 * h, .053 * h, rot, 0xffbf42, .48 * light);
    sink.add('disc', cx, cy, .029 * h, .026 * h, rot, 0xfff6c2, light);
  }
}

function ease(t: number): number {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
}

export function vulnerableLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.form !== 'boss' || !(item.flags & FLAG.open) ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      item.deadAt !== undefined || item.heldSince !== undefined || item.pale !== undefined || item.glamour ||
      item.pose === 'air' || item.pose === 'out' || item.pose === 'under' || item.card ||
      item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const dread = key === 'field-la7-dread/' + item.look + '_open';
  if (!dread && key !== 'field-la7/' + item.look + '_open') return;
  const t = sink.now - item.stateSince, left = item.until - sink.now;
  if (t < 0 || left <= 0) return;

  // The role shifts both endpoints during Freeze. Use only this act's
  // age and time left, never elapsed screen time or the previous act.
  const fall = ease(t / ticksOf(.24));
  const breath = Math.sin(t * 2 * Math.PI / breathTicks);
  const rise = ease(1 - left / Math.min(riseTicks, (t + left) / 3));
  const hold = 1 - rise;
  let from: number, to: number, x: number, y: number;
  switch (item.look) {
    case 'enemy_la7_deaths_head_moth': {
      // Lost in the Dust only. The legs stay on the cloud lip while the
      // head sweeps both ways, then the wings lift into the clearing beat.
      if (item.state !== 'beat') return;
      const k = t * fanKey / (t + left);
      const turn = ease(k - (eyesKey - 2)), last = k - (fanKey - 1);
      const fan = ease(last);
      // B317: three strokes before the Swoop takes the body off screen.
      // The high forewing tip is .73 of the landed cut above the feet.
      const beat = last > 0 ? Math.sin(3 * Math.PI * last) ** 2 : 0;
      from = .24 + .24 * fan; to = .63 + .12 * fan;
      x = (-.102 * fall + .204 * turn) * (1 - fan) - .083 * fan;
      y = .104 * (1 - fall) + .036 * Math.sin(Math.PI * k) - .128 * fan + .133 * beat;
      break;
    }
    case 'enemy_la7_briar_boggart': {
      from = dread ? .34 : .28; to = .65;
      // Plain goes straight into the haul, still open. Dread closes
      // before Twin Charge even if its art fell back to the plain cut.
      if (item.state === 'tantrum') {
        const hammer = Math.sin(2 * Math.PI * t / (t + left)) ** 4;
        x = -.055 * (1 - fall) + .073 * hammer;
        y = -.073 * (1 - fall) + .123 * hammer + .016 * breath - (item.picture === 2 ? .116 * rise : 0);
      } else if (item.state === 'opening') {
        x = -.046 * breath * hold - .082 * rise;
        y = (.029 * fall + .043 * breath) * hold - .115 * rise;
      } else return;
      break;
    }
    case 'enemy_la7_lantern_courtier':
      if (item.state !== 'beat') return;
      // Catch the slipping mask, then lift it clear of the kneeling gown.
      from = .32; to = .64;
      x = (-.105 + .158 * fall + .017 * breath) * hold - .048 * rise;
      y = (.083 * fall + .018 * breath) * hold - .101 * rise;
      break;
    case 'enemy_la7_spore_duchess':
      if (item.state !== 'beat') return;
      // Fold the bell tiers below the drooping cap without lifting the rim.
      from = .09; to = dread ? .34 : .42;
      x = (.048 * (1 - fall) + .032 * breath) * hold;
      y = (-.044 + .134 * fall + .021 * breath) * hold - .113 * rise;
      break;
    case 'enemy_la7_hollow_herald':
      if (item.state !== 'beat') return;
      // Pitch onto the standard, then push back up over the buckled knees.
      from = .2; to = .54;
      x = (.097 * fall + .014 * breath) * hold - .061 * rise;
      y = (-.045 + .163 * fall + .022 * breath) * hold - .132 * rise;
      break;
    case 'enemy_la7_hob_horse_thief':
      if (item.state !== 'shied') return;
      // Brake, tug back across the saddle, then kick forward off the pin.
      from = dread ? .33 : .27; to = .69;
      x = (.098 - .184 * fall + .041 * breath) * hold + .121 * rise;
      y = (.065 - .082 * fall + .031 * breath) * hold - .089 * rise;
      break;
    default: return;
  }
  const u = Math.sign(w) * h * x, v = h * y;
  return { from: -from * h, to: -to * h,
    dx: u * Math.cos(rot) - v * Math.sin(rot), dy: u * Math.sin(rot) + v * Math.cos(rot) };
}
