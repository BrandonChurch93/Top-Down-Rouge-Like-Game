// THE CAST BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `patch` asked with `cast`): the
// sheet of the caltrop patches as ONE field (the lead's ruling of Dec 5, 2026, 4:22 AM MT: "ONE outline about
// the union of the cast's discs, the wash laid ONCE over the union ... The scene hands each patch the discs
// of its cast").
//
// The scene hands no cast yet (its builder's yes of 4:27 AM MT names its round: T48), so this page's painter
// stands on the line of every mark (dev/own-mark.ts) and hands the game's own painter each LIVE item that
// wears the painter's word of lingering ground a second time with `cast`: the discs of every live hazard of
// the loaded state that is lingering ground (Hazard.again), by the hazard's own shape, ascending hazard id,
// the same list on each. The page lays one cast alone (dev/patch-lay.ts: one group), so the group is not
// asked. Every other item goes to the game's painter as it came.
//
// AND THE OFFER, a sheet's alone and nothing of the game (the same ruling: "ONE OFFER with fewer, broader
// stripes ... an offer, nothing built; if it departs from the fixture's numbers say by how much"): while it
// is asked, the two numbers of the fixture FX8-4 that say how close and how broad the stripes are
// (numbers.ts, PATCH.stepL and PATCH.lineOfDark) are held at OFFER's multiples for this page's pictures; no
// file of the game reads this one, and the numbers stand as the fixture's again when it is asked off.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import type { State } from '../../../sim/contract/index';
import { PATCH } from '../numbers';
import { patchWord } from '../paint';
import { overOwnMark } from './own-mark';

/** A disc of the cast, as the scene's builder said yes to it: the card's, not grown. */
interface Disc { x: number; y: number; r: number }

let cast: Disc[] | null = null;
let built: WorldPainter | null = null;

const overMark: WorldPainter = (it, sink) => {
  if (cast === null || cast.length < 2 || !patchWord(it.mark) || it.form !== 'live') { built!(it, sink); return; }
  built!({ ...it, cast } as WorldItem, sink);
};

/**
 * From now on hand every live patch of `state` the discs of its cast (`null`: the game as built, no cast).
 * To be called once the door was, and after the page's other views of a mark: the last put stands.
 */
export function castOver(state: State | null): void {
  cast = state === null ? null : state.hazards
    .filter((h) => h.phase === 'live' && h.again !== undefined && h.shape.kind === 'circle')
    .sort((a, b) => a.id - b.id)
    .map((h) => { const s = h.shape as { x: number; y: number; r: number }; return { x: s.x, y: s.y, r: s.r }; });
  const own = overOwnMark(overMark);
  if (own !== null) built = own;
}

/**
 * THE OFFER'S DEPARTURE FROM THE FIXTURE, said once: a stripe twice as far from the next and twice as
 * broad, so half as many stripes over the same share of the ground; the way they run, the lattice, the
 * colour and the strength are the fixture's and the plan's.
 */
export const OFFER = { step: 2, wide: 2 } as const;
const FIXTURE = { stepL: PATCH.stepL, lineOfDark: PATCH.lineOfDark } as const;

/** The stripes of this page's pictures from now on: the offer's, or the fixture's (false). */
export function stripesOffered(on: boolean): void {
  const p = PATCH as { stepL: number; lineOfDark: number };
  p.stepL = on ? FIXTURE.stepL * OFFER.step : FIXTURE.stepL;
  p.lineOfDark = on ? FIXTURE.lineOfDark * OFFER.wide : FIXTURE.lineOfDark;
}
