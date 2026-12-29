import type { WorldItem, WorldSink } from '../../contracts/world';
import { chevronStep, paintNumbers, REDUCE_MOTION_BIT } from './numbers';
import { widths } from './paint';
import { CINDER_FALL } from './cinder-card';
import { cutting, cuttingCrop } from './hole';
import { frameInfo } from '../sheets/pack';

const coal = 'fx-cinder/cinder';

// Shorten just the approach toward a wall. The visible coal must fit
// before the capsule's tangent; its tail still clips like the floor fill.
function approach(it: WorldItem, y: number, dx: number, dy: number, r: number): number {
  const boxes = it.paintCut?.boxes;
  if (!boxes) return 1;
  let share = 1;
  for (const b of boxes) {
    const vx = b.x2 - b.x, vy = b.y2 - b.y;
    const len2 = vx * vx + vy * vy;
    const u = len2 ? Math.max(0, Math.min(1, ((it.x - b.x) * vx + (y - b.y) * vy) / len2)) : 0;
    const nx = b.x + u * vx - it.x, ny = b.y + u * vy - y;
    const d = Math.hypot(nx, ny);
    const toward = dx * nx + dy * ny;
    if (toward > 0) share = Math.min(share, Math.max(0, d - b.size - r) * d / toward);
  }
  return share;
}

/** Harmless ash below all marks. Never repeat the hot splash or its rim. */
export function cinderAsh(it: WorldItem, sink: WorldSink): void {
  const { endAt, keptUntil, x, y, size } = it;
  const now = sink.now;
  if (now === undefined || endAt === undefined || keptUntil === undefined || now < endAt || now >= keptUntil) return;
  const t = (now - endAt) / (keptUntil - endAt);
  const key = it.flags & REDUCE_MOTION_BIT ? 2 : Math.floor(t * 3);
  for (const i of [-1, 0, 1]) {
    const dx = i * (.39 - .06 * key), dy = (.1 * key - .2) * (i ? 1 : .5);
    sink.add('diamond', x + dx * size, y + dy * size, .08 * size, .13 * size,
      i * .5, key ? 0x82746b : 0xb26f42, .7 * (1 - t));
  }
}

/** LA6 corpse pulse. The landing mark owns the fill, timer, both rims and
 * terrain cuts. Only the three coals and their low impact go into its sink. */
export function cinderFall(it: WorldItem, sink: WorldSink): void {
  if (it.kind !== 'hazard' || it.card !== CINDER_FALL || it.seen === 'spent' || it.line || it.edges ||
      (it.form !== 'tell' && it.form !== 'live')) return;
  const { x, size, liveAt, endAt } = it;
  const live = it.form === 'live';
  const now = sink.now;
  if (liveAt === undefined || endAt === undefined || !(endAt > liveAt) ||
      (now !== undefined && (now >= endAt || live !== (now >= liveAt)))) return;
  const n = paintNumbers(sink.highlightAttacks, sink.markPalette);
  const w = widths(n, sink.pointL, true, sink.pixelL);
  const inner = Math.min(size, size + n.outsetL - w.dark - w.pale - w.surround);
  // A death above the camera can leave a damaging crescent on screen.
  // Inscribe the details between the cut and the inner rim, keeping the
  // same landing point across the tell/live handoff and both paint passes.
  const cut = Math.max(0, (it.cinderTop ?? -Infinity) - (it.y - inner));
  const s = inner - cut / 2;
  const y = it.y + cut / 2;
  if (!(s > 0)) return;
  const still = (it.flags & REDUCE_MOTION_BIT) !== 0;
  const bright = n.palette.bright;
  const ember = 0xff9b39;
  const painted = frameInfo(coal);
  if (!live) {
    const t = Math.min(1, Math.max(0, it.t));
    const p = still && t < 1 ? chevronStep(t) : t;
    for (let i = -1; i <= 1; i++) {
      // A tall middle coal and two shorter ones converge on the actual feet.
      const side = Math.abs(i);
      const r = s * (.15 - .035 * side);
      const startX = i * .49 * s, startY = (-.46 + side * .34) * s;
      const share = approach(it, y, startX, startY, r);
      const cx = x + startX * share * (1 - p) + i * .25 * s * p;
      const cy = y + startY * share * (1 - p * p) + (startY + (.47 + .12 * i) * s) * p * p;
      const lean = -Math.PI / 2 + i * .32;
      const tail = 1 - .65 * p;
      // The rock sits four fifths along the cut. Retract the flame behind
      // it, keeping the rock on the original path. Pictures bypass cutSink.
      const length = r * (1.8 + 1.3 * tail);
      const back = .3 * length;
      if (painted && !cutting(sink, cx + Math.cos(lean) * back, cy + Math.sin(lean) * back,
          Math.hypot(length / 2, r))) {
        sink.picture(coal, cx, cy, length, 2 * r, lean + Math.PI, 0xffffff, 1, .8, .5);
        continue;
      }
      const tx = cx + Math.cos(lean) * r * tail, ty = cy + Math.sin(lean) * r * tail;
      sink.add('tri', tx, ty, 2.9 * r * tail, 1.87 * r, lean, n.edge, 1);
      sink.add('disc', cx, cy, r, r, 0, n.edge, 1);
      sink.add('tri', tx, ty, 2 * r * tail, 1.13 * r, lean, ember, 1);
      sink.add('disc', cx, cy, .67 * r, .67 * r, 0, bright, 1);
    }
    return;
  }

  // One flat splash, not another ring. Never repeat or leave a fire pool.
  const age = still ? 0 : ((now ?? liveAt) - liveAt) / (endAt - liveAt);
  const heat = 1 - age;
  const reach = s * (.57 + .23 * age);
  // The side coals span ±.17s vertically. The upright middle coal
  // extends .8 of its length above the feet and .2 below. Test their
  // actual bounds: the growing lateral reach is not vertical clearance.
  if (painted && !cuttingCrop(sink, x, y, reach, .17 * s, 0) &&
      !cuttingCrop(sink, x, y - .3 * .52 * s, .21 * s, .26 * s, 0)) {
    // Split the heat sideways at contact, flame ends meeting under the middle coal.
    for (const side of [-1, 1]) {
      sink.picture(coal, x + side * reach * .8, y, reach, .34 * s,
        side < 0 ? Math.PI : 0, 0xffffff, heat, .8, .5);
    }
    sink.picture(coal, x, y, .52 * s, .42 * s, Math.PI / 2, 0xffffff, heat, .8, .5);
    return;
  }
  sink.add('disc', x, y, reach, .22 * s, 0, n.edge, heat);
  sink.add('disc', x, y, .88 * reach, .15 * s, 0, ember, heat);
  sink.add('disc', x, y, .65 * reach, .085 * s, 0, bright, heat);
  for (const i of [-1, 1]) {
    const cx = x + i * reach * .69, cy = y - s * .23;
    sink.add('tri', cx, cy, .55 * s, .23 * s, -Math.PI / 2 + i * .98, n.edge, heat);
    sink.add('tri', cx, cy, .36 * s, .12 * s, -Math.PI / 2 + i * .98, bright, heat);
  }
}
