// The integration bed (the lead's task of Dec 2, 2026, 6:42 PM MT): whole runs of the first level from
// firstRideStart(), with fixed seeds, on whatever real modules src/sim/index.ts holds. Each run ends by a
// named end or reaches the stated cap; is equal on checkReplay at every checkpoint and at the end; and holds
// at every tick what bed.ts watches. The bed prints per module what it saw, so that a module that does
// nothing is seen.
import { beforeAll, describe, expect, it } from 'vitest';
import { buildModules, checkReplay, createSim, playReplay } from '../../../src/sim/index';
import type { EndRoute } from '../../../src/sim/index';
import {
  BED_SEEDS, CAP_STEPS, EveryTickRider, ScriptedRider, bedRun, factLines, inputsByTick, otherOrder, realModules, resumeFrom, start,
} from './bed';
import type { BedRun, BedSave } from './bed';

/** A whole run on real modules is slow beside a unit test: the bed's tests have ten minutes each, not five seconds. */
const LONG = 600_000;

const ROUTES: readonly EndRoute[] = ['clear', 'death', 'endRun', 'restart', 'leave'];
const real = realModules();
const runs: BedRun[] = [];

beforeAll(() => {
  runs.push(bedRun(`a scripted steer, seed ${BED_SEEDS[0]}`, BED_SEEDS[0], new ScriptedRider(BED_SEEDS[0]), { keepSaves: true }));
  runs.push(bedRun(`a scripted steer, seed ${BED_SEEDS[1]}`, BED_SEEDS[1], new ScriptedRider(BED_SEEDS[1])));
  runs.push(bedRun(`a new steer every tick, seed ${BED_SEEDS[0]}`, BED_SEEDS[0], new EveryTickRider(BED_SEEDS[0])));
  const lines = [`BED modules in: ${real.join(', ') || 'none (every module is a stub)'}`];
  for (const run of runs) {
    lines.push(...factLines(run.name, real, run.facts));
    lines.push(`  faults: ${run.faultCount}${run.minusZero === null ? '' : `; a minus zero stood at ${run.minusZero}`}`);
  }
  console.log(lines.join('\n'));
}, LONG);

