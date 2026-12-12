// THE LEAD'S fb51 (Dec 11, 2026, 6:45 AM MT), on question 11 of this seat's FB46: "the older figures stay, marked
// as not the methods". A test alone; no file of src.
//
// The flashes of the light are measured by ONE METHOD, the effects painter's (row O3022; the lead's fb48): his tool
// and his terms, among them the share of the tick a film's step is drawn at. A record of his tool's `measure`
// names that share in its own terms (`terms.shareOfTheTick`). The records this seat made before the share was a
// term were ridden at another share of the tick, or by this seat's own tools: their figures hold among
// themselves and are no figure of the method.
//
// WHAT IS HELD: every record of flashes kept in this piece's proof folder (tests/world/light/proof/flash-*.json)
// says which of the two it is, in itself, so that no reader takes an older figure for the method's:
//   either its terms name the share of the tick,
//   or it carries the mark `notTheMethods`: a line that says why it is none and where the method's figures stand;
//   never both, never neither.
// And the folder holds records of both kinds (fb51: the older ones STAY).
//
// No number of the game is here: the share itself is the tool's term and is read in no place of this test.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const PROOF = join(import.meta.dirname, 'proof');
/** The mark of a record that is no figure of the one method. */
const MARK = 'notTheMethods';

type Kept = { terms?: { shareOfTheTick?: unknown }; [key: string]: unknown };
const records = readdirSync(PROOF).filter((name) => /^flash-.*\.json$/.test(name)).sort()
  .map((name) => ({ name, record: JSON.parse(readFileSync(join(PROOF, name), 'utf8')) as Kept }));
const ofTheMethod = (r: Kept): boolean => r.terms !== undefined && r.terms.shareOfTheTick !== undefined;
const marked = (r: Kept): boolean => typeof r[MARK] === 'string' && (r[MARK] as string).trim() !== '';

describe('the records of flashes of the light say whether they are the one method\'s (the lead\'s fb51, question 11; row O3022)', () => {
  it('the proof folder holds records of flashes, of the method and older ones that stay', () => {
    expect(records.length).toBeGreaterThan(0);
    expect(records.filter((r) => ofTheMethod(r.record)).length).toBeGreaterThan(0);
    expect(records.filter((r) => !ofTheMethod(r.record)).length).toBeGreaterThan(0);
  });

  it('a record whose terms name no share of the tick carries the mark, with its reason; a record of the method carries none', () => {
    expect(records.filter((r) => !ofTheMethod(r.record) && !marked(r.record)).map((r) => `${r.name}: its terms name no share of the tick and it is not marked ${MARK}`)).toEqual([]);
    expect(records.filter((r) => ofTheMethod(r.record) && r.record[MARK] !== undefined).map((r) => `${r.name}: a record of the method that is marked ${MARK}`)).toEqual([]);
  });

  it('a mark names a record of the method that stands in this folder, so a reader finds the method\'s figures', () => {
    const methods = records.filter((r) => ofTheMethod(r.record)).map((r) => r.name);
    expect(records.filter((r) => marked(r.record) && !methods.some((name) => (r.record[MARK] as string).includes(name))).map((r) => `${r.name}: its mark names no record of the method`)).toEqual([]);
  });
});
