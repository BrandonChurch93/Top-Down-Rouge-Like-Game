// S0 of work/PHASE-1-MAP.md, 3.8: the step list equals the table of the map's section 2 in order; a step out
// of order fails.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MODULE_NAMES, STEPS, stepNumber, stubModules } from '../../../src/sim/contract/index';
import type { StepName, StepRow } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const MAP = readFileSync(join(import.meta.dirname, '..', '..', '..', 'work', 'PHASE-1-MAP.md'), 'utf8');
const section = MAP.slice(MAP.indexOf('## 2. The order of a tick'), MAP.indexOf('## 3. A split'));
/** The rows of the map's table: the number and the text of the step. */
const mapRows = section
  .split('\n')
  .map((line) => /^\| (\d+) \| ([^|]+) \|/.exec(line))
  .filter((m): m is RegExpExecArray => m !== null)
  .map((m) => ({ n: Number(m[1]), text: m[2]! }));

/** The words by which a row of the map is known as a step of the list. */
const WORDS: Record<StepName, string> = {
  gate: 'Gate.',
  inputs: 'steering and pause inputs',
  clocks: 'Clocks:',
  schedule: 'Schedule:',
  director: 'Director:',
  riderMoves: 'Rider moves',
  enemiesMove: 'Enemies and their attacks move',
  weapons: "Rider's weapons fire",
  clear: 'Clear.',
  pickups: 'Pickups in reach',
  enemyDamage: 'Enemy damage to the rider',
  healing: 'Healing and regeneration',
  death: 'Death:',
  rewards: 'Rewards open',
  bossWarning: 'A boss warning due',
  cleanUp: 'Clean-up:',
};

/** The faults of a step list against the map's table; empty when it is the map's order. */
function faults(steps: readonly StepRow[]): string[] {
  const out: string[] = [];
  if (steps.length !== mapRows.length) out.push(`${steps.length} steps against the map's ${mapRows.length}`);
  steps.forEach((step, i) => {
    const row = mapRows[i];
    if (!row) return;
    if (step.n !== row.n) out.push(`place ${i}: step ${step.n} against the map's ${row.n}`);
    if (!row.text.includes(WORDS[step.name as StepName])) out.push(`place ${i}: "${step.name}" is not the map's "${row.text.slice(0, 40)}"`);
  });
  return out;
}

describe('the step list of the contract', () => {
  it('finds the table of the map', () => {
    expect(mapRows.length).toBeGreaterThan(0);
    expect(mapRows.map((r) => r.n)).toEqual(mapRows.map((_, i) => i));
  });

  it('equals the table of section 2 in order', () => {
    expect(faults(STEPS)).toEqual([]);
  });

  it('fails when a step is out of order', () => {
    for (let i = 0; i + 1 < STEPS.length; i++) {
      const swapped: StepRow[] = [...STEPS];
      [swapped[i], swapped[i + 1]] = [swapped[i + 1]!, swapped[i]!];
      expect(faults(swapped).length, `steps ${i} and ${i + 1} swapped`).toBeGreaterThan(0);
    }
    expect(faults(STEPS.slice(1)).length).toBeGreaterThan(0);
  });

  it('skips after Clear the steps the map says do not run', () => {
    const said = /steps (\d+) to (\d+) do not run/.exec(mapRows[stepNumber('clear')]!.text);
    expect(said).not.toBeNull();
    const skipped = STEPS.filter((s) => s.skippedAfterClear).map((s) => s.n);
    const expected = mapRows.map((r) => r.n).filter((n) => n >= Number(said![1]) && n <= Number(said![2]));
    expect(skipped).toEqual(expected);
  });

  it('rider damage to enemies comes before enemy damage, the fatal hit before rewards, the warning after them (exact-rules F1)', () => {
    expect(stepNumber('weapons')).toBeLessThan(stepNumber('clear'));
    expect(stepNumber('clear')).toBeLessThan(stepNumber('enemyDamage'));
    expect(stepNumber('pickups')).toBeLessThan(stepNumber('enemyDamage'));
    expect(stepNumber('enemyDamage')).toBeLessThan(stepNumber('healing'));
    expect(stepNumber('healing')).toBeLessThan(stepNumber('death'));
    expect(stepNumber('death')).toBeLessThan(stepNumber('rewards'));
    expect(stepNumber('rewards')).toBeLessThan(stepNumber('bossWarning'));
  });

  it('names only functions that the registry holds, or the loop', () => {
    const modules = stubModules() as unknown as Record<string, Record<string, unknown>>;
    for (const step of STEPS) {
      for (const call of step.calls) {
        const [owner, fn] = call.split('.') as [string, string];
        if (owner === 'loop') continue;
        expect((MODULE_NAMES as readonly string[]).includes(owner), call).toBe(true);
        expect(typeof modules[owner]![fn], call).toBe('function');
      }
    }
  });
});
