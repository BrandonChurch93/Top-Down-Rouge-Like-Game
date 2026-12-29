import type { WorldItem, WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import { frameInfo } from './sheets/pack';
import type { SkylordOwn } from '../sim/boss/skylord';
import type { VolleyOwn } from '../sim/boss/skylord-la2';
import type { BossFight } from '../sim/contract/index';

/** Draw over the perched Owl. Ordinary perch vulnerability and the earned
 * stagger are not the side-specific counter; only the volley recovery is. */
export function bareWing(
  it: Pick<WorldItem, 'kind' | 'id' | 'x' | 'y' | 'size' | 'deadAt'>,
  fight: BossFight | null | undefined, sink: Pick<WorldSink, 'now' | 'add'> & Pick<PictureSink, 'part'>,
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
  const feather = 'field-la2/enemy_la2_hollowmoon_owl';
  const art = sink.part && frameInfo(feather);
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
    if (sink.part && art && art.w === 320 && art.h === 223) {
      // Turn the rounded tip of the fourth primary inward. Break the
      // barred shaft short of the slanted outer edge of the ink.
      const u = .008 * r, v = .01 * r;
      for (let j = 0; j < 3; j++) {
        sink.part(feather, x, y, art.w * u, art.h * v, a, 0xffffff, 1,
          24 / art.w, 55.5 / art.h, false, x - 24*u, y + (5*j - 7.5)*v,
          x + (20 - 5*j)*u, y + (5*j - 2.5)*v);
      }
      continue;
    }
    sink.add('boxCut', x, y, .36 * r, .12 * r, a, bone, 1, 0, .28);
  }
}
