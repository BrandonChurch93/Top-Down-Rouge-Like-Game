// The screens carried one by one (src/ui/carry-screen.mjs, a list a screen in src/ui/carry/): what a file's
// name tells, and that every copy still equals its source. The source is read from research/ where it is
// checked out and from the commit on hand where it is not; where neither is there (no .git), the comparison
// is skipped by name, and tests/ui/carry.test.ts still holds the copies against their own lists.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import carry from '../../src/ui/layouts/CARRY.json';
import { listMoments, momentOf, screenLists, screenNames, screenSums } from '../../src/ui/carry-screen.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const list = carry as unknown as { families: string[]; textSizes: number[] };
const lists: { screen: string; source: string; moments: string[]; build?: { source: string; moments: string[] }; files: Record<string, { sha256: string; bytes: number }> }[] = screenLists();

/** The time the whole comparison may take, in ms: every layout of every carried screen is read from git. A test's patience, not a number of the game. */
const CHECK_MS = 120_000;

describe('a screen carried by its folder alone', () => {
  it('a layout\'s name tells its moment, for each family and each text size; another name tells none', () => {
    const [first, ...larger] = list.textSizes;
    for (const family of list.families) {
      expect(momentOf(`m1_${family}.json`)).toBe('m1');
      expect(momentOf(`two_words_${family}.json`)).toBe('two_words');
      for (const size of larger) expect(momentOf(`m1_${family}_t${size}.json`)).toBe('m1');
      expect(momentOf(`m1_${family}_t${first}.json`)).toBeNull();
      expect(momentOf(`m1_${family}.txt`)).toBeNull();
    }
    expect(momentOf('RULES.md')).toBeNull();
    expect(momentOf('m1.json')).toBeNull();
  });
  it('a list\'s files are the truth: each tells a moment of the list, each moment has a file, and the names are the files', () => {
    for (const l of lists) {
      const told = Object.keys(l.files);
      expect(told.length, l.screen).toBeGreaterThan(0);
      expect([...new Set(told.map((f) => momentOf(f)))].sort(), l.screen).toEqual([...listMoments(l)].sort());
      expect(screenNames().filter((n: string) => n.startsWith(`${l.screen}/`)).sort(), l.screen).toEqual(told.map((f) => `${l.screen}/${f}`).sort());
    }
    expect(Object.keys(screenSums()).sort()).toEqual([...screenNames()].sort());
  });
  const source = lists.every((l) => existsSync(`${root}${l.source}`)) || existsSync(`${root}.git`);
  (source && lists.length > 0 ? it : it.skip)('every copy equals its source (skipped where neither research/ nor the commit is on hand)', () => {
    const out = execFileSync('node', ['src/ui/carry-screen.mjs', ...lists.map((l) => l.screen), '--check'], { cwd: root }).toString();
    for (const l of lists) expect(out).toContain(`carry-screen: ${l.screen}: `);
    for (const line of out.split('\n').filter((l) => l !== '')) expect(line).toMatch(/; 0 copies differ$/);
  }, CHECK_MS);
});
