import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';
import { oakTell } from './tell-w6';
import { basinTell } from './tell-b6';
import { horizonsTell } from './tell-d5';
import { pillarsTell } from './tell-d7';
import { rimeTell } from './tell-f7';
import { bellowsTell } from './tell-a3';
import { draughtTell } from './tell-a7';
import { courtTell } from './tell-g8';
import { marbleTell } from './tell-r4';
import { edictsTell } from './tell-r5';

// Only the front changes. The parent painter still clips the whole mark,
// lays the wash and rim once, and handles spent marks before dispatch.
const tells = new Map<string, typeof oakTell>([
  ['W6', oakTell],
  ['B6', basinTell],
  ['D5', horizonsTell],
  ['D7', pillarsTell],
  ['F7', rimeTell],
  ['A3', bellowsTell],
  ['A7', draughtTell],
  ['G8', courtTell],
  ['R4', marbleTell],
  ['R5', edictsTell],
]);

export function lordTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'tell' || !it.card) return false;
  return tells.get(it.card)?.(it, card, sink, n, w) ?? false;
}
