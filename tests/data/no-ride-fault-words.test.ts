// THE WORDS OF THE PLATE OF A PAGE THAT THREW WITH NO RIDE ON HAND (the keeper's row O1379, and his row of the
// words beside it; pipeline/words.picks.tsv).
//
// THE PLAN gives no words for a throw: no line of game-plan/ says what a player sees at one. The kit's addendum
// 024 (kit/addenda/024-when-the-loop-throws.md) rules a plate for a throw IN a ride (rule 2: "It says only what
// is true at that moment"; rule 5: its words, a proposal until Brandon's) and lists what a throw outside a ride
// shows as UNKNOWN. The ride's plate says the ride stopped, which is not true where no ride stands. The words of
// the other plate are the lead's working words (his ruling of Dec 10, 2026, 6:00 PM MT, on the data builder's
// line of 5:53 PM MT: "The head: THE GAME STOPPED. The notice: The game hit a fault and stopped. The action: as
// on the rides plate, BACK TO TITLE, the same key. Nothing in them says what is kept or lost"), laid as rows of
// the table of picks, each the twin of a row of the ride's plate.
//
// WHAT IS ASKED, of every row of the table whose cell fills says it is "the twin with no ride of" a key:
//   1. the row is a string of the data under its own key, a pick by its record; its twin is a row of the same
//      table, a pick too, and there is one such row for the twin's head and one for its notice;
//   2. it says nothing of a ride: no word that its twin holds and it does not stands in any row of this plate;
//   3. it says nothing the ride's plate does not say: each of its words is a word of the twin or of the twin's
//      partner on the ride's plate (so nothing of what is kept or lost, of which the ride's plate says nothing);
//   4. it is written as its twin is: the same case (the form's head is laid for capitals: SEEN by floor reader
//      8 on the built page, his mail of Dec 10, 2026, 6:00 PM MT), the same count of full stops, no blank, and
//      no more letters than the twin, whose room on the form it takes;
//   5. the action is the ride's plate's own: the one key the two cells fills of the plate name beside the twins
//      and each other is a pick of the table that the ride's plate's rows name too;
//   6. the row's source names the ruling.
// NOT asked: that a file of the game shows the words (floor reader 8's, over this data: src/app/fault-no-ride.ts
// on agent/floor_reader_8-throws-doors); the fit at real widths (the screens' test).
// No key and no word of the game is typed here: the keys are the rows' and their cells', the words the data's.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { strings } from '../../src/data/index';
import textProvenance from '../../src/data/provenance/text.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;
const TABLE = 'pipeline/words.picks.tsv';
const TWIN = /the twin with no ride of `([a-z][a-z0-9_.]*)`/;
/** The ruling these rows stand on, as each row's source must name it. */
const RULING = 'Dec 10, 2026, 6:00 PM MT';
/** The rows of one plate: its head and its notice. A count of the form's lines of words, no number of the game. */
const ROWS_OF_A_PLATE = 2;

type Row = { key: string; words: string; fills: string; source: string; line: number };
const prov = textProvenance as unknown as Record<string, { file: string; line: number; source?: string; blanks?: unknown[] } | undefined>;
const held = strings as unknown as Record<string, string | undefined>;
const table: Row[] = readFileSync(new URL(`../../${TABLE}`, import.meta.url), 'utf8').split('\n').filter((l) => l !== '').slice(1)
  .map((l, i) => { const [key, words, fills, source] = l.split('\t') as [string, string, string, string]; return { key, words, fills, source, line: i + 2 }; });
const rowOf = (key: string): Row | undefined => table.find((r) => r.key === key);
/** The keys a cell names in code marks. */
const keysIn = (cell: string): string[] => [...cell.matchAll(/`([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)`/g)].map((m) => m[1]!);
/** The words of a line, small, without its marks. */
const wordsOf = (line: string): string[] => line.toLowerCase().split(/[^a-z]+/).filter((w) => w !== '');
const stops = (line: string): number => line.split('.').length - 1;

