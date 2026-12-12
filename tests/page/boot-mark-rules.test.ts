// Rules of src/app/boot-mark.ts that no test held (the lead's sh38 of Dec 10, 2026, 10:08 PM MT: a sweep of my
// own folder's rules, one rule line changed at a time in a scratch copy; "write tests for the changes that
// stood"). Each clause below is red with one of those lines changed. A double of the page alone: no browser,
// no file of the build, and no number of the game is typed (the bytes here are made ones).
import { describe, expect, it } from 'vitest';
import { BOOT_BEYOND, BOOT_BYTES, BOOT_SAID, BOOT_WHOLE, bootShare, listOf, watchBoot } from '../../src/app/boot-mark';
import type { BootFile, BootPage } from '../../src/app/boot-mark';

/** A page that tells what it is asked: the widths the fill was given, the words left, how often the mark went and the telling was ended. */
function double(list: string | null): { page: BootPage; widths: string[]; said: [string, string][]; removed(): number; stopped(): number; tell(...files: BootFile[]): void } {
  const widths: string[] = [];
  const said: [string, string][] = [];
  let removed = 0, stopped = 0;
  let each: ((files: readonly BootFile[]) => void) | null = null;
  const page: BootPage = {
    mark: { list, fill: (width) => { widths.push(width); }, remove: () => { removed += 1; } },
    // a browser may tell of a file once more after the telling was ended: the double never cuts it off
    watch: (told) => { each = told; return () => { stopped += 1; }; },
    say: (word, value) => { said.push([word, value]); },
    bring: null,
  };
  return { page, widths, said, removed: () => removed, stopped: () => stopped, tell: (...files) => { each?.(files); } };
}
const LIST = JSON.stringify({ page: 10, first: { 'a.js': 30, 'b.js': 60 }, beyond: 0 });

describe('the list the build typed (listOf)', () => {
  it('is none for a word that is no object, and nothing is thrown', () => {
    for (const word of ['null', '[]', '5', '"a"', 'true']) expect(listOf(word), word).toBeNull();
  });
  it('is none where ONE file of it names no bytes', () => {
    expect(listOf(JSON.stringify({ page: 10, first: { 'a.js': 30, 'b.js': 'many' } }))).toBeNull();
    expect(listOf(JSON.stringify({ page: 10, first: { 'a.js': 30, 'b.js': -1 } }))).toBeNull();
    // the same list with bytes for each is one
    expect(listOf(LIST)).toEqual({ page: 10, first: { 'a.js': 30, 'b.js': 60 }, beyond: 0 });
  });
});

describe('the share of the bytes come (bootShare)', () => {
  it('is the whole where one byte of one has come, and a half where one of two has', () => {
    expect(bootShare(1, 1)).toBe(1);
    expect(bootShare(1, 2)).toBe(1 / 2);
    expect(bootShare(0, 2)).toBe(0);
  });
});

describe('the watch of a page whose mark carries no list', () => {
  it('claims no byte of a list: what came is told as it came, of itself, beside nothing foreseen; the fill is left alone', () => {
    const d = double(null);
    const boot = watchBoot(d.page);
    d.tell({ address: 'x.js', bytes: 7 }, { address: 'y.png', bytes: 5 });
    boot.stood();
    expect(d.widths).toEqual([]);
    expect(Object.fromEntries(d.said)).toEqual({ [BOOT_SAID]: '2', [BOOT_WHOLE]: '2', [BOOT_BYTES]: '12/12', [BOOT_BEYOND]: '12/0' });
  });
});

describe('the end of the watch (stood)', () => {
  it('is once: asked twice, the mark goes once, the telling is ended once and each word is left once', () => {
    const d = double(LIST);
    const boot = watchBoot(d.page);
    d.tell({ address: 'a.js', bytes: 30 });
    boot.stood();
    const [words, widths] = [d.said.length, d.widths.length];
    boot.stood();
    expect([d.removed(), d.stopped()]).toEqual([1, 1]);
    expect(d.said.length).toBe(words);
    expect(d.said.map(([word]) => word).sort()).toEqual([BOOT_BEYOND, BOOT_BYTES, BOOT_SAID, BOOT_WHOLE].sort());
    expect(d.widths.length).toBe(widths);
  });
  it('holds against a file told after it: the fill of a mark that is gone is not moved', () => {
    const d = double(LIST);
    const boot = watchBoot(d.page);
    d.tell({ address: 'a.js', bytes: 30 });
    boot.stood();
    const widths = [...d.widths];
    d.tell({ address: 'b.js', bytes: 60 });
    expect(d.widths).toEqual(widths);
    expect(d.removed()).toBe(1);
  });
});
