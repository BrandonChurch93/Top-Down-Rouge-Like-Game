// The tests of one run of the bed. Each run has a test file of its own, so that the runs are ridden side by
// side: a whole run on the real modules is slow beside a unit test.
import { beforeAll, describe, expect, it } from 'vitest';
import { buildModules, checkReplay, createSim, playReplay, ticksOf } from '../../../src/sim/index';
import type { EndRoute, RunStart } from '../../../src/sim/index';
import { CAP_STEPS, bedRun, factLines, inputsByTick, level, otherOrder, realModules, resumeFrom, start } from './bed';
import type { BedRider, BedRun, BedSave } from './bed';
import { heldFaults, heldLine } from './events-held';
import { BED_MS } from './limits';

/** The bed's tests have ten minutes each, not five seconds (limits.ts). */
export const LONG = BED_MS;

const ROUTES: readonly EndRoute[] = ['clear', 'death', 'endRun', 'restart', 'leave'];

export interface BedSuite {
  name: string;
  seed: number;
  rider: () => BedRider;
  /** The start of the run; firstRideStart() when not given. */
  start?: RunStart;
  /** Also: the other order of construction, and the resume from a save. */
  more?: boolean;
  /** More tests of this run, made inside its describe; they read the run when they are run. */
  also?: (run: () => BedRun) => void;
}

