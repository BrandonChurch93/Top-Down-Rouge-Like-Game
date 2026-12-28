import type { WorldItem, WorldSink } from '../../contracts/world';
import { enemyCardNumber } from '../../data/enemy-card-measures';
import { lordNumber } from '../../data/views';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const LAST_DOOR = 'D7. Pillars of the Last Door, Pharaoh of Dust';
const SIGHT = 'D1. Twin Pillar Sight, Pharaoh of Dust';
const INK = 0x211619, BRASS = 0xc58842, SUN = 0xffe4a1, TILE = 0x237876;
// Inner shaft to outer ferrule, in each 285 x 320 cut, left then right.
const rails = [
  { tell: [[79, 43, 43, 64], [221, 45, 258, 72]], strike: [[81, 119, 34, 117], [216, 110, 256, 105]] },
  { tell: [[61, 77, 39, 34], [233, 78, 248, 39]], strike: [[78, 86, 32, 81], [217, 75, 259, 70]] },
  { tell: [[84, 77, 41, 49], [216, 78, 252, 50]], strike: [[88, 30, 45, 43], [215, 30, 247, 43]] },
] as const;

function ease(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

export function pharaohAttack(it: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number): void {
  if (it.look !== 'enemy_la4_pharaoh_of_dust' || it.deadAt !== undefined ||
    it.flags & (FLAG.leaving | FLAG.stunned | FLAG.untargetable) ||
    it.stateSince === undefined || it.until === undefined) return;
  const door = it.card === 'D7', tell = it.state === 'tell';
  if ((!door && it.card !== 'D1') || (!tell && it.state !== 'strike')) return;
  const phase = key.includes('_phase3') ? 2 : key.includes('_phase2') ? 1 : 0;
  if (door !== (phase === 2) || !key.endsWith(tell ? '_tell' : '_strike')) return;
  const elapsed = (sink.now ?? it.stateSince) - it.stateSince;
  const span = it.until - it.stateSince;
  if (elapsed < 0 || elapsed >= span) return;
  const quiet = (it.flags & FLAG.reduceMotion) !== 0;
  const t = quiet ? 1 : elapsed / span;
  let slide = ease((t - .1) / .65), axis = it.angle, lit = false, unfold = 1;
  if (tell) {
    // D1 slides both sights out in parallel. D7 folds a second, transverse
    // gold leaf into each cap as the pair seats on the first axis.
    if (door) unfold = ease((t - .43) / .48);
  } else {
    const first = door ? ticksOf(lordNumber(LAST_DOOR, 'firstEnd_s')) : 0;
    const lock = door ? ticksOf(lordNumber(LAST_DOOR, 'secondAt_s'))
      : ticksOf(enemyCardNumber(SIGHT, 'Keys', 'time_s'));
    const second = elapsed >= lock;
    lit = second || (door && elapsed < first);
    if (door) {
      const turn = quiet ? Number(second) : ease((elapsed - first) / (lock - first));
      axis += turn * lordNumber(LAST_DOOR, 'turn_deg') * Math.PI / 180;
    }
    // The caps recoil together at each ignition. During the harmless pivot
    // the brass closes over the pale inset; neither axis is lit.
    const kick = (elapsed - (second ? lock : 0)) / (second ? span - lock : first || span);
    slide = quiet || !lit ? 1 : 1 - .58 * Math.sin(Math.PI * ease(kick));
  }
  const scale = Math.abs(w) / 285, c = Math.cos(rot), s = Math.sin(rot);
  const length = door ? 51 : 34;
  for (const [u, v, tipX, tipY] of rails[phase][tell ? 'tell' : 'strike']) {
    const dx = ((u + (tipX - u) * slide) / 285 - .5) * w;
    const dy = ((v + (tipY - v) * slide) / 320 - 1) * h;
    const px = x + c * dx - s * dy, py = y + s * dx + c * dy;
    // Position mirrors with the sprite; the articulated cap follows the
    // actual cast in world space, never a reflected copy of its direction.
    const a = axis + (1 - unfold) * Math.PI / 2;
    sink.add('box', px, py, length * scale, 15 * scale, a, INK, 1);
    sink.add('box', px, py, (length - 4) * scale, 10 * scale, a, BRASS, 1);
    sink.add('box', px, py, (length - 10) * scale, 5 * scale, a, lit ? SUN : TILE, 1);
    sink.add('diamond', px, py, 27 * scale, 26 * scale, a, INK, 1);
    sink.add('diamond', px, py, 21 * scale, 20 * scale, a, lit ? SUN : BRASS, 1);
    sink.add('diamond', px, py, 13 * scale, 13 * scale, a, lit ? 0xfffcdf : TILE, 1);
  }
}
