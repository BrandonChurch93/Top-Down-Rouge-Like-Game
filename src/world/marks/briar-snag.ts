import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting, cuttingCrop } from './hole';
import { CUE, REDUCE_MOTION_BIT } from './numbers';

// LA2's slow only. The scene carries Hazard.card, not the shorter attack name.
const SNAGS = 'Briar Snags, LA2 Swarmer, Skirmisher and Splitter';
// The Alpha's final stop retains the lunge card on its neutral follow-up.
const ALPHA = 'Triple Briar Lunge, Alpha Dire Wolf';
const BARK = 0x30261f;
const RIDGE = 0xb08248;
const TIP = 0xd4a45a;
const ROOT = 'field-la2/enemy_la2_root_creeper_strike';

/** Inside the existing broken rim, through warningOf's wall and hole cuts. */
export function briarSnag(it: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>, fade = -1): void {
  if (it.kind !== 'warning' || it.look !== 'neutral' || (it.card !== SNAGS && it.card !== ALPHA) ||
      it.mark !== 'patch' || it.shape !== 'circle' || (it.form !== 'tell' && it.form !== 'live')) return;
  const r = it.size;
  if (!(r > 0 && Number.isFinite(r))) return;
  // Leave the middle clear on the very first harmless tick. Only the
  // detached tips remain: unhook, fold sideways, then lie flat as litter.
  if (fade >= 0) {
    for (const turn of forks) {
      const d = r * (.72 - .08 * fade);
      const x = it.x + d * Math.cos(turn), y = it.y + d * Math.sin(turn);
      const angle = turn + [.38, 1.08, 1.57][fade]!;
      const length = r * (.40 - .06 * fade);
      sink.add('diamond', x, y, length, .17 * r, angle, BARK, 1);
      sink.add('diamond', x, y, length * .76, .09 * r, angle, fade === 2 ? 0x796044 : RIDGE, 1);
    }
    return;
  }
  if (it.keptUntil !== undefined || (it.endAt !== undefined && sink.now !== undefined && sink.now >= it.endAt)) return;
  const live = it.form === 'live';
  const key = live || (it.flags & REDUCE_MOTION_BIT) !== 0 || it.t >= 2 / 3 ? 3 : it.t >= 1 / 3 ? 2 : 1;
  const frame = key === 3 && sink.part && frameInfo(ROOT);
  const root = frame && frame.w === 192 && frame.h === 131 && !cutting(sink, it.x, it.y, .72 * r);
  function fork(x: number, y: number, sx: number, sy: number, turn: number, tint: number): void {
    if (!frame || !sink.part) return;
    const w = 30 * Math.abs(sx), h = 23 * Math.abs(sy);
    sink.part(ROOT, x, y, frame.w * sx, frame.h * sy, turn, tint, 1,
      156 / frame.w, 88 / frame.h, false, x - w, y - h, x + w, y + h);
  }

  // Two hooked canes in radius units. Finish one before drawing the other
  // so the bark separates them at the crossing, not at each knuckle.
  function cane(turn: number): void {
    const c = Math.cos(turn) * r;
    const s = Math.sin(turn) * r;
    if (root) {
      // Only the hooked root below the Creeper's jaw. Join the cut ends
      // at the crossing; the outer fingers stay inside the broken rim.
      const scale = .0106 * r;
      for (const side of [-1, 1]) {
        const x = it.x + side * (.26 * c + .14 * s);
        const y = it.y + side * (.26 * s - .14 * c);
        fork(x, y, side * scale, -side * scale, turn, 0xffffff);
      }
      return;
    }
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

  // The last tell and the live disk share the inner tangle. Only the
  // actual slow carries amber barbs out into the broken rim's gaps.
  if (live) for (const turn of forks) {
    const c = r * Math.cos(turn), s = r * Math.sin(turn);
    // Turn the Creeper's pale fork out into each gap only while slowing.
    // Its outer corner stays inside the disk. A wall may cut one barb
    // even when all four centre roots are clear.
    if (it.card === SNAGS && root) {
      const x = it.x + .65 * c, y = it.y + .65 * s;
      const scale = .008 * r, angle = turn - .5;
      if (!cuttingCrop(sink, x, y, 30 * scale, 23 * scale, angle)) {
        fork(x, y, scale, scale, angle, 0xffc574);
        continue;
      }
    }
    for (const edge of [true, false]) {
      sink.add('box', it.x + .61*c, it.y + .61*s, r * (edge ? .54 : .48),
        r * (edge ? .16 : .08), turn, edge ? BARK : RIDGE, 1);
      sink.add('tri', it.x + .79*c - .08*s, it.y + .79*s + .08*c,
        r * (edge ? .34 : .23), r * (edge ? .25 : .13), turn + 2.15, edge ? BARK : TIP, 1);
    }
  }

  // The last tell key already holds the hooks. Flick one amber leaf
  // off the fork at activation, inside the broken rim and its wall cuts.
  if (!live || it.liveAt === undefined || sink.now === undefined) return;
  const age = sink.now - it.liveAt;
  if (age < 0 || age >= 12) return;
  const t = (it.flags & REDUCE_MOTION_BIT) !== 0 ? 0.5 : age / 12;
  // A mounted rider over the lock hides the upper fork behind the horse.
  // Flick below the health bar through the near rim gap. The Alpha
  // leaves its snag at its own feet and keeps the original upper flick.
  const near = it.card === SNAGS;
  const x = it.x + r * (near ? .06 - .12 * t : .13 + .26 * t);
  const y = it.y + r * (near ? .85 + .06 * Math.sin(Math.PI * t)
    : -(.32 + .15 * t + .1 * Math.sin(Math.PI * t)));
  const turn = near ? 1.35 + 1.3 * t : -1.35 + 1.3 * t;
  const scale = r * Math.min(1, 3 * (1 - t));
  sink.add('diamond', x, y, scale * 0.15, scale * 0.09, turn, BARK, 1);
  sink.add('diamond', x, y, scale * 0.12, scale * 0.06, turn, 0xefba63, 1);
}

const forks = Array.from({ length: CUE.arcs }, (_, i) =>
  (CUE.firstDeg + CUE.arcDeg / 2 + (i + .5) * 360 / CUE.arcs) * Math.PI / 180);
