import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT } from './numbers';

// LA2's slow only. The scene carries Hazard.card, not the shorter attack name.
const SNAGS = 'Briar Snags, LA2 Swarmer, Skirmisher and Splitter';
// The Alpha's final stop retains the lunge card on its neutral follow-up.
const ALPHA = 'Triple Briar Lunge, Alpha Dire Wolf';
const BARK = 0x30261f;
const RIDGE = 0xb08248;
const TIP = 0xd4a45a;

/** Inside the existing broken rim, through warningOf's wall and hole cuts. */
export function briarSnag(it: WorldItem, sink: WorldSink): void {
  if (it.kind !== 'warning' || it.look !== 'neutral' || (it.card !== SNAGS && it.card !== ALPHA) ||
      it.mark !== 'patch' || it.shape !== 'circle' || (it.form !== 'tell' && it.form !== 'live')) return;
  if (it.keptUntil !== undefined || (it.endAt !== undefined && sink.now !== undefined && sink.now >= it.endAt)) return;
  const r = it.size;
  if (!(r > 0 && Number.isFinite(r))) return;
  const live = it.form === 'live';
  const key = live || (it.flags & REDUCE_MOTION_BIT) !== 0 || it.t >= 2 / 3 ? 3 : it.t >= 1 / 3 ? 2 : 1;

  // Two hooked canes in radius units. Finish one before drawing the other
  // so the bark separates them at the crossing, not at each knuckle.
  function cane(turn: number): void {
    const c = Math.cos(turn) * r;
    const s = Math.sin(turn) * r;
    for (const edge of [true, false]) {
      const twig = (ax: number, ay: number, bx: number, by: number, width: number, thorn = false): void => {
        const dx = bx - ax;
        const dy = by - ay;
        const x = (ax + bx) / 2;
        const y = (ay + by) / 2;
        sink.add(thorn ? 'tri' : 'box', it.x + c * x - s * y, it.y + s * x + c * y,
          r * (Math.hypot(dx, dy) + (edge ? 0.06 : 0.015)), r * width * (edge ? 1 : 0.48),
          turn + Math.atan2(dy, dx), edge ? BARK : thorn && live ? TIP : RIDGE, 1);
      };
      if (key === 1) {
        twig(-0.23, 0.12, 0.11, -0.09, 0.10, true);
        continue;
      }
      twig(-0.49, 0.09, -0.23, 0.12, 0.15);
      twig(-0.23, 0.12, 0.11, -0.09, 0.14);
      twig(0.11, -0.09, 0.38, -0.05, 0.12);
      twig(-0.23, 0.12, -0.14, 0.40, 0.14, true);
      twig(0.11, -0.09, 0.04, -0.35, 0.13, true);
      if (key === 3) {
        twig(-0.49, 0.09, -0.60, -0.10, 0.13);
        twig(-0.60, -0.10, -0.46, -0.30, 0.15, true);
        twig(0.38, -0.05, 0.56, -0.25, 0.11);
        twig(0.56, -0.25, 0.50, -0.44, 0.14, true);
        twig(0.38, -0.05, 0.61, 0.09, 0.12, true);
      }
    }
  }
  cane(-0.18);
  cane(1.59);

  // The last tell key already holds the hooks. Flick one amber leaf
  // off the fork at activation, inside the broken rim and its wall cuts.
  if (!live || it.liveAt === undefined || sink.now === undefined) return;
  const age = sink.now - it.liveAt;
  if (age < 0 || age >= 12) return;
  const t = (it.flags & REDUCE_MOTION_BIT) !== 0 ? 0.5 : age / 12;
  const x = it.x + r * (0.13 + 0.26 * t);
  const y = it.y - r * (0.32 + 0.15 * t + 0.1 * Math.sin(Math.PI * t));
  const turn = -1.35 + 1.3 * t;
  const scale = r * Math.min(1, 3 * (1 - t));
  sink.add('diamond', x, y, scale * 0.15, scale * 0.09, turn, BARK, 1);
  sink.add('diamond', x, y, scale * 0.12, scale * 0.06, turn, 0xefba63, 1);
}
