import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { frameInfo } from '../sheets/pack';

const forge = 'enemy_la6_twin_forge_wardens';
const pulse = ticksOf(.20); // LA6 card: the breath in the held opening.

/** EN26-3: exhaust from the lowered visor, not the Cannon's idle chimney.
 * Crossfire can leave the other Warden firing throughout this opening. */
export function forgeBreath(item: WorldItem, sink: WorldSink, x: number, y: number,
  w: number, h: number, rot: number, alpha: number, bend?: PictureBend): void {
  const puff = 'fx-steel/puff-2';
  const frame = frameInfo(puff);
  if (!frame) return;
  // Both tiers share the visor anchors on their 320 × 247 opening cuts.
  const hammer = item.form === 'part';
  const u = ((hammer ? 216 : 210) / 320 - .5) * w;
  const v = ((hammer ? 111 : 109) / 247 - 1) * h;
  const k = bend && bend.from !== bend.to ? Math.max(0, Math.min(1, (v - bend.from) / (bend.to - bend.from))) : 0;
  const c = Math.cos(rot), s = Math.sin(rot);
  const px = x + c*u - s*v + k*(bend?.dx ?? 0);
  const py = y + s*u + c*v + k*(bend?.dy ?? 0);
  const now = sink.now ?? 0;
  const beat = item.flags & FLAG.reduceMotion ? .4 : Math.max(0, now - (item.stateSince ?? now)) / pulse;
  // Roll back above the helm: the mounted rider can cover the entire
  // front of the visor while striking. Keep the exhaust on this body.
  for (const offset of [2, 1, 0]) {
    const t = ((beat + offset) % 3) / 3;
    const width = (.22 + .36*t) * h;
    sink.picture(puff, px + w*(.045 - .28*t*t), py - h*(.035 + .68*t),
      width, width*frame.h/frame.w, Math.sign(w)*(.3 + .8*t),
      0x241c20, alpha*(1 - t*t*t), .5, .5);
  }
}

// Follow the lower lip of the near pauldron on both 297 × 320 open cuts.
// Leave the Dread grate clear. The plates stay attached as the joint settles.
const lip = [[31, 139], [47, 132], [63, 142], [78, 138], [92, 150], [111, 132]] as const;
export function crackedShoulder(item: WorldItem, sink: WorldSink, x: number, y: number,
  w: number, h: number, rot: number, bend?: PictureBend): void {
  if (sink.now === undefined || item.stateSince === undefined || item.until === undefined) return;
  const t = (sink.now - item.stateSince) / (item.until - item.stateSince);
  if (!(t >= 0 && t < 1)) return;
  const still = item.flags & FLAG.reduceMotion;
  const gap = still ? 1 : 1 - .8 * ease((t - .8) / .2);
  const c = Math.cos(rot), s = Math.sin(rot);
  const ox = x + (bend?.dx ?? 0), oy = y + (bend?.dy ?? 0);
  for (let i = 1; i < lip.length; i++) {
    const [a, b] = lip[i-1]!, [u, v] = lip[i]!;
    const dx = ((a + u) / 594 - .5) * w, dy = ((b + v) / 640 - 1) * h;
    const px = ox + c*dx - s*dy, py = oy + s*dx + c*dy;
    const du = (u-a)*w/297, dv = (v-b)*h/320;
    const angle = rot + Math.atan2(dv, du), length = Math.hypot(du, dv);
    sink.add('box', px, py, length + .018*h, .052*h*gap, angle, 0x1c1110, 1);
    sink.add('box', px, py, length + .006*h, .021*h*gap, angle, 0xffc261, 1);
    if (still || t >= .24) continue;
    const p = 1 - (1 - t/.24) ** 2;
    const ex = px + (.5 - i*.035)*w*(1-p), ey = py + h*(.52 - .06*(i%3))*(1-p);
    sink.add('diamond', ex, ey, .044*h, .073*h, angle, 0x301815, 1-p);
    sink.add('diamond', ex, ey, .028*h, .052*h, angle, 0xff9e2c, 1-p);
  }
}

