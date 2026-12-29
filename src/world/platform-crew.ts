import type { WorldItem, WorldSink } from '../contracts/world';
import { settingNumber } from '../data/settings';
import type { BossFight } from '../sim/contract/index';
import { frameInfo } from './sheets/pack';

export type CrewPose = 'watch' | 'tell' | 'strike' | 'exposed' | 'spent' | 'silent';

// LA5 131–137: two reserved seats, not two damageable helpers. The
// Warlord's pose says "beat" for the whole interlude, even a skipped one.
export function platformPose(fight: BossFight): CrewPose | undefined {
  const crew = fight.own['warlord.la5'];
  const role = fight.own['warlord'];
  if (!crew || typeof crew !== 'object' || Array.isArray(crew) ||
      !role || typeof role !== 'object' || Array.isArray(role) || fight.stage === 'dead') return;
  const beat = role['inter'];
  if (crew['silenced']) return 'silent';
  if (role['phase'] !== 'beat' || !beat || typeof beat !== 'object' || Array.isArray(beat)) return 'watch';
  // The sim clears silenced when it starts this empty beat.
  if (beat['name'] === 'Platform Crew, silent') return 'silent';
  if (beat['name'] !== 'Platform Crew') return 'watch';
  const part = beat['part'];
  if (part === 'tell' || part === 'strike') return part;
  if (part === 'recovery') return crew['rattled'] === role['loop'] ? 'spent' : 'exposed';
  return 'watch';
}

const JAVELIN = 'field-la5/enemy_la5_rime_javelineer';

// The blind side during aim isn't the whole counter. In recovery the
// harness can be rattled from anywhere except the forward quarter.
// Keep these short frost-blue studs on the body, not across the lanes.
export function paintCrewFlank(item: WorldItem, sink: WorldSink, alpha: number): void {
  const exposed = item.platformCrew === 'exposed';
  if (!exposed && item.platformCrew !== 'tell') return;
  const arc = exposed ? 1.5 * Math.PI : (360 - settingNumber('mammoth.crew_arc_deg')) * Math.PI / 180;
  const count = exposed ? 13 : 7;
  const radius = item.size * 1.28;
  for (let i = 0; i < count; i++) {
    const a = item.angle + Math.PI + arc * ((i + .5) / count - .5);
    const x = item.x + radius * Math.cos(a), y = item.y + radius * Math.sin(a);
    const length = radius * arc / count * .68;
    sink.add('box', x, y, .115, length + .045, a, 0x192839, alpha);
    sink.add('box', x, y, .065, length, a, exposed ? 0xffedab : 0x83d5ff, alpha);
  }
}

/** After the Mammoth body. Seat coordinates in its 320×247 packed cuts,
 * on the upper lip of the slatted rail. The same rail carries Dread. */
export function paintPlatformCrew(item: WorldItem & { readonly platformCrew?: CrewPose | undefined },
  sink: WorldSink, key: string, x: number, y: number, w: number, h: number, rot: number, alpha: number): void {
  const pose = item.platformCrew;
  if (!pose || item.look !== 'enemy_la5_mammoth_bull' || item.form !== 'boss' ||
      item.deadAt !== undefined || item.state === 'dying' || key.endsWith('_fall') || !(alpha > 0)) return;
  const watch = pose === 'watch';
  const aiming = pose === 'tell';
  const exposed = pose === 'exposed';
  const duck = pose === 'silent' || pose === 'spent';
  // The follow-through cut has empty hands. Never put a spear back into
  // the silenced crew's grip or substitute the owner's art for a missing cut.
  const frame = watch ? JAVELIN : JAVELIN + (aiming ? '_tell' : '_strike');
  if (!frameInfo(frame)) return;
  if (item.size > 0) paintCrewFlank(item, sink, alpha);
  const open = key.endsWith('_open');
  const strike = key.endsWith('_strike');
  const side = Math.sign(w);
  const cos = Math.cos(rot), sin = Math.sin(rot);
  // Stand to cast. At watch height both shafts merge into the pennants;
  // keep the waist on the rail and leave only heads up on a missed beat.
  const casting = aiming || pose === 'strike';
  const size = Math.abs(w) * (duck ? .208 : casting ? .37 : .245);
  const lean = exposed ? .62 : pose === 'strike' ? .32 : 0;
  for (let i = 0; i < 2; i++) {
    // On crossing lines the forward thrower's shoulder hid the rear
    // spearhead. Stand on opposite ends of the stepped rail and show
    // more of the higher thrower above it until both shafts leave.
    const crop = duck ? .36 : watch ? .43 : casting ? .62 + .14*i : .53;
    const u = casting ? 75 + 68*i : open ? 109 + 44*i : 86 + 43*i;
    const v = casting ? 65 - 25*i : open ? 66 + 2*i : strike ? 68 + 4*i : 65 - 14*i;
    const dx = (u / 320 - .5) * w, dy = (v / 247 - 1) * h;
    // The lower seat is on the +90° rail facing right, the -90° rail
    // facing left. The two throws can straddle vertical even with a fixed Bull.
    const bearing = item.platformLines?.[side > 0 ? 1 - i : i];
    const facing = bearing === undefined ? side : Math.cos(bearing) < 0 ? -1 : 1;
    // The tell shaft is horizontal in the cut. Cancel the Bull's roll so
    // shallow crossing lines don't both point downhill. Limit steep throws
    // before the shoulder pivot would tip the crew out of the seat.
    const pitch = bearing === undefined ? 0 : Math.sin(bearing);
    const turn = aiming && bearing !== undefined
      ? Math.max(-.54, Math.min(.54, facing * Math.asin(pitch)))
      : rot + facing * (lean + .48 * pitch);
    sink.picture(frame, x + dx*cos - dy*sin, y + dx*sin + dy*cos,
      facing * size, size, turn, 0xffffff, alpha, .53, crop, false, 1 - crop);
  }
}
