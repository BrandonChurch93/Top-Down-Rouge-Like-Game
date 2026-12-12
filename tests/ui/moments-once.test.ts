// THE MOMENTS OF A FAMILY ARE LISTED ONCE (G3, Dec 11, 2026; the app builder's lend of `layoutMoments` of
// src/ui/layouts.ts, his mail of 9:00 AM MT: "it keeps its answer by family and hands a copy each call.
// Failing test first, not by a clock (count the reads of the files' keys over two calls, or the like)").
// THE FAULT, MEASURED on 4981cca4 (piece 22 over main 567ee9a4): `shut` of src/app/core.ts asks the road for
// every control of every composing where the core has no save, each asking calls `where`, and `where` calls
// `layoutMoments`, which went through the name of every carried file, cut and sorted what it found, each
// time. One composing of the Armoury took 48 ms where it took about 6.5, and
// tests/ui/list-words-follow.test.ts went from 10 to 22 s a case to 67 to 154 s, over its limit.
// WHAT IS HELD HERE, no clock in it: a family's second asking reads the names of the carried files not at
// all; it is handed the same moments; and the list handed can be changed by its holder with no harm to the
// next one asked.
import './fit/limit-files';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { layoutMoments, layoutPathsOf } from '../../src/ui/layouts';
import { FAMILIES } from '../../src/ui/window-rule';

/** A screen and what its moments begin with, read from the layouts' own folder names (as tests/ui/bar-paths-once.test.ts). */
const SCREEN = 'boss_bar';
const HEAD = 'bar_';
/** One carried file's own path: what holds it as a key is the table of the carried files. */
const KNOWN = layoutPathsOf(SCREEN, HEAD)[0]!;

/** How often the names of the carried files are read while `ask` runs. */
function namesRead(ask: () => void): number {
  const keys = Object.keys;
  let reads = 0;
  const spy = vi.spyOn(Object, 'keys').mockImplementation((of: object) => {
    if (of !== null && typeof of === 'object' && Object.hasOwn(of, KNOWN)) reads += 1;
    return keys(of);
  });
  try { ask(); } finally { spy.mockRestore(); }
  return reads;
}

afterEach(() => { vi.restoreAllMocks(); });

describe('the moments of a family\'s carried files', () => {
  it('the watch sees a reading of the carried files\' names (it would see one made by the list)', () => {
    expect(namesRead(() => { layoutPathsOf(SCREEN, `${HEAD}${HEAD}`); })).toBeGreaterThan(0);
  });

  it('are listed once a family: the second asking reads no file\'s name', () => {
    const read: string[] = [];
    for (const family of FAMILIES) {
      expect(layoutMoments(family).length, family).toBeGreaterThan(0);
      const reads = namesRead(() => { layoutMoments(family); });
      if (reads > 0) read.push(`${family}: ${reads}`);
    }
    expect(read, 'families whose second asking went through the carried files\' names again').toEqual([]);
  });

  it('the second asking is handed the same moments, in the same order', () => {
    for (const family of FAMILIES) expect(layoutMoments(family), family).toEqual(layoutMoments(family));
  });

  it('a list changed by its holder harms no later asking', () => {
    for (const family of FAMILIES) {
      const first = layoutMoments(family);
      const whole = [...first];
      first.length = 0;
      expect(layoutMoments(family), family).toEqual(whole);
    }
  });
});
