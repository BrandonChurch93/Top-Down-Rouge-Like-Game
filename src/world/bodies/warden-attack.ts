import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { lordNumber } from '../../data/views';
import { settingNumber } from '../../data/settings';
import { frameInfo } from '../sheets/pack';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const RUSH = 'W1. Antler Rush, The Horned Warden';
const liftTicks = () => ticksOf(lordNumber(RUSH, 'fork_L') * lordNumber(RUSH, 'pace_s') / lordNumber(RUSH, 'pace_L'));
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const gateKey = ticksOf(settingNumber('lord_gate_key_every_s'));

// The phase-II cut carries the upper tangle. Pin the two loose ends to
// the soil behind the trailing hoof, never along the cancelled rush.
function releaseCloak(it: WorldItem, sink: WorldSink, x: number, y: number, w: number, h: number, rot: number) {
  if (it.picture !== 2 || it.card || it.deadAt !== undefined || !(it.flags & FLAG.untargetable) ||
      it.flags & FLAG.reduceMotion || it.stateSince === undefined || it.until === undefined) return;
  const elapsed = (sink.now ?? it.stateSince) - it.stateSince;
  const duration = it.until - it.stateSince;
  if (elapsed < gateKey || elapsed >= duration) return;
  const release = ease((elapsed - 2*gateKey) / Math.max(1, duration - 2*gateKey));
  const c = Math.cos(rot), s = Math.sin(rot);
  const wood = 'props-la2/long';
  if (frameInfo(wood)) for (const side of [-1, 1]) {
    const px = it.x - w*(.45 + .044*side), py = it.y;
    // Mantle hem on the 320 x 234 cut, below the body's bend hinge.
    const u = w*(-.30 + .04*side), v = h*(-.16 - .03*side);
    const dx = (x + c*u - s*v - px)*(1-.68*release);
    const dy = (y + s*u + c*v - py)*(1-release);
    sink.picture(wood, px, py, Math.hypot(dx,dy), h*.061, Math.atan2(dy,dx),
      0xc3ac86, 1-release, 0, .5);
  }
  if (elapsed < 2*gateKey) return;
  for (const i of [-1, 0, 1]) {
    const leaf = 'floor-la2/leaf_' + (4 + i), f = frameInfo(leaf);
    if (!f) continue;
    const u = w*(.214 + i*(.093 + .068*release)), v = h*(-.81 + .29*release + i*.045);
    sink.picture(leaf, x+c*u-s*v, y+s*u+c*v, h*.073, h*.073*f.h/f.w,
      rot + i + 2*release, 0xffffff, 1-release, .5, .5);
  }
}

// Brow sockets in the approved 320 x 234 cuts, before facing and body lean.
// Only the open cut turns the skull back over the planted axe.
export function wardenAttack(it: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number, bend?: PictureBend): void {
  const { state, card, stateSince, until } = it;
  if (state === 'break') return releaseCloak(it, sink, x, y, w, h, rot);
  if (card !== 'W1' && card !== 'W6') return;
  if (it.deadAt !== undefined || it.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  if (stateSince === undefined || until === undefined || !w || !h) return;
  const now = sink.now ?? stateSince;
  if (now < stateSince || now >= until) return;
  const oak = card === 'W6', late = key.includes('_phase3');
  const open = oak && state === 'recovery' && key.endsWith('_open');
  const strike = state === 'strike';
  if (!open && state !== 'tell' && !strike) return;
  if (oak && !late) return;
  const standing = !oak && key === 'field-la2/enemy_la2_the_horned_warden';
  const bx = standing ? 206 : open ? 202 : late ? (strike ? 218 : 200) : (strike ? 224 : 216);
  const by = standing ? 70 : open ? 158 : late ? (strike ? 122 : 112) : (strike ? 87 : 94);
  const face = Math.sign(w), c = Math.cos(rot), s = Math.sin(rot);
  const u = (bx / 320 - .5) * w, v = (by / 234 - 1) * h;
  // Sample the unturned brow row; the combined displacement is already in world space.
  const share = bend && bend.from !== bend.to ? clamp((v - bend.from) / (bend.to - bend.from)) : 0;
  const ox = x + u * c - v * s + share * (bend?.dx ?? 0);
  const oy = y + u * s + v * c + share * (bend?.dy ?? 0);
  const quiet = (it.flags & FLAG.reduceMotion) !== 0;
  const t = quiet ? .8 : (now - stateSince) / (until - stateSince);
  // Resolve the world bearing in the signed cut. A high/low aim foreshortens
  // the rack; its hinge stays on the skull even through the body's lean.
  const pitch = Math.sin(it.angle - rot);
  const forward = face * Math.cos(it.angle - rot);
  let rake: number, spread: number, reach: number;
  if (oak) {
    const bow = ease((t - .23) / .62);
    const lever = open ? ease((t - .52) / .48) : 0;
    rake = open ? 1.85 - .94 * lever : strike ? 1.09 + .23 * ease(t * 3) : -.48 + 1.12 * bow;
    rake += pitch * .19;
    spread = .39;
    reach = open ? 69 : strike ? 96 : 75 + 16 * bow;
  } else {
    // A rim stop can leave only the fork. Show the raised silhouette from
    // its first live tick; reduced motion holds that pose instead of the ram.
    const lift = !strike || !it.antlerFork ? 0 : quiet ? 1 : .7 + .3 * ease(1 - (until - now) / liftTicks());
    const lower = strike ? 1 : ease((t - .22) / .62);
    rake = -.97 + lower * .94 - lift * .62 + pitch * .55;
    spread = .13 + lift * .16;
    reach = 73 + 24 * lower;
    if (standing) {
      // EN22's idle skull never turns into the rush. Undo the signed
      // cut's stretch and lean so the beams lower onto the locked lane,
      // not the idle facing. Lift off the lane by shortening at the fork.
      rake = Math.atan2(pitch * Math.abs(w) / 320, forward * h / 234) - .65 * (1 - lower);
      reach *= 1 - .32 * lift;
    }
  }
  // Sculpt each beam in the cut's own plane. Preserve the dark underside,
  // the worn bronze ridge and narrow bone tips, including when mirrored.
  function beam(a: number, b: number, d: number, e: number, r: number, tip = false) {
    const dx = (d - a) * w / 320, dy = (e - b) * h / 234;
    const mx = (a + d) * w / 640, my = (b + e) * h / 468;
    const px = ox + c * mx - s * my, py = oy + s * mx + c * my;
    const len = Math.hypot(dx, dy) / 2, angle = rot + Math.atan2(dy, dx);
    const radius = r * h / 234;
    sink.add('disc', px, py, len + radius, radius, angle, 0x21140f, 1);
    sink.add('disc', px, py, len + radius * .55, radius * .68, angle, tip ? 0xd9ad69 : 0x87532a, 1);
    sink.add('disc', px, py - radius * .28, len, radius * .19, angle, tip ? 0xffedc1 : 0xe7b767, 1);
  }
  for (const side of [-1, 1]) {
    const a = rake + side * spread, ax = Math.cos(a), ay = Math.sin(a);
    const length = reach * (side < 0 ? .91 : 1) * (.86 + .14 * forward);
    const elbowX = ax * length * .54 - side * ay * 9, elbowY = ay * length * .54 + side * ax * 9;
    beam(0, side * 4, elbowX, elbowY, 8);
    beam(elbowX, elbowY, ax * length, ay * length, 5, true);
    beam(elbowX, elbowY, elbowX + ax * 18 - side * ay * 21, elbowY + ay * 18 + side * ax * 21, 4, true);
  }
}
