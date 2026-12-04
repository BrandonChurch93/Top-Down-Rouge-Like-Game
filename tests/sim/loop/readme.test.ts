// The five lines of src/sim/loop/README.md, "A run, in five lines": the riders and the capture call exactly
// these, so they are run here as they stand in the file.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildModules, checkReplay, createSim, firstRideStart, STEER_GRID, ticksOf } from '../../../src/sim/index';
import { TEST_SEED } from './doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

const readme = readFileSync(join(import.meta.dirname, '..', '..', '..', 'src', 'sim', 'loop', 'README.md'), 'utf8');

describe('the README of the loop', () => {
  it('holds the five lines', () => {
    for (const line of [
      "import { buildModules, checkReplay, createSim, firstRideStart } from '../sim/index';",
      "const sim = createSim(firstRideStart(), seed, 'computer', buildModules());",
      "const report = sim.step([{ type: 'steer', x: 1000, y: 0 }]);",
      'const over = sim.state.run.end !== null;',
      'const file = sim.replay();',
      'const check = checkReplay(file, buildModules());',
    ]) expect(readme, line).toContain(line);
    // The steering of the example is the full tilt of the grid.
    expect(readme).toContain(`x: ${STEER_GRID}, y: 0`);
  });

  it('and the five lines do what the file says, with the registry of src/sim/index.ts', () => {
    const seed = TEST_SEED;
    const sim = createSim(firstRideStart(), seed, 'computer', buildModules());
    const report = sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
    const over = sim.state.run.end !== null;
    for (let i = 0; i < ticksOf(sim.data.number('run_checkpoint_s')); i++) sim.step();
    const file = sim.replay();
    const check = checkReplay(file, buildModules());

    expect(report.worldTick).toBe(true);
    expect(report.events.map((e) => e.type)).toContain('checkpoint');
    expect(over).toBe(false);
    expect(file.inputs).toEqual([{ type: 'steer', x: STEER_GRID, y: 0, tick: 0 }]);
    expect(JSON.parse(JSON.stringify(file))).toEqual(file);
    expect(file.checkpoints.map((c) => c.why)).toEqual(['rideStart', 'livePlay']);
    expect(check.equal).toBe(true);
    expect(check.matched).toBe(file.checkpoints.length);
  });
});
