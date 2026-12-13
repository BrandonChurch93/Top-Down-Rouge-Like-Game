// Row O3510 (the lead's idle13 and idle14 of Dec 12, 2026; floor reader 4's find): l.361 of
// tests/ui/binders/land_view-panel.test.ts is not run on any seat whose lines leave out
// research/round7/compose/screens/land_view.py. The test asks for that file by a template
// (`${ROOT}research/...`) and leaves itself out where it is not written out; the gate's naming of "what the
// code names by a whole path and this clone has not written out" (tools/lib/git-hold.mjs, namedNotWritten)
// read quoted words alone, so the file was named nowhere and the test left out in silence on every common seat.
//
// PICK (the row names the fault and no cure; kit/08-BUILD-ORDER.md has no line on it): the reading that is
// easiest to undo, and wholly the tools': the naming reads templates too, so that every gate on a narrowed
// clone counts this file among those not written out, and a run of the tests on such a clone says, beside
// its reds of the clone, NOT RUN FOR THE TREE with the test left out and the file it names (notRunForTheTree;
// the gate and the maker of a record say it). No seat's lines are moved by it and no test of another owner
// is turned: whether a common seat is to lay the planning's composer, so that the line runs, stays the
// lead's and the prober's. To undo: pathsInTemplates and its one use in namedNotWritten; notRunForTheTree,
// forTheTreeWords and their two calls.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { namedNotWritten, notRunForTheTree, pathsInTemplates, pathsNamedIn } from '../../tools/lib/git-hold.mjs';
import { forTheTreeWords, namedWords } from '../../tools/gate.mjs';

const ROOT = resolve(import.meta.dirname, '../..');
/** The test of the find and the file of the planning it asks for, as the row names them. */
const THE_TEST = 'tests/ui/binders/land_view-panel.test.ts';
const THE_FILE = 'research/round7/compose/screens/land_view.py';

describe('a file the code names inside a template (row O3510)', () => {
  it('is read behind the one name that stands for the root, with a slash after it or none, and where the template is a path whole', () => {
    expect(pathsInTemplates(`const COMPOSER = existsSync(\`\${ROOT}${THE_FILE}\`) && python();`)).toEqual([THE_FILE]);
    expect(pathsInTemplates('read(`${ROOT}/a/b.json`); read(`${at.root}/c d/e f.PNG`); read(`g/h.sha256`);')).toEqual(['a/b.json', 'c d/e f.PNG', 'g/h.sha256']);
  });

  it('is not read where the template names no one file: a second name in it, no folder, no ending, a path that leaves the root, an address, more than a line', () => {
    expect(pathsInTemplates('`${A}${B}/x.json` `${ROOT}rides/${level}.json` `${ROOT}a/b-${n}.json` `${ROOT}no.json` `${ROOT}a/b` `./a/b.ts` `../a/b.ts` `/abs/a.ts` `http://x.y/z.png`')).toEqual([]);
    expect(pathsInTemplates('const t = `first line\na/b.json`;')).toEqual([]);
  });

  it('leaves the reading of quoted words as it was: a template is no quoted word, and the two are read apart', () => {
    const text = `const A = 'a/b.json'; const B = \`\${ROOT}c/d.json\`;`;
    expect(pathsNamedIn(text)).toEqual(['a/b.json']);
    expect(pathsInTemplates(text)).toEqual(['c/d.json']);
  });
});

