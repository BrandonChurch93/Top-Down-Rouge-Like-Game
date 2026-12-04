// The land a land rule is of (game-plan/ENEMIES-behaviours.md l.506 to l.515, the land rule table: "LA7: Fae
// Glamour", "LA8: Geometric Formation", each rule under its land's name with its three bodies): asked first
// by every call of a rule, so that on a level of another land the rule asks nothing of a body.
// WHY (the lead's order of Dec 3, 2026, on the weapons' agent's measure of a first-level ride): the frame
// calls a rule for every body on every tick on every land.
// PICK (l.517: "Other regular bodies of that role and arena helpers keep the plain attack unless the fight
// explicitly calls for the land variant"; the table names a rule by its land, and the plan has no word on a
// carrier that stands on a level of another land): there the body keeps its plain attack. The director takes
// a level's bodies from its own land's roster, so no ride of the game holds such a body. To undo: let every
// call pass (onRuleLand true).
import type { Ctx, State } from '../contract/index';

/** For each list of carriers, by the data it was read from: the answer by the land's number. Nothing of a run stands here. */
const kept = new WeakMap<Ctx['data'], Map<readonly string[], boolean[]>>();

/**
 * True on a level of a land whose roster holds one of the rule's carriers. `carriers`: the rule's own list
 * of names, the same list on every call (the answer is kept by it).
 */
export function onRuleLand(state: State, ctx: Ctx, carriers: readonly string[]): boolean {
  let of = kept.get(ctx.data);
  if (!of) kept.set(ctx.data, (of = new Map<readonly string[], boolean[]>()));
  let by = of.get(carriers);
  if (!by) {
    by = [];
    for (const land of ctx.data.tables.rosters) by[land.number] = land.bodies.some((b) => carriers.includes(b.name));
    of.set(carriers, by);
  }
  return by[state.meta.level.land] === true;
}
