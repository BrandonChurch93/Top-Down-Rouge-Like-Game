// The table of a level the model prints no cell for (the lead's order of Dec 9, 2026, 1:51 PM MT: every land's
// team rides "each level of" its land "by the bots on main (a table a level in the form of bots/out/LA1.1.md)").
// The model prints a cell for a few levels only, and bots/run.mjs refused every other one ("the cells table has
// no row for land 6, level 1, rider none"). Now such a level is ridden: the riders' rows are whole, and the
// model's column says that it has no cell. The levels are read from the data and the model's own files; none
// is typed. The double's world is made up for the test: its counts are the test's own.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import { levelId } from '../../src/sim/contract/index';
import type { CapRowName, LevelId, RunStart, SimData, State } from '../../src/sim/contract/index';
import { levelFactsOf, parseArgs, runCommand } from '../../bots/command';
import type { CommandIo, SimApi } from '../../bots/command';
import { NO_CELL, RIDER_NAMES, S_PER_MIN, modelGold, modelReading, readModelOutput } from '../../bots/plan';
import { NO_CELL_NOTE, NOT_THE_PLANS_EXPECTED } from '../../bots/table';
import { DoubleSim, appRule } from './doubles';
import type { DoubleScript } from './doubles';
import { LEVEL_ID, correctedOutputText, data, level, modelOutputText, read } from './files';
import { LOOP_MS, PACK_MS } from './limits';

/** Every level of the data, in the data's order. */
const LEVELS: LevelId[] = data.tables.levels.flatMap((land) => land.levels.map((l) => levelId({ land: land.number, level: l.level })));
/** The levels the model prints no cell for, by the reader itself. */
const without = LEVELS.filter((id) => readModelOutput(correctedOutputText, levelFactsOf(id, data)).cells === null);
/** The first of them that is no lord's level and holds a middle fight, so that the middle boss's rows are printed. */
const BARE = without.find((id) => {
  const facts = levelFactsOf(id, data);
  return !facts.lord && facts.fights > 1;
})!;
const bare = levelFactsOf(BARE, data);

const hz = data.stepHz;
/** A made-up run of the level's own length: a kill a second, a hand, a chest, a hit, a fight won; a level gained a minute. */
const script = (route: 'clear' | 'death'): DoubleScript => ({
  ticks: bare.lengthS * hz + hz,
  route,
  each(state: State, send) {
    const t = state.clock.tick;
    if (t === 0) {
      state.stats.bossStartTicks.push(hz);
      state.stats.bossKillTicks.push(hz + hz);
      state.stats.cards = 1;
      state.stats.chests = 1;
      state.gold.banked = 1 + state.meta.seed;
    }
    if (t === hz) state.stats.firstCardTick = t;
    if (t === hz + hz) state.stats.firstChestTick = t;
    if (t % hz === 0) {
      state.stats.kills++;
      send({ type: 'enemyKilled', tick: t, id: 1, body: 'b', form: 'regular', weapon: null, credit: true, pos: { x: 0, y: 0 } });
    }
    if (t === hz) send({ type: 'riderHit', tick: t, class: 'Hit', raw: 1, taken: 1, attack: 'contact', from: 1 });
    if ((t + 1) % (S_PER_MIN * hz) === 0) state.xp.level++;
  },
});
const api = (make: (start: RunStart, seed: number, capRow: CapRowName, d?: SimData) => DoubleSim): SimApi => ({
  buildData: simIndex.buildData, buildModules: simIndex.buildModules, viewOf: simIndex.viewOf, EVENT_TYPES: simIndex.EVENT_TYPES,
  stubModules: simIndex.stubModules, MODULE_NAMES: simIndex.MODULE_NAMES,
  createSim: (start, seed, capRow, _modules, options) => make(start, seed, capRow, options?.data),
});
const io: CommandIo = { read, write: () => undefined };
const cellsOf = (line: string) => line.split('|').map((c) => c.trim());

