import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/settings';
import { FLAG } from '../sheets/words';

function pressure(item: WorldItem, sink: WorldSink, key: string) {
  if ((item.form !== 'regular' && item.form !== 'event' && item.form !== 'helper') ||
      item.deadAt !== undefined || item.flags & (FLAG.stunned | FLAG.leaving)) return;
  const toad = item.card === 'Acid Glob and Puddle, LA3 Venom Toad';
  if (!toad && item.card !== 'Lit Fuse, Sapper') return;
  // A Sapper leaves the living list at impact. Never prime the departure
  // cut, a Dead Fuse, or the retained strike picture during recovery.
  const release = toad && item.state === 'strike';
  if (!release && item.state !== 'tell') return;
  const body = toad ? 'venom_toad' : 'bloat_corpse';
  const standing = item.form === 'regular' && key === 'field-la3/enemy_la3_' + body;
  if (!standing && !key.endsWith('/enemy_la3_' + body + (release ? '_strike' : '_tell'))) return;
  if (item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  if (sink.now < item.stateSince || sink.now >= item.until) return;
  const t = (sink.now - item.stateSince) / (item.until - item.stateSince);
  const quiet = (item.flags & FLAG.reduceMotion) !== 0;
  const swell = quiet ? (release ? 0 : 1) : release ? 1 - t : Math.min(1, t / .7);
  return { toad, standing, release, swell, t: quiet ? .65 : t };
}

// EN15 standing cut: the cage hangs at (175,60) from the crook, clear
// of the brim at x=142. Load the staff, then dip it on the buff tick.
function hagLantern(item: WorldItem, now: number | undefined): PictureBend | undefined {
  const { state, stateSince, until } = item;
  if (item.form !== 'regular' || item.card !== 'Rally, War Banner' ||
      (state !== 'tell' && state !== 'strike') || item.deadAt !== undefined || item.glamour ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  const p = (now - stateSince) / (until - stateSince);
  const turn = 2*Math.PI*p;
  const tell = state === 'tell';
  const lift = tell ? -.09*Math.min(1, p*1.4) : .085*(1-p)**2;
  const swing = tell ? .032*Math.sin(turn) : 0;
  const points = [];
  for (const y of [0, 20, 36, 60, 84, 110, 174]) {
    for (const x of [0, 126, 150, 161, 175, 192]) {
      const arm = x >= 150 && y <= 84;
      const cage = arm && x >= 161 && y >= 36;
      points.push({ u: x/192, v: y/174, du: cage ? swing : 0,
        dv: arm ? lift + (cage && tell ? .018*(Math.cos(turn)-1) : 0) : 0 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 6, points } };
}

// Stretch the painted skin between jaw and forefeet or between ribs and
// belt. Both tough cuts keep the original shoulder height and foot anchor.
export function rangedBend(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.flags & FLAG.reduceMotion) return;
  if (key === 'field-la3/enemy_la3_swamp_hag') return hagLantern(item, sink.now);
  const p = pressure(item, sink, key);
  if (!p) return;
  // The standing jaw has no cut change on launch. Thrust it forward
  // from the loaded throat, then let it fall back as the sac empties.
  const dx = w * (p.toad && p.standing ? (p.release ? .12 : -.055) * p.swell
    : (p.toad ? .065 : .105) * (p.swell - .35));
  const dy = h * (p.toad ? .17 : .12) * (.5 - p.swell);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -.24*h, to: (p.toad ? -.81 : -.72)*h, dx: dx*c - dy*s, dy: dx*s + dy*c };
}

export function rangedLA3(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number): void {
  const p = pressure(item, sink, key);
  if (!p) return;
  const bend = rangedBend(item, sink, key, x, y, w, h, rot);
  const c = Math.cos(rot), s = Math.sin(rot);
  // Standing cuts: the Toad's sac and the bare belly above the rope
  // at (129,81) on the Corpse's 182 × 192 painting.
  const u = w * (p.standing ? (p.toad ? 45/192 : 38/182) : p.toad ? p.release ? .285 : .206 : .20);
  const v = h * (p.standing ? (p.toad ? -91/163 : -111/192) : p.toad ? p.release ? -.56 : -.54 : -.545);
  const k = bend ? (v - bend.from) / (bend.to - bend.from) : 0;
  const cx = x + u*c - v*s + k*(bend?.dx ?? 0);
  const cy = y + u*s + v*c + k*(bend?.dy ?? 0);
  const r = h * (.105 + .114*p.swell);
  // Keep the original mottling under the pale, widening stress highlight.
  sink.add('disc', cx, cy, r, r*(p.release ? .5 : .72), rot, 0xfff7cd, .29);
  if (p.toad) {
    sink.add('disc', cx - w*.045, cy - h*.053, r*.43, r*.18, rot - Math.sign(w)*.48, 0xffffee, .83);
    if (p.release && item.spit) toadRelease(sink, item.spit, x, y, w, h, rot, bend, p.standing);
    return;
  }
  // The fuse burns down to the centre of the rope-bound belly. No new
  // blast radius, flash or floor mark; the existing ring owns the deadline.
  const len = h * (.035 + .18*(1 - p.t));
  const dx = len * (Math.sign(w)*.6*c + .8*s), dy = len * (Math.sign(w)*.6*s - .8*c);
  const a = Math.atan2(dy, dx);
  sink.add('box', cx + dx/2, cy + dy/2, len, .049*h, a, 0x221910, 1);
  sink.add('box', cx + dx/2, cy + dy/2, len, .022*h, a, 0xad7440, 1);
  sink.add('disc', cx + dx, cy + dy, .063*h, .063*h, 0, 0x401b0e, 1);
  sink.add('diamond', cx + dx, cy + dy, .135*h, .116*h, a, 0xff852e, 1);
  sink.add('disc', cx + dx, cy + dy, .029*h, .029*h, 0, 0xfff4ae, 1);
}

// The same lip on both 192 x 163 strike cuts. The elite has a different
// recoil hinge, so follow the bend used to draw that particular body.
export function toadRelease(sink: WorldSink, spit: NonNullable<WorldItem['spit']>, x: number, y: number,
  w: number, h: number, rot: number, bend: PictureBend | undefined, standing = false): void {
  const left = 1 - spit.flown / settingNumber('shot_settle_L');
  if (!(left > 0)) return;
  const u = w * ((standing ? 158 : 173) - 96) / 192, v = h * ((standing ? 28 : 32) - 163) / 163;
  const c = Math.cos(rot), s = Math.sin(rot);
  x += u*c - v*s;
  y += u*s + v*c;
  if (bend && bend.to !== bend.from) {
    const weight = Math.max(0, Math.min(1, (v - bend.from) / (bend.to - bend.from)));
    x += weight*bend.dx;
    y += weight*bend.dy;
  }
  const dx = spit.x - x, dy = spit.y - settingNumber('shot_flight_height_L') - y;
  // Reduced motion keeps the launch direction from the unbent jaw,
  // without the recoil or rising arc.
  const arc = bend ? .42*h*left : 0;
  const width = .085 * h * Math.sqrt(left);
  for (const [scale, colour] of [[1, 0x382b06], [.58, 0xc3ac26]] as const) {
    let px = x, py = y;
    for (let i = 1; i <= 5; i++) {
      const t = i / 5;
      const nx = x + dx*t, ny = y + dy*t - arc*t*(1-t);
      const w = width * scale * (1 - .35*t);
      sink.add('box', (px+nx)/2, (py+ny)/2, Math.hypot(nx-px, ny-py) + w*.35, w,
        Math.atan2(ny-py, nx-px), colour, 1);
      px = nx; py = ny;
    }
  }
}