describe('what the code names by a template and a clone has not written out (row O3510)', () => {
  it('names the file of the commit, and the test that asks for it, in the gate\'s note; fetches and writes nothing', () => {
    const dir = mkdtempSync(join(tmpdir(), 'git-named-template-'));
    try {
      const quiet = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
      const git = (...words: string[]) => execFileSync('git', words, { cwd: dir, env: quiet, stdio: ['ignore', 'pipe', 'pipe'] }).toString('utf8');
      const put = (path: string, text: string) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text); };
      execFileSync('git', ['init', '-q', dir], { env: quiet });
      put(THE_FILE, 'def level_panel(): pass\n');
      put('research/here.json', '{}\n');
      put('tests/panel.test.ts', `const COMPOSER = existsSync(\`\${ROOT}${THE_FILE}\`);\nconst HERE = \`\${ROOT}/research/here.json\`;\nit.skipIf(!COMPOSER)('the maker\\'s own check', () => {});\n`);
      git('add', '.');
      git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'one');
      expect(namedNotWritten({ root: dir })).toEqual({ named: 2, absent: [], fault: null });
      // As on a seat whose lines leave the planning's composer out: a file of the commit, not of the tree.
      rmSync(join(dir, THE_FILE));
      const read = namedNotWritten({ root: dir });
      expect(read).toEqual({ named: 2, absent: [{ path: THE_FILE, by: ['tests/panel.test.ts'] }], fault: null });
      expect(namedWords(read)).toContain(`NOT WRITTEN OUT in this clone, 1: ${THE_FILE} (named by tests/panel.test.ts)`);
      expect(git('status', '--porcelain').trim()).toBe(`D ${THE_FILE}`);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  it('reads the test of the find on this tree: where it asks for the planning\'s composer by a template, the naming holds the file', () => {
    const text = readFileSync(join(ROOT, THE_TEST), 'utf8');
    const asks = text.includes(`\${ROOT}${THE_FILE}\``);
    // The test is its owner's: where he turns how it asks, this line has nothing to hold and says so.
    if (!asks) console.log(`named-templates: ${THE_TEST} asks for ${THE_FILE} by a template no longer: nothing held on this tree`);
    else console.log(`named-templates: ${THE_TEST} asks for ${THE_FILE}; on this seat it is ${existsSync(join(ROOT, THE_FILE)) ? 'written out' : 'NOT WRITTEN OUT: the line is left out here'}`);
    // ONE line, and one that can fail: red where the test asks by the template and the naming does not hold the file.
    expect({ asks, held: !asks || pathsInTemplates(text).includes(THE_FILE) }).toEqual({ asks, held: true });
  });
});

describe('a test that did not run, in a file that asks for what the clone has not written out (row O3510)', () => {
  const ROOT_OF_RUN = '/work/clone';
  const one = (title: string, status: string) => ({ ancestorTitles: ['the panel'], title, status });
  const report = {
    testResults: [
      { name: `${ROOT_OF_RUN}/tests/panel.test.ts`, status: 'passed', assertionResults: [one('reads its rules', 'passed'), one('the maker\'s own check', 'skipped'), one('a red is a red', 'failed'), one('a test to come', 'todo')] },
      { name: `${ROOT_OF_RUN}/tests/other.test.ts`, status: 'passed', assertionResults: [one('left out by a word of its own', 'skipped')] },
      { name: `${ROOT_OF_RUN}/tests/whole.test.ts`, status: 'passed', assertionResults: [one('ran', 'passed')] },
    ],
  };
  const absent = [{ path: THE_FILE, by: ['tests/panel.test.ts', 'tests/whole.test.ts'] }];

  it('is named with its file and the file it names: a test that ran, a test to come and a file that asks for nothing absent are none', () => {
    const rows = notRunForTheTree({ report, root: ROOT_OF_RUN, absent });
    expect(rows).toEqual([{ file: 'tests/panel.test.ts', tests: ['the panel > the maker\'s own check'], paths: [THE_FILE] }]);
    const words = forTheTreeWords(rows) ?? '';
    expect(words).toContain('NOT RUN FOR THE TREE, 1 in 1 file: ');
    expect(words).toContain(`tests/panel.test.ts, 1 (the panel > the maker's own check): it names ${THE_FILE}`);
    expect(words).toContain('This run is no measure of what such a test holds');
  });

  it('says nothing where nothing is absent or no report was read', () => {
    expect(notRunForTheTree({ report, root: ROOT_OF_RUN, absent: [] })).toEqual([]);
    expect(notRunForTheTree({ report, root: ROOT_OF_RUN, absent: null })).toEqual([]);
    expect(notRunForTheTree({ report: null, root: ROOT_OF_RUN, absent })).toEqual([]);
    expect(forTheTreeWords([])).toBeNull();
  });

  it('is said by the gate and by the maker of a record, beside the reds of the clone (read in their text: the two are whole runs)', () => {
    for (const tool of ['tools/gate.mjs', 'tools/gate-record.mjs']) expect(readFileSync(join(ROOT, tool), 'utf8'), tool).toContain('forTheTreeWords(notRunForTheTree({ report');
  });
});