describe('a level the model prints no cell for', () => {
  it('is read as such from both of the model\'s files, and the gate\'s level holds its cell as before', () => {
    expect(without.length).toBeGreaterThan(0);
    expect(without).not.toContain(LEVEL_ID);
    expect(BARE).toBeDefined();
    for (const text of [correctedOutputText, modelOutputText]) {
      const gate = readModelOutput(text, level);
      expect(gate.cells).not.toBeNull();
      expect(gate.levelByMinute).not.toBeNull();
      expect(gate.killsByMinute).not.toBeNull();
      const none = readModelOutput(text, bare);
      expect(none.cells).toBeNull();
      // The shares he draws against are the model's first lines and no cell's: they are read for every level.
      expect(none.dodge).toEqual(gate.dodge);
      for (const rider of RIDER_NAMES) {
        const m = modelReading(none, 'clearRate', rider, bare);
        expect(m).toEqual({ value: null, text: NO_CELL, seeds: null, file: m.file, line: none.cellsLine });
        expect(modelGold(none, rider)).toEqual({ clear: null, defeat: null, line: none.cellsLine, seeds: null });
      }
    }
  }, PACK_MS);

  it('is ridden by the command: the riders\' rows whole, the model\'s column saying it has no cell', () => {
    const seeds = RIDER_NAMES.length;
    const result = runCommand(
      parseArgs(['--level', BARE, '--seeds', String(seeds)]),
      api((start, seed, capRow, d) => new DoubleSim(start, seed, capRow, script(seed % 2 === 0 ? 'clear' : 'death'), d)),
      io, 'abc1234', '', appRule(),
    );
    expect(result.failures).toEqual([]);
    expect(result.runs).toBe(RIDER_NAMES.length * seeds);
    const lines = result.text.split('\n');
    // The head says it, once, with the model's file and the line of its cells table.
    expect(lines.filter((l) => l.includes(NO_CELL_NOTE)).length).toBe(1);
    // Every row of the targets that a measure of the riders answers: the model's cell says so, the riders' cell holds a reading.
    const rows = lines.filter((l) => /^\| .+ \(l\.\d+\) \| (none|expected|all) \|/.test(l)).map(cellsOf);
    expect(rows.length).toBeGreaterThan(0);
    for (const cells of rows) {
      expect(cells[4], cells[1]).toBe(NO_CELL);
      expect(cells[5], cells[1]).toMatch(/\d/);
    }
    expect(rows.filter((c) => c[1]!.startsWith('Clear rate')).length).toBeGreaterThan(0);
    // The sections by minute have as many clocks as the level has whole minutes, and a rider's line for each rider.
    const minutes = bare.lengthS / S_PER_MIN;
    const at = (head: string) => lines.findIndex((l) => l.startsWith(head));
    const levelHead = cellsOf(lines[at('### Rider level by minute') + 2]!);
    expect(levelHead.filter((c) => /^\d+:\d\d$/.test(c)).length).toBe(minutes + 1);
    const killsHead = cellsOf(lines[at('### Kills by minute') + 2]!);
    expect(killsHead.filter((c) => /^\d+:\d\d$/.test(c)).length).toBe(minutes);
    for (const rider of RIDER_NAMES) expect(lines.some((l) => l.startsWith(`| Riders, ${rider} (${seeds} runs) |`)), rider).toBe(true);
    // The gold and the middle boss: the model's cells say it too, and no cell reads "undefined" or "null".
    const gold = lines.slice(at('### Gold banked'), at('### The middle boss')).filter((l) => /^\| (none|expected|all) \|/.test(l)).map(cellsOf);
    expect(gold.length).toBe(RIDER_NAMES.length);
    for (const cells of gold) expect([cells[3], cells[4]]).toEqual([NO_CELL, NO_CELL]);
    expect(result.text).not.toMatch(/undefined|null|NaN/);
  }, LOOP_MS);

  it('says of a level after the campaign\'s first that its expected rider is not the plan\'s, and says it of the first level never', () => {
    const one = (id: LevelId) => runCommand(
      parseArgs(['--level', id, '--seeds', '1', '--rider', 'expected']),
      api((start, seed, capRow, d) => new DoubleSim(start, seed, capRow, script('clear'), d)), io, '', '', appRule(),
    ).text;
    expect(one(BARE)).toContain(NOT_THE_PLANS_EXPECTED);
    expect(one(LEVEL_ID)).not.toContain(NOT_THE_PLANS_EXPECTED);
    expect(one(LEVEL_ID)).not.toContain(NO_CELL_NOTE);
  }, LOOP_MS);
});
