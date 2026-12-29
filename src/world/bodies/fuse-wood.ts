import type { WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { eliteVolleyBend } from './elite-volley';

// Foot-anchored tell cuts: follow the cap split above the eyes, or
// the distended seam above the belly rope. The last pair is a fork.
const cap = [[.48, .19], [.62, .33], [.59, .39], [.72, .52], [.42, .41]] as const;
const belly = [[.75, .54], [.71, .41], [.76, .36], [.63, .27], [.86, .34]] as const;
// The standing cap cracks upwards from the eyes. The Corpse's split
// starts immediately above the knot, staying inside the round belly.
const standingCap = [[138/192, 86/188], [130/192, 61/188], [121/192, 49/188],
  [101/192, 23/188], [107/192, 66/188]] as const;
const standingBelly = [[139/182, 104/192], [132/182, 84/192], [137/182, 77/192],
  [118/182, 60/192], [150/182, 72/192]] as const;

export function fuseWood(item: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number): void {
  const { stateSince, until } = item, { now } = sink;
  if (item.kind !== 'enemy' || item.form !== 'elite' || item.card !== 'Deep Fuse, elite Sapper' ||
      item.state !== 'tell' || item.deadAt !== undefined || item.glamour ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      !w || !(h > 0) || now === undefined || stateSince === undefined || until === undefined ||
      now < stateSince || now >= until) return;
  const standing = key.endsWith('/' + item.look);
  if (!standing && !key.endsWith('/' + item.look + '_tell')) return;
  const puff = item.look === 'enemy_la2_spore_puff';
  const path = puff ? (standing ? standingCap : cap)
    : item.look === 'enemy_la3_bloat_corpse' ? (standing ? standingBelly : belly) : null;
  const t = 4*(now - stateSince)/(until - stateSince) - 3;
  if (!path || t < 0) return;
  const spread = item.flags & FLAG.reduceMotion ? 1 : t;
  const bend = eliteVolleyBend(item, sink, key, x, y, w, h, rot);
  const c = Math.cos(rot), s = Math.sin(rot);
  const points = path.map(([u, v]) => {
    const dx = (u - .5)*w, dy = (v - 1)*h;
    const k = bend ? Math.max(0, Math.min(1, (dy - bend.from)/(bend.to - bend.from))) : 0;
    return [x + dx*c - dy*s + k*(bend?.dx ?? 0), y + dx*s + dy*c + k*(bend?.dy ?? 0)] as const;
  });
  for (const edge of [true, false]) {
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [1, 4]] as const) {
      const [ax, ay] = points[a]!, [bx, by] = points[b]!;
      const run = b === 1 ? 1 : Math.min(1, Math.max(0, spread*2.5 - (b === 2 ? 0 : 1)));
      if (!run) continue;
      const dx = (bx - ax)*run, dy = (by - ay)*run;
      sink.add('box', ax + dx/2, ay + dy/2, Math.hypot(dx, dy) + (edge ? .035 : .005)*h,
        (edge ? .062 : .024)*h, Math.atan2(dy, dx), edge ? 0x130f10 : puff ? 0xffeb93 : 0xd6ef9d, 1);
    }
  }
}
