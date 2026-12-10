// KIT 120b, THE FIVE ROWS KEPT BY CODE (the lead's mail kt5 of Dec 9, 2026, 3:00 PM MT, (3): "RULED at 2:53 PM on my
// look of the look sample keepers sheet: the five by-code rows are KEPT BY CODE: bar.fill.red, bar.fill.cyan,
// bar.fill.gold, bar.fill.steel, button.tool.spent. Write it in the kits register in your form, so that the register
// no longer names the 14 screens stand-ins by these rows").
//
// WHAT READS THE REGISTER (the keeper of what is owed, Dec 9, 2026, 3:13 PM MT, MEASURED by him in pipeline/parts.mjs
// l.409): the `status` of the row under `by_code` and nothing else; the words that end a stand-in are the script's
// FINAL_STATUSES. So the kit's word is ONE OF THE KEEPER'S, read from his script here and typed in no test: were his
// list to lose the word, this file turns red, not his.
//
// Held here:
//   - each of the five rows of `by_code` says the kept status, the lead's ruling with its hour (`ruled`) and the
//     record's own word of how far it was judged before (`record_status`): the record is not edited;
//   - what the record says of where the colours come from (`proposal`) stays as it was, and nothing a painter reads
//     moves: the row is, key for key, what it was but for these three;
//   - no other row by code is called kept: the two glyphs keep the record's word.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';
import * as partsScript from '../../../pipeline/parts.mjs';

const { ROOT, SRC, build } = kitScript;
const KEPT_BY_CODE = (kitScript as Record<string, unknown>).KEPT_BY_CODE as { status: string; ruled: string; names: string[] } | undefined;
const FINAL = (partsScript as Record<string, unknown>).FINAL_STATUSES as string[];

/** The limit of a test that reads the built kit or a carried file (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
/** The lead's five, in his order. */
const FIVE = ['bar.fill.red', 'bar.fill.cyan', 'bar.fill.gold', 'bar.fill.steel', 'button.tool.spent'];
/** The hour of the ruling and of the mail that says it. */
const RULED_AT = ['2:53 PM', 'Dec 9, 2026'];
/** What the kit adds to a kept row; every other key is the record's. */
const ADDED = ['status', 'ruled', 'record_status'];

type Row = Record<string, unknown> & { status?: string; ruled?: string; record_status?: string; proposal?: string; kind?: string };
const made = build(ROOT) as { register: { by_code: Record<string, Row> }; faults: string[] };
const byCode = made.register.by_code;
const taken = (JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, Row> }).rows;

describe('the five rows the lead keeps by code say so in the register, in the word the keeper\'s parts tool reads (KIT 120b)', { timeout: READS_MS }, () => {
  it('the kit names the five and the ruling, and its word is one of the parts tool\'s final words', () => {
    expect(KEPT_BY_CODE, 'pipeline/art/ui_kit.mjs exports no KEPT_BY_CODE').toBeDefined();
    expect([...KEPT_BY_CODE!.names].sort()).toEqual([...FIVE].sort());
    expect(FINAL).toContain(KEPT_BY_CODE!.status);
    for (const word of RULED_AT) expect(KEPT_BY_CODE!.ruled).toContain(word);
    expect(KEPT_BY_CODE!.ruled).toContain('KEPT BY CODE');
  });

  it('builds with no fault, and each of the five rows says the kept status, the ruling and the record\'s word before it', () => {
    expect(made.faults).toEqual([]);
    for (const name of FIVE) {
      const row = byCode[name];
      expect(row, `${name}: no row by code`).toBeDefined();
      expect(FINAL, `${name}: status ${row.status}`).toContain(row.status);
      expect(row.ruled, name).toBe(KEPT_BY_CODE?.ruled);
      expect(row.record_status, name).toBe(taken[name].status);
    }
  });

  it('nothing else of a kept row moves: key for key the record\'s row, its account of the colours with it', () => {
    for (const name of FIVE) {
      const row = byCode[name];
      const { status: _s, by_code: _b, ...record } = taken[name];
      const rest = Object.fromEntries(Object.entries(row).filter(([k]) => !ADDED.includes(k)));
      expect(rest, name).toEqual(record);
      expect(row.proposal, name).toBe(taken[name].proposal);
    }
  });

  it('no other row by code is called kept', () => {
    const others = Object.entries(byCode).filter(([name]) => !FIVE.includes(name));
    expect(others.length).toBeGreaterThan(0);
    for (const [name, row] of others) {
      expect(FINAL, `${name}: status ${row.status}`).not.toContain(row.status);
      expect(row.ruled, name).toBeUndefined();
    }
  });
});
