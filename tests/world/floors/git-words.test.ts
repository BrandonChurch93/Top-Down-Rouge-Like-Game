// THE TWO WORDS ON EVERY GIT OF THE FLOORS' SCRIPTS (row O3855 of work/OWED.md; K1's rule for the seats: every git, in a
// script as by hand, carries `-c gc.auto=0 -c maintenance.auto=false`, so that no call of a script starts a packing
// of the store).
// THE RULE HELD HERE: (1) a script of the floors' folders names both words as many times as it calls git; (2) the list
// OLD, which named the sheets' and stills' scripts written before the rule while their words were owed, is EMPTY since
// Dec 14, 2026 (the last 51 of it cured in one head) and stays empty: no script is excused anew. What the second case
// asked of a name while the list held names (it stands, calls git, still lacks a word, is named once) is kept as it was.
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(__dirname, '..', '..', '..');
const SELF = 'tests/world/floors/git-words.test.ts';
const FOLDERS = ['assets-src/floor-la1', 'assets-src/walls-la1', 'assets-src/props-la1', 'assets-src/floor-la2', 'assets-src/walls-la2', 'assets-src/props-la2', 'assets-src/ui-ribbon-card', 'tests/world/floors', 'tests/world/light', 'src/world/floors', 'src/world/light', 'src/core/look'];
/** A call of git: a list that begins with its name, a child process called by its name, or a command line that begins with it. */
const CALL = /\[\s*['"]git['"]\s*[,\]]|(?:execFileSync|execFile|spawnSync|spawn)\(\s*['"]git['"]|['"`]git [a-z]/g;
const WORDS = ['gc.auto=0', 'maintenance.auto=false'];
/** The scripts written before the rule, each owed its two words (row O3855). It only grew shorter; it is EMPTY and stays so. */
const OLD: readonly string[] = [
];

function scripts(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return n === 'proof' || n === 'original' || n === 'node_modules' || n === '__pycache__' ? [] : scripts(p);
    return /\.(py|mjs|ts)$/.test(n) ? [p] : [];
  });
}
const rel = (p: string) => p.slice(ROOT.length + 1).split('\\').join('/');
const text = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const calls = (p: string) => (text(p).match(CALL) ?? []).length;
const lacks = (p: string) => WORDS.some((w) => text(p).split(w).length - 1 < calls(p));
const ALL = FOLDERS.flatMap((f) => scripts(join(ROOT, f))).map(rel).filter((p) => p !== SELF);

describe('the two words on every git of the floors\' scripts (row O3855)', () => {
  it('a script that calls git names both words as often as it calls it; none is excused', () => {
    const calling = ALL.filter((p) => calls(p) > 0);
    expect(calling.length).toBeGreaterThan(0);
    expect(calling.filter((p) => lacks(p) && !OLD.includes(p))).toEqual([]);
  });

  it('the list of the old ones is empty and stays empty; a name in it would be a script that stands, calls git and still lacks a word, named once', () => {
    expect(OLD.filter((p) => !existsSync(join(ROOT, p)) || calls(p) === 0 || !lacks(p))).toEqual([]);
    expect(OLD.length).toBe(new Set(OLD).size);
    // K1's rule (l.1 to l.3 of this file) is of EVERY git of a script; the list excused a debt, row O3855, and the debt
    // is asked PAID: the list is EMPTY and no name is set into it anew. This expect stays in the test after the cure.
    expect(OLD).toEqual([]);
  });
});
