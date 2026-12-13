// The writer of the table of rides lays the lines on harm itself (row O3437 of work/OWED.md; the keeper's order
// of Dec 13, 2026, 2:31 AM MT: "the test and the cure as ONE head ..., the test's commit first").
//
// The lead's ruling of Dec 6, 2026, 3:56 PM MT: "every table of yours that counts harm says in one line that the
// test rider is blind to a wind-up with no mark"; his ruling of 5:29 PM MT: "every table with a Marksman ...
// carries one line that it counts harm of his steering". Before the cure the lines of the table of rides were
// laid by ONE CALLER of the writer (bots/command.ts, into the note it hands over), not by the writer (bots/table.ts,
// printTable): a table written for any other caller counted the same harm (its sections "What the riders lose
// health to" and "How the runs ended") and said nothing of the rider's eyes. This file asks the writer itself.
// Every run here is made up on the double; no rule is under it and no number of the game is typed.
//
// NOT ASKED HERE, by my pick of RIDERS-CM, section 1 (c): the standing knight's table (bots/stand-ride.ts,
// standTable), whose knight steers not at all, so the line's words are not true of him.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import type { State } from '../../src/sim/contract/index';
import { CAP_ROW, weaponIdsByName } from '../../bots/command';
import { RIDER_NAMES, readCardScore, readModelOutput, readRecipes, readTargets } from '../../bots/plan';
import { playRun } from '../../bots/play';
import type { RunRecord } from '../../bots/play';
import { makeMind } from '../../bots/policy';
import { riderStart } from '../../bots/riders';
import { BLIND_NOTE, STEERING_ROLE, harmNotes, printTable, steeringNote } from '../../bots/table';
import type { FightRow, TableInput } from '../../bots/table';
import { DoubleSim } from './doubles';
import { LEVEL_ID, balanceText, buildText, correctedOutputText, data, level, modelOutputText, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
const model = readModelOutput(correctedOutputText, level);
const plan = readModelOutput(modelOutputText, level);
const targets = readTargets(balanceText, level);
const view = simIndex.viewOf(2, data);
const hz = data.stepHz;
const aliveAtS = model.opening!.value.alive.map((a) => a.atS);

/** A made-up run of the double that ends in a death: its ticks are the test's own, and no rule is under it. */
function fallen(seed: number): RunRecord {
  const sim = new DoubleSim(riderStart('none', { level: LEVEL_ID, view, modelWay: false, data }), seed, CAP_ROW, { ticks: hz, route: 'death', each(_state: State) {} }, data);
  return playRun(sim, makeMind({ data, seed, score, recipes, modelWay: false, lord: false }), { data, aliveAtS });
}

/** The table's input; `fights` is what the writer is told of the level's fights (the data's own rows where the test names none). */
const input = (more: Partial<TableInput> & { fights?: readonly FightRow[] } = {}): TableInput => ({
  levelId: LEVEL_ID, level, fights: data.level(LEVEL_ID).fights, seedFrom: 0, seeds: 1, dataHash: data.hash, buildCommit: 'abc', capRow: data.capRow(CAP_ROW), targets, model, plan, balanceText,
  runs: RIDER_NAMES.map((rider) => ({ rider, modelWay: false, records: [fallen(0)] })), ...more,
});
/** The lines of a table before its first section: its head. */
const headOf = (text: string): string[] => text.slice(0, text.indexOf('\n## ')).split('\n');
/** The lines on harm of the level the table is of, as the data holds its fights. */
const notes = harmNotes([{ id: LEVEL_ID, fights: data.level(LEVEL_ID).fights }]);

describe('the writer of the table of rides and the lines on harm (row O3437)', () => {
  it('counts harm in the table it writes: the runs\' ends and what they lose health to', () => {
    const text = printTable(input(), simIndex.EVENT_TYPES);
    expect(text).toContain('### How the runs ended');
    expect(text).toContain('### What the riders lose health to, minute by minute');
  }, LOOP_MS);

  it('says itself, with no note of a caller, that the test rider is blind to a wind-up with no mark: once, a line of its own, under its head', () => {
    const head = headOf(printTable(input(), simIndex.EVENT_TYPES));
    expect(head.filter((line) => line === BLIND_NOTE)).toHaveLength(1);
  }, LOOP_MS);

  it('says each line on harm of its level once under its head, whatever note a caller hands over', () => {
    expect(notes[0]).toBe(BLIND_NOTE);
    const head = headOf(printTable(input({ note: 'A note of a caller that says nothing of harm.' }), simIndex.EVENT_TYPES));
    for (const note of notes) expect(head.filter((line) => line === note)).toHaveLength(1);
  }, LOOP_MS);

  it('says no line on harm twice where the caller\'s note holds them already, as the command of the rides lays them', () => {
    // bots/command.ts l.506: the lines joined by an empty line, inside the note. The stored tables are made so.
    const note = `Before.\n\n${notes.join('\n\n')}\n\nAfter.`;
    const head = headOf(printTable(input({ note }), simIndex.EVENT_TYPES));
    for (const line of notes) expect(head.filter((l) => l === line)).toHaveLength(1);
  }, LOOP_MS);

  it('says the harm of his steering once under its head where the level it is told of holds a fight of that role, and not where it holds none', () => {
    // A fight of the role made of the level's own first fight: its clock and its boss are the data's, the role alone is laid.
    const first = data.level(LEVEL_ID).fights[0]!;
    const told: FightRow[] = [{ atS: first.atS, row: { ...first.row, role: STEERING_ROLE } }];
    const steering = steeringNote([{ id: LEVEL_ID, fights: told }]);
    expect(steering).not.toBeNull();
    const head = headOf(printTable(input({ fights: told }), simIndex.EVENT_TYPES));
    expect(head.filter((line) => line === steering)).toHaveLength(1);
    expect(head.filter((line) => line === BLIND_NOTE)).toHaveLength(1);
    const none = headOf(printTable(input({ fights: [] }), simIndex.EVENT_TYPES));
    expect(none).not.toContain(steering);
    expect(none.filter((line) => line === BLIND_NOTE)).toHaveLength(1);
  }, LOOP_MS);
});
