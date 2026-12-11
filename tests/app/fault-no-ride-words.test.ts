// THE WORDS OF THE PLATE OF A FAULT WITH NO RIDE ARE THE DATA'S OWN, AND THE PLATE NAMES THEM (rows O1379 and
// O2907 of work/OWED.md).
//
// The plate of a page that threw with no ride on hand (src/app/fault-no-ride.ts) was built before its words were
// written: its PICK 1 lays the game's own name as the head (`menu.title.logo`) and NO notice, and names its undo,
// "the two keys of `NO_RIDE_WORDS` and the one line of the notice in `noRideElements`".
// The words are laid since, by the data's builder under the lead's ruling of Dec 10, 2026, 6:00 PM MT (the data's
// builder's mail of 6:29 PM MT, STATED; his head 09be4ac6 on agent/pipeline_builder-data-joined): the head
// `menu.fault.no_ride_head`, the notice `menu.fault.no_ride_notice`, the action the ride's plate's own
// (`menu.fault.back_title`, as the plate holds it).
//
// WHY EXPECTED FAIL, AND UNTIL WHEN: the two keys are not in the words' table of the tree this file stands on
// (src/data/text.json there holds the ride's three alone), and the data is not this file's to carry. So what
// the plate owes is written here as it will stand and marked `it.fails` with its row (the app builder's word of
// 6:33 PM MT: "a test that asks the two keys of the table by name and is marked expected fail with the row").
// THE TURN, owed by floor reader 8 on the first head that stands on a main holding the data's words: the two
// lines of src/app/fault-no-ride.ts, and `it.fails` here turned to `it` (a test marked so goes red by itself the
// hour what it asks is true, so the mark cannot outlive the turn).
//
// PICK (no line names a third key): the action's word is asked to stay the ride's plate's own, as the ruling
// says; that holds today and is a plain test.
// The two names are keys of the words' table, typed as the data's builder wrote them; no number of the game.
import { describe, expect, it, vi } from 'vitest';
import { NO_RIDE_WORDS } from '../../src/app/fault-no-ride';
import { FAULT_WORDS } from '../../src/ui/fault-plate';
import { hasWords } from '../../src/ui/words';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (at least 60,000 for a test that
// reads carried files; none stands on vitest's own). No test here rides the loop. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The two keys the data laid for this plate (the data's builder's mail of Dec 10, 2026, 6:29 PM MT). */
const HEAD = 'menu.fault.no_ride_head';
const NOTICE = 'menu.fault.no_ride_notice';

/** The plate's words as a plain table of names (a name the plate does not hold yet reads as none). */
const held: Readonly<Record<string, string | undefined>> = NO_RIDE_WORDS;

describe('O2907: the plate of a fault with no ride names the data\'s own words (src/app/fault-no-ride.ts, `NO_RIDE_WORDS`)', () => {
  it.fails('OWED (O2907, the turn): the words\' table holds the head and the notice laid for this plate', () => {
    expect([hasWords(HEAD), hasWords(NOTICE)]).toEqual([true, true]);
  });

  it.fails('OWED (O2907, the turn): the plate\'s head is the key laid for it, and no longer the game\'s name', () => {
    expect(held.head).toBe(HEAD);
  });

  it.fails('OWED (O2907, the turn): the plate holds a notice, the key laid for it', () => {
    expect(held.notice).toBe(NOTICE);
  });

  it('the action\'s word stays the ride\'s plate\'s own, and the table writes it', () => {
    expect(held.back).toBe(FAULT_WORDS.back);
    expect(hasWords(FAULT_WORDS.back)).toBe(true);
  });
});
