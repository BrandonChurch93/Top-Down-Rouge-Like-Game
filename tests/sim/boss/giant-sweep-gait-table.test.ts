// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 9 (the keeper's row O3041; the lead's br192 of
// Dec 11, 2026): one line of the kit's reading of a giant's gait (src/sim/boss/kit.ts, giantGait) that a
// change stood on through the lists. Tests alone; no line of src.
//
// THE TABLE OF THE BEHAVIOURS IS FOUND BY TWO OF ITS COLUMNS (giantGait: "Read from the data's copy of that
// table, its columns Behaviour and Speed"; game-plan/BALANCE.md l.184 to l.189; the manager's BUILD-53, item
// 1, "EVERY GIANT GOES AT THE SPEED CLASS OF ITS REGULAR"). The sweep's change took the first table with
// EITHER column (`&&` to `||`), and it stood: BY THE DATA OF TODAY IT CHANGES NOTHING. Of the tables the
// data keeps of the enemies' sheet one alone has a column Behaviour or a column Speed, and it has both, so
// either reading finds the same table. This file holds that fact: should the sheet gain a table with one of
// the two columns and not the other before it, this turns red and the line is owed a scene of its own.
// And it holds what is read there: a gait for every giant that is built.
//
// No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { GIANTS, giantGait } from '../../../src/sim/boss/kit';
import { bossFixture } from './helpers';

/** The limit of a test of this file, in ms: it reads the data of a fixture; no number of the game. */
const DATA_TEST_MS = 60_000;
vi.setConfig({ testTimeout: DATA_TEST_MS });

describe('the table a giant\'s gait is read from (BALANCE.md l.184; BUILD-53, item 1)', () => {
  it('of the tables of the enemies\' sheet the first with a column Behaviour or a column Speed has both, and it gives every giant that is built a gait', () => {
    const data = bossFixture().data;
    const tables = data.tables.firstRun['enemies']?.tables ?? [];
    expect(tables.length).toBeGreaterThan(0);
    const either = tables.find((t) => t.header.includes('Behaviour') || t.header.includes('Speed'));
    const both = tables.find((t) => t.header.includes('Behaviour') && t.header.includes('Speed'));
    expect(both).toBeDefined();
    expect(either).toBe(both);
    expect(GIANTS.length).toBeGreaterThan(0);
    for (const giant of GIANTS) expect(giantGait(data, giant), giant).toMatch(/^[a-z]+$/);
  });
});
