// Tests of a fight with the giant as kit/addenda/005-a-giants-loop.md rules it, for the bed's runs that reach
// one. No number is typed: the cap is card G1's own number, read from the data's view of the plan.
import { expect, it } from 'vitest';
import { kitCardNumber } from '../../../src/data';
import type { BedRun } from './bed';
import { criesOf, realModules } from './bed';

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

  // What rule 7 asks of a ride, and no more. A Rally that finds the cap full calls nobody (card G1), and a cry
  // that would leave the rider no way out is not laid: the giant plays its plain attack in its stead
  // (ENEMIES-bosses.md l.144), as it does for a rider held between a solid and the ring's wall. So the bed does
  // not ask for helpers at every opening, which is one ride's luck (the lead's word of Dec 2, 2026, 10:47 PM
  // MT): it asks that the giant cries in its fight, that every cry that comes to its strike with room under
  // the cap brings helpers in before the next cry is laid (card G1, the Strike: "Six regulars enter at the
  // marks"), and that no helper enters but after a cry's strike.
  it.runIf(whole && rally)('addendum 005, rule 7: the giant cries, and every cry that strikes with room under the cap brings helpers in', () => {
    const cap = kitCardNumber('G1', 'When', 'cap');
    const boss = run().facts.boss;
    const end = boss.killTicks[0] ?? Infinity;
    expect(opens(run()).length).toBeGreaterThan(0);
    const cries = criesOf(run().facts);
    // A cry whose strike began before the fight's end; the last may be cut short by the giant's death.
    const struck = cries.filter((m) => m.helpersBefore !== null && m.liveAt < end);
    expect(struck.length).toBeGreaterThan(0);
    const entered = boss.rallyTicks.filter((t) => t < end);
    expect(entered.length).toBeGreaterThan(0);
    for (const cry of struck) {
      if (cry.helpersBefore! >= cap) continue;
      const next = cries.find((m) => m.tick > cry.tick);
      const until = next === undefined ? end : next.tick;
      expect(entered.some((t) => t >= cry.liveAt && t < until), `the cry laid at tick ${cry.tick} struck at ${cry.liveAt} with ${cry.helpersBefore} helpers standing and brought none in`).toBe(true);
    }
    for (const tick of entered) {
      const last = cries.filter((m) => m.tick <= tick).at(-1);
      expect(last !== undefined && last.helpersBefore !== null && last.liveAt <= tick, `helpers entered at tick ${tick} and no cry had struck`).toBe(true);
    }
  });
}
