import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { CHEVRON, REDUCE_MOTION_BIT, chevronStep, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

/** W3 roots draw into the lock; W5 splinters travel away from the axe. */
export function rootsTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  if (it.form !== 'tell' || it.seen === 'spent' || (it.card !== 'W3' && it.card !== 'W5')) return false;
  const t = it.t > 0 ? Math.min(it.t, 1) : 0;
  const run = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  // Reserve enough space for both corners of a surrounded stroke.
  const pad = w.surround + Math.max(0, w.dark + w.pale - n.outsetL);
  const room = card.r - pad - w.pale / 2 - w.surround;
  if (!(room > 0) || !Number.isFinite(card.x + card.y + room)) return false;

  type Point = readonly [number, number];
  function stroke([x, y]: Point, [a, b]: Point, dark: boolean): void {
    const extra = dark ? 2 * w.surround : 0;
    sink.add('box', card.x + (x + a) / 2, card.y + (y + b) / 2,
      Math.hypot(a - x, b - y) + extra, w.pale + extra, Math.atan2(b - y, a - x),
      dark ? n.edge : n.palette.bright, 1);
  }

  if (it.card === 'W3') {
    if (card.kind !== 'round' || card.hole !== 0) return false;
    // Keep the five anchors still. Grow each fork down a spiral rather
    // than rotating the whole landing ring or pulsing the centre.
    const depth = .32 + .68 * run;
    const key = 'field-la2/enemy_la2_root_creeper';
    const art = sink.part && frameInfo(key);
    // Lay all forks before the ink so no root can hide a neighbouring tell.
    for (const pass of ['wood', 'ink', 'light'] as const) {
      if (pass === 'wood' && (!art || art.w !== 192 || art.h !== 131)) continue;
      const dark = pass === 'ink';
      for (let i = 0; i < 5; i++) {
        const start = i * 2 * Math.PI / 5;
        function root(p: number, bend = 0): Point {
          const angle = start + p * (.55 + .65 * p) + bend;
          const radius = room * (1 - .9 * p);
          return [radius * Math.cos(angle), radius * Math.sin(angle)];
        }
        if (pass === 'wood') {
          // The Creeper's trailing fork, not its head. At half progress
          // the centre is .45*depth inside the ring; the crop uses .4.
          const [x,y] = root(depth/2), [a,b] = root(depth);
          const cx = card.x + x, cy = card.y + y, size = room * depth * .4;
          const scale = size / Math.hypot(41,30);
          if (!cutting(sink, cx, cy, size))
            sink.part?.(key, cx, cy, 192*scale, 131*scale, Math.atan2(b-y,a-x) - Math.atan2(60,-82),
              0xffffff, 1, 41/192, 100/131, false, cx-41*scale, cy-30*scale, cx+41*scale, cy+30*scale);
          continue;
        }
        let last = root(0);
        for (let j = 1; j <= 5; j++) {
          const next = root(depth * j / 5);
          stroke(last, next, dark);
          if (j === 2) stroke(next, root(depth * .72, -.34), dark);
          last = next;
        }
      }
    }
    return true;
  }

  if (card.kind !== 'lane' || it.mark !== 'boltLine') return false;
  const { len, turn, reach } = laneFrame(card);
  const split = Math.min(room / 2, CHEVRON.armL * .7);
  // On the round Bolt line keep the entire split tail inside the end cap.
  // A coincident capsule with no stored bearing must not invent a heading.
  if (!card.square && !len) return false;
  const end = card.square ? reach - (card.r - room) : Math.sqrt(room * room - split * split);
  const length = len + 2 * end;
  if (!(length > w.pale) || !Number.isFinite(length + turn)) return false;
  const ux = Math.cos(turn), uy = Math.sin(turn);
  const at = (x: number, y: number): Point => [ux * x - uy * y, uy * x + ux * y];
  const dash = Math.min(2 * CHEVRON.armL, length);
  const lead = dash + (length - dash) * run;
  const pitch = dash + CHEVRON.gapL;
  const bark = 'props-la2/long';
  const log = sink.part && frameInfo(bark);
  if (sink.part && log?.w === 256 && log.h === 99) {
    // Send the splintered end first. Keep the painted heel inside the
    // same split and stop short of the nose, even on a round end cap.
    const hw = .44*dash, hh = .94*split;
    for (let i = 0; i < CHEVRON.trainMost && lead - i*pitch >= dash; i++) {
      const d = lead - i*pitch - end - dash/2;
      const x = card.x + ux*d, y = card.y + uy*d;
      if (!cutting(sink, x, y, Math.hypot(hw,hh)))
        sink.part(bark, x, y, -256*2*hw/109, (i%2 ? -1 : 1)*99*2*hh/81, turn, 0xffffff, 1,
          54.5/256, 58.5/99, false, x-hw, y-hh, x+hw, y+hh);
    }
  }
  // Each sliver has a chipped heel and a longer, pointed nose. Follow
  // the first with complete slivers only; no wrapped dash at the far end.
  for (const dark of [true, false]) {
    for (let i = 0; i < CHEVRON.trainMost && lead - i * pitch >= dash; i++) {
      const tip = lead - i * pitch - end;
      const side = i % 2 ? -split : split;
      const joint = at(tip - dash * .62, side * .25);
      stroke(at(tip - dash, side), joint, dark);
      stroke(at(tip - dash * .86, -side * .6), joint, dark);
      stroke(joint, at(tip, 0), dark);
    }
  }
  return true;
}
