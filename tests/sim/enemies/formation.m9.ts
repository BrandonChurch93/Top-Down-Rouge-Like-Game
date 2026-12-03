// The M9 row of the land rule of src/sim/enemies/formation.ts (Geometric Formation, LA8: game-plan/
// ENEMIES-behaviours.md l.603 to l.612), read by m9.test.ts. The card has no tell of a body's own: a Dawn
// Lancer plays its Ram in the real module, on an axis of the floor, and what it lays on the ground is
// counted (l.606: "Ram shows one neutral aim line and the Charge lane. Use FX6-3 sweeping lane"). The row
// fails if the lane was not the rule's (off the axis, or outside the rule's count). Then a file of Marble
// Acolytes marches through its arrival grace, and its bracket is counted with the neutral cues (l.606:
// "Columns give a neutral broken ivory file bracket"); the row fails if the file did not march or laid no
// bracket. Every number is read from the data. This file is the rule's builder's own.
import { bodyId } from '../../../src/sim/enemies/index';
import { FILE_KEY, FORMATION_CARRIERS, FORMATION_RULE, GRID_AXES, fileMost, fileRelease, formationMeasures, inPattern, marchingIn } from '../../../src/sim/enemies/formation';
import { keysOf } from '../../../src/sim/enemies/hand';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { measure } from '../../../src/sim/enemies/bodies';
import { cardOf, num } from '../../../src/sim/enemies/reads';
import { makeBed } from './driver';
import type { Bed } from './driver';
import { none, watch } from './m9-row';
import type { M9Laid, M9Row } from './m9-row';

const CARD = 'Geometric Formation, LA8 Swarmer, Skirmisher and Charger';
const LAND = 'LA8';
const RAM = 'Ram, Telegraphed Charger';
const CAP = 'LandRule.GeometricFormationCap';

/** A bed of the real module on the rule's land, at a level where the rule's cap is its own setting. */
function bedOfLand(): Bed {
  const bed = makeBed();
  bed.state.meta.level = { ...bed.state.meta.level, land: Number(LAND.replace(/\D/g, '')), level: 1 };
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/** A Dawn Lancer on an axis that holds the rider in the Ram's band and within the sideways bound: its Ram, tell to recovery. */
function ram(): M9Laid {
  const bed = bedOfLand();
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

/**
 * A file of Marble Acolytes, as many as the card's count, on a row the rider is not near, with the file's
 * word in each bag as the side that sends a file writes it: its march through its arrival grace.
 */
function column(): M9Laid {
  const bed = bedOfLand();
  const rider = bed.state.rider.pos;
  const bearing = GRID_AXES.find((a) => a.x < 0)!;
  const gap = measure(cardOf(CARD), 'When', 'L', 0);
  if (gap === null) throw new Error('The card names no spacing of a file');
  const all = Array.from({ length: fileMost() }, (_, i) => {
    const e = bed.put(bodyId(bed.data, LAND, FORMATION_CARRIERS.file), 'regular', { x: rider.x + bed.state.view.w / 4 - bearing.x * gap * i, y: rider.y + fileRelease() + gap });
    e.ai[FILE_KEY] = { id: 1, x: bearing.x, y: bearing.y };
    return e;
  });
  const seen = watch(bed, all[0]!, FORMATION_RULE);
  const grace = bed.ctx.ticks(bed.data.number('arrival_grace_s'));
  bed.step(grace, () => {
    seen.note();
    if (all.some((e) => marchingIn(e) < 0)) throw new Error('The file did not march through its arrival grace');
  });
  if (all.some((e) => e.pos.y !== all[0]!.pos.y || e.vel.x * bearing.x <= 0)) throw new Error('The file did not march straight down its bearing');
  const got = seen.count();
  if (got.neutral === 0) throw new Error('The file laid no bracket');
  return got;
}

/** The card, played whole: the Lancer's lane and the file's bracket. */
function play(): M9Laid {
  const lane = ram();
  const file = column();
  return { marks: lane.marks + file.marks, before: lane.before && file.before, hits: lane.hits + file.hits, neutral: lane.neutral + file.neutral };
}

export const M9_ROWS: readonly M9Row[] = [
  { heading: CARD, form: 'regular', lay: none, play },
];
