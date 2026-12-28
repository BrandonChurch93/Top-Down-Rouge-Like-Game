import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';
import { wealdStrike } from './strike-weald';
import { oakStrike } from './strike-oak';
import { moorStrike } from './strike-moor';
import { tidalStrike } from './strike-tidal';
import { basinStrike } from './strike-basin';
import { cryptStrike } from './strike-crypt';
import { shardsStrike } from './strike-shards';
import { avalancheStrike } from './strike-avalanche';
import { smelterStrike } from './strike-smelter';
import { cindersStrike } from './strike-cinders';
import { bloomStrike } from './strike-bloom';
import { bellsStrike } from './strike-bells';
import { mirrorStrike } from './strike-mirror';
import { courtStrike } from './strike-court';
import { marbleStrike } from './strike-marble';

// The parent paints the contact area and rim. Each effect runs once on that
// same clipped ground layer, never on the outline repeated over the rider.
const strikes = new Map<string, typeof oakStrike>([
  ['W3', wealdStrike], ['W5', wealdStrike], ['W6', oakStrike],
  ['B1', moorStrike], ['B2', tidalStrike], ['B3', moorStrike],
  ['B4', basinStrike], ['B5', tidalStrike], ['B6', basinStrike],
  ['D4', cryptStrike], ['D6', cryptStrike],
  ['F2', shardsStrike], ['F5', shardsStrike], ['F6', avalancheStrike],
  ['A3', smelterStrike], ['A5', cindersStrike], ['A6', cindersStrike],
  ['G1', bloomStrike], ['G3', bellsStrike], ['G5', mirrorStrike],
  ['G7', mirrorStrike], ['G8', courtStrike],
  ['R4', marbleStrike], ['R5', marbleStrike],
]);

export function lordStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent' ||
      it.line || it.edges || !it.card) return;
  strikes.get(it.card)?.(it, card, sink, n, w);
}
