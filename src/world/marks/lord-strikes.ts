import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';
import { gateStrike } from './strike-gate';
import { stagStrike } from './strike-stag';
import { wealdStrike } from './strike-weald';
import { oakStrike } from './strike-oak';
import { moorStrike } from './strike-moor';
import { tidalStrike } from './strike-tidal';
import { basinStrike } from './strike-basin';
import { sunStrike } from './strike-sun';
import { dunesStrike } from './strike-dunes';
import { cryptStrike } from './strike-crypt';
import { borealStrike } from './strike-boreal';
import { shardsStrike } from './strike-shards';
import { diamondsStrike } from './strike-diamonds';
import { avalancheStrike } from './strike-avalanche';
import { flueStrike } from './strike-flue';
import { ironStrike } from './strike-iron';
import { smelterStrike } from './strike-smelter';
import { cindersStrike } from './strike-cinders';
import { bloomStrike } from './strike-bloom';
import { glassStrike } from './strike-glass';
import { bellsStrike } from './strike-bells';
import { mirrorStrike } from './strike-mirror';
import { courtStrike } from './strike-court';
import { terraceStrike } from './strike-terrace';
import { bladesStrike } from './strike-blades';
import { marbleStrike } from './strike-marble';
import { wingsStrike } from './strike-wings';
import { hingeStrike } from './strike-hinge';

// The parent paints the contact area and rim. Each effect runs once on that
// same clipped ground layer, never on the outline repeated over the rider.
const strikes = new Map<string, typeof oakStrike>([
  ['V2', gateStrike], ['V4', gateStrike],
  ['W1', stagStrike], ['W2', stagStrike],
  ['W3', wealdStrike], ['W5', wealdStrike], ['W6', oakStrike],
  ['B1', moorStrike], ['B2', tidalStrike], ['B3', moorStrike],
  ['B4', basinStrike], ['B5', tidalStrike], ['B6', basinStrike],
  ['D1', sunStrike], ['D2', dunesStrike], ['D3', dunesStrike],
  ['D4', cryptStrike], ['D5', sunStrike], ['D6', cryptStrike], ['D7', sunStrike],
  ['F1', borealStrike], ['F2', shardsStrike], ['F4', diamondsStrike],
  ['F5', shardsStrike], ['F6', avalancheStrike], ['F7', diamondsStrike],
  ['A1', flueStrike], ['A2', ironStrike], ['A3', smelterStrike],
  ['A4', ironStrike], ['A5', cindersStrike], ['A6', cindersStrike], ['A7', flueStrike],
  ['G1', bloomStrike], ['G2', glassStrike], ['G3', bellsStrike],
  ['G5', mirrorStrike], ['G6', glassStrike], ['G7', mirrorStrike], ['G8', courtStrike],
  ['R1', terraceStrike], ['R2', terraceStrike], ['R3', bladesStrike],
  ['R4', marbleStrike], ['R5', marbleStrike], ['R6', wingsStrike], ['R7', hingeStrike], ['R8', wingsStrike],
]);

export function lordStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent' ||
      it.line || it.edges || !it.card) return;
  strikes.get(it.card)?.(it, card, sink, n, w);
}
