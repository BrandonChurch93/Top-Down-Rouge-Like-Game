// The riders' table at the gate is of the tree's data set (the lead's ruling, row O1370: "the riders' table at
// the gate is made anew at every cut whose data set moves"; the lead's word of Dec 5, 2026, 3:39 AM MT: "one
// vitest that holds the table's data-set line to the tree's"). The gate's M5 says the same only after the 60
// rides (`npm run bots -- --check`); this test says it at once, from the committed file and the data alone.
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

  it(`${tablePath(GATE_LEVEL)} names the data set of the tree it is committed in`, () => {
    const named = tableDataOf(read(tablePath(GATE_LEVEL)));
    expect(named, `${tablePath(GATE_LEVEL)} names no data set in its head`).not.toBeNull();
    expect(named, `${tablePath(GATE_LEVEL)} is of another data set than src/data: make it anew (node bots/run.mjs --level ${GATE_LEVEL} --seeds ${GATE_SEEDS} --out ${tablePath(GATE_LEVEL)})`).toBe(data.hash);
  }, PACK_MS);
});