describe('the words of the plate of a page that threw with no ride on hand', () => {
  const rows = table.filter((r) => TWIN.test(r.fills));
  const twinOf = (r: Row): Row => rowOf(TWIN.exec(r.fills)![1]!)!;
  /** Every word this plate says, of all its rows. */
  const said = rows.flatMap((r) => wordsOf(r.words));
  /** Every word the ride's plate says, of the twins. */
  const rideSaid = rows.flatMap((r) => wordsOf(twinOf(r).words));

  it('each is a string of the data under its own key, a pick by its record, the twin of a picked row of the ride\'s plate: one for its head and one for its notice', () => {
    expect(rows.length, `${TABLE}: the rows whose cell fills says "the twin with no ride of" a key`).toBe(ROWS_OF_A_PLATE);
    const twins = new Set<string>();
    for (const r of rows) {
      expect(held[r.key], r.key).toBe(r.words);
      expect(prov[r.key], r.key).toMatchObject({ file: TABLE, line: r.line, source: 'pick' });
      const twinKey = TWIN.exec(r.fills)![1]!;
      const twin = rowOf(twinKey);
      expect(twin, `${r.key}: its twin ${twinKey} is a row of ${TABLE}`).toBeDefined();
      expect(twinKey, r.key).not.toBe(r.key);
      expect(prov[twinKey], twinKey).toMatchObject({ file: TABLE, source: 'pick' });
      expect(TWIN.test(twin!.fills), `${twinKey} is of the ride's plate, no twin itself`).toBe(false);
      twins.add(twinKey);
    }
    expect(twins.size, 'each row has a twin of its own').toBe(rows.length);
    // the twins are the two rows of one plate: each names the other in its cell fills, or is named by it
    const [a, b] = [...twins].map((k) => rowOf(k)!);
    expect(keysIn(a!.fills).includes(b!.key) || keysIn(b!.fills).includes(a!.key), `${a!.key} and ${b!.key} stand on one plate`).toBe(true);
  }, READS_CARRIED_FILES_MS);

  it('says nothing of a ride, and nothing the ride\'s plate does not say', () => {
    expect(rows.length).toBe(ROWS_OF_A_PLATE);
    let left = 0;
    for (const r of rows) {
      const own = wordsOf(r.words);
      const twin = wordsOf(twinOf(r).words);
      expect(r.words, r.key).not.toBe(twinOf(r).words);
      // what the twin says and this row does not (the ride) stands in no row of this plate
      const gone = twin.filter((w) => !own.includes(w));
      left += gone.length;
      for (const w of gone) expect(said, `${r.key}: "${w}" of ${twinOf(r).key} is left out, and stands nowhere on this plate`).not.toContain(w);
      // and each of its words is a word of the ride's plate
      for (const w of own) expect(rideSaid, `${r.key}: "${w}" is a word the ride's plate says`).toContain(w);
    }
    expect(left, 'a word of the ride\'s plate is left out').toBeGreaterThan(0);
  }, READS_CARRIED_FILES_MS);

  it('is written as its twin is: the same case, the same count of full stops, no blank, and no longer', () => {
    expect(rows.length).toBe(ROWS_OF_A_PLATE);
    for (const r of rows) {
      const twin = twinOf(r);
      expect(r.words === r.words.toUpperCase(), `${r.key}: in capitals as ${twin.key} is, or not as it is not`).toBe(twin.words === twin.words.toUpperCase());
      expect(stops(r.words), r.key).toBe(stops(twin.words));
      expect(r.words.endsWith('.'), r.key).toBe(twin.words.endsWith('.'));
      expect(/[{}`]/.test(r.words), r.words).toBe(false);
      expect(prov[r.key]!.blanks, r.key).toBeUndefined();
      expect(r.words.length, `${r.key}: no more letters than ${twin.key}`).toBeLessThanOrEqual(twin.words.length);
    }
  }, READS_CARRIED_FILES_MS);

  it('has the ride\'s plate\'s own action, by one key, and each row\'s source names the ruling', () => {
    expect(rows.length).toBe(ROWS_OF_A_PLATE);
    const own = new Set(rows.map((r) => r.key));
    const twins = new Set(rows.map((r) => twinOf(r).key));
    const others = new Set(rows.flatMap((r) => keysIn(r.fills)).filter((k) => !own.has(k) && !twins.has(k)));
    expect([...others], 'the one key the plate names beside its rows and their twins: its action').toHaveLength(1);
    const action = [...others][0]!;
    expect(prov[action], action).toMatchObject({ file: TABLE, source: 'pick' });
    // the ride's plate's own: the action's row names a row of the ride's plate as its view
    const named = keysIn(rowOf(action)!.fills);
    expect(named.some((k) => twins.has(k)), `${action}: its row names a row of the ride's plate`).toBe(true);
    for (const r of rows) expect(r.source, `${r.key}: the source names the ruling of ${RULING}`).toContain(RULING);
  }, READS_CARRIED_FILES_MS);
});
