// THE PAINTER'S SCRIPTS REMOVE NO FILE AND NO FOLDER, AND LAY NO FILE BACK BY GIT (the prober's word of Dec 12, 2026,
// 9:46 PM MT: a sheet script removes nothing; the lead's knp10 (2) of 10:11 PM MT: "turn the twenty lines of the other
// sheet scripts before one of them runs, one commit, on the probers line"). MEASURED before the turning: not twenty
// but 148 lines in 105 scripts of these folders took a file or a folder out or called git to lay files back.
// WRITTEN RED FIRST: on the tree before the turning the first four clauses fail.
// WHAT IS HELD, over every *.py of the folders named below (the painter's by his package; the Crossbowman's `-elite`
// folder is the bodies' builder's and is not read): no line of code calls os.remove, os.unlink, os.rmdir,
// os.removedirs or a path's unlink; shutil.rmtree is called only on a name the script itself got from
// tempfile.mkdtemp and sets no other way (its own scratch under the system's temp folder); no script calls git with
// a word that lays files back or takes them out; a script that stops where it removed before defines that stop
// itself, and the stop raises and removes nothing; the folders stand and hold scripts.
// WHAT IS NOT HELD: that a script runs through (the stop is coarse: where a file it would have removed lies there, it
// stops and names it; each is turned finer when it is next needed, and none was run for this); a move of a file out
// of the script's own temp folder (shutil.move, six scripts), which is a write of the sheet; what a script writes.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Texts are read from
// the disk; nothing is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
/** The painter's folders of scripts, by his package. */
const FOLDERS = [
  'assets-src/rider',
  'assets-src/mount-destrier',
  'assets-src/body-la1-brigand-crossbowman',
  'assets-src/body-la1-brigand-crossbowman-tougher',
  'assets-src/body-la1-warhorn-herald',
  'assets-src/body-la1-warhorn-herald-tougher',
  'assets-src/body-la1-fox-plunder-rider',
  'assets-src/body-la1-castellan-vane',
  'assets-src/body-la1-castellan-vane-pikes',
];
/** The name of the stop a turned script defines for itself, and of its like for a call of git. */
const STOP = '_removes_nothing';
const STOP_BY_GIT = '_removes_nothing_by_git';

const scriptsOf = (rel: string): string[] =>
  readdirSync(join(ROOT, rel)).flatMap((name) => {
    const at = `${rel}/${name}`;
    if (statSync(join(ROOT, at)).isDirectory()) return scriptsOf(at);
    return name.endsWith('.py') ? [at] : [];
  });
const scripts = (): string[] => FOLDERS.filter((f) => existsSync(join(ROOT, f))).flatMap(scriptsOf).sort();
/** A script's lines of code: a line that is a comment from its first sign is not code. */
const code = (rel: string): string[] => readFileSync(join(ROOT, rel), 'utf8').split('\n').filter((l) => !l.trimStart().startsWith('#'));
const found = (word: RegExp): string[] => scripts().flatMap((rel) => code(rel).filter((l) => word.test(l)).map((l) => `${rel}: ${l.trim()}`));

describe('the painter\'s scripts remove no file and no folder, and lay no file back by git', () => {
  it('no script calls os.remove, os.unlink, os.rmdir, os.removedirs or a path\'s unlink', () => {
    expect(found(/\bos\.(remove|unlink|rmdir|removedirs)\(|\.unlink\(/)).toEqual([]);
  });

  it('shutil.rmtree is called only on a name the script itself got from tempfile.mkdtemp and sets no other way', () => {
    const wrong: string[] = [];
    for (const rel of scripts()) {
      const lines = code(rel);
      const own = new Set(lines.flatMap((l) => [...l.matchAll(/^\s*(\w+)\s*=\s*tempfile\.mkdtemp\(/g)].map((m) => m[1])));
      for (const l of lines) {
        const set = /^\s*(\w+)\s*=(?!=)(?!\s*tempfile\.mkdtemp\()/.exec(l);
        if (set) own.delete(set[1]);
      }
      for (const l of lines) {
        for (const m of l.matchAll(/\brmtree\(\s*([^,)]*)/g)) if (!own.has(m[1].trim())) wrong.push(`${rel}: ${l.trim()}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it('no script calls git with a word that lays files back or takes them out', () => {
    expect(found(/(\bgit\(|\['git',\s*)'(checkout|restore|reset|clean|rm|stash|switch|merge|rebase|commit|add|push|fetch|pull)'/)).toEqual([]);
  });

  it('a script that stops where it removed before defines the stop itself, and the stop raises and removes nothing', () => {
    const turned = scripts().filter((rel) => code(rel).some((l) => l.includes(`${STOP}(`)));
    expect(turned.length).toBeGreaterThan(0);
    for (const rel of turned) {
      const text = readFileSync(join(ROOT, rel), 'utf8');
      const def = text.indexOf(`def ${STOP}(path, *args, **kwargs):`);
      expect(def, rel).toBeGreaterThanOrEqual(0);
      const body = text.slice(def, text.indexOf('\n\n', text.indexOf('raise SystemExit', def)));
      expect(body, rel).toContain('if _os.path.lexists(path):');
      expect(body, rel).toContain('raise SystemExit(');
      if (text.includes(`${STOP_BY_GIT}('`)) expect(text, rel).toContain(`def ${STOP_BY_GIT}(*words):\n`);
    }
  });

  it('the folders read are the painter\'s, each stands and holds scripts', () => {
    for (const f of FOLDERS) expect(existsSync(join(ROOT, f)), f).toBe(true);
    for (const f of FOLDERS) expect(scriptsOf(f).length, f).toBeGreaterThan(0);
  });
});
