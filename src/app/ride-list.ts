// THE RIDE'S LIST OF SINGLE PICTURES (the lead's ruling of Dec 4, 2026, 6:25 PM MT: "The app tells the ride
// with its list ... every single picture this ride can show: its hands, its chests, an evolution's reveal, the
// HUD's slots, Pause. The NARROWEST TRUE list is yours to give, from the data's own pool for this save and
// this mount, by a door the game has; lay no second copy of a rule of the offers ... a list too wide costs
// memory off the card, a list too narrow is the fault itself").
//
// THE DOOR: the cards' own pool of the run, `poolOf` (src/sim/cards/hand.ts, exact-rules A3: "fixed at Ride":
// the starter, the weapons open from the first run, the save's bought unlocks, the level's loan, and the
// relics). No rule of the offers is laid here: what a hand deals, what a chest gives and when a recipe is
// ready stay the rules' own. The list is what the pool can BECOME, each by a door the game has:
//   an item of the pool itself (a hand's card, a HUD's slot, Pause, the found weapon's banner);
//   the partners a card's foot shows beside its line (`partnerItems`, src/ui/card-lines.ts: a weapon's relic,
//     the weapons a relic evolves, in the pool or not: "Evolves {a} or {b}" names and shows both);
//   a weapon's evolved form (`shownItem`, src/ui/item-art.ts: the picture a slot that has evolved is shown by);
//   a fusion whose parents are all of the pool (`fusionParents`, src/sim/cards/pool.ts).
// PICK (game-plan/GAME-PLAN-exact-rules.md l.13, A3: "fixed at Ride"; l.53, D4, a fusion's parents): a ride
// carries nothing that is not of its pool or made of it, so a fusion with a parent outside the pool is not on
// the list. Easiest to undo: one line below (every fusion of the data instead). A picture asked that is not on
// the list is fetched all the same (src/ui/paint.ts `Kit.ask`: never a hole), and the helper's played check
// (tests/ui/ride-list.test.ts) is what catches a list too narrow.
import { fusions, proseNumber } from '../data/index';
import { poolOf } from '../sim/cards/hand';
import { stageId } from '../sim/cards/told';
import { factsOf } from '../sim/weapons/recipes';
import { fusionParents, kindOf } from '../sim/cards/pool';
import type { RunStart, Slot, State } from '../sim/contract/index';
import { partnerItems } from '../ui/card-lines';
import { cueAddress, itemAddress, shownItem } from '../ui/item-art';

/** The form of a weapon that has evolved (src/sim/contract/types.ts, `Slot.form`). */
const EVOLVED = 'evolved' satisfies Slot['form'];

/** The addresses of the single pictures a ride can show, from the pool of its start: each once, sorted. */
export function ridePictures(state: State): string[] {
  const pool = poolOf(state);
  const open = new Set(pool);
  // What a card of each item shows beside its partner line.
  const partners = pool.flatMap((item) => partnerItems(kindOf(item), item));
  // A relic has no evolved form and is shown by itself; a weapon by its evolved form.
  const evolved = pool.map((item) => shownItem({ item, form: EVOLVED }));
  const fused = Object.keys(fusions).filter((id) => { const parents = fusionParents(id); return parents.length > 0 && parents.every((parent) => open.has(parent)); });
  // Pause shows the current stage from the first carry, not just the final
  // evolution. Keep those cues ready without loading unrelated lines.
  const elements = new Set(pool.flatMap(item => factsOf(item)?.element ?? []));
  const stages = proseNumber('mutation_final_stage');
  const cues = [...elements].flatMap(element =>
    Array.from({ length: stages }, (_, i) => cueAddress(stageId(element, i + 1))));
  return [...new Set([...pool, ...partners, ...evolved, ...fused].map(itemAddress).concat(cues))].sort();
}

/**
 * The same list from a ride's START, before the ride is begun: the page asks for the pictures at the press,
 * beside the land (the lead's ruling of Dec 5, 2026, 9:10 PM MT: "the icons are asked at the press beside the
 * land"), when no state of the ride stands yet. The pool is the start's own (`poolOf` reads the starter, the
 * bought unlocks and the loan of `state.meta.start` and nothing else of the state), so the list is the one the
 * ride is told when it begins; tests/app/ride-at-press.test.ts holds the two equal on a ride begun.
 */
export function startPictures(start: RunStart): string[] {
  return ridePictures({ meta: { start } } as unknown as State);
}
