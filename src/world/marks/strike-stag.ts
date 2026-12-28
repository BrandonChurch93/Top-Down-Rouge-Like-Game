import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';
import { sweepPart } from './sweep';

const HORN = 0xcfa978, BRONZE = 0xa16a3c, BEVEL = 0xe3c68d;

export function stagStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent') return;
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  if (it.card === 'W1' && card.kind === 'lane' && card.square) {
    // laneCard already follows the moving head. A rim-shortened tine
    // can occupy its entire lane, in which case there is no liveBox.
    const { len, reach, turn } = laneFrame(card);
    const half = len / 2 + reach;
    const run = half - inset - Math.min(w.pale, half / 2);
    const room = card.r - inset;
    if (!(run > 0 && room > 0)) return;
    const x = (card.x + card.x2) / 2, y = (card.y + card.y2) / 2;
    const c = Math.cos(turn), s = Math.sin(turn);
    const tip = card.r < .45;
    // The broad crown branches out. Once it lifts, each narrow box
    // carries a single point; nothing spans the gap between them.
    for (const dark of [true, false]) {
      function point(a: number, b: number, u: number, v: number, width: number): void {
        const along = (a + u) * run / 2, across = (b + v) * room / 2;
        const dx = (u - a) * run, dy = (v - b) * room;
        sink.add('tri', x + c*along - s*across, y + s*along + c*across,
          Math.hypot(dx, dy) * (dark ? 1 : .78), width * (dark ? 1 : .55),
          turn + Math.atan2(dy, dx), dark ? n.edge : HORN, 1);
      }
      if (tip) point(-.94, 0, .96, 0, 1.42 * room);
      else for (const side of [-1, 1]) {
        point(-.64, side * .08, .88, side * .85, Math.min(.68 * run, .36 * room));
        point(-.15, side * .34, .91, side * .28, Math.min(.5 * run, .24 * room));
      }
    }
  }
  if (it.card !== 'W2' || card.kind !== 'wedge' || !(card.hole > 0)) return;
  const part = sweepPart(it);
  if (!part) return;
  // W2 sweeps towards increasing angles. The toe rides just behind
  // that edge, never ahead of it or on the harmless floor under the haft.
  const outer = card.r - inset;
  const depth = outer - card.hole - inset;
  if (!(depth > 0)) return;
  const span = Math.min(.42, 2 * part.arc);
  const start = part.angle + part.arc - span;
  function blade(from: number, to: number, inner: number, rim: number, colour: number): void {
    const r = outer - rim * depth;
    sink.add('sector', card.x, card.y, r, r, start + (from + to) * span / 2,
      colour, 1, (to - from) * span / 2, (outer - inner * depth) / r);
  }
  blade(.04, .98, .40, .05, n.edge);
  blade(.10, .92, .34, .11, BRONZE);
  blade(.10, .92, .19, .11, BEVEL);
  // Inward hook. Bound the base by the angle available even on the
  // first, very narrow slice. Its nearest point is the toe itself.
  const angle = start + .76 * span;
  const base = outer - .27 * depth, toe = outer - .76 * depth;
  const width = 2 * base * Math.tan(.20 * span);
  for (const dark of [true, false]) {
    const mid = (base + toe) / 2;
    sink.add('tri', card.x + Math.cos(angle) * mid, card.y + Math.sin(angle) * mid,
      (base - toe) * (dark ? 1 : .75), width * (dark ? 1 : .52), angle + Math.PI,
      dark ? n.edge : BRONZE, 1);
  }
}
