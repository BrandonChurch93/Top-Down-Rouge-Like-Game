// Tests of a fight with the giant as kit/addenda/005-a-giants-loop.md rules it, for the bed's runs that reach
// one. No number is typed: the cap is card G1's own number, read from the data's view of the plan.
import { expect, it } from 'vitest';
import { kitCardNumber } from '../../../src/data';
import type { BedRun } from './bed';
import { realModules } from './bed';

/** The openings of the first fight: the ticks at which they began. */
function opens(run: BedRun): number[] {
  const boss = run.facts.boss;
  const end = boss.killTicks[0] ?? Infinity;
  return boss.openTicks.filter((t) => t <= end);
}

/**
 * The tests of a rider in the giant's ring. `rally` says whether the rider is one the giant can call helpers
 * around: a rider pinned on the ring's wall is not (the way-out check plays the plain attack in the cry's
 * stead), and for him the bed asks for the openings alone.
 */
export function giantFight(run: () => BedRun, rally: boolean): void {
  const real = realModules();
  const whole = ['boss', 'enemies', 'rider', 'field'].every((name) => real.includes(name));

  it.runIf(whole)('addendum 005: the rider reaches the fight and meets more than one opening', () => {
    expect(run().facts.boss.startTicks.length).toBeGreaterThan(0);
    expect(opens(run()).length).toBeGreaterThan(1);
  });

  it.runIf(whole)('addendum 005: never more helpers stand at once than the cap of card G1', () => {
    const cap = kitCardNumber('G1', 'When', 'cap');
    expect(run().facts.boss.mostHelpers).toBeLessThanOrEqual(cap);
    for (const n of run().facts.boss.helpersAtOpen) expect(n).toBeLessThanOrEqual(cap);
  });

  // A Rally that finds the cap full calls nobody, so the bed does not ask for a call in every loop: it asks
  // that the Rally's helpers stand at the start of every opening.
  it.runIf(whole && rally)('addendum 005, rule 7: the Rally\'s helpers stand at the start of every opening', () => {
    // The openings of the giant's own fight, the first: a later fight is another boss's.
    const giants = opens(run()).length;
    const standing = run().facts.boss.helpersAtOpen.slice(0, giants);
    expect(standing.length).toBeGreaterThan(0);
    expect(run().facts.boss.rallyTicks.length).toBeGreaterThan(0);
    for (const n of standing) expect(n).toBeGreaterThan(0);
  });
}
