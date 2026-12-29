import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { enemyCardNumber } from '../../data/enemy-card-measures';
import { lordNumber } from '../../data/views';
import { ticksOf } from '../../sim/contract/ticks';
import { frameInfo } from '../sheets/pack';
import { FLAG } from '../sheets/words';
import { lineNumber } from './plan';

const LAST_DOOR = 'D7. Pillars of the Last Door, Pharaoh of Dust';
const firstOff = ticksOf(lordNumber(LAST_DOOR, 'firstEnd_s'));
const secondOn = ticksOf(lordNumber(LAST_DOOR, 'secondAt_s'));
const SIGHT = 'D1. Twin Pillar Sight, Pharaoh of Dust';
export const sightIgnition = ticksOf(enemyCardNumber(SIGHT, 'Keys', 'time_s'));
const breathe = lineNumber('lord_open_key_2_pct') / 100;
const guard = lineNumber('lord_open_guard_pct') / 100;
const INK = 0x211619, BRASS = 0xc58842, SUN = 0xffe4a1, TILE = 0x237876;
const grit = 'floor-la4/grit_2';
// Inner shaft to outer ferrule, in each 285 x 320 cut, left then right.
// Phase III can start on the upright stones, then switch to the horizontal
// pair before the attack cuts arrive. Keep the sights on their brass bands.
const upright = [[54, 88, 43, 132], [255, 87, 265, 126]] as const;
const horizontal = [[87, 48, 51, 48], [228, 48, 261, 48]] as const;
const rails = [
  { tell: [[79, 43, 43, 64], [221, 45, 258, 72]], strike: [[81, 119, 34, 117], [216, 110, 256, 105]] },
  { tell: [[61, 77, 39, 34], [233, 78, 248, 39]], strike: [[78, 86, 32, 81], [217, 75, 259, 70]] },
  { tell: [[84, 77, 41, 49], [216, 78, 252, 50]], strike: [[88, 30, 45, 43], [215, 30, 247, 43]] },
] as const;

