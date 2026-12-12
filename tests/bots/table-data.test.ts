// The riders' table at the gate is of the tree's data set (the lead's ruling, row O1370: "the riders' table at
// the gate is made anew at every cut whose data set moves"; the lead's word of Dec 5, 2026, 3:39 AM MT: "one
// vitest that holds the table's data-set line to the tree's"). The gate's M5 says the same only after the 60
// rides (`npm run bots -- --check`); this test says it at once, from the committed file and the data alone.
// FLAGGED, NOT BENT (the lead's ct118 of Dec 12, 2026, 5:13 AM MT, on the join of the eighth; the riders'
// builder's yes of 5:14 AM MT; written by the contract builder): no table is made anew for the eighth, and row
// O1370 is kept at the ninth's cut, where the rider changes. So the last clause stands in two: that the table
// names a data set is asked green as before; that it is the tree's is an expected failure until the table is
// made anew, with its row in tests/tools/skips.list.ts. Nothing is loosened: the day the table is the tree's
// the flag turns red and is lifted with its row.
import { describe, expect, it } from 'vitest';
import { GATE_LEVEL, GATE_SEEDS, tableDataOf, tablePath } from '../../bots/command';
import { data, read } from './files';
import { PACK_MS } from './limits';

describe("the riders' table at the gate and the tree's data set", () => {
  it('reads the data set a head line names, and none where a text names none', () => {
    expect(tableDataOf(`seeds a rider, data ${data.hash}, build not known`)).toBe(data.hash);
    // A hash cut short is no data set's hash: the reader takes a whole one or nothing.
    expect(tableDataOf(`seeds a rider, data ${data.hash.slice(1)}, build not known`)).toBeNull();
    expect(tableDataOf('a table that names no data set')).toBeNull();
  }, PACK_MS);

  it(`${tablePath(GATE_LEVEL)} names a data set in its head`, () => {
    const named = tableDataOf(read(tablePath(GATE_LEVEL)));
    expect(named, `${tablePath(GATE_LEVEL)} names no data set in its head`).not.toBeNull();
  }, PACK_MS);

  it.fails(`EXPECTED FAIL O1370 (the lead's ct118 of Dec 12, 2026: no table is made anew for the eighth; the riders' table is made anew at the ninth's cut, where the rider changes): ${tablePath(GATE_LEVEL)} names the data set of the tree it is committed in`, () => {
    const named = tableDataOf(read(tablePath(GATE_LEVEL)));
    expect(named, `${tablePath(GATE_LEVEL)} is of another data set than src/data: make it anew (node bots/run.mjs --level ${GATE_LEVEL} --seeds ${GATE_SEEDS} --out ${tablePath(GATE_LEVEL)})`).toBe(data.hash);
  }, PACK_MS);
});
