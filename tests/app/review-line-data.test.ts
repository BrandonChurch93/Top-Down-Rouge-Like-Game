// THE REVIEW DOOR'S LINE IS THE DATA'S (row O2425, by the data's builder's finding of Dec 9, 2026: "STALE WORDS,
// the data holds the thing: ... src/app/review-door.ts l.63 (menu.review.open_levels)").
// The door's file kept a copy of the line's words, typed in it, for the days before the text table held the key
// (the lead's order of Dec 5, 2026, 12:06 AM MT), and a branch that read the copy where the table held none. The
// table holds the key, so the copy is a second place for the same words, which the table could leave behind.
// WHAT IS HELD HERE: the table holds the key; the door's file holds the words in no place of its own, neither as
// a thing it gives out nor typed in its source; and the line the door lays is said by the key alone.
// No word and no number of the game is typed here: the words are read from the table by the door's own key.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import * as door from '../../src/app/review-door';
import { REVIEW_LINE, REVIEW_NAME, reviewDoor } from '../../src/app/review-door';
import { widths } from '../../src/ui/own-words';
import { hasWords, words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { layoutsOf } from '../ui/fit/walk';

beforeAll(async () => { await widths(); }, READS_FILES_MS);

/** The door's own source, as it stands beside this test. */
const SOURCE = new URL('../../src/app/review-door.ts', import.meta.url);
/** The screen whose every file the door is asked to lay the line on (src/app/review-door.ts `lay`). */
const MAIN = 'main_menu';

describe('the review door\'s line is the data\'s', () => {
  it('the text table holds the line\'s key, and its words are words', () => {
    expect(hasWords(REVIEW_LINE)).toBe(true);
    expect(words(REVIEW_LINE).trim()).not.toBe('');
  }, READS_FILES_MS);

  it('the door\'s file gives out no copy of the line\'s words', () => {
    const said = words(REVIEW_LINE);
    expect(Object.entries(door).filter(([, value]) => value === said).map(([name]) => name)).toEqual([]);
  }, READS_FILES_MS);

  it('the door\'s source holds the line\'s words in no place of its own', () => {
    expect(readFileSync(SOURCE, 'utf8').includes(words(REVIEW_LINE))).toBe(false);
  }, READS_FILES_MS);

  it('the line the door lays on Main is said by the key alone, with no words of its own', () => {
    const laid = reviewDoor();
    let stands = 0;
    for (const held of layoutsOf(MAIN)) {
      const line = laid.lay(held.file, { id: MAIN }, () => null).elements.find((el) => el.name === REVIEW_NAME);
      if (line === undefined) continue;
      stands += 1;
      expect(line.text_key, `${held.name}: the key`).toBe(REVIEW_LINE);
      expect(line.text, `${held.name}: no words of its own`).toBeUndefined();
    }
    expect(stands).toBeGreaterThan(0);
  }, READS_FILES_MS);
});
