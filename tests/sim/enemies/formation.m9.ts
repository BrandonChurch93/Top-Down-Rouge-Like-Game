// The M9 row of the land rule of src/sim/enemies/formation.ts (Geometric Formation, LA8: game-plan/
// ENEMIES-behaviours.md l.603 to l.612), read by m9.test.ts. The card has no tell of a body's own: a Dawn
// Lancer plays its Ram in the real module, on an axis of the floor, and what it lays on the ground is
// counted (l.606: "Ram shows one neutral aim line and the Charge lane. Use FX6-3 sweeping lane"). The row
// fails if the lane was not the rule's (off the axis, or outside the rule's count). Every number is read
// from the data. This file is the rule's builder's own.
import { bodyId } from '../../../src/sim/enemies/index';
import { FORMATION_CARRIERS, GRID_AXES, formationMeasures, inPattern } from '../../../src/sim/enemies/formation';
import { keysOf } from '../../../src/sim/enemies/hand';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { num } from '../../../src/sim/enemies/reads';
import { makeBed } from './driver';
import { none, watch } from './m9-row';
import type { M9Laid, M9Row } from './m9-row';

const CARD = 'Geometric Formation, LA8 Swarmer, Skirmisher and Charger';
const LAND = 'LA8';
const RAM = 'Ram, Telegraphed Charger';
const CAP = 'LandRule.GeometricFormationCap';

/** A Dawn Lancer on an axis that holds the rider in the Ram's band and within the sideways bound: its Ram, tell to recovery. */
function ram(): M9Laid {
  const bed = makeBed();
  bed.state.meta.level = { ...bed.state.meta.level, land: Number(LAND.replace(/\D/g, '')), level: 1 };
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  const m = formationMeasures();
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, LAND, FORMATION_CARRIERS.ram), 'regular', { x: rider.x + (num(RAM, 'rangeFrom_L') + num(RAM, 'range_L')) / 2, y: rider.y + m.ramSide / 2 });
  const seen = watch(bed, e, RAM.split(',')[0]!.trim());
  const limit = bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(num(RAM, 'cooldown_s'));
  for (let i = 0; i < limit && keysOf(e).st !== 'tell'; i++) bed.step(1, seen.note);
  const k = keysOf(e);
  if (k.st !== 'tell') throw new Error('The Lancer began no Ram');
  if (!GRID_AXES.some((a) => a.x === k.dx && a.y === k.dy) || !inPattern(bed.state, e)) throw new Error('The Ram was not the rule\'s: its lane lies on no axis of the floor');
  bed.step(bed.ctx.ticks(num(RAM, 'tell_s')) + bed.ctx.ticks(num(RAM, 'strike_s')) + bed.ctx.ticks(num(RAM, 'recovery_s')), seen.note);
  return seen.count();
}

export const M9_ROWS: readonly M9Row[] = [
  { heading: CARD, form: 'regular', lay: none, play: ram },
];