describe('the integration bed: whole runs of the first level', () => {
  it('rides three runs', () => {
    expect(runs.map((r) => r.name)).toHaveLength(BED_SEEDS.length + 1);
  });

  it.each([0, 1, 2])('run %i ends by a named end or reaches the stated cap of calls', (i) => {
    const run = runs[i]!;
    if (run.capped) expect(run.steps, run.faults.join('\n')).toBe(CAP_STEPS);
    else expect(ROUTES).toContain(run.file.end!.route);
    expect(run.file.steps).toBe(run.steps);
  });

  it.each([0, 1, 2])('run %i holds at every tick: plain finite data, unique ids, health in its bounds, events of the contract, no body left too far out, the order of STEPS', (i) => {
    const run = runs[i]!;
    expect(run.faults, `${run.name}: ${run.faultCount} faults`).toEqual([]);
    expect(run.faultCount).toBe(0);
  });

  it.each([0, 1, 2])('run %i is equal on checkReplay at every checkpoint and at the end', (i) => {
    const run = runs[i]!;
    const check = checkReplay(run.file, buildModules());
    expect(check.difference, run.name).toBeNull();
    expect(check.endEqual).toBe(true);
    expect(check.equal).toBe(true);
    expect(check.matched).toBe(run.file.checkpoints.length);
  }, LONG);

  it('the replay file of a run is the same after it went to a text and came back', () => {
    for (const run of runs) expect(JSON.parse(JSON.stringify(run.file)), run.name).toEqual(run.file);
  });

  it('the same run under two orders of module construction gives the same hash: two runs stepped by turns, one on a registry built the other way round', () => {
    const run = runs[0]!;
    // A registry made and ridden first, so that anything a module keeps outside the state is no longer fresh.
    const stale = createSim(start, run.seed + 1, 'computer', buildModules());
    stale.step();
    const one = createSim(run.file.start, run.file.seed, run.file.capRow, buildModules());
    const other = createSim(run.file.start, run.file.seed, run.file.capRow, otherOrder(buildModules()));
    const inputs = inputsByTick(run.file);
    let firstDifference = -1;
    for (let at = 0; at < run.file.steps; at++) {
      one.step(inputs.get(at) ?? []);
      stale.step();
      other.step(inputs.get(at) ?? []);
      if (firstDifference < 0 && one.state.log.checkpoints.length !== other.state.log.checkpoints.length) firstDifference = at;
    }
    expect(firstDifference).toBe(-1);
    expect(other.state.log.checkpoints).toEqual(one.state.log.checkpoints);
    expect(one.state.log.checkpoints).toEqual(run.file.checkpoints);
    expect(other.hash()).toBe(run.hash);
    expect(one.hash()).toBe(run.hash);
  }, LONG);

  describe('a save at a checkpoint, written as text, read back and resumed by resumeSim, ends equal', () => {
    const pick = (): { middle: BedSave; overlay: BedSave | undefined } => {
      const saves = runs[0]!.saves;
      return { middle: saves[Math.floor(saves.length / 2)]!, overlay: saves.find((s) => s.overlay) };
    };

    it('the run kept a save at the checkpoints before its end, each the state of a checkpoint of the file', () => {
      const run = runs[0]!;
      expect(run.saves.length).toBeGreaterThan(0);
      for (const save of run.saves) expect(run.file.checkpoints[save.checkpoint]!.why).toBe(save.why);
    });

    it('from the checkpoint in the middle of the run', () => {
      const run = runs[0]!;
      const { middle } = pick();
      const sim = resumeFrom(middle, run.file);
      expect(sim.state.log.checkpoints, `resumed at checkpoint ${middle.checkpoint} (${middle.why})`).toEqual(run.file.checkpoints);
      expect(sim.state.run.end).toEqual(run.file.end);
      expect(sim.hash()).toBe(run.hash);
    }, LONG);

    it('from the first checkpoint that holds an open hand or chest, when the run had one', () => {
      const run = runs[0]!;
      const { overlay } = pick();
      if (overlay === undefined) {
        // No reward opened in this run (the stubs earn none): nothing to resume, and the bed's print says so.
        expect(run.facts.cards.hands + run.facts.chests.opened + run.facts.rider.revivePrompts).toBe(0);
        return;
      }
      const sim = resumeFrom(overlay, run.file);
      expect(sim.state.log.checkpoints, `resumed at checkpoint ${overlay.checkpoint} (${overlay.why})`).toEqual(run.file.checkpoints);
      expect(sim.state.run.end).toEqual(run.file.end);
      expect(sim.hash()).toBe(run.hash);
    }, LONG);
  });

  it('a run played again from its file ends on the same hash as the run that was watched', () => {
    for (const run of runs.slice(1)) expect(playReplay(run.file, buildModules()).hash(), run.name).toBe(run.hash);
  }, LONG);
});

describe('every real module is seen at work', () => {
  const has = (name: string): boolean => real.includes(name);
  const all = (...names: string[]): boolean => names.every(has);

  it.runIf(has('rider'))('the rider rides', () => {
    for (const run of runs) expect(run.facts.rider.ridden, run.name).toBeGreaterThan(0);
  });
  it.runIf(all('director', 'enemies'))('the director sends bodies and the enemies stand on the field', () => {
    for (const run of runs) {
      expect(Object.keys(run.facts.director.spawned), run.name).not.toEqual([]);
      expect(run.facts.director.mostBodies, run.name).toBeGreaterThan(0);
    }
  });
  it.runIf(all('director', 'enemies', 'rider'))('the enemies hurt the rider', () => {
    expect(runs.some((run) => run.facts.rider.hits > 0)).toBe(true);
  });
  it.runIf(all('director', 'enemies', 'weapons'))('the weapons hit and kill', () => {
    for (const run of runs) {
      expect(run.facts.weapons.hits, run.name).toBeGreaterThan(0);
      expect(run.facts.enemies.kills, run.name).toBeGreaterThan(0);
    }
  });
  it.runIf(all('director', 'enemies', 'weapons', 'field'))('the field gives what the dead leave', () => {
    for (const run of runs) expect(Object.keys(run.facts.field.pickups).length + run.facts.cards.xp, run.name).toBeGreaterThan(0);
  });
  it.runIf(all('director', 'enemies', 'weapons', 'field', 'cards'))('the cards offer hands', () => {
    expect(runs.some((run) => run.facts.cards.hands > 0)).toBe(true);
  });
  it.runIf(has('boss'))('the boss is warned of', () => {
    expect(runs.some((run) => run.facts.boss.warnings > 0)).toBe(true);
  });
  it('the bed says which modules are in', () => {
    expect(real.every((name) => Object.keys(buildModules()).includes(name))).toBe(true);
  });
});
