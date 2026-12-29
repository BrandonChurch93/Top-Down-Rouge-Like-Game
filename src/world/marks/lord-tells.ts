import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';
import { gateTell } from './tell-gate';
import { antlerTell } from './tell-w1';
import { rootsTell } from './tell-roots';
import { oakTell } from './tell-w6';
import { gatesTell } from './tell-b2';
import { breathTell } from './tell-b3';
import { undertow } from './undertow';
import { basinTell } from './tell-b6';
import { sandTell } from './tell-sand';
import { dustTell } from './tell-dust';
import { jawTell } from './tell-d4';
import { horizonsTell } from './tell-d5';
import { glassesTell } from './tell-d6';
import { pillarsTell } from './tell-d7';
import { borealTell } from './strike-boreal';
import { needlesTell } from './tell-f2';
import { lowDiamondsTell } from './tell-f4';
import { faultsTell } from './tell-f5';
import { avalancheTell } from './tell-f6';
import { rimeTell } from './tell-f7';
import { furnaceTell } from './tell-a1';
import { ironTell } from './tell-iron';
import { bellowsTell } from './tell-a3';
import { litanyTell } from './tell-a5';
import { chainTell } from './tell-a6';
import { draughtTell } from './tell-a7';
import { thornTell } from './tell-g1';
import { mirrorTell } from './tell-mirror';
import { queenTell } from './tell-g3';
import { truthTell } from './tell-truth';
import { courtTell } from './tell-g8';
import { pointTell } from './tell-r1';
import { divideTell } from './tell-r2';
import { processionTell } from './tell-r3';
import { marbleTell } from './tell-r4';
import { edictsTell } from './tell-r5';
import { hingeTell } from './tell-r7';
import { terraceTell } from './tell-r8';

// Only the front changes. The parent painter still clips the whole mark,
// lays the wash and rim once, and handles spent marks before dispatch.
const tells = new Map<string, typeof oakTell>([
  ['V2', gateTell], ['V4', gateTell],
  ['W1', antlerTell],
  ['W3', rootsTell],
  ['W5', rootsTell],
  ['W6', oakTell],
  ['B2', gatesTell],
  ['B3', breathTell],
  ['B4', undertow],
  ['B6', basinTell],
  ['D1', sandTell],
  ['D2', dustTell],
  ['D3', sandTell],
  ['D4', jawTell],
  ['D5', horizonsTell],
  ['D6', glassesTell],
  ['D7', pillarsTell],
  ['F1', borealTell],
  ['F2', needlesTell],
  ['F4', lowDiamondsTell],
  ['F5', faultsTell],
  ['F6', avalancheTell],
  ['F7', rimeTell],
  ['A1', furnaceTell],
  ['A2', ironTell],
  ['A3', bellowsTell],
  ['A4', ironTell],
  ['A5', litanyTell],
  ['A6', chainTell],
  ['A7', draughtTell],
  ['G1', thornTell],
  ['G2', mirrorTell],
  ['G3', queenTell],
  ['G5', truthTell],
  ['G6', mirrorTell],
  ['G7', truthTell],
  ['G8', courtTell],
  ['R1', pointTell],
  ['R2', divideTell],
  ['R3', processionTell],
  ['R4', marbleTell],
  ['R5', edictsTell],
  ['R7', hingeTell],
  ['R8', terraceTell],
]);

export function lordTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'tell' || !it.card) return false;
  return tells.get(it.card)?.(it, card, sink, n, w) ?? false;
}
