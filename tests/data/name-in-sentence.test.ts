// The name of a thing the first defeat's gold can buy, as it stands inside a sentence: in mixed case.
//
// The plan (game-plan/GAME-PLAN-text.md, the row `{upgrade}` of the table of blanks): "It stands inside a
// sentence, so it is filled with the name in mixed case, as `{land}` stands beside `{land_caps}` (LR327)". The
// data holds a kind of upgrade's name in capitals alone. The lead's ruling of Dec 6, 2026, 1:00 PM MT: no new
// text key; "one named function beside your views that gives the mixed-case name of a kind of upgrade or of a
// starter from the name the data holds (word by word, the first letter a capital, the rest small, an apostrophe
// kept ...); a test prints all 13 results and holds each by name, so that an eye reads them once."
//
// The function is `nameInSentence` of src/data/views.ts (made by pipeline/lib/nameinsentence.mjs). The names the
// data holds are read (./first-buy-fills); what each must read as is WRITTEN HERE BY HAND, by that order: this
// list is the eye's reading, and a name the data adds or changes turns the test red until an eye has read it.
import { describe, expect, it } from 'vitest';
import { nameInSentence } from '../../src/data/index';
import { firstBuyFills } from './first-buy-fills';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;

/** Read once by an eye (the data builder, Dec 6, 2026): what the hint names, a line a thing. */
const READ_BY_EYE: string[] = [
  'Area',
  'Armour',
  'Attack Speed',
  'Might',
  'Gold Gain',
  'Healing',
  'Health',
  'Speed',
  'Pickup Range',
  'Experience',
  "Knight's Lance",
  'Longbow',
  'Spiked Flail',
];

describe('the name of a thing gold buys, inside a sentence', () => {
  it('reads in mixed case for every thing the first defeat\'s gold can buy, each as an eye has read it', () => {
    const held = firstBuyFills();
    const shown = held.map((name) => nameInSentence(name));
    for (const [i, name] of held.entries()) console.log(`name in a sentence: "${name}" reads "${shown[i]}"`);
    expect(shown).toEqual(READ_BY_EYE);
  }, READS_CARRIED_FILES_MS);

  it('keeps the letters of the name and changes their case alone, and leaves a name in mixed case as it is', () => {
    for (const name of firstBuyFills()) {
      const shown = nameInSentence(name);
      expect(shown.toUpperCase(), name).toBe(name.toUpperCase());
      expect(nameInSentence(shown), name).toBe(shown);
      // word by word: a capital opens each word and no other letter of it is one
      for (const word of shown.split(' ')) expect(word, name).toBe(word.slice(0, 1).toUpperCase() + word.slice(1).toLowerCase());
    }
  }, READS_CARRIED_FILES_MS);
});
