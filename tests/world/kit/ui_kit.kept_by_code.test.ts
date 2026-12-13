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
//   - no row by code is called kept but by a ruling of the lead's that names it.
//
// KIT 131, THE TWO GLYPHS (the lead's mail kt29 of Dec 10, 2026, 2:04 AM MT, on the sheet of KIT 130: "icon.arrow and
// icon.plus are kept as drawn by code, as the five of KIT 120b; a working pick under the guard, not called finished
// before the look sample is approved"). A ruling of its own with its own hour: the five's words are not laid on the two.
//   - the kit names the two under their own ruling (`KEPT_GLYPHS`), in the same kept word;
//   - each of the two rows of `by_code` says the kept status, that ruling and the record's own word before it
//     (`record_status`); nothing a painter reads moves.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';
import * as partsScript from '../../../pipeline/parts.mjs';

const { ROOT, SRC, build } = kitScript;
const KEPT_BY_CODE = (kitScript as Record<string, unknown>).KEPT_BY_CODE as { status: string; ruled: string; names: string[] } | undefined;
const FINAL = (partsScript as Record<string, unknown>).FINAL_STATUSES as string[];
const KEPT_GLYPHS = (kitScript as Record<string, unknown>).KEPT_GLYPHS as { status: string; ruled: string; names: string[] } | undefined;

/** The limit of a test that reads the built kit or a carried file (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
/** The lead's five, in his order. */
const FIVE = ['bar.fill.red', 'bar.fill.cyan', 'bar.fill.gold', 'bar.fill.steel', 'button.tool.spent'];
/** The hour of the ruling and of the mail that says it. */
const RULED_AT = ['2:53 PM', 'Dec 9, 2026'];
/** The lead's two glyphs, in his order. */
const TWO = ['icon.arrow', 'icon.plus'];
/** The hour of the ruling of the two, and its words on what it is not. */
const TWO_RULED_AT = ['2:04 AM', 'Dec 10, 2026'];
const TWO_GUARD = 'not called finished before the look sample is approved';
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
      // THE KEPT WORD ITSELF (KIT 204): the clause above is green for ANY final word; a row kept by code that said
      // `passed` would say another word than the ruling's (pipeline/art/ui_kit.mjs l.1440, "THE FORM"; the lead's kt5).
      expect(row.status, `${name}: the kept word`).toBe(KEPT_BY_CODE?.status);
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

  it('no row by code is called kept but by a ruling that names it', () => {
    const named = [...FIVE, ...(KEPT_GLYPHS?.names ?? [])];
    for (const [name, row] of Object.entries(byCode)) {
      if (named.includes(name)) continue;
      expect(FINAL, `${name}: status ${row.status}`).not.toContain(row.status);
      expect(row.ruled, name).toBeUndefined();
    }
  });
});

describe('the two glyphs the lead keeps by code say so in the register under their own ruling (KIT 131)', { timeout: READS_MS }, () => {
  it('the kit names the two and their ruling with its hour and its guard, in the same kept word', () => {
    expect(KEPT_GLYPHS, 'pipeline/art/ui_kit.mjs exports no KEPT_GLYPHS').toBeDefined();
    expect([...KEPT_GLYPHS!.names].sort()).toEqual([...TWO].sort());
    expect(KEPT_GLYPHS!.status).toBe(KEPT_BY_CODE?.status);
    expect(FINAL).toContain(KEPT_GLYPHS!.status);
    for (const word of TWO_RULED_AT) expect(KEPT_GLYPHS!.ruled).toContain(word);
    expect(KEPT_GLYPHS!.ruled).toContain(TWO_GUARD);
    expect(KEPT_GLYPHS!.ruled).not.toBe(KEPT_BY_CODE?.ruled);
  });

  it('each of the two rows says the kept status, its own ruling and the record\'s word before it', () => {
    expect(made.faults).toEqual([]);
    for (const name of TWO) {
      const row = byCode[name];
      expect(row, `${name}: no row by code`).toBeDefined();
      expect(row.kind, name).toBe('glyph');
      expect(FINAL, `${name}: status ${row.status}`).toContain(row.status);
      // THE KEPT WORD ITSELF (KIT 204), as for the five: the lead's kt29 keeps the two "as the five", "not called
      // finished before the look sample is approved"; `passed` is another word than the ruling's.
      expect(row.status, `${name}: the kept word`).toBe(KEPT_GLYPHS?.status);
      expect(row.ruled, name).toBe(KEPT_GLYPHS?.ruled);
      expect(typeof taken[name].status, `${name}: the record's word`).toBe('string');
      expect(row.record_status, name).toBe(taken[name].status);
    }
  });

  it('nothing else of the two rows moves: key for key the record\'s row', () => {
    for (const name of TWO) {
      const { status: _s, by_code: _b, ...record } = taken[name];
      const rest = Object.fromEntries(Object.entries(byCode[name]).filter(([k]) => !ADDED.includes(k)));
      expect(rest, name).toEqual(record);
    }
  });
});
