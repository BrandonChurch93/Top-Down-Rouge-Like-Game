import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { kitCardNumber, kitNumber, settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const gap = settingNumber('marksman.burst.gap_s');
const releases = Array.from({ length: kitNumber('M2', 'Tell', 'count') }, (_, i) => ticksOf(i * gap));
const flight = ticksOf(kitCardNumber('M2', 'Strike', 'time_s'));
const ease = (v: number): number => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};

// Only the lock the rider can already see gets a wisp. The real shot
// painter owns the arrow once the string lets go.
export function nockLure(item: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number, alpha: number, bend?: PictureBend): void {
  const rearm = item.state === 'strike' && item.lureNocked;
  const fan = item.courtierFan;
  if ((!fan && (item.card !== 'M2' || item.run === undefined)) || (item.state !== 'tell' && !rearm) ||
      !key.endsWith(rearm ? '/enemy_la7_lantern_courtier_strike' : '/enemy_la7_lantern_courtier_tell') ||
      item.flags & (FLAG.open | FLAG.stunned)) return;
  // The grip drops as she flicks the bow in the 193 × 320 release cut.
  const u = ((rearm ? 141 : 152) / 193 - .5) * w, v = ((rearm ? 171 : 164) / 320 - 1) * h;
  const weight = bend && bend.to !== bend.from ? Math.max(0, Math.min(1, (v - bend.from) / (bend.to - bend.from))) : 0;
  const gx = x + u * Math.cos(rot) - v * Math.sin(rot) + (bend?.dx ?? 0) * weight;
  const gy = y + u * Math.sin(rot) + v * Math.cos(rot) + (bend?.dy ?? 0) * weight;
  if (fan) {
    // Keep the wisp heads separated at the fan's closest spacing (10 degrees).
    // They stay on the bow, never on the floor where the live arrows travel.
    for (const angle of fan) {
      const dx = h * Math.cos(angle), dy = h * Math.sin(angle);
      sink.add('box', gx + .14 * dx, gy + .14 * dy, .28 * h, .023 * h, angle, 0x271727, alpha);
      sink.add('box', gx + .14 * dx, gy + .14 * dy, .28 * h, .009 * h, angle, 0xffe3ab, alpha);
      const tx = gx + .29 * dx, ty = gy + .29 * dy;
      sink.add('diamond', tx, ty, .084 * h, .049 * h, angle, 0x47222b, alpha);
      sink.add('diamond', tx, ty, .064 * h, .037 * h, angle, 0xffb339, alpha);
      sink.add('diamond', tx, ty, .038 * h, .019 * h, angle, 0xffffd6, alpha);
    }
    return;
  }
  // Only the grip follows the mirrored cut. The tip points down the
  // locked first chord, even when the rider crosses behind her.
  const angle = item.angle;
  const dx = h * Math.cos(angle), dy = h * Math.sin(angle);
  // Bring the wisp to the first chord on the last nocked frame. The
  // flight painter takes over there; never advance into the lane early.
  const start = rearm ? item.stateSince : item.until;
  const release = (start ?? 0) + releases[item.run!]!;
  const pass = start === undefined || sink.now === undefined || item.flags & FLAG.reduceMotion
    ? 0 : ease(1 - (release - 1 - sink.now) / 5);
  const tx = gx + .16 * dx + (item.x2 - gx - .16 * dx) * pass;
  const ty = gy + .16 * dy + (item.y2 - gy - .16 * dy) * pass;
  sink.add('box', tx - .18 * dx, ty - .18 * dy, .36 * h, .033 * h, angle, 0x271727, alpha);
  sink.add('box', tx - .18 * dx, ty - .18 * dy, .36 * h, .015 * h, angle, 0xffe3ab, alpha);
  sink.add('diamond', tx, ty, .115 * h, .077 * h, angle, 0x47222b, alpha);
  sink.add('diamond', tx, ty, .097 * h, .06 * h, angle, 0xffb339, alpha);
  sink.add('diamond', tx, ty, .06 * h, .034 * h, angle, 0xffffd6, alpha);
}

