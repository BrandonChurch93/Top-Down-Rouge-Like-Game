import type { WorldItem, WorldSink } from '../contracts/world';
import { SKYLORD_KEY, skylordOwn } from '../sim/boss/skylord';
import { BUCK_THE_DOWNDRAFT_KEY } from '../sim/boss/skylord-la4';
import type { BossFight, Hazard } from '../sim/contract/index';
import { REDUCE_MOTION_BIT } from './marks/numbers';
import { cutting } from './marks/hole';
import { rocDrum } from './floors/drop-la4';

export const ROC_ROLL = 'roc-roll';

// The ring, roll and resting barrier are separate objects. Only this
// live lane trades its printed path for the box swept on the current tick.
export function rocRoll(fight: BossFight | null, h: Hazard): boolean {
  if (fight?.stage !== 'fight' || !fight.own[SKYLORD_KEY] || !fight.own[BUCK_THE_DOWNDRAFT_KEY]
    || h.owner !== 'boss' || h.ownerId !== fight.enemyId || h.phase !== 'live'
    || h.seen === 'spent' || h.shape.kind !== 'box') return false;
  const roll = skylordOwn(fight).roll;
  return !!roll && roll.from >= 0 && roll.hazard === h.id;
}

export function paintRocRoll(it: WorldItem, sink: WorldSink): void {
  if (it.kind !== 'hazard' || it.card !== ROC_ROLL || it.form !== 'live'
    || it.line || it.edges || it.seen === 'spent') return;
  const x = (it.x + it.x2) / 2, y = (it.y + it.y2) / 2;
  const a = it.angle, c = Math.cos(a), s = Math.sin(a);
  // Leave the live rim visible even at touchdown and the clipped end.
  const r = it.size * .68, half = Math.min(it.size2 * .68, r);
  if (!(half > 0 && Number.isFinite(x + y + a + r))) return;
  const phase = it.flags & REDUCE_MOTION_BIT ? 0 : (x * c + y * s) / r;
  // Pictures cannot be clipped by the mark sink. Keep the cuttable
  // silhouette wherever the rider or a wall interrupts this roll.
  if (!cutting(sink, x, y, Math.hypot(half, r)) &&
      rocDrum(sink, x, y, r, half, a + Math.PI/2, phase, 1)) return;
  const ink = 0x302323, shade = 0x85583a, stone = 0xd19c62, sun = 0xf3cf92;
  const slab = (u: number, v: number, w: number, h: number, colour: number) =>
    sink.add('box', x + u * half * c - v * r * s, y + u * half * s + v * r * c,
      w * half, h * r, a, colour, 1);
  slab(0, 0, 2, 1.54, ink);
  slab(0, 0, 1.78, 1.45, shade);
  slab(-.1, 0, 1.36, 1.44, stone);
  // Flutes rotate across the stone with ground travel, never on a
  // second clock. The caps stay perpendicular to the direction of roll.
  for (let i = 0; i < 8; i++) {
    const turn = phase + i * Math.PI / 4;
    const face = Math.cos(turn);
    if (face <= 0) continue;
    const u = Math.sin(turn) * .81;
    slab(u, 0, .19 * face, 1.39, shade);
    slab(u - .08 * face, 0, .075 * face, 1.39, sun);
  }
  for (const side of [-1, 1]) {
    const cx = x - side * .75 * r * s, cy = y + side * .75 * r * c;
    sink.add('disc', cx, cy, half, .25 * r, a, ink, 1);
    sink.add('disc', cx, cy, half * .88, .17 * r, a, sun, 1);
    sink.add('disc', cx, cy, half * .61, .1 * r, a, shade, 1);
  }
}
