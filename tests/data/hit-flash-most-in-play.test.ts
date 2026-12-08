// What the scene reads beside the data's view of the most flashes a second of a hit (views.hitFlashMostPerS,
// `hitFlashMostPerS(word)` of src/data). The scene's own reader (src/scenes/level/kinds.ts, `hitFlashMostPerS`)
// takes the count for the word `on` out of the words of the plan's table by a pattern, and says over it: "the
// number has no name of its own there yet". The data names it. This test measures that the two agree for every
// word of the setting, so that the scene may ask the data on a measured line. No word and no count is typed
// here: the words are the view's own order.
import { describe, expect, it } from 'vitest';
import { hitFlashMostPerS, views } from '../../src/data/index';
import { hitFlashMostPerS as theScenes } from '../../src/scenes/level/kinds';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data.
const READS_MADE_DATA_MS = 60_000;

describe('the most flashes a second of a hit: the scene\'s reader beside the data\'s view', () => {
  it('gives every word of the setting the count the view names for it', () => {
    const order = views.hitFlashMostPerS.order;
    expect(order.length).toBeGreaterThan(0);
    const told = Object.fromEntries(order.map((word) => [word, [theScenes(word), hitFlashMostPerS(word)]]));
    for (const word of order) expect(told[word]![0], `${word}: the scene's beside the view's (${JSON.stringify(told)})`).toBe(told[word]![1]);
  }, READS_MADE_DATA_MS);
});
