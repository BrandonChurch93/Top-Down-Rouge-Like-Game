// The M9 row of the land rule of src/sim/enemies/glamour.ts (Fae Glamour, LA7: game-plan/
// ENEMIES-behaviours.md l.592 to l.601), read by m9.test.ts. The card has no tell of a body's own (l.595,
// "Copy has no danger mark or ground shadow"): a Gloam Hound comes on in the real module, and what the rule
// lays on the ground for it is counted: its copy, a cue that hurts nothing. The row fails if no copy stood
// whole beside the body. Every number is read from the data. This file is the rule's builder's own.
import { bodyId } from '../../../src/sim/enemies/index';
import { GLAMOUR_CARRIERS, GLAMOUR_RULE, copyOf, formed, glamourMeasures } from '../../../src/sim/enemies/glamour';
import { ruleCap } from '../../../src/sim/enemies/landrule';
import { num } from '../../../src/sim/enemies/reads';
import { makeBed } from './driver';
import { none, watch } from './m9-row';
import type { M9Laid, M9Row } from './m9-row';

const CARD = 'Fae Glamour, LA7 Flanker, Skirmisher and Splitter';
const LAND = 'LA7';
const CAP = 'LandRule.FaeGlamourCap';
const CUT_IN = 'Cut-in, Pack Flanker';

/** A Gloam Hound out of its card's range, through its arrival grace and the copy's threading in: the copy it shows. */
function copy(): M9Laid {
  const bed = makeBed();
  bed.state.meta.level = { ...bed.state.meta.level, land: Number(LAND.replace(/\D/g, '')), level: 1 };
  const own = bed.data.number(CAP);
  for (let level = 1; ruleCap(bed.state, bed.ctx, CAP) !== own; level++) bed.state.meta.level = { ...bed.state.meta.level, level };
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, LAND, GLAMOUR_CARRIERS[0]!), 'regular', { x: rider.x + num(CUT_IN, 'range_L') + bed.state.view.w / 6, y: rider.y });
  const seen = watch(bed, e, GLAMOUR_RULE);
  const limit = bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(glamourMeasures().appear) + 1;
  let whole = false;
  for (let i = 0; i < limit && !whole; i++) {
    bed.step(1, seen.note);
    const h = copyOf(bed.state, e);
    whole = h !== undefined && formed(bed.state, h);
  }
  if (!whole) throw new Error('The Hound showed no whole copy');
  return seen.count();
}

export const M9_ROWS: readonly M9Row[] = [
  { heading: CARD, form: 'regular', lay: none, play: copy },
];
