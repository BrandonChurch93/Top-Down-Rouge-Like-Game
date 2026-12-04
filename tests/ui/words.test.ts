import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { strings as all } from '../../src/data/index';
import { fill, words } from '../../src/ui/words';

const strings = all as Record<string, string>;
const pluralKeys = Object.keys(strings).filter((k) => typeof strings[k] === 'string' && /,\s*plural\s*,/.test(strings[k]!));
const blankOf = (s: string): string => /\{\s*(\w+)\s*,\s*plural/.exec(s)![1]!;

describe('the words of a text key', () => {
  it('the data writes plurals, so the check has something to hold', () => {
    expect(pluralKeys.length).toBeGreaterThan(0);
  });

  it.each(pluralKeys)('%s: the count takes its branch and no brace of the plural is left', (key) => {
    const blank = blankOf(strings[key]!);
    // The counts none, one, two, each counted from a list: no number of the game is typed here.
    const counts = [[].length, [key].length, [key, key].length];
    const shown = counts.map((n) => words(key, { [blank]: n }));
    for (const s of shown) {
      expect(s).not.toMatch(/plural/);
      expect(s).not.toContain('#');
    }
    // The count 1 reads the "one" branch, the others the "other" branch: the two differ where the data writes both.
    const one = /one\s*\{([^{}]*)\}/.exec(strings[key]!);
    if (one) expect(shown[1]).toContain(fill(one[1]!, { [blank]: counts[1]! }));
    expect(shown[2]).toContain(String(counts[2]));
  });

  it('a plain blank is filled and a blank without a value stays to be seen', () => {
    const key = Object.keys(strings).find((k) => /^[^{}]*\{(\w+)\}[^{}]*$/.test(strings[k]!))!;
    const blank = /\{(\w+)\}/.exec(strings[key]!)![1]!;
    expect(words(key, { [blank]: 'X' })).toBe(strings[key]!.replace(`{${blank}}`, 'X'));
    expect(words(key)).toBe(strings[key]);
  });
});
