import type { WorldItem, WorldSink } from '../../contracts/world';
import { CHEVRON, REDUCE_MOTION_BIT, chevronStep, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

/** W3 roots draw into the lock; W5 splinters travel away from the axe. */
export function rootsTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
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
    for (const dark of [true, false]) {
      for (let i = 0; i < 5; i++) {
        const start = i * 2 * Math.PI / 5;
        function root(p: number, bend = 0): Point {
          const angle = start + p * (.55 + .65 * p) + bend;
          const radius = room * (1 - .9 * p);
          return [radius * Math.cos(angle), radius * Math.sin(angle)];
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
