// THE KNIFE SHEET'S PAGES SAY THE WINDOW'S OWN CAP ROW WHERE EVERY RECORD SAYS SO
// (the keeper's row O2569, Dec 14, 2026; assets-src/fx-knife/line_end_sheet.py).
// WHO ASKS IT. THE FIRST THREE CLAUSES rest on one written line: assets-src/fx-knife/RECIPE.md l.243 (NOT DONE: no sheet by
// line_end_sheet.py exists on a touch window's own row), whose UNDO stands in this seat's record, work/reports/effects_painter.md l.16
// (the entry of Dec 14, 2026, 2:03 PM MT): the script goes over the three sets after its words of THE LIMIT OF THE RIDE have learned
// the window's own row. Until now the script knew ONE row: where every record said the computer's it wrote the limit, and where the
// records said another row its pages said NOTHING of the row at all.
// THE FOURTH CLAUSE, the files' names, rests on another written line, the script's own (l.524 as it stood under
// fc7038a5481ef9a3c234d8c771830ad70fbdf2be): `assert not os.path.exists(OUT), (OUT, 'stands already: a sheet made is not written
// over: no sheet')`. That line holds the folder the script writes into and no more. The pages are then copied out of it by their names
// (assets-src/fx-knife/proof holds this window's sheet of the computer's row so), and there an own-row sheet of the same window and
// page size would bear the SAME names and be laid over the other. So the names say the row. The pages' first line is NOT asked here.
//
// WHAT THIS FILE IS NOT: it is NO PROOF OF THE HOLD on a window's own row and it makes NO SHEET. No set BEFORE and no set NONE exist on
// any window's own row; no page of such a sheet has been drawn. It asks nothing of where own-row sets lie: the script has no folder of
// their own for them and none is asked here (floor reader 2's ruling of Dec 14, 2026, 2:22 PM MT: no written line asks it).
//
// WHAT IT PROVES AND WHAT NOT: the script is python and makes pictures; no test of the quick list runs it. So the clauses read THE
// SCRIPT'S OWN TEXT, as tests/world/effects/line-end-sheet-window.test.ts does: that the mark of the own row is the stills tool's own
// words, where the own row is read, in which order the pages' words are chosen, and where the files' names take it.
// A READ OF TEXT DOES NOT CATCH a script that holds these words and does not do the thing: a python text that does not parse, or
// functions that answer otherwise than their lines read. THAT is asked by a RUN: assets-src/fx-knife/row_said_check.py runs the two
// functions on stand-in records (they open no still) and stops where an answer is otherwise; it is python, not of the quick list, and
// its run is said in the record of the row. A clause that finds its landmark no more, or more than once, fails: the text moved and
// the file is read anew.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const SCRIPT = 'assets-src/fx-knife/line_end_sheet.py';
const STILLS = 'src/world/effects/dev/still.mjs';
const text = readFileSync(SCRIPT, 'utf8');
const stills = readFileSync(STILLS, 'utf8');

// The landmarks of the script's text, each word for word as it stands there.
/** The mark of the own row: one name, its words between the two quotes. */
const MARK = /^OWN_ROW = '([^']+)'/m;
/** The two answers are read in one place that opens no still. */
const READS = 'def rows_read(word, recs):';
/** The limit, as it stood (tests/world/effects/line-end-sheet-window.test.ts holds it word for word too). */
const LIMIT = "    limit = word != 'wide' and all('cap row computer' in (recs[name][0].get('rideAs') or '') for name in SETS)";
/** The own row: on another window alone, and where EVERY record says it. */
const OWN = "    own = word != 'wide' and all(OWN_ROW in (recs[name][0].get('rideAs') or '') for name in SETS)";
/** Both answers go out together. */
const BOTH = '    return limit, own';
/** The sheet reads them once, from the three sets' records. */
const READ_ONCE = '    limit, own = rows_read(word, recs)';
/** The pages' words of the row are chosen in one place that opens no still. */
const SAYS = 'def row_said(where, limit, own, ride_as):';
/** The own row is asked first. */
const IF_OWN = '    if own:';
/** What the pages say then. */
const OWN_SAID = 'THE ROW OF THE RIDE ON THIS WINDOW';
/** The words of the record itself go onto the page. */
const RECORD_SAID = 'The record of AFTER reads: {ride_as}.';
/** The limit is asked after it. */
const IF_LIMIT = '    if limit:';
/** What the pages say then, as before. */
const LIMIT_SAID = 'THE LIMIT OF THE RIDE ON THIS WINDOW';
/** Neither: the pages say nothing of the row. */
const NOTHING = '    return []';
/** The pages take the words where the limit's stood, with the record of AFTER's own words. */
const LAID = "            *row_said(where, limit, own, recs['after'][0].get('rideAs') or ''),";
/** The tail of the files' names. */
const TAIL = "    own_tail = ' on its own cap row' if own else ''";
/** The files' names take it after the window's name. */
const FILE_NAME = 'at the end of each tick {where}{own_tail} a working look';

/** The place of a landmark in a text; it stands there once or the clause fails. */
function once(mark: string, where = text, name = 'the script'): number {
  const at = where.indexOf(mark);
  expect(at, `${name}'s text holds no "${mark}"`).toBeGreaterThanOrEqual(0);
  expect(where.indexOf(mark, at + 1), `${name}'s text holds "${mark}" more than once`).toBe(-1);
  return at;
}

/** The landmarks stand once each and in the order given. */
function inOrder(marks: string[]): void {
  const places = marks.map((mark) => once(mark));
  for (let i = 1; i < places.length; i++) expect(places[i - 1], `"${marks[i - 1]}" stands after "${marks[i]}"`).toBeLessThan(places[i]);
}

describe('the knife sheet\'s script: its pages say the window\'s own cap row where every record says so (RECIPE.md l.243), and the files\' names with them', () => {
  it('the mark of the own row is the stills tool\'s own words, written where its word --caprow is `window`', () => {
    const found = MARK.exec(text);
    expect(found, 'the script names no OWN_ROW').not.toBeNull();
    const mark = found === null ? '' : found[1];
    expect(text.split('\nOWN_ROW = ').length - 1, 'the script names OWN_ROW more than once').toBe(1);
    // the tool writes these very words into a record's rideAs, and only for the word `window`
    once(`\${capRowWord === 'window' ? ' ${mark}' : ''}`, stills, 'the stills tool');
  });

  it('the own row is read from EVERY record, on another window alone, beside the limit and in one place', () => {
    inOrder([READS, LIMIT, OWN, BOTH, READ_ONCE]);
  });

  it('the pages say the own row first, the limit else, and nothing where the records say neither', () => {
    inOrder([SAYS, IF_OWN, OWN_SAID, RECORD_SAID, IF_LIMIT, LIMIT_SAID, NOTHING, READ_ONCE, LAID]);
  });

  it('the files\' names say it after the window\'s name: a sheet made is not written over (the script\'s own line)', () => {
    inOrder([READ_ONCE, TAIL, FILE_NAME]);
  });
});
