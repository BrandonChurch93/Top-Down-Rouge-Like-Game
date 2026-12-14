// The committed table of the levels' ride is asked for its own verdict on every cap (the lead's mail mp234 (6)
// of Dec 12, 2026, 11:05 PM MT: "A test in tests/bots that asks the committed table for yes on every row";
// kit/07-QUALITY-BAR.md, M6; kit/addenda/017, rule 4). tests/bots/levels.test.ts holds how the verdict is
// made on a made-up run; nothing held what the committed file itself says, and a table was handed in whose
// line of the phone's ordinary cap said FAIL with no test red (the riders' builder's miss, named to the lead on
// Dec 12, 2026, 11:03 PM MT). This test reads the file alone and rides nothing.
//
// EXPECTED FAIL O3521 (the mappers' list): the one cap in OWED below. Measured by the step on Dec 12, 2026
// (LA8.10, the upright phone, the first seed, tree 94079a64): an event's bodies land on a field that stands at
// the ordinary cap, the rest of the field grows under the event's cap while they live, and when the event's
// last body dies the rest stands over the ordinary cap, to the lord's entry. The lead's ruling mp236 of Dec
// 12, 2026, 11:26 PM MT: as built stands (no body is taken off the field at the end of an event; with no body
// of an event alive nothing new is laid over the ordinary cap, save a birth promised while the event stood;
// the count never passes the event's cap), so the FAIL is "a fault of the table's own question". The cure is
// the riders' builder's: the question of bots/levels-ride.ts (aliveCount, capHolds) written anew to that
// ruling, and the table made anew at the one renewal. WHEN THE TABLE IS MADE ANEW the flag turns red by
// itself: take the cap out of OWED and its row out of tests/tools/skips.list.ts in that sha.
import { describe, expect, it } from 'vitest';
import type { CapRowName } from '../../src/sim/contract/index';
import { LEVELS_TABLE, capHolds, capLines } from '../../bots/levels-ride';
import type { CapLine } from '../../bots/levels-ride';
import { data, read } from './files';
import { PACK_MS } from './limits';

/** The caps of the data, each with no ride beside it: its row, its kind and its number. */
const caps = capLines([], data);

/** The word of a cap that holds, as the table's own judge says it of a count that stands at the cap. */
const YES = capHolds({ ...caps[0]!, laid: caps[0]!.cap });

/** The name the table prints for a cap. */
const nameOf = (c: CapLine): string => (c.kind === 'ordinary' ? `cap_${c.row}` : `cap_event_${c.row}`);

/** The cells of the table's line of a cap, or the reason there is not one such line. */
function cellsOf(text: string, c: CapLine): string[] {
  const lines = text.split('\n').filter((l) => l.startsWith(`| ${c.row} | ${nameOf(c)} |`));
  expect(lines, `${LEVELS_TABLE} holds ${lines.length} lines of ${nameOf(c)}`).toHaveLength(1);
  return lines[0]!.split('|').slice(1, -1).map((cell) => cell.trim());
}

/** The caps the committed table does not say yes on today: each an expected fail with its row in the kept list. */
const OWED: readonly { row: CapRowName; kind: CapLine['kind'] }[] = [{ row: 'phone', kind: 'ordinary' }];

describe(`the verdict of every cap in ${LEVELS_TABLE}`, () => {
  const text = read(LEVELS_TABLE);

  it('names in OWED only caps of the data', () => {
    for (const o of OWED) expect(caps.filter((c) => c.row === o.row && c.kind === o.kind)).toHaveLength(1);
  }, PACK_MS);

  for (const c of caps) {
    const title = `says ${YES} on ${nameOf(c)}`;
    const asks = (): void => {
      const cells = cellsOf(text, c);
      expect(cells[cells.length - 1], `the line of ${nameOf(c)}: ${cells.join(' | ')}`).toBe(YES);
    };
    if (OWED.some((o) => o.row === c.row && o.kind === c.kind)) {
      it.fails(`EXPECTED FAIL O3521 (the rest of the field stands over the ordinary cap after the last body of an event dies; the lead's ruling mp236 of Dec 12, 2026: as built stands, and the table's question is the riders' builder's to write anew): ${title}`, asks, PACK_MS);
    } else {
      it(title, () => {
        asks();
      }, PACK_MS);
    }
  }
});