export function bossBendLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const card = item.card;
  if (!card || item.form !== 'boss' || item.deadAt !== undefined || item.pale !== undefined ||
      item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.reduceMotion) ||
      item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const t = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (t < 0 || t >= span) return;
  const tell = item.state === 'tell', call = card === 'W1' && item.state === 'recovery';
  if (!tell && !call && item.state !== 'strike') return;
  const body = card[0] === 'B' ? 'briar_boggart' : card[0] === 'M' ? 'lantern_courtier' : 'hollow_herald';
  const base = (key.startsWith('field-la7-dread/') ? 'field-la7-dread/' : 'field-la7/') + 'enemy_la7_' + body;
  if (call ? key !== base && key !== base + '_strike' : key !== base + (tell ? '_tell' : '_strike')) return;

  const p = t / span, load = ease(p / .68), release = 1 - ease(p);
  const face = Math.sign(w), aim = Math.cos(item.angle - rot) * face;
  // Local row bands run from the fixed lower body to the moving landmark.
  const bend = (from: number, to: number, x: number, y: number): PictureBend => {
    const u = x * h * face, v = y * h;
    return { from: -from * h, to: -to * h,
      dx: u * Math.cos(rot) - v * Math.sin(rot), dy: u * Math.sin(rot) + v * Math.cos(rot) };
  };
  switch (card) {
    // Raised fists on the tell; planted knuckles on the impact cut.
    case 'B1':
    case 'B4': {
      // Each Twin lane gets a fresh tell clock and its own locked bearing.
      const twin = card === 'B4';
      if (tell) {
        // The standing stone can stop the first charge without a stun.
        // Only the next committed lane gets the wide turn. The chain hangs
        // from the high fist on the right of the Dread tell cut (320 × 304).
        if (twin && item.run === 1 && key.startsWith('field-la7-dread/')) {
          const turn = ease((p - .08) / .62);
          const sweep = Math.sin(turn * 2 * Math.PI);
          const lift = Math.sin(turn * Math.PI) ** 2;
          const points = [];
          for (const v of [0, .12, .4, .68, 1]) {
            for (const u of [0, .52, .71, .85, 1]) {
              const chain = ease((u - .52) / .19) * ease((v - .12) / .56);
              points.push({ u, v, du: chain * (.1 * sweep + .12 * lift), dv: -.19 * chain * lift });
            }
          }
          return { ...bend(.18, .76, -.14 * aim * load - .075 * sweep,
            .18 * ease(p / .34) - .13 * lift), pins: { columns: 5, points } };
        }
        const wind = twin ? Math.sin(2 * Math.PI * load) : 0;
        return bend(.18, .76, .115 * wind - .12 * aim * load,
          .18 * ease(p / .34) - (twin ? .105 * Math.sin(Math.PI * load) : 0));
      }
      const bound = Math.sin(Math.PI * p * (twin ? 3 : 2)) ** 2;
      return bend(.15, .59, (.145 - .076 * bound) * aim, .052 - .12 * bound);
    }
    case 'B2':
      return tell ? bend(.22, .84, -.13 * load, .07 * Math.sin(Math.PI * load) - .14 * load)
        : bend(.15, .55, .12 * aim * release, .135 * release);
    case 'B3':
      return tell ? bend(.12, .74, .042 * load, -.19 * load)
        : bend(.1, .58, -.048 * release, .17 * (1 - ease(p / .42)));

    // Bow hand at half height, mask and upper limb above it.
    case 'M1':
      return tell ? bend(.24, .59, -.104 * load, .065 * Math.sin(Math.PI * load) - .055 * load)
        : bend(.23, .53, .122 * release, -.042 * release);
    case 'M2': {
      // A straight fallback still flicks but has no lateral curl. Between
      // flights the bow can turn to the next lock before its release.
      let n = item.run ?? 0;
      if (item.run === undefined) while (n + 1 < releases.length && t >= releases[n + 1]!) n++;
      const side = item.run === undefined ? (n % 2 ? -1 : 1) : item.arc;
      const age = t - releases[n]!;
      const flick = 1 - ease(age / flight);
      const shoulder = age < 0 ? bend(.38, .76, -.065, 0)
        : tell ? bend(.47, .81, -.07 * load + side * .065 * (1 - flick), -.035 * load)
        : bend(.38, .76, -.065 + .174 * flick, side * (.09 * flick - .028));
      if (!side) return shoulder;
      // Pivot the silver birch on the glove, not the entire veil. Both
      // 193 × 320 cuts share the Dread bow's landmarks. Undo the mirror
      // for the turn: left of the locked curve stays left on either face.
      const hand = tell ? 152 : 141, wrist = tell ? 164 : 171;
      const tip = tell ? 184 : 180, top = tell ? 70 : 58;
      const turn = -face * side * (tell || age < 0 ? .18 : .18 * flick);
      const c = Math.cos(turn), s = Math.sin(turn);
      const points = [];
      for (const y of [0, top, 118, wrist, 200, 235, 320]) {
        for (const x of [0, 130, hand, tip, 193]) {
          const weight = ease((x - 130) / (tip - 130)) * ease((235 - y) / 35);
          const u = x - hand, v = y - wrist;
          points.push({ u: x / 193, v: y / 320,
            du: weight * ((c - 1) * u - s * v) / 193, dv: weight * (s * u + (c - 1) * v) / 320 });
        }
      }
      return { ...shoulder, pins: { columns: 5, points } };
    }
    case 'M3':
      // The arch owns the disappearance and exit; only dip to the moss.
      return tell ? bend(.17, .58, .105 * Math.sin(Math.PI * load) - .066 * load,
        .146 * Math.sin(Math.PI * load)) : undefined;
    case 'M4':
      return tell ? bend(.18, .68, -.154 * ease((p - .22) / .5), -.104 * ease(p / .33))
        : bend(.2, .69, -.142 * release, -.09 * release + .062 * Math.sin(Math.PI * p));

    // Keep the Herald's stilt tips and crossing gap outside every bend.
    case 'W1':
      // Guards enter on recovery tick zero; there is no strike interval.
      return tell ? bend(.41, .75, .068 * load, .085 * Math.sin(Math.PI * load) - .064 * load)
        : bend(.41, .75, .104 * release, -.082 * release + .049 * Math.sin(Math.PI * p));
    case 'W2':
      return tell ? bend(.39, .77, -.115 * load, -.122 * load)
        : bend(.39, .77, -.088 * release, -.078 * release);
    case 'W3':
      return tell ? bend(.37, .82, -.172 * load, .084 * load)
        : bend(.38, .81, .17 - .26 * ease(p), .09 * p);
    case 'W4': {
      const point = ease((p - .22) / .25);
      const pulses = .016 * Math.sin(12 * Math.PI * Math.max(0, (p - .47) / .53));
      return tell ? bend(.46, .89, -.061 * load + .184 * point,
        -.118 * ease(p / .22) + .156 * point + pulses)
        : bend(.45, .86, .138 * (1 - ease(p / .36)), .061 * release);
    }
  }
}