function ease(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

// The mask and both stone caps turn only between the two live pairs.
export function doorTurn(t: number): number {
  return ease((t - firstOff) / (secondOn - firstOff));
}

// The hourglass waist sits on each stone's turquoise band. Match the
// notched far landing and let the actual disk, not the cast timer, pour.
function sandGlasses(it: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number, bend?: PictureBend): void {
  const tell = it.state === 'tell', phase = key.includes('_phase3') ? 2 : key.includes('_phase2') ? 1 : 0;
  if (!phase || !it.sandGlasses || (!tell && it.state !== 'strike') ||
      !key.endsWith(tell ? '_tell' : '_strike')) return;
  const start = it.stateSince!, span = it.until! - start, age = (sink.now ?? start) - start;
  if (age < 0 || age >= span) return;
  const quiet = it.flags & FLAG.reduceMotion;
  const t = quiet ? 1 : age / span, scale = Math.abs(w) / 285;
  const sockets = rails[phase][tell ? 'tell' : 'strike'];
  const out: WorldSink & Pick<PictureSink, 'part'> = sink;
  const art = out.part && frameInfo(grit);
  for (const side of ['near', 'far'] as const) {
    const mark = it.sandGlasses[side];
    if (!mark) continue;
    const far = side === 'far', live = mark === 'live';
    const [u,v,endU,endV] = sockets[far ? 1 : 0];
    const dx = ((u + endU) / 570 - .5)*w, dy = ((v + endV) / 640 - 1)*h;
    const lift = bend && bend.from !== bend.to ? Math.max(0, Math.min(1, (dy-bend.from)/(bend.to-bend.from))) : 0;
    const px = x + dx*Math.cos(rot) - dy*Math.sin(rot) + lift*(bend?.dx ?? 0);
    const py = y + dx*Math.sin(rot) + dy*Math.cos(rot) + lift*(bend?.dy ?? 0);
    const turn = live ? 0 : far ? .62 * (tell ? ease((t-.2)*4) : 1) : Math.PI * (1-ease(t*4));
    const a = rot + Math.sign(w)*turn, c = Math.cos(a), s = Math.sin(a);
    // Bronze end plates and opposing glass bowls, as on the impact key.
    for (const sign of [-1, 1]) {
      const angle = a - sign*Math.PI/2;
      const bx = px - sign*8*s*scale, by = py + sign*8*c*scale;
      sink.add('tri', bx, by, 20*scale, 27*scale, angle, INK, 1);
      sink.add('tri', bx, by, 15*scale, 18*scale, angle, sign === (live ? 1 : -1) ? SUN : TILE, 1);
      const ex = px - sign*17*s*scale, ey = py + sign*17*c*scale;
      sink.add('box', ex, ey, 32*scale, 8*scale, a, INK, 1);
      sink.add('box', ex, ey, 28*scale, 4*scale, a, BRASS, 1);
      if (far && sign < 0) {
        sink.add('tri', ex, ey, 17*scale, 18*scale, angle, INK, 1);
        sink.add('tri', ex, ey, 10*scale, 11*scale, angle, SUN, 1);
      }
    }
    if (live) for (let i = 0; i < 6; i++) {
      const fall = ((i + (quiet ? 0 : age*.55)) % 6) / 6;
      const gx = px - s*17*scale + Math.sin(i*4)*scale*3;
      const gy = py + (c*17 + 8 + 36*fall)*scale, alpha = 1-.6*fall;
      if (out.part && art?.w === 94 && art.h === 63) {
        // One sunlit grain, not the scatter's ground shadow or a second landing.
        out.part(grit, gx, gy, 8*scale*94/12, 5*scale*63/9, Math.PI/2, 0xffffff, alpha,
          38/94, 4.5/63, false, gx-4*scale, gy-2.5*scale, gx+4*scale, gy+2.5*scale);
      } else sink.add('diamond', gx, gy, 8*scale, 5*scale, Math.PI/2, SUN, alpha);
    }
  }
}

// D1's phase-II opening cut has the stones already spread. Return the two
// unlit ferrules to either side of the bare mask before the guard resets.
// Both sockets and the mask are measured in the 285 x 320 open cut.
function sightGuard(it: WorldItem, sink: WorldSink, x: number, y: number,
  w: number, h: number, rot: number, bend?: PictureBend): void {
  const { stateSince, until } = it;
  if (!(it.flags & FLAG.open) || stateSince === undefined || until === undefined ||
      sink.now === undefined || sink.now < stateSince || sink.now >= until) return;
  const p = (sink.now - stateSince) / (until - stateSince);
  const close = it.flags & FLAG.reduceMotion ? Number(p >= guard) : ease((p - breathe) / (1 - breathe));
  const scale = Math.abs(w) / 285, c = Math.cos(rot), s = Math.sin(rot);
  for (const side of [-1, 1]) {
    const u = side < 0 ? 42 : 248;
    const dx = ((u + (174 + side * 42 - u) * close) / 285 - .5) * w;
    const dy = ((106 - 47 * close) / 320 - 1) * h;
    const lift = bend && bend.from !== bend.to ? Math.max(0, Math.min(1, (dy - bend.from) / (bend.to - bend.from))) : 0;
    const px = x + c * dx - s * dy + lift * (bend?.dx ?? 0);
    const py = y + s * dx + c * dy + lift * (bend?.dy ?? 0);
    const a = rot - Math.sign(w) * side * (.3 + 1.04 * close);
    sink.add('box', px, py, 34 * scale, 15 * scale, a, INK, 1);
    sink.add('box', px, py, 30 * scale, 10 * scale, a, BRASS, 1);
    sink.add('box', px, py, 24 * scale, 5 * scale, a, TILE, 1);
  }
}

export function pharaohAttack(it: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number, bend?: PictureBend): void {
  if (it.look !== 'enemy_la4_pharaoh_of_dust' || it.deadAt !== undefined ||
    it.flags & (FLAG.leaving | FLAG.stunned | FLAG.untargetable) ||
    it.stateSince === undefined || it.until === undefined) return;
  if (it.card === 'D1' && it.state === 'recovery' && key === 'field-la4/enemy_la4_pharaoh_of_dust_phase2_open')
    return sightGuard(it, sink, x, y, w, h, rot, bend);
  if (it.card === 'D6') return sandGlasses(it, sink, key, x, y, w, h, rot, bend);
  const door = it.card === 'D7', tell = it.state === 'tell';
  const crossed = it.card === 'D5';
  if ((!door && !crossed && it.card !== 'D1') || (!tell && it.state !== 'strike')) return;
  const phase = key.includes('_phase3') ? 2 : key.includes('_phase2') ? 1 : 0;
  const standing = it.card === 'D1'
    ? (it.picture ?? 1) === 1 && key === 'field-la4/' + it.look
    : it.picture === 3 && (key === 'field-la4/' + it.look || key === 'field-la4/' + it.look + '_phase3');
  if (!standing && ((door || crossed) !== (phase === 2) || !key.endsWith(tell ? '_tell' : '_strike'))) return;
  const elapsed = (sink.now ?? it.stateSince) - it.stateSince;
  const span = it.until - it.stateSince;
  if (elapsed < 0 || elapsed >= span) return;
  const quiet = (it.flags & FLAG.reduceMotion) !== 0;
  const t = quiet ? 1 : elapsed / span;
  let slide = ease((t - .1) / .65), axis = it.angle, lit = false, bands = 0;
  if (!tell && !crossed) {
    const first = door ? firstOff : 0;
    const lock = door ? secondOn : sightIgnition;
    const second = elapsed >= lock;
    lit = second || (door && elapsed < first);
    if (door) {
      const turn = quiet ? Number(elapsed >= first) : doorTurn(elapsed);
      axis += turn * lordNumber(LAST_DOOR, 'turn_deg') * Math.PI / 180;
      bands = turn;
    }
    // The caps recoil together at each ignition. During the harmless pivot
    // the brass closes over the pale inset; neither axis is lit.
    const kick = (elapsed - (second ? lock : 0)) / (second ? span - lock : first || span);
    slide = quiet || !lit ? 1 : 1 - .58 * Math.sin(Math.PI * ease(kick));
  }
  const scale = Math.abs(w) / 285, c = Math.cos(rot), s = Math.sin(rot);
  const length = door || crossed ? 51 : 34;
  const sockets = standing ? (phase === 2 ? horizontal : upright) : rails[phase][tell ? 'tell' : 'strike'];
  for (const [i, [u, v, tipX, tipY]] of sockets.entries()) {
    if (crossed) {
      // The first and second stones keep the floor's single and twin inlays.
      // Drop each cap independently when its clipped chord is spent.
      const beat = i === 0 ? 1 : 2;
      const cap = it.crossedCaps?.[beat];
      if (!cap) continue;
      axis = cap.axis;
      lit = cap.live;
      bands = beat - 1;
      slide = tell && !quiet ? ease((t - i * .4) / .5) : 1;
    }
    const dx = ((u + (tipX - u) * slide) / 285 - .5) * w;
    const dy = ((v + (tipY - v) * slide) / 320 - 1) * h;
    const lift = (standing || door || crossed) && bend && bend.from !== bend.to
      ? Math.max(0, Math.min(1, (dy - bend.from) / (bend.to - bend.from))) : 0;
    const px = x + c * dx - s * dy + lift * (bend?.dx ?? 0);
    const py = y + s * dx + c * dy + lift * (bend?.dy ?? 0);
    // Position mirrors with the sprite; the articulated cap follows the
    // actual cast in world space, never a reflected copy of its direction.
    const a = axis;
    sink.add('box', px, py, length * scale, 15 * scale, a, INK, 1);
    sink.add('box', px, py, (length - 4) * scale, 10 * scale, a, BRASS, 1);
    // Keep the single inlay on the first corridor from tell zero. Split
    // it into the return pair's two tile rows as the unlit wrists turn.
    for (const side of bands ? [-1, 1] : [0]) {
      const offset = side * bands * 3.5 * scale;
      sink.add('box', px - Math.sin(a) * offset, py + Math.cos(a) * offset,
        (length - 10) * scale, (5 - 2 * bands) * scale, a, lit ? SUN : TILE, 1);
    }
    sink.add('diamond', px, py, 27 * scale, 26 * scale, a, INK, 1);
    sink.add('diamond', px, py, 21 * scale, 20 * scale, a, lit ? SUN : BRASS, 1);
    sink.add('diamond', px, py, 13 * scale, 13 * scale, a, lit ? 0xfffcdf : TILE, 1);
  }
}
