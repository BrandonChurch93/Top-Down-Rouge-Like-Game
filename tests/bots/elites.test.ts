// The section of the elites killed and when (the manager's mail of Dec 2, 2026, 10:43 PM MT, part 3; the lead's
// of 10:47 PM MT): read from a run's events, printed as the last section of a way's rows, and read by no other
// line of the table. The runs are the double's: its ticks and counts are the test's own.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import type { SimEvent, State } from '../../src/sim/contract/index';
import { CAP_ROW, elitesApart, tableDifference, tablePath, weaponIdsByName } from '../../bots/command';
import { RIDER_NAMES, readCardScore, readModelOutput, readRecipes, readTargets } from '../../bots/plan';
import { eliteKilled, playRun } from '../../bots/play';
import type { RunRecord } from '../../bots/play';
import { makeMind } from '../../bots/policy';
import { riderStart } from '../../bots/riders';
import { median } from '../../bots/stats';
import { ELITES_HEAD, holdsElites, printTable, withoutElites } from '../../bots/table';
import type { TableInput } from '../../bots/table';
import { DoubleSim } from './doubles';
import { LEVEL_ID, read, balanceText, buildText, correctedOutputText, data, level, modelOutputText, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
const model = readModelOutput(correctedOutputText, level);
const plan = readModelOutput(modelOutputText, level);
const targets = readTargets(balanceText, level);
const view = simIndex.viewOf(2, data);
const hz = data.stepHz;
const aliveAtS = model.opening!.value.alive.map((a) => a.atS);
/** The clock of the level's first fight, from the data. */
const edgeS = data.level(LEVEL_ID).fights[0]!.atS;
const clock = (s: number): string => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;

const kill = (t: number, form: 'regular' | 'elite' | 'namedElite' | 'helper', credit = true): SimEvent => ({ type: 'enemyKilled', tick: t, id: 1, body: 'b', form, weapon: null, credit, pos: { x: 0, y: 0 } });

/** A made-up run: elites come at `came`, and fall at `fell`, each a tick of the double's clock; it ends at `ticks`. */
function play(route: 'clear' | 'death', ticks: number, came: number[], fell: number[], seed = 1): RunRecord {
  const sim = new DoubleSim(riderStart('none', { level: LEVEL_ID, view, modelWay: false, data }), seed, CAP_ROW, {
    ticks,
    route,
    each(state: State, send) {
      const t = state.clock.tick;
      came.forEach((at, i) => {
        if (t === at) send({ type: 'eliteArrived', tick: t, id: 10 + i, body: 'b', slot: i });
      });
      if (fell.includes(t)) send(kill(t, 'elite'));
      // What is no elite killed: a regular's kill, a helper's, an elite taken off without credit.
      if (t === 1) send(kill(t, 'regular'));
      if (t === 2) send(kill(t, 'helper'));
      if (t === 3) send(kill(t, 'elite', false));
    },
  }, data);
  return playRun(sim, makeMind({ data, seed, score, recipes, modelWay: false, lord: false }), { data, aliveAtS });
}

describe('an elite killed', () => {
  it('is a kill with credit of an elite or a named elite, and nothing else', () => {
    expect(eliteKilled(kill(0, 'elite'))).toBe(true);
    expect(eliteKilled(kill(0, 'namedElite'))).toBe(true);
    expect(eliteKilled(kill(0, 'elite', false))).toBe(false);
    expect(eliteKilled(kill(0, 'regular'))).toBe(false);
    expect(eliteKilled(kill(0, 'helper'))).toBe(false);
    expect(eliteKilled({ type: 'eliteWithdrawn', tick: 0, id: 1, body: 'b', hp: 1 })).toBe(false);
  }, LOOP_MS);

  it('is kept in the run with the wave clock it fell at, as each elite that came is', () => {
    const came = [2 * hz, 9 * hz];
    const fell = [5 * hz, 12 * hz];
    const record = play('clear', 20 * hz, came, fell);
    // The double's clock has moved on one tick when the call that sent the event returns.
    expect(record.eliteCameS).toEqual(came.map((t) => (t + 1) / hz));
    expect(record.eliteKilledS).toEqual(fell.map((t) => (t + 1) / hz));
    const none = play('death', 20 * hz, came, []);
    expect(none.eliteCameS).toEqual(record.eliteCameS);
    expect(none.eliteKilledS).toEqual([]);
  }, LOOP_MS);
});

describe('the section of the elites', () => {
  // Three runs a rider: one kills its elite soon and clears, one kills it late and dies, one kills none and dies.
  const soon = (seed: number) => play('clear', 30 * hz, [2 * hz], [6 * hz, 20 * hz], seed);
  const late = (seed: number) => play('death', 30 * hz, [2 * hz], [25 * hz], seed);
  const never = (seed: number) => play('death', 12 * hz, [2 * hz], [], seed);
  const runsOf = (strip: boolean) => RIDER_NAMES.map((rider) => {
    const records = [soon(0), late(1), never(2)];
    return { rider, modelWay: false, records: strip ? records.map((r) => ({ ...r, eliteCameS: [], eliteKilledS: [] })) : records };
  });
  const input = (strip: boolean, more: Partial<TableInput> = {}): TableInput => ({
    levelId: LEVEL_ID, level, fights: data.level(LEVEL_ID).fights, seedFrom: 0, seeds: 3, dataHash: data.hash, buildCommit: 'abc', capRow: data.capRow(CAP_ROW), targets, model, plan, balanceText,
    runs: runsOf(strip), note: 'A note.', ...more,
  });
  const lines = printTable(input(false), simIndex.EVENT_TYPES).split('\n');
  const at = lines.indexOf(ELITES_HEAD);
  const cellsOf = (line: string): string[] => line.split('|').slice(1, -1).map((c) => c.trim());

  it('is the last section of the rows, one line a rider', () => {
    expect(at).toBeGreaterThan(0);
    expect(lines.slice(at + 1).some((l) => l.startsWith('#'))).toBe(false);
    const rows = lines.slice(at).filter((l) => l.startsWith('|')).slice(2);
    expect(rows.map((l) => cellsOf(l)[0])).toEqual([...RIDER_NAMES]);
  }, LOOP_MS);

  it('counts the elites that came and fell, the first one killed and the runs before the first fight, from the runs', () => {
    expect(level.firstFightS).toBe(edgeS);
    const records = runsOf(false)[0]!.records;
    const head = cellsOf(lines.slice(at).find((l) => l.startsWith('|'))!);
    expect(head.slice(-2)).toEqual([`Runs with the first elite killed before ${clock(edgeS)}`, `Defeats before ${clock(edgeS)}`]);
    const row = cellsOf(lines.slice(at).filter((l) => l.startsWith('|'))[2]!);
    const killed = records.map((r) => r.eliteKilledS.length);
    const first = records.filter((r) => r.eliteKilledS.length > 0).map((r) => r.eliteKilledS[0]!);
    expect(row[1]).toBe(String(records.length));
    expect(row[2]).toBe('1 (1 to 1)');
    expect(row[3]).toBe(clock(records[0]!.eliteCameS[0]!));
    expect(row[4]).toBe(`${median(killed)} (${Math.min(...killed)} to ${Math.max(...killed)})`);
    expect(row[5]).toBe(String(first.length));
    expect(row[6]).toBe(`${clock(median(first)!)} (${clock(Math.min(...first))} to ${clock(Math.max(...first))})`);
    expect(row[7]).toBe(String(first.filter((s) => s < edgeS).length));
    expect(row[8]).toBe(String(records.filter((r) => !r.cleared && r.waveS < edgeS).length));
    // The double's runs are shorter than the level's first clock: both runs that killed one did so before it, and both defeats lie before it.
    expect(row[7]).toBe('2');
    expect(row[8]).toBe('2');
  }, LOOP_MS);

  it('takes the edge from the level: a kill or a defeat at the clock of the first fight or after it is not before it', () => {
    const edge = 10;
    const text = printTable(input(false, { level: { ...level, firstFightS: edge } }), simIndex.EVENT_TYPES).split('\n');
    const from = text.indexOf(ELITES_HEAD);
    const row = cellsOf(text.slice(from).filter((l) => l.startsWith('|'))[2]!);
    const records = runsOf(false)[0]!.records;
    expect(row[7]).toBe(String(records.filter((r) => r.eliteKilledS.length > 0 && r.eliteKilledS[0]! < edge).length));
    expect(row[7]).toBe('1');
    expect(row[8]).toBe('0');
    // A level with no fight: the two counts are left out.
    const { firstFightS: _none, ...bare } = level;
    const without = printTable(input(false, { level: bare }), simIndex.EVENT_TYPES).split('\n');
    const head = cellsOf(without.slice(without.indexOf(ELITES_HEAD)).find((l) => l.startsWith('|'))!);
    expect(head.some((c) => c.includes('before'))).toBe(false);
  }, LOOP_MS);

  it('moves no other line of the table: over the section every line is the same with the elites and without them', () => {
    const bare = printTable(input(true), simIndex.EVENT_TYPES).split('\n');
    const bareAt = bare.indexOf(ELITES_HEAD);
    expect(bareAt).toBe(at);
    expect(lines.slice(0, at)).toEqual(bare.slice(0, at));
    // And the section itself does read them.
    expect(lines.slice(at)).not.toEqual(bare.slice(at));
    // One section a way of rows, each at that way's end.
    const two = printTable(input(false, { runs: [...runsOf(false), { rider: 'none', modelWay: true, records: [soon(0)] }] }), simIndex.EVENT_TYPES).split('\n');
    expect(two.filter((l) => l === ELITES_HEAD).length).toBe(2);
  }, LOOP_MS);

  it('is taken out whole when a table made before it is compared: what is left is the table without it, line for line', () => {
    const stripped = withoutElites(lines);
    expect(stripped.includes(ELITES_HEAD)).toBe(false);
    // The section is the print's end: what is left is every line over the blank line above its head.
    expect(stripped).toEqual([...lines.slice(0, at - 1), '']);
    expect(withoutElites(stripped)).toEqual(stripped);
    const made = lines.join('\n');
    const old = stripped.join('\n');
    expect(holdsElites(made)).toBe(true);
    expect(holdsElites(old)).toBe(false);
    expect(elitesApart(made, old)).toBe(true);
    expect(tableDifference(made, old)).toBeNull();
    // Another line that differs is still a difference, with the section apart.
    const head = lines.findIndex((l) => l.startsWith('### How the runs ended'));
    const moved = lines.map((l, i) => (i === head + 4 ? `${l} moved` : l)).join('\n');
    expect(tableDifference(moved, old)).not.toBeNull();
    // A committed table that holds the section is compared whole: other elites are a difference.
    const bare = printTable(input(true), simIndex.EVENT_TYPES);
    expect(elitesApart(made, bare)).toBe(false);
    expect(tableDifference(made, bare)).not.toBeNull();
    expect(tableDifference(made, made)).toBeNull();
  }, LOOP_MS);

  it('is taken out of the committed table\u2019s own layout exactly, with the sections the command prints under it', () => {
    // The committed table, without the section when it holds it: the table as it was before.
    const before = withoutElites(read(tablePath(LEVEL_ID)).split('\n'));
    expect(before.includes(ELITES_HEAD)).toBe(false);
    const ends = before.findIndex((l) => l.startsWith('### How the runs ended'));
    expect(ends).toBeGreaterThan(0);
    let under = ends + 1;
    while (!before[under]!.startsWith('|')) under++;
    while (before[under]!.startsWith('|')) under++;
    // What the command prints under the rows stands under the section.
    expect(before.slice(under).some((l) => l.startsWith('## '))).toBe(true);
    const block = lines.slice(at - 1, lines.length - 1);
    const withIt = [...before.slice(0, under), ...block, ...before.slice(under)];
    expect(withIt.length).toBe(before.length + block.length);
    expect(withoutElites(withIt)).toEqual(before);
    expect(tableDifference(withIt.join('\n'), before.join('\n'))).toBeNull();
  }, LOOP_MS);
});
