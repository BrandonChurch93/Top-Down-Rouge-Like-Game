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
import { solidsOf } from '../contract/index';
import type { Ctx, Enemy, Hazard, State } from '../contract/index';
import { clipShare } from './clip';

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

/**
 * A GIANT (R89, kit/REQUESTS.md; game-plan/ENEMIES-bosses.md l.612, LR74: "a giant ... is a regular made
 * large, so in lands 2 to 8 it also carries its land's rule wherever its regular carries it"): a body of the
 * boss's own, of the giant's form. The rules of this agent answer for one through the contract's four calls
 * (EnemiesModule.landRuleAim, landRuleStart, landRuleCarry, landRuleEnded), which the module's door hands
 * on to the list of rules (rules.ts) as a regular's hand does.
 * WHAT A RULE MAY NOT ASK OF A GIANT: the enemies' own bag and their own tables. The body's keys of state
 * (hand.ts, keysOf), its roster body (bodies.ts, rosterBody: the data holds no roster body for a giant's
 * id), and every word of the Host that reads them (way, step, place, mayStart). Each has a reading of the
 * contract's alone beside it, named where it is asked.
 */
export function isGiant(e: Enemy): boolean {
  return e.owner === 'boss' && e.form === 'giant';
}

/** The shown names by a body's id, by the data they were read from. Nothing of a run stands here. */
const shown = new WeakMap<Ctx['data'], Map<Enemy['body'], string>>();

/**
 * The name the plan shows for a giant's body: its row of the catalogue, which the boss finds its id by
 * (src/sim/boss/kit.ts, bodyIdOf: "the id of its row in the plan's catalogue"). The empty name for an id the
 * catalogue does not hold.
 */
export function giantName(ctx: Ctx, e: Enemy): string {
  let of = shown.get(ctx.data);
  if (!of) shown.set(ctx.data, (of = new Map<Enemy['body'], string>()));
  let name = of.get(e.body);
  if (name === undefined) {
    name = '';
    for (const group of Object.values(ctx.data.tables.catalogue)) {
      const row = group.items[e.body];
      if (row !== undefined) name = row['Shown name']?.raw ?? '';
    }
    of.set(e.body, name);
  }
  return name;
}

/**
 * True while a card of a giant's is under way: a hazard of the boss's that hurts stands for its body (the
 * boss lays each strike of a fight's body as a hazard of its own with the body's number, from its tell:
 * ENEMIES-bosses.md l.128; src/sim/boss/index.ts). `since`: no hazard told before that tick is counted.
 * PICK (R89 gives a rule no word of a giant's state, and the boss's loop stands in the boss's own bag, which
 * no other module reads): the hazards are the contract's. To undo: a word of the seam that says it.
 */
export function giantInCard(state: State, e: Enemy, since = -1): boolean {
  return state.hazards.some((h) => giantCard(h, e, since));
}

/** One hazard as giantInCard reads it: the boss's, for this body, one that hurts and still stands, told no earlier than `since`. */
export function giantCard(h: Hazard, e: Enemy, since = -1): boolean {
  return h.owner === 'boss' && h.ownerId === e.id && h.phase !== 'spent' && h.effect === undefined && (since < 0 || (h.tellAt ?? since) >= since);
}

/**
 * The share of a straight way a giant's body may go: the contract's clip of a ground body against the
 * field's solids and a locked ring's wall, with no slide, as the module's own way reads it for a body of
 * the ground (index.ts, Host.way; clip.ts). A giant is a body of the ground (ENEMIES-bosses.md l.606 to
 * l.613: each is a regular of the ground made large).
 */
export function giantWay(state: State, e: Enemy, dx: number, dy: number): number {
  return clipShare(state, e, { x: dx, y: dy }, solidsOf(state));
}