export function bedSuite(suite: BedSuite): void {
  const real = realModules();
  const has = (name: string): boolean => real.includes(name);
  const all = (...names: string[]): boolean => names.every(has);
  let run: BedRun;

  beforeAll(() => {
    run = bedRun(suite.name, suite.seed, suite.rider(), { keepSaves: suite.more === true, start: suite.start });
    const lines = [`BED modules in: ${real.join(', ') || 'none (every module is a stub)'}`, ...factLines(run.name, real, run.facts)];
    lines.push(`  the end's hash: ${run.hash}; checkpoints ${run.file.checkpoints.length}, the last one's hash ${run.file.checkpoints.at(-1)?.hash ?? 'none'}`);
    lines.push(`  faults: ${run.faultCount}${run.minusZero === null ? '' : `; a minus zero stood at ${run.minusZero}`}`);
    lines.push(`  field events, ${run.facts.walled ? 'a walled level' : 'an open level'}: ${heldLine(run.name, run.facts.held)}`);
    lines.push(`  events enemyHit of a foe's hit on a foe (source 'enemy'; none of the weapons' and none of the landed hits): ${run.facts.enemies.foeHits}`);
    console.log(lines.join('\n'));
  }, LONG);

  describe(`the integration bed: ${suite.name}`, () => {
    suite.also?.(() => run);

    it('ends by a named end or reaches the stated cap of calls', () => {
      if (run.capped) expect(run.steps, run.faults.join('\n')).toBe(CAP_STEPS);
      else expect(ROUTES).toContain(run.file.end!.route);
      expect(run.file.steps).toBe(run.steps);
    });

    it('holds at every tick: plain finite data, unique ids, health in its bounds, events of the contract, no body left too far out, the order of STEPS', () => {
      expect(run.faults, `${run.name}: ${run.faultCount} faults`).toEqual([]);
      expect(run.faultCount).toBe(0);
    });

    it("its field events are held as the level asks (events-held.ts): none is not held for the walls on an open level, and 'walled' is said of none", () => {
      expect(heldFaults({ walled: run.facts.walled }, run.facts.held), heldLine(run.name, run.facts.held)).toEqual([]);
    });

    it('is equal on checkReplay at every checkpoint and at the end', () => {
      const check = checkReplay(run.file, buildModules());
      expect(check.difference, run.name).toBeNull();
      expect(check.endEqual).toBe(true);
      expect(check.equal).toBe(true);
      expect(check.matched).toBe(run.file.checkpoints.length);
      // A run stopped at the cap has no checkpoint of its end: its last state is compared by its hash.
      if (run.capped) expect(playReplay(run.file, buildModules()).hash()).toBe(run.hash);
    }, LONG);

    it('its replay file is the same after it went to a text and came back', () => {
      expect(JSON.parse(JSON.stringify(run.file))).toEqual(run.file);
    });

    it.runIf(suite.more)('under the other order of module construction it gives the same hash, stepped by turns with another run on the same modules', () => {
      // Another run on the same modules, begun first and stepped between the calls, so that anything a
      // module keeps outside the state is neither fresh nor its own.
      const between = createSim(start, run.seed + 1, 'computer', buildModules());
      between.step();
      const other = createSim(run.file.start, run.file.seed, run.file.capRow, otherOrder(buildModules()));
      const inputs = inputsByTick(run.file);
      const often = ticksOf(1);
      const always = ticksOf(level.quarterMarksS[0]! / 10);
      for (let at = 0; at < run.file.steps; at++) {
        other.step(inputs.get(at) ?? []);
        if (at < always || at % often === 0) between.step();
      }
      expect(other.state.log.checkpoints).toEqual(run.file.checkpoints);
      expect(other.state.run.end).toEqual(run.file.end);
      expect(other.hash()).toBe(run.hash);
    }, LONG);

    describe.runIf(suite.more)('a save at a checkpoint, written as text, read back and resumed by resumeSim, ends equal', () => {
      const resumed = (save: BedSave): void => {
        const sim = resumeFrom(save, run.file);
        expect(sim.state.log.checkpoints, `resumed at checkpoint ${save.checkpoint} (${save.why})`).toEqual(run.file.checkpoints);
        expect(sim.state.run.end).toEqual(run.file.end);
        expect(sim.hash()).toBe(run.hash);
      };

      it('the run kept a save at the checkpoints before its end, each the state of a checkpoint of the file', () => {
        expect(run.saves.length).toBeGreaterThan(0);
        for (const save of run.saves) expect(run.file.checkpoints[save.checkpoint]!.why).toBe(save.why);
      });

      it('from the checkpoint in the middle of the run', () => {
        resumed(run.saves[Math.floor(run.saves.length / 2)]!);
      }, LONG);

      it('from the checkpoint nearest the middle that holds an open hand, chest or prompt, when the run had one', () => {
        const open = run.saves.filter((s) => s.overlay);
        if (open.length === 0) {
          // No reward opened in this run: nothing to resume, and the bed's print says so.
          expect(run.facts.cards.hands + run.facts.chests.opened + run.facts.rider.revivePrompts).toBe(0);
          return;
        }
        resumed(open[Math.floor(open.length / 2)]!);
      }, LONG);
    });
  });

  describe(`every real module is seen at work: ${suite.name}`, () => {
    it('the bed says which modules are in', () => {
      expect(real.every((name) => Object.keys(buildModules()).includes(name))).toBe(true);
    });
    it.runIf(has('rider'))('the rider rides', () => {
      expect(run.facts.rider.ridden).toBeGreaterThan(0);
    });
    it.runIf(all('director', 'enemies'))('the director sends bodies and the enemies stand on the field', () => {
      expect(Object.keys(run.facts.director.spawned)).not.toEqual([]);
      expect(run.facts.director.mostBodies).toBeGreaterThan(0);
    });
    it.runIf(all('director', 'enemies', 'weapons'))('the weapons hit and kill, and every landed hit is an event enemyHit', () => {
      expect(run.facts.weapons.hits).toBeGreaterThan(0);
      expect(run.facts.enemies.kills).toBeGreaterThan(0);
      // One enemyHit for each landed hit (the lead's ruling: enemies.damage and boss.damage send it, the weapons never).
      // A foe's hit on a foe (CONTRACT 3, H13: `source: 'enemy'`) is landed with no call of enemies.damage and
      // is counted apart (Facts.enemies.foeHits): it is on neither side here.
      expect(run.facts.weapons.hits).toBe(run.facts.landed);
    });
    it.runIf(all('director', 'enemies', 'weapons', 'field', 'cards'))('the field gives what the dead leave, and the cards count it', () => {
      expect(Object.keys(run.facts.field.pickups)).not.toEqual([]);
      expect(run.facts.cards.xp).toBeGreaterThan(0);
    });
    it.runIf(has('boss'))('the boss is warned of when the wave clock reaches the first fight', () => {
      const reached = run.facts.loop.waveS >= level.fights[0]!.atS;
      expect(run.facts.boss.warnings > 0).toBe(reached);
    });
    it.runIf(all('boss', 'director', 'enemies'))('a boss that was warned of stands on the field', () => {
      if (run.facts.boss.warnings === 0) return;
      expect(run.facts.boss.startTicks.length + (run.facts.director.spawned['boss'] ?? 0)).toBeGreaterThan(0);
    });
  });
}
