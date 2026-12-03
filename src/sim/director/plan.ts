// The values of the plan that src/data/ does not hold yet (from-plan.json, written by plan-read.mjs from the
// plan's own lines). Every read goes through these functions, so a typed view of src/data/ swaps in here.
import fromPlan from './from-plan.json';

/** The width of the stampede's lane in L (BALANCE.md, Formations and events, the Size cell). */
export function stampedeLaneWidthL(): number {
  return fromPlan.ev_stampede_lane_width_L.value;
}

/** A row label of the plan's levels ("1", "3 to 5") holds a level. */
function holds(label: string, level: number): boolean {
  const m = /^(\d+)(?: to (\d+))?$/.exec(label.trim());
  if (!m) return false;
  const from = Number(m[1]);
  const to = m[2] === undefined ? from : Number(m[2]);
  return level >= from && level <= to;
}

/** The body of each elite slot of a level (ENEMIES-behaviours.md, "Body per clock slot"): its name and whether it is a named elite. */
export function eliteSlotBodies(landCode: string, level: number): { name: string; named: boolean }[] {
  const letters = fromPlan.elite_slot_letters.value.find((r) => holds(r.levels, level))?.letters;
  const bodies = fromPlan.elite_slot_bodies.value.find((r) => r.land === landCode)?.bodies as Record<string, string> | undefined;
  if (!letters || !bodies) throw new Error(`The plan holds no elite slots for level ${level} of ${landCode}`);
  return letters.map((letter) => {
    const name = bodies[letter];
    if (!name) throw new Error(`The plan holds no body for the elite slot letter ${letter} of ${landCode}`);
    // E1 and E2 are the named bodies; A to D are regular silhouettes in their elite form.
    return { name, named: letter.startsWith('E') };
  });
}