function ease(t: number): number {
  const p = Math.min(1, Math.max(0, t));
  return p*p*(3 - 2*p);
}

export function vulnerableLA6(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { look, form, flags, stateSince, until, state } = item;
  const hammer = look === forge && form === 'part';
  if (item.kind !== 'enemy' || (!hammer && form !== 'boss') || !(flags & FLAG.open) ||
      flags & (FLAG.stunned | FLAG.reduceMotion | FLAG.down | FLAG.leaving | FLAG.untargetable) ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour ||
      state === 'dying' || state === 'break' || item.pose === 'air') return;
  const role = look === forge ? (hammer ? '_hammer' : '_cannon') : '';
  if (key !== (item.picture === 2 ? 'field-la6-dread/' : 'field-la6/') + look + role + '_open') return;

  // forgePose supplies the struck body's own two ticks, even when Hammer
  // staggers across an uninterrupted Cannon tell. Never time from the hit flash.
  const now = sink.now;
  if (now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  const age = now - stateSince, span = until - stateSince;
  const fall = 1 - ease(age / Math.min(pulse, span/4));
  const rise = ease(1 - (until - now) / Math.min(2*pulse, span/3));
  const held = 1 - fall - rise;
  const pant = Math.sin(Math.PI * 2 * age / pulse);
  const heave = Math.sin(Math.PI * age / (2*pulse));

  // The cut itself is the low point. Fall into it, breathe, then draw
  // upright in the last two beats without ever shifting a planted foot.
  function bend(from: number, to: number, side: number, down: number): PictureBend {
    const u = side*w, v = down*h, c = Math.cos(rot), s = Math.sin(rot);
    return { from: -from*h, to: -to*h, dx: c*u - s*v, dy: s*u + c*v };
  }
  switch (look) {
    case 'enemy_la6_ember_wyrm': {
      // The vent knocks the hovering body straight down, without a dive's forward brake.
      if (state === 'slabStagger') return bend(.15, .79, .045*rise,
        -.18*fall + .042*pant*held - .31*rise);
      // S1 clears its card on impact. Only the open perch brakes on
      // the wing knuckles and gathers for lift; a slab vent is not a dive.
      if (state !== 'perch') return;
      const plant = ease(age / (pulse * .45)) * fall;
      return bend(.15, .79, .08*fall - .06*plant + .045*rise,
        -.18*fall + .24*plant + .042*pant*held - .31*rise);
    }
    case 'enemy_la6_basalt_behemoth': // Set the shoulder against the column.
      return bend(.19, .57, -.055*fall - .036*rise, -.12*fall + .023*heave*held - .105*rise);
    case 'enemy_la6_ruin_arbalester': // Wipe the visor above the lowered stock.
      return bend(.43, .76, -.064*fall + .028*heave*held + .042*rise, -.07*fall + .017*pant*held - .098*rise);
    case forge:
      if (state !== 'opening') return;
      // Leave the hammer head or the cannon mouths resting on the tiles.
      return hammer
        ? bend(.24, .58, -.07*fall - .05*rise, -.096*fall + .02*pant*held - .12*rise)
        : bend(.29, .66, -.082*fall + .012*pant*held - .068*rise, -.063*fall + .024*heave*held - .09*rise);
    case 'enemy_la6_marshal_of_ruin': {
      // Empty the Banner only: hoist slowly and drive the dead shaft
      // down twice before fanning it. Keep the kneeling leg planted.
      const banner = item.emptyBanner;
      const beat = age / pulse - 1;
      if (banner && 'smoke' in banner && banner.smoke && beat >= 0 && beat < 2) {
        const t = beat % 1;
        const lift = ease(t / .65) - ease((t - .65) / .35);
        return bend(.22, .68, -.054*lift, -.12*lift);
      }
      return bend(.26, .55, -.052*fall + .018*pant*held - .038*rise, -.106*fall + .019*heave*held - .09*rise);
    }
    case 'enemy_la6_ashen_tithe_rider': // Skid back in the saddle; gather the reins.
      return bend(.32, .7, .105*fall + .015*pant*held + .068*rise, -.04*fall + .02*pant*held - .077*rise);
  }
}
