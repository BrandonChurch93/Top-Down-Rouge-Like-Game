// THE FRONT OF A KEPT MARK BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `front`): the sheet
// of the live front of `cone.front` and `ring.front` (the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3: "a
// dev lay that hands the word by hand").
//
// The scene under this page hands a live mark of the two words as the WHOLE printed footprint with its word
// and no `part` (the scene's wiring of WorldItem.part is not under this branch). So this page's painter stands
// on the line of every mark (dev/own-mark.ts) and hands the game's own painter each LIVE item of a word whose
// front is a band (src/sim/contract/marks.ts, markFrontOf) with `part` beside it, copied from the state's
// hazard of the item's id as the contract says the scene copies it (src/contracts/world.ts, WorldItem.part:
// of a sector `angle`, `arc`, `inner`, `outer` from Hazard.shape's `dir`, `halfAngle`, `rInner`, `rOuter`; of
// a ring `inner` and `outer`). Both of the scene's two items of the mark (the second, `line`, is its pale
// edge) are handed so. Every other item goes to the game's painter as it came. No file of the game reads
// this one.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import type { State } from '../../../sim/contract/index';
import { markFrontOf } from '../../../sim/contract/marks';
import { overOwnMark } from './own-mark';

let state: State | null = null;
let built: WorldPainter | null = null;
let handed = 0;

const over: WorldPainter = (it, sink) => {
  if (built === null) return;
  if (state !== null && it.form === 'live' && it.mark !== undefined && markFrontOf(it.mark) === 'band') {
    const h = state.hazards.find((z) => z.id === it.id);
    const s = h && h.phase === 'live' ? h.shape : null;
    const part = !s ? null
      : s.kind === 'sector' ? { angle: s.dir, arc: s.halfAngle, inner: s.rInner, outer: s.rOuter }
      : s.kind === 'ring' ? { inner: s.rInner, outer: s.rOuter }
      : null;
    if (part !== null) {
      if (!it.line) handed++;
      built({ ...it, part } as WorldItem, sink);
      return;
    }
  }
  built(it, sink);
};

/**
 * From now on hand every live mark of `to` whose word's front is a band the front that hurts beside it
 * (`null`: the game as built under this page, the whole mark live and no part). To be called once the door
 * was, and after the page's other views of a mark.
 */
export function frontsOver(to: State | null): void {
  state = to;
  if (to === null) return;
  const own = overOwnMark(over);
  if (own !== null) built = own;
}

/** How many marks the page handed with a front since it began. */
export const frontsHanded = (): number => handed;
