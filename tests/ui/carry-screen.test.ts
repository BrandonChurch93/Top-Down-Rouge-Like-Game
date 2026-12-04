// The screens carried one by one (src/ui/carry-screen.mjs, a list a screen in src/ui/carry/): what a file's
// name tells, and that every copy still equals its source. The source is read from research/ where it is
// checked out and from the commit on hand where it is not; where neither is there (no .git), the comparison
// is skipped by name, and tests/ui/carry.test.ts still holds the copies against their own lists.
import './fit/limit-files';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import carry from '../../src/ui/layouts/CARRY.json';
import { gather, heldBack, listMoments, momentOf, screenLists, screenNames, screenSums } from '../../src/ui/carry-screen.mjs';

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
  it('a moment held back is named with its reason, is a moment of no list, and has no copy', () => {
    const held = (carry as unknown as { heldBack?: Record<string, Record<string, string>> }).heldBack ?? {};
    for (const [screen, moments] of Object.entries(held)) {
      const l = lists.find((x) => x.screen === screen);
      expect(l, `${screen}: a held-back moment is of a screen carried by its folder`).toBeDefined();
      expect(heldBack(screen).sort(), screen).toEqual(Object.keys(moments).sort());
      for (const [moment, why] of Object.entries(moments)) {
        expect(why.trim(), `${screen}/${moment}: why`).not.toBe('');
        expect(listMoments(l!), `${screen}/${moment}`).not.toContain(moment);
        expect(Object.keys(l!.files).filter((f) => momentOf(f) === moment), `${screen}/${moment}`).toEqual([]);
      }
    }
    for (const l of lists) if (held[l.screen] === undefined) expect(heldBack(l.screen), l.screen).toEqual([]);
  });
  const source = lists.every((l) => existsSync(`${root}${l.source}`)) || existsSync(`${root}.git`);
  (source && lists.length > 0 ? it : it.skip)('every copy equals its source (skipped where neither research/ nor the commit is on hand)', () => {
    const out = execFileSync('node', ['src/ui/carry-screen.mjs', ...lists.map((l) => l.screen), '--check'], { cwd: root }).toString();
    for (const l of lists) expect(out).toContain(`carry-screen: ${l.screen}: `);
    for (const line of out.split('\n').filter((l) => l !== '')) expect(line).toMatch(/; 0 copies differ$/);
  }, CHECK_MS);
});

describe('a source read from the commit of a partial clone (the lead\'s mail of Dec 3, 2026, 9:13 AM MT)', () => {
  /** A git that holds some files of a source and lacks the others; it keeps what it was asked. */
  function clone(held: readonly string[], lacked: readonly string[]) {
    const asked: { args: string[]; input: string }[] = [];
    const run = (args: string[], more: { input?: string; env?: Record<string, string> } = {}): Buffer => {
      asked.push({ args, input: more.input ?? '' });
      if (args[0] === 'ls-tree') return Buffer.from([...held, ...lacked].map((id, i) => `100644 blob ${id}\tsource/screen/m${i}.json\n`).join(''));
      if (args[0] === 'cat-file') {
        // The clone is asked what it holds without leave to fetch a file alone.
        expect(more.env?.['GIT_NO_LAZY_FETCH']).toBeDefined();
        return Buffer.from(more.input!.split('\n').filter((id) => id !== '').map((id) => (lacked.includes(id) ? `${id} missing\n` : `${id} blob 1\n`)).join(''));
      }
      if (args[0] === 'config') return Buffer.from('remote.far.promisor true\n');
      return Buffer.from('');
    };
    return { asked, run };
  }
  const fetches = (asked: { args: string[]; input: string }[]) => asked.filter((a) => a.args.includes('fetch'));

  it('every file the clone lacks is asked of the server in ONE request, by the remote the clone names', () => {
    const lacked = ['b1', 'b2', 'b3'];
    const { asked, run } = clone(['a1', 'a2'], lacked);
    expect(gather('source', run)).toBe(lacked.length);
    const sent = fetches(asked);
    expect(sent.length).toBe(1);
    expect(sent[0]!.input.split('\n').filter((id) => id !== '')).toEqual(lacked);
    expect(sent[0]!.args).toContain('far');
    expect(sent[0]!.args).toContain('--stdin');
  });

  it('a clone that holds every file asks the server nothing; a git that fails asks nothing and does not throw', () => {
    const whole = clone(['a1', 'a2'], []);
    expect(gather('source', whole.run)).toBe(0);
    expect(fetches(whole.asked)).toEqual([]);
    expect(gather('source', () => { throw new Error('no git'); })).toBe(0);
  });
});
