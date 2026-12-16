// OWN-ROW SETS OF THE KNIFE SHEET HAVE A WORD AND FOLDERS OF THEIR OWN, SO THAT AN OWN-ROW SHEET STANDS BESIDE THE OTHER
// (the keeper's row O2569, Dec 14, 2026; assets-src/fx-knife/line_end_sheet.py).
// WHO ASKS IT. The lead's fx209a of Dec 14, 2026, 3:21 PM MT, his (2): own-row sets may get a word and a folder of their own in
// line_end_sheet.py, so that an own-row sheet stands beside the other; a failing test first; no set made while the room is under the
// stills floor; the old folder and its sheets stay where they stand. And the script's own head, under NOT DONE as it stood under
// 0553bc69749bcfc1d7cb2b4e92bd4ad97fbf64d2: such sets are read where the window's sets lie and their sheet is written where the
// window's sheet is, so the script stops where that folder stands; the pages' first line and the sheet's own record do not say the
// own row. Floor reader 2 passes the head (the lead's (3) there: his pass is the written line).
//
// WHAT IS ASKED:
//   - THE WORD is the stills tool's own, `--caprow` with the one value `window`, after the window's word; it is read in one place
//     that opens nothing, stops on the computer's window (one cap row, its own) and on any other value;
//   - THE FOLDERS: the window's two (its sets', its sheet's), each with ONE tail, named once; made in one place that opens nothing;
//   - A FOLDER HOLDS ONE KIND OF SETS: the script stops where the records of the three sets and the word do not agree;
//   - the pages' first line and the sheet's own record say the own row.
//
// WHAT THIS FILE IS NOT: NO PROOF OF THE HOLD on a window's own row and NO SHEET. No set BEFORE and no set NONE exist on any window's
// own row, and none is made for this file. It moves no folder and no sheet that stands.
//
// WHAT IT PROVES AND WHAT NOT: the script is python and makes pictures; no test of the quick list runs it. The clauses read THE
// SCRIPT'S OWN TEXT, as tests/world/effects/line-end-sheet-own-row.test.ts and line-end-sheet-window.test.ts do. A READ OF TEXT DOES
// NOT CATCH a script that holds these words and does not do the thing. THAT is asked by a RUN: assets-src/fx-knife/own_sets_check.py
// runs the two functions on stand-in words (they open nothing) and stops where an answer is otherwise; it is python, not of the quick
// list, and its run is said in the record of the row. A clause that finds its landmark no more, or more than once, fails: the text
// moved and the file is read anew.
//
// WHAT I CHOSE INSIDE THE PIECE, three, each marked here where the tool gathers (tools/picks.mjs reads no python) and again in the
// script at the line it governs; all three rest on the lead's fx209a (2), which gives own-row sets a word and a folder and names neither:
// PICK (row O2569, the lead's fx209a (2), which names no word): THE WORD is the stills tool's own, `--caprow`, with its one value `window`, read after the window's word (WORD_DEF to TAKEN below; src/world/effects/dev/still.mjs writes the own row into a record for that value alone), so that one word names the row from the ride to the sheet. Undo: another word in `own_word` of the script and in WORD_DEF to TAKEN here.
// PICK (row O2569, the lead's fx209a (2), which names no folder; the plan and the kit say nothing of a working sheet's folders): THE TAIL `-ownrow` on the window's two folders, the sets' and their sheet's, named once as OWN_SETS (TAIL below), so that they stand beside the others under one name's opening. Undo: another tail at OWN_SETS in the script; TAIL here takes any tail of small letters.
// PICK (row O2569, the lead's fx209a (2), which says an own-row sheet stands beside the other and nothing of a folder that holds both kinds): A FOLDER HOLDS ONE KIND OF SETS; the script stops where the three records and the word do not agree (ONE_KIND below), so own-row sets are read with the word alone and the others without it. Undo: the line of ONE_KIND out of the script and the fourth clause out of this file; own-row sets lying in a window's old folder are then sheeted there, as under e76c122e414424d82769f3aea08156a4cbc3015b.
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
/** The tail of the two folders of own-row sets: one name, a dash and small letters between the two quotes. */
const TAIL = /^OWN_SETS = '(-[a-z]+)'/m;
/** The word is read in one place that opens nothing. */
const WORD_DEF = 'def own_word(word, args):';
/** No word: nothing turns and every word is left. */
const NO_WORD = "    if args[:1] != ['--caprow']:\n        return False, args";
/** The computer's window has one cap row: the word stops there. */
const NOT_WIDE = "    assert word != 'wide', ";
/** One value. */
const ONE_VALUE = "    assert args[1:2] == ['window'], ";
/** The word and its value are taken off the words left. */
const TAKEN = '    return True, args[2:]';
/** The folders are made in one place that opens nothing. */
const PLACES_DEF = 'def own_places(work, out):';
/** The window's two folders, each with the tail. */
const PLACES_MADE = '    return work + OWN_SETS, out + OWN_SETS';
/** The window's own places, as they stood (tests/world/effects/line-end-sheet-window.test.ts holds the line word for word too). */
const PLACES = "        WORK, OUT, RECORD = os.path.join(FIRST, word), os.path.join(FIRST, 'sheet-' + word), f'keys-{word}-bare.json'";
/** The word is read after the window's. */
const WORD_READ = '    own_sets, args = own_word(word, args)';
/** Where it is given, the two folders are the own-row ones. */
const IF_GIVEN = '    if own_sets:\n        WORK, OUT = own_places(WORK, OUT)';
/** The words left are counted after it. */
const COUNTED = '    assert len(args) in (2, 3), ';
/** A first making stands apart, after the folders are settled (as it stood). */
const FIRST_MAKING = "    if word != 'wide' and len(args) == 2:";
/** The sheet reads the two answers once, from the three sets' records (as it stood). */
const READ_ONCE = '    limit, own = rows_read(word, recs)';
/** A folder holds one kind of sets. */
const ONE_KIND = '    assert own == own_sets, (WORK, own, own_sets, ';
/** The tail of the files' names (as it stood). */
const NAME_TAIL = "    own_tail = ' on its own cap row' if own else ''";
/** The sheet's own record says it. */
const RECORD_SAYS = "'everyRecordSaysTheWindowsOwnCapRow': own";
/** The pages' first line says it after the window's name. */
const FIRST_LINE = '{"" if word == "wide" else ", " + where + own_tail}. Page {i + 1} of 2: ';
/** The stills tool's reading of its word (tests/world/effects/still-cap-row.test.ts holds the line word for word too). */
const TOOL_WORD = "const capRowWord = typeof a.caprow === 'string' ? a.caprow : 'computer';";
/** Where the stills tool takes the value `window`: it asks the window rule for the row. */
const TOOL_VALUE = "const row = capRowWord === 'window' ? ";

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

