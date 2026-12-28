import type { WorldItem, WorldShape, WorldSink } from '../../contracts/world';
import { enemyCardNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

const breath = 'B3. Mire Breath, The Drowned Baron';
const farDelay = ticksOf(enemyCardNumber(breath, 'Keys', 'time_s'));
const rush = ticksOf(enemyCardNumber(breath, 'Strike', 'duration_s')) - farDelay;

// The Baron's weathered copper, blue-green wash and peat. Keep the core's
// danger colours and the unbroken outer rim entirely in the mark painter.
const copper = 0x935838, bevel = 0xd69c64, water = 0x477778, foam = 0xacc9bc;
const peat = 0x70523c, silt = 0xa78657;

export function moorStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent' || it.edges || it.line
    || card.kind !== 'round' || card.hole !== 0 || (it.card !== 'B1' && it.card !== 'B3')) return;
  const r = card.r - w.dark - w.surround;
  if (!(r > 0) || !Number.isFinite(card.x + card.y + r)) return;
  const edge = Math.min(w.surround / r, 0.04);
  function part(shape: WorldShape, x: number, y: number, a: number, b: number, angle: number, colour: number) {
    sink.add(shape, card.x + x * r, card.y + y * r, a * r, b * r, angle, colour, 1);
  }
  function drop(x: number, y: number, a: number, b: number, angle: number, colour: number) {
    part('disc', x, y, a + edge, b + edge, angle, n.edge);
    part('disc', x, y, a, b, angle, colour);
  }

  if (it.card === 'B1') {
    // stampCard is live for one tick: show both upturned flukes at once.
    for (const side of [-1, 1]) {
      const up = -Math.PI / 2 + side * 0.36;
      drop(side * 0.58, -0.14, 0.23, 0.08, up, water);
      drop(side * 0.69, -0.43, 0.071, 0.04, up, foam);
      drop(side * 0.47, -0.39, 0.045, 0.064, 0, water);
      const bend = -side * 0.48;
      part('box', side * 0.32, 0.22, 0.44 + 2 * edge, 0.12 + 2 * edge, bend, n.edge);
      part('box', side * 0.32, 0.22, 0.44, 0.12, bend, copper);
      part('box', side * 0.31, 0.18, 0.38, 0.026, bend, bevel);
      const hook = -Math.PI / 2 - side * 0.26;
      part('tri', side * 0.47, 0, 0.42, 0.29, hook, n.edge);
      part('tri', side * 0.47, 0, 0.32, 0.20, hook, copper);
      part('tri', side * 0.44, 0, 0.23, 0.052, hook, bevel);
    }
    return;
  }

  if (it.strikeBeat !== 1 && it.strikeBeat !== 2) return;
  // Both hazards have the same liveAt. Only the far jet waits, and only
  // the live phase can show either one. Never restart from tell progress.
  let lift = 1;
  if (!(it.flags & REDUCE_MOTION_BIT) && it.liveAt !== undefined && sink.now !== undefined) {
    const elapsed = sink.now - it.liveAt - (it.strikeBeat === 2 ? farDelay : 0);
    const t = Math.max(0, Math.min(1, elapsed / rush));
    lift = 0.46 + 0.54 * Math.sin(Math.PI * t);
  }
  for (const side of [-1, 1]) {
    const x = side * 0.35, height = (side === 1 ? 0.64 : 0.48) * lift;
    const top = 0.12 - height;
    const tilt = -Math.PI / 2 - side * 0.13;
    drop(x, 0.12, 0.21, 0.074, 0, water);
    part('tri', x, top + height / 2, height + 0.16, 0.31, tilt, n.edge);
    part('tri', x, top + height / 2, height + 0.08, 0.23, tilt, peat);
    drop(x - side * 0.04, top, 0.105, 0.082, tilt, peat);
    part('disc', x - side * 0.07, top - 0.025, 0.035, 0.05, tilt, silt);
    drop(side * (0.43 + 0.1 * lift), top - 0.07, 0.076, 0.044, tilt + side * 0.63, silt);
  }
}
