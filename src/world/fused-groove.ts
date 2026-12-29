import type { WorldSink } from '../contracts/world';
import type { PictureSink } from '../scenes/level/table';
import { frameInfo } from './sheets/pack';
import { marksmanOwn } from '../sim/boss/marksman';
import { grooveOf, slagGrooveOwn, SLAG_GROOVE_KEY } from '../sim/boss/marksman-la6';
import { kitNumber } from '../data/index';
import type { BossFight } from '../sim/contract/types';

type Heat = Exclude<ReturnType<typeof grooveOf>, 'cold'>;
type Ink = Pick<WorldSink, 'add'> & Pick<PictureSink, 'part'>;

export function fusedGrooveState(fight: BossFight | null, id: number, now?: number): Heat | undefined {
  if (!fight || fight.stage !== 'fight' || fight.enemyId !== id || !fight.own[SLAG_GROOVE_KEY]) return;
  const heat = grooveOf(fight);
  // The breech fuses at the third recoil. The bolt still travels its full
  // locked line before the open recovery replaces the firing pose.
  if (heat === 'flare' && now !== undefined) {
    const slag = slagGrooveOwn(fight);
    const count = kitNumber('M2', 'Tell', 'count');
    if (!slag.spent && slag.inside === count && marksmanOwn(fight).shots.some(s =>
      s.attack === 'burst' && s.nth === count - 1 && s.liveAt <= now && now < s.endAt)) return 'fused';
  }
  return heat === 'cold' ? undefined : heat;
}

/** Under the bolts. The marksman's neutral sector stays on the first bearing, even on a miss. */
export function fusedBand({ boss }: { boss: BossFight | null }, sink: Ink): void {
  if (!boss || boss.stage !== 'fight' || !boss.own[SLAG_GROOVE_KEY]) return;
  const sector = marksmanOwn(boss).neutral.find(mark => mark.kind === 'sector');
  if (!sector || sector.kind !== 'sector') return;
  const { x, y, rOuter, dir, halfAngle } = sector;
  const steps = Math.min(16, Math.ceil(rOuter / 0.76));
  for (const side of [-1, 1]) {
    const a = dir + side * halfAngle, u = Math.cos(a), v = Math.sin(a);
    for (let i = 1; i < steps; i++) {
      const r = rOuter * i / steps;
      const span = Math.min(0.46, r * 0.43);
      const cx = x + u * r, cy = y + v * r;
      sink.add('box', cx, cy, span, 0.065, a, 0x352c2b, 0.58);
      sink.add('box', cx, cy, span * 0.85, 0.035, a, 0xcfb497, 0.41);
      const offset = side * Math.min(0.24, r * halfAngle) * (i % 3 + 1) / 3;
      sink.add('diamond', cx + v * offset, cy - u * offset, 0.112, 0.062, a, 0x473330, 0.68);
    }
  }
}

// Breech and tip of the iron rail on the 320 x 268 right-facing cuts, including Dread.
const RAIL = {
  tell: [159, 60, 270, 65], strike: [143, 76, 253, 61],
  open: [159, 147, 263, 184], rest: [155, 81, 273, 94],
} as const;

/** Immediately after the field cut. Its signed width handles mirroring before lean. */
export function fusedGroove(heat: Heat | undefined, sink: Ink, x: number, y: number, w: number,
  h: number, rot: number, alpha: number, key: string, phase = 0, quiet = false): void {
  if (!heat || alpha <= 0) return;
  const [ax, ay, bx, by] = key.endsWith('_open') ? RAIL.open : key.endsWith('_tell') ? RAIL.tell
    : key.endsWith('_strike') ? RAIL.strike : RAIL.rest;
  const dx = (bx - ax) * w / 320, dy = (by - ay) * h / 268;
  const length = Math.hypot(dx, dy);
  const angle = rot + Math.atan2(dy, dx);
  const px = (ax / 320 - 0.5) * w, py = (ay / 268 - 1) * h;
  const left = x + px * Math.cos(rot) - py * Math.sin(rot);
  const top = y + px * Math.sin(rot) + py * Math.cos(rot);
  const u = Math.cos(angle), v = Math.sin(angle);
  // Copy the riveted stock band across the glowing channel, not the bolt
  // box above it. The lowered stock has its own slant baked into the cut.
  function shutter(): boolean {
    const open = key.endsWith('_open');
    if (!sink.part || (!open && !key.endsWith('_strike'))) return false;
    const art = frameInfo(key);
    if (art?.w !== 320 || art.h !== 268) return false;
    const mx = open ? 149 : 133, my = open ? 163 : 90;
    const hw = Math.abs(w) * 7/320, hh = h * 12/268;
    // Scorch the stock in place, then shut the same iron over the breech.
    sink.part(key, x, y, w, h, rot, 0x704335, alpha * .75, .5, 1, false,
      x + px - 3*hw, y + py + hh*.5, x + px + 3*hw, y + py + 1.75*hh);
    sink.part(key, left, top, w, h, rot, 0xffc498, alpha, mx/320, my/268, false,
      left-hw, top-hh, left+hw, top+hh);
    return true;
  }
  // The third bolt is still dangerous on the strike cut. Only the lowered
  // jammed stock counts down the opening, clearing from tip to breech.
  if (heat === 'fused' && key.endsWith('_open')) {
    const leftHot = 1 - (quiet ? Math.floor(phase * 3) / 3 : phase);
    const hot = length * leftHot;
    const xHot = left + u * hot / 2, yHot = top + v * hot / 2;
    sink.add('disc', xHot, yHot, hot * .5, length * .19, angle, 0xf78332, alpha * .55);
    sink.add('box', xHot, yHot, hot, length * .18, angle, 0xff742b, alpha);
    sink.add('box', xHot, yHot, hot, length * .085, angle, 0xfff4ce, alpha);
    shutter();
    sink.add('diamond', left + u * hot, top + v * hot, length * .27, length * .35, angle, 0xfff5cf, alpha);
    return;
  }
  const cx = left + u * length / 2, cy = top + v * length / 2;
  const fused = heat === 'fused';
  sink.add('disc', cx, cy, length, length * (fused ? 0.28 : 0.18), angle, 0xf78332, alpha * 0.48);
  sink.add('box', cx, cy, length, length * 0.068, angle, heat === 'glow' ? 0xd37737 : 0xffb353, alpha);
  if (heat === 'glow') return;
  sink.add('box', cx, cy, length * 0.92, length * (fused ? 0.064 : 0.035), angle, 0xfff4ce, alpha);
  if (fused && !shutter()) sink.add('diamond', left, top, length * 0.24, length * 0.29, angle, 0xfff5cf, alpha);
  for (let i = 0; i < 4; i++) {
    const t = (fused ? -0.08 : 0.68) + i * 0.09;
    sink.add('diamond', left + u * length * t, top + v * length * t - length * (0.12 + (i * 3 % 4) * 0.08),
      length * 0.048, length * 0.10, angle + 0.36, i % 2 ? 0xffbd67 : 0xfff4ce, alpha);
  }
}
