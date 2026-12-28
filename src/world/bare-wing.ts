import type { WorldItem, WorldSink } from '../contracts/world';
import type { SkylordOwn } from '../sim/boss/skylord';
import type { VolleyOwn } from '../sim/boss/skylord-la2';
import type { BossFight } from '../sim/contract/index';

/** Draw over the perched Owl. Ordinary perch vulnerability and the earned
 * stagger are not the side-specific counter; only the volley recovery is. */
export function bareWing(
  it: Pick<WorldItem, 'kind' | 'id' | 'x' | 'y' | 'size' | 'deadAt'>,
  fight: BossFight | null | undefined, sink: Pick<WorldSink, 'now' | 'add'>,
): void {
  if (it.kind !== 'enemy' || it.deadAt !== undefined || fight?.stage !== 'fight' || it.id !== fight.enemyId) return;
  const owl = fight.own['skylord.la2'] as unknown as VolleyOwn | undefined;
  const loop = fight.own.skylord as unknown as SkylordOwn | undefined;
  if (!owl?.stripped || loop?.phase !== 'beat' || loop.inter?.name !== 'Bare-Wing Volley' ||
      loop.inter.part !== 'recovery') return;
  const now = sink.now ?? loop.from;
  if (now < loop.from || now >= loop.until) return;

  // Y grows downward. Left (+1) is a negative quarter turn from the locked
  // facing, independent of sprite mirroring and where the rider moves next.
  const wing = owl.face - owl.stripped * Math.PI / 2;
  const r = it.size;
  const left = (loop.until - now) / (loop.until - loop.from);
  const ink = 0x231a30;
  const bone = 0xfff4ce;
  // Three snapped quill roots stay fixed. The bright edge spends itself
  // toward the middle, never lighting the intact wing or the approach lane.
  sink.add('sector', it.x, it.y, 1.51 * r, 1.51 * r, wing, ink, 1, .57, .73);
  sink.add('sector', it.x, it.y, 1.44 * r, 1.44 * r, wing, 0xe98446, 1, .51, .81);
  sink.add('sector', it.x, it.y, 1.44 * r, 1.44 * r, wing, bone, 1, .51 * left, .84);
  for (let i = -1; i <= 1; i++) {
    const a = wing + i * .35;
    const d = (i === 0 ? 1.53 : 1.48) * r;
    const x = it.x + Math.cos(a) * d, y = it.y + Math.sin(a) * d;
    sink.add('boxCut', x, y, .49 * r, .24 * r, a, ink, 1, 0, .28);
    sink.add('boxCut', x, y, .36 * r, .12 * r, a, bone, 1, 0, .28);
  }
}
