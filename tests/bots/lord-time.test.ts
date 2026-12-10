// The lord's kill time on a lord's level (R4 of the Land 6 team's rides, Dec 9, 2026: the table of LA6.10
// printed the lord's fight under "Boss kill time, last boss of a level", game-plan/BALANCE.md l.57, and judged
// it against that row's band, while "Lord kill time", l.58, said that no measure of the riders answers it).
// The level is read from the data: the first whose last fight is a lord's. None is typed. The double's world is
// made up for the test: its counts are the test's own.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import { levelId } from '../../src/sim/contract/index';
import type { CapRowName, LevelId, RunStart, SimData, State } from '../../src/sim/contract/index';
import { readTargetsMore } from '../../bots/bands';
import { levelFactsOf, parseArgs, runCommand } from '../../bots/command';
import type { CommandIo, SimApi } from '../../bots/command';
import { RIDER_NAMES, modelReading, readModelOutput } from '../../bots/plan';
import { DoubleSim, appRule } from './doubles';
import type { DoubleScript } from './doubles';
import { balanceText, correctedOutputText, data, level, read } from './files';
import { LOOP_MS, PACK_MS } from './limits';

const LEVELS: LevelId[] = data.tables.levels.flatMap((land) => land.levels.map((l) => levelId({ land: land.number, level: l.level })));
const LORD = LEVELS.find((id) => levelFactsOf(id, data).lord)!;
const lord = levelFactsOf(LORD, data);

/** The rows of the plan's table by the words their names open with (BALANCE.md l.57 and l.58). */
const LAST_BOSS = 'Boss kill time, last boss of a level';
const LORD_ROW = 'Lord kill time';

const hz = data.stepHz;
/** A made-up run: each fight of the level won, the k-th in k seconds more than the one before, so no two last the same. */
const fightS = (k: number): number => (k + 1) * (k + 2);
const script = (): DoubleScript => ({
  ticks: lord.lengthS * hz + hz,
  route: 'clear',
  each(state: State) {
    if (state.clock.tick !== 0) return;
    for (let k = 0; k < lord.fights; k++) {
      state.stats.bossStartTicks.push(hz);
      state.stats.bossKillTicks.push(hz + fightS(k) * hz);
    }
  },
});
const api = (make: (start: RunStart, seed: number, capRow: CapRowName, d?: SimData) => DoubleSim): SimApi => ({
  buildData: simIndex.buildData, buildModules: simIndex.buildModules, viewOf: simIndex.viewOf, EVENT_TYPES: simIndex.EVENT_TYPES,
  stubModules: simIndex.stubModules, MODULE_NAMES: simIndex.MODULE_NAMES,
  createSim: (start, seed, capRow, _modules, options) => make(start, seed, capRow, options?.data),
});
const io: CommandIo = { read, write: () => undefined };
const cellsOf = (line: string) => line.split('|').map((c) => c.trim());

describe('the lord\'s kill time', () => {
  it('is a measure of the riders on a lord\'s level, under the plan\'s own row, and the row of the last boss is not that level\'s', () => {
    expect(LORD).toBeDefined();
    expect(lord.fights).toBeGreaterThan(1);
    const rows = readTargetsMore(balanceText, lord);
    const own = rows.filter((r) => r.measure === 'lordS');
    expect(own.length).toBe(1);
    expect(own[0]!.name.startsWith(LORD_ROW)).toBe(true);
    expect(own[0]!.holds).toBe(true);
    // The riders the plan gives a band have one with edges, in seconds.
    const banded = RIDER_NAMES.filter((r) => own[0]!.bands[r].kind !== 'none');
    expect(banded.length).toBeGreaterThan(0);
    for (const r of banded) expect([own[0]!.bands[r].kind, own[0]!.bands[r].unit]).toEqual(['range', 's']);
    const last = rows.find((r) => r.name.startsWith(LAST_BOSS))!;
    expect(last.measure).toBe('bossLastS');
    expect(last.holds).toBe(false);
    // A level that is no lord's: the other way about.
    expect(level.lord).toBe(false);
    const plain = readTargetsMore(balanceText, level);
    expect(plain.find((r) => r.measure === 'lordS')!.holds).toBe(false);
    expect(plain.find((r) => r.name.startsWith(LAST_BOSS))!.holds).toBe(true);
  }, PACK_MS);

  it('is read from the model\'s cell as its last fight\'s time', () => {
    const model = readModelOutput(correctedOutputText, lord);
    expect(model.cells).not.toBeNull();
    for (const rider of RIDER_NAMES) {
      const cells = model.cells![rider].cells;
      const key = Object.keys(cells).find((h) => h.startsWith('Boss kill s'))!;
      const parts = cells[key]!.split(',').map((p) => p.trim());
      expect(parts.length).toBe(lord.fights);
      const said = parts[parts.length - 1]!;
      expect(modelReading(model, 'lordS', rider, lord).value).toBe(said === '-' ? null : Number(said));
    }
  }, PACK_MS);

  it('is printed by the command under the lord\'s row with the rides\' own time, and the last boss\'s row says it is not this level\'s', () => {
    const result = runCommand(
      parseArgs(['--level', LORD, '--seeds', '1', '--rider', 'all']),
      api((start, seed, capRow, d) => new DoubleSim(start, seed, capRow, script(), d)), io, 'abc1234', '', appRule(),
    );
    expect(result.failures).toEqual([]);
    const lines = result.text.split('\n').filter((l) => l.startsWith('| ')).map(cellsOf);
    const own = lines.filter((c) => c[1]!.startsWith(`${LORD_ROW} (l.`));
    expect(own.length).toBe(1);
    expect(own[0]![2]).toBe('all');
    expect(own[0]![5]!.startsWith(`${fightS(lord.fights - 1)} s `)).toBe(true);
    expect(own[0]![6]).not.toBe('no measure of the riders answers this row');
    const last = lines.filter((c) => c[1]!.startsWith(`${LAST_BOSS} (l.`));
    expect(last.length).toBe(1);
    expect([last[0]![2], last[0]![6]]).toEqual(['every rider', 'not this level']);
    expect(result.text).not.toMatch(/undefined|NaN/);
  }, LOOP_MS);
});
