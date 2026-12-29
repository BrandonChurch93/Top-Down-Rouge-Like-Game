import type { PictureBend, WorldItem, WorldSink } from '../contracts/world';
import type { BossFight, Hazard } from '../sim/contract/index';
import type { BombardierOwn } from '../sim/boss/bombardier';
import { REDUCE_MOTION_BIT } from './marks/numbers';
import { frameInfo } from './sheets/pack';
import { cutting } from './marks/hole';

// Broken wisps at the tail, denser grey spores at the head of each curl.
const spores = ['fx-steel/puff-1', 'fx-steel/puff-3', 'fx-steel/puff-5', 'fx-steel/puff-5'] as const;

export type BloomCue = 'rim' | 'cloud' | 'seam';

/** The rope on both 279 × 320 open cuts runs up the sack to the knot.
 * Let the swallowed spores escape there, not in a second floor blast. */
export function paintBloomSeam(it: WorldItem, sink: WorldSink, x: number, y: number,
  w: number, h: number, rot: number, bend?: PictureBend): void {
  const start = it.stateSince ?? 0;
  const t = it.flags & REDUCE_MOTION_BIT ? 0 :
    Math.min(1, Math.max(0, ((sink.now ?? start) - start) / Math.max(1, (it.until ?? start) - start) * 4));
  const dx = -.21*w, dy = -.64*h;
  const u = x + (bend?.dx ?? 0) + dx*Math.cos(rot) - dy*Math.sin(rot);
  const v = y + (bend?.dy ?? 0) + dx*Math.sin(rot) + dy*Math.cos(rot);
  const a = rot - Math.sign(w)*.85;
  sink.add('disc', u, v, h*.113, h*.035, a, 0x291619, 1);
  sink.add('disc', u, v, h*.088, h*.019, a, 0xbcbcc4, .85);
  if (t === 1) return;
  for (const side of [-1, 0, 1]) {
    const along = side*h*(.065 + .08*t), out = h*(.026 + .21*t)*(side ? .72 : 1);
    const px = u + along*Math.cos(a) + out*Math.sin(a);
    const py = v + along*Math.sin(a) - out*Math.cos(a);
    const r = h*(side ? .032 : .045)*(1 + .55*t);
    sink.add('disc', px, py, r, r, 0, 0x292535, 1-t);
    sink.add('disc', px, py, r*.8, r*.8, 0, 0xbcbcc4, 1-t);
  }
}

/** LA2 card 86–89. The neutral print isn't another hazard. Match the actual
 * last throw by ID as earlier bulbs can lock on the very same spot. */
export function bloomCue(fight: BossFight, h: Hazard): BloomCue | undefined {
  if (fight.stage !== 'fight' || !fight.own['bombardier.la2'] || h.owner !== 'boss' ||
      h.ownerId !== fight.enemyId || h.phase === 'spent' || h.shape.kind !== 'circle') return;
  if (h.attack === 'Backdraft Bloom') return h.phase === 'live' ? 'cloud' : undefined;
  if (bloomLob(fight, h.id)) return 'rim';
}

export function bloomLob(fight: BossFight, id: number) {
  const own = fight.own['bombardier'] as unknown as BombardierOwn;
  if (!own?.neutral.length) return;
  const b = own.blasts.find(b => b.id === id && b.attack === 'lob' && b.nth === own.lob.thrown - 1);
  if (b && own.neutral.some(m => m.kind === 'circle' && m.x === b.x && m.y === b.y && m.r === b.r)) return b;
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
      const key = spores[j]!;
      const puff = frameInfo(key);
      // Fit even the loose flecks inside the old disc. Pictures bypass
      // wall cuts, so retain the cuttable fill wherever cover meets it.
      if (puff && !cutting(sink, px, py, s)) {
        const scale = 2 * s / Math.hypot(puff.wL, puff.hL);
        sink.picture(key, px, py, puff.wL * scale, puff.hL * scale, a - .7, 0xe4e1f5, .95, .5, .5);
        continue;
      }
      sink.add('disc', px, py, s, s, 0, ink, 0.85);
      sink.add('disc', px, py, s * 0.82, s * 0.82, 0, 0xbcbcc4, 0.95);
    }
  }
}