describe('the knife sheet\'s script: own-row sets have a word and folders of their own (the lead\'s fx209a (2), Dec 14, 2026, 3:21 PM MT)', () => {
  it('the word is the stills tool\'s own, --caprow with the one value window; it is read in one place and stops on the computer\'s window and on any other value', () => {
    inOrder([WORD_DEF, NO_WORD, NOT_WIDE, ONE_VALUE, TAKEN]);
    // the tool reads the same word and takes the same value
    once(TOOL_WORD, stills, 'the stills tool');
    once(TOOL_VALUE, stills, 'the stills tool');
  });

  it('the sets and their sheet lie in folders of their own: the window\'s two, each with one tail, named once', () => {
    const found = TAIL.exec(text);
    expect(found, 'the script names no OWN_SETS').not.toBeNull();
    expect(text.split('\nOWN_SETS = ').length - 1, 'the script names OWN_SETS more than once').toBe(1);
    inOrder([PLACES_DEF, PLACES_MADE]);
  });

  it('the word is read after the window\'s and before the words left are counted; a first making stands apart after it', () => {
    inOrder([PLACES, WORD_READ, IF_GIVEN, COUNTED, FIRST_MAKING]);
  });

  it('a folder holds one kind of sets: the script stops where the three records and the word do not agree', () => {
    inOrder([READ_ONCE, ONE_KIND]);
  });

  it('the sheet\'s own record and the pages\' first line say the own row', () => {
    inOrder([READ_ONCE, NAME_TAIL, RECORD_SAYS, FIRST_LINE]);
  });
});
