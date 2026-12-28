import type { WorldItem, WorldSink } from '../contracts/world';
import type { BossFight, Hazard } from '../sim/contract/index';
import type { BombardierOwn } from '../sim/boss/bombardier';
import { REDUCE_MOTION_BIT } from './marks/numbers';

export type BloomCue = 'rim' | 'cloud';

/** LA2 card 86–89. The neutral print isn't another hazard. Match the actual
 * last throw by ID as earlier bulbs can lock on the very same spot. */
export function bloomCue(fight: BossFight, h: Hazard): BloomCue | undefined {
  if (fight.stage !== 'fight' || !fight.own['bombardier.la2'] || h.owner !== 'boss' ||
      h.ownerId !== fight.enemyId || h.phase === 'spent' || h.shape.kind !== 'circle') return;
  if (h.attack === 'Backdraft Bloom') return h.phase === 'live' ? 'cloud' : undefined;
  const own = fight.own['bombardier'] as unknown as BombardierOwn;
  if (!own?.neutral.length) return;
  const b = own.blasts.find(b => b.id === h.id && b.attack === 'lob' && b.nth === own.lob.thrown - 1);
  if (b && own.neutral.some(m => m.kind === 'circle' && m.x === b.x && m.y === b.y && m.r === b.r)) return 'rim';
}

/** Stay inside the normal damage outline. No new wash, blast or recovery marker. */
export function paintBackdraftBloom(
  it: Pick<WorldItem, 'x' | 'y' | 'size' | 'flags' | 'form' | 'liveAt' | 'endAt' | 'seen'> &
    { readonly backdraftBloom?: BloomCue | undefined },
  sink: WorldSink,
): void {
  const { backdraftBloom: cue, x, y, size: r } = it;
  if (!cue || it.seen === 'spent' || !(r > 0) || (it.form !== 'tell' && it.form !== 'live')) return;
  const turn = 2 * Math.PI;
  const ink = 0x292535;
  for (let i = 0; i < 18; i++) {
    const a = turn * i / 18;
    const px = x + r * 0.81 * Math.cos(a), py = y + r * 0.81 * Math.sin(a);
    sink.add('box', px, py, r * 0.19, r * 0.13, a + 1, ink, 1);
    sink.add('box', px, py, r * 0.14, r * 0.08, a + 1, 0xffefcd, 1);
  }
  if (cue !== 'cloud') return;
  const start = it.liveAt ?? 0;
  const age = (it.flags & REDUCE_MOTION_BIT) ? 0 :
    ((sink.now ?? start) - start) / Math.max(1, (it.endAt ?? start) - start);
  for (let i = 0; i < 3; i++) {
    for (let j = 3; j >= 0; j--) {
      const a = turn * (age + i / 3) - j * 0.44;
      const d = r * (0.43 - j * 0.09), s = r * (0.21 - j * 0.035);
      const px = x + d * Math.cos(a), py = y + d * Math.sin(a);
      sink.add('disc', px, py, s, s, 0, ink, 0.85);
      sink.add('disc', px, py, s * 0.82, s * 0.82, 0, 0xbcbcc4, 0.95);
    }
  }
}
