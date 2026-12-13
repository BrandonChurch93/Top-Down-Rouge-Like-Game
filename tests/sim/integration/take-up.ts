// O158, clause 1 of the row (work/INTEGRATION.md, "O158, the row for the mapper"): THE GUARD OF THE BED
// AFTER A TAKE-UP FROM THE STORE: "after a take-up no hazard of an enemy, no shot and no weapon's shape
// under way stands, every body keeps its id, kind and health, and the same save taken up twice gives the
// same state."
// WHAT THE PLAN SAYS: game-plan/GAME-PLAN-exact-rules.md l.125, H4: "Resume restores the saved wave clock,
// health, build, position, facing, XP and gold; no offline simulation. For waves, place the saved enemy
// counts at legal screen-edge positions, in stable order" and "Respawn them with their matching saved type
// and current health"; l.119, H1: "enemy IDs and health" are kept, and "Do not attempt to save moving attack
// shots or tell progress for resuming combat".
// HOW IT READS THE STATE (READ in src/sim/contract/types.ts, no rule of its own):
//   - a strike of an enemy and a shot of an enemy are both a Hazard in state.hazards ("A pending hit shape or
//     a shot of an enemy or a boss"); one whose phase is 'spent' is no strike under way. A hazard of the
//     boss falls under the row's clause 3 (the fight made anew at its full warning) and is told the same way,
//     with its owner in the line;
//   - a weapon's swing, field and shot in flight are each a WeaponShape in state.shapes;
//   - a body is an Enemy that is not gone. Its kind is its data id, its role, its health class, its form and
//     whose it is; its health is hp and maxHp.
// THE BODIES, IN WORDS: no body stands after the take-up that the save did not hold; a body that stands
// holds its id, kind and health as saved; the bodies stand in the order the save held them; and in the
// waves (no fight in the save) every body of the save stands. In a fight the helpers go with the fight
// (the row's clauses 4 and 5), so a body the save held may be gone there: which, is the fight's owners' to
// hold, not this guard's.
// It reads two states and writes nothing. The take-up itself is `takeUp`: the save as the text a store
// would hold, through the loop's `resumeRide`.
import { resumeRide } from '../../../src/sim/index';
import type { Enemy, Hazard, Modules, Sim, State, WeaponShape } from '../../../src/sim/index';

/** What H1 and H4 keep of a body: its id, its kind and its health. */
export interface KeptBody {
  id: Enemy['id'];
  body: Enemy['body'];
  role: Enemy['role'];
  hpClass: Enemy['hpClass'];
  form: Enemy['form'];
  owner: Enemy['owner'];
  hp: Enemy['hp'];
  maxHp: Enemy['maxHp'];
}

/** Before the first place of a list: a count of the guard, no number of the game. */
const NOWHERE = -1;

const keptOf = (body: Enemy): KeptBody => ({
  id: body.id, body: body.body, role: body.role, hpClass: body.hpClass, form: body.form, owner: body.owner, hp: body.hp, maxHp: body.maxHp,
});

/** The bodies that stand, each as H1 and H4 keep it, in the state's order. */
export function bodiesOf(state: State): KeptBody[] {
  return state.enemies.filter((body) => !body.gone).map(keptOf);
}

/** The hazards under way: every one that is not spent, of an enemy or of the boss. */
export function strikesOf(state: State): Hazard[] {
  return state.hazards.filter((hazard) => hazard.phase !== 'spent');
}

/** The weapons' shapes that stand: a swing, a field on the ground, a shot in flight. */
export function shapesOf(state: State): WeaponShape[] {
  return state.shapes;
}

/** A line for every hazard that stands under way after a take-up. */
export function strikeFaults(now: State): string[] {
  return strikesOf(now).map((hazard) => `a hazard of ${hazard.owner} stands after the take-up: id ${hazard.id}, ${hazard.attack}, ${hazard.phase}, of body ${hazard.ownerId}`);
}

/** A line for every shape of a weapon that stands after a take-up. */
export function shapeFaults(now: State): string[] {
  return shapesOf(now).map((shape) => `a weapon's shape stands after the take-up: id ${shape.id}, ${shape.weapon}, ${shape.phase}`);
}

/** A line for every body that is not as the save held it: new, changed, out of its order or, in the waves, lost. */
export function bodyFaults(saved: State, now: State): string[] {
  const out: string[] = [];
  const before = bodiesOf(saved);
  const after = bodiesOf(now);
  const place = new Map(before.map((body, at) => [body.id, at]));
  let last = NOWHERE;
  for (const body of after) {
    const at = place.get(body.id);
    if (at === undefined) {
      out.push(`a body stands after the take-up that the save did not hold: id ${body.id}, ${body.body}`);
      continue;
    }
    const was = before[at]!;
    if (JSON.stringify(was) !== JSON.stringify(body)) out.push(`a body is not as saved after the take-up: ${JSON.stringify(was)} became ${JSON.stringify(body)}`);
    if (at < last) out.push(`a body stands out of the save's order after the take-up: id ${body.id}`);
    last = Math.max(last, at);
  }
  if (saved.boss === null) {
    const stands = new Set(after.map((body) => body.id));
    for (const body of before) if (!stands.has(body.id)) out.push(`a body of the waves is lost by the take-up: id ${body.id}, ${body.body}`);
  }
  return out;
}

/** Every line of the guard: the hazards, the shapes and the bodies. None is no fault. */
export function takeUpFaults(saved: State, now: State): string[] {
  return [...strikeFaults(now), ...shapeFaults(now), ...bodyFaults(saved, now)];
}

/** A ride taken up from the text a store would hold, through the loop's door of a take-up from the store. */
export function takeUp(save: string, modules: Modules): Sim {
  return resumeRide(JSON.parse(save) as State, modules);
}
