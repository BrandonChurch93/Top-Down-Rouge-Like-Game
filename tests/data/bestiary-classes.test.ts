// The three class words of every Bestiary entry (views.bestiaryClasses): the made module against the made data.
// No word of the game is typed here.
import { describe, expect, it } from 'vitest';
import { bestiaryClasses, bestiaryHealthCaps, lordClassCaps, views } from '../../src/data';

const view = views.bestiaryClasses, words = views.bestiaryWords;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the class words of the Bestiary\'s entries', () => {
  it('gives every body of the Bestiary its three words in capitals by id', () => {
    expect(view.order).toEqual(words.order);
    for (const id of view.order) {
      const e = bestiaryClasses(id);
      expect(e).toBe(view.entries[id]);
      for (const w of [e.health, e.damage, e.speed]) { expect(w.length).toBeGreaterThan(0); expect(w).toBe(w.toUpperCase()); }
    }
    expect(() => bestiaryClasses('enemy_of_no_land')).toThrow(/enemy_of_no_land/);
  }, READS_MADE_DATA_MS);
  it('holds the health word of the bosses, the giants and the lords as the words\' view gives it, and the lords\' three as their capitals lines', () => {
    let held = 0, lords = 0;
    for (const id of view.order) {
      const w = words.entries[id]!;
      if (w.healthCaps !== undefined) { expect(bestiaryClasses(id).health).toBe(bestiaryHealthCaps(id)); held++; }
      if (w.from === 'lords') {
        const e = bestiaryClasses(id) as unknown as Record<string, string>;
        for (const line of words.lordClassCaps.order) expect(e[line.split('.').pop()!]).toBe(lordClassCaps(line));
        lords++;
      }
    }
    expect(held).toBeGreaterThan(0);
    expect(lords).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);
});
