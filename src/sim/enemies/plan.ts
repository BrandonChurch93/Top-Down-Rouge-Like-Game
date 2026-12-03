// The values of the plan that src/data/ does not hold yet (from-plan.json, written by plan-read.mjs from the
// plan's own lines). Every read goes through these two functions, so a typed view of src/data/ swaps in here.
import fromPlan from './from-plan.json';

export type PlanName = keyof typeof fromPlan;

/** One number of the plan by its name. */
export function planNumber(name: PlanName): number {
  const v = fromPlan[name].value;
  if (typeof v !== 'number') throw new Error(`The plan value ${name} is not one number`);
  return v;
}

/** A list of numbers of the plan by its name. */
export function planNumbers(name: PlanName): number[] {
  const v = fromPlan[name].value;
  if (!Array.isArray(v)) throw new Error(`The plan value ${name} is not a list of numbers`);
  return v;
}
