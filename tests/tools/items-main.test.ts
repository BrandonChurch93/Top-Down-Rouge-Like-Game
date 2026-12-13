// THE ITEMS' SCRIPT IS READ BY THE GATE AS A TEXT AND STARTED BY NOBODY (row O3710, the keeper's, Dec 13, 2026,
// 9:34 AM MT, on a find of the sheets builder's: "tools/gate.mjs l.90 names pipeline/art/items.mjs as a file
// whose text it reads; whether any command of the gate's lists STARTS that script (its main ...) is UNKNOWN").
// THE READ: the gate names the script once, in `PHASE2.reads.items`, and `testReadsOf` alone takes it from there:
// it reads the file's text and takes the recipe's name out of it by a pattern; no command of the gate holds the
// path. The script's own command line (its `main`, by its head lines the report of each cut, which writes
// nothing) is the sheets builder's, run by hand: `npm run art` rides the script's functions through the packer,
// which loads it as a module, and so do the tests of the sheets.
// WHAT THIS HOLDS: no script of package.json names the file, and no line of code of the walked folders (the
// tests, the source, the pipeline, the tools, the riders) starts it: not as a word after `node`, not on a line
// with a start of node:child_process, not on a line with the running node's own path.
// WHAT IT DOES NOT SEE: a start whose words stand on another line than the file's name (the reading goes line by
// line); a path built at run time; a file the clone has not written out (a sparse clone reads what it holds);
// a line of a comment. No name and no number of the game is typed: the path is the gate's own word.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { PHASE2 } from '../../tools/gate.mjs';
import { codeOf } from '../../tools/lib/git-hold.mjs';
import { at } from '../../tools/lib.mjs';

/** The time a test of this file may take, in milliseconds, a number of this file's own and none of the game
 *  (the lead's rule: at least 60,000 for a test that reads files; none on the runner's own limit). */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The script, by the gate's own word for it, and its name alone. */
const SCRIPT: string = PHASE2.reads.items;
const NAME = SCRIPT.slice(SCRIPT.lastIndexOf('/') + 1);
/** The starts of node:child_process, the word a command line starts a script by, and the running node's own path. */
const STARTS = ['execFile', 'execFileSync', 'spawn', 'spawnSync', 'exec', 'execSync', 'fork'];
const RUNNER = 'node';
const OWN_NODE = 'process.execPath';
const QUOTES = ["'", '"', '`'];
/** How a line of a comment begins, once its leading blanks are off. */
const COMMENTS = ['//', '/*', '*', '#'];

/** Whether a line names the script: by its path, or by its name alone as a whole quoted word or after `./`. */
const names = (line: string): boolean =>
  line.includes(SCRIPT) || line.includes(`./${NAME}`) || QUOTES.some((q) => line.includes(`${q}${NAME}${q}`));

/** The lines of a text, counted from one, that start the script. */
export const startsOfTheScript = (text: string): number[] => {
  const found: number[] = [];
  text.split('\n').forEach((line, i) => {
    const bare = line.trimStart();
    if (COMMENTS.some((c) => bare.startsWith(c)) || !names(line)) return;
    const byWord = line.includes(`${RUNNER} ${SCRIPT}`) || line.includes(`${RUNNER} ./${NAME}`);
    const byStart = STARTS.some((s) => new RegExp(`(^|[^A-Za-z0-9_$])${s}\\(`).test(line));
    if (byWord || byStart || line.includes(OWN_NODE)) found.push(i + 1);
  });
  return found;
};

/** The scripts of a package.json, by name, whose words name the script. */
export const scriptsNaming = (scripts: Record<string, string>): string[] =>
  Object.entries(scripts).filter(([, words]) => words.includes(NAME)).map(([name]) => name);

describe('the items\' script is read as a text by the gate and started by nobody', () => {
  it('the reading finds a start of the script in each form, and no line that only names, loads or copies it', () => {
    expect(SCRIPT.endsWith(NAME)).toBe(true);
    expect(NAME.length).toBeGreaterThan(0);
    expect(NAME.length).toBeLessThan(SCRIPT.length);
    for (const start of STARTS) for (const quote of QUOTES) {
      expect(startsOfTheScript(`const a = 1;\n${start}(${quote}${RUNNER}${quote}, [${quote}${SCRIPT}${quote}, 'x']);`), `${start} ${quote}`).toEqual([2]);
      expect(startsOfTheScript(`${start}(${quote}${RUNNER} ${SCRIPT} x${quote});`), `${start} ${quote} one string`).toEqual([1]);
      expect(startsOfTheScript(`${start}(${OWN_NODE}, [join(here, ${quote}${NAME}${quote})]);`), `${start} ${quote} the name alone`).toEqual([1]);
      expect(startsOfTheScript(`my${start}(a, [${quote}${SCRIPT}${quote}]);`), `${start} ${quote} another function`).toEqual([]);
      expect(startsOfTheScript(`${start}(${quote}${RUNNER}${quote}, [${quote}other/x${NAME}${quote}, ${quote}${NAME}x${quote}]);`), `${start} ${quote} another name`).toEqual([]);
    }
    expect(startsOfTheScript(`    "x": "${RUNNER} ${SCRIPT} --y",`), 'a script of package.json').toEqual([1]);
    expect(startsOfTheScript(`const words = [${OWN_NODE}, '${SCRIPT}'];`), 'the running node').toEqual([1]);
    expect(startsOfTheScript(`  const words = ['${RUNNER}', './${NAME}'];\n  run('${RUNNER} ./${NAME}');`), 'by the word alone').toEqual([2]);
    // What only names, loads or copies it: the gate's own line, a module's load, a copy, a comment.
    expect(startsOfTheScript(`  reads: { items: '${SCRIPT}', kit: 'a/b.mjs' },`)).toEqual([]);
    expect(startsOfTheScript(`import { a } from './${NAME}';\nimport { b } from '../../../${SCRIPT}';\nconst c = await import('./${NAME}');`)).toEqual([]);
    expect(startsOfTheScript(`for (const file of ['a.mjs', '${NAME}']) cpSync(join(a, file), join(b, file));`)).toEqual([]);
    expect(startsOfTheScript(`//   ${RUNNER} ${SCRIPT} --report\n * ${RUNNER} ${SCRIPT}\n  /* ${RUNNER} ${SCRIPT} */\n# ${RUNNER} ${SCRIPT}`)).toEqual([]);
    expect(startsOfTheScript(`execFileSync('${RUNNER}', ['a/other.mjs']);\nconst b = ${OWN_NODE};`)).toEqual([]);
  });

  it('no script of package.json names the items\' script', () => {
    const scripts = (JSON.parse(readFileSync(at('package.json'), 'utf8')) as { scripts?: Record<string, string> }).scripts ?? {};
    expect(Object.keys(scripts).length).toBeGreaterThan(0);
    expect(scriptsNaming({ a: `${RUNNER} a/other.mjs`, b: `${RUNNER} ${SCRIPT} --y`, c: `x && ${RUNNER} ./${NAME}` }), 'the made scripts').toEqual(['b', 'c']);
    const naming = scriptsNaming(scripts);
    expect(naming, `package.json starts ${SCRIPT} by the script(s) ${naming.join(', ')}: the gate reads that file as a text and knows no such run`).toEqual([]);
  });

  it('no line of code of the walked folders starts the items\' script', () => {
    const files = codeOf(at('.'));
    expect(files.length).toBeGreaterThan(0);
    expect(files).toContain('tools/gate.mjs');
    const found: string[] = [];
    for (const file of files) for (const line of startsOfTheScript(readFileSync(at(file), 'utf8'))) found.push(`${file}:${line}`);
    expect(found, `${SCRIPT} is started here; the gate reads it as a text and its lists hold no such run:\n${found.join('\n')}`).toEqual([]);
  });

  it('the gate names the items\' script once, as a file it reads, and takes it there from one place', () => {
    const text = readFileSync(at('tools/gate.mjs'), 'utf8');
    const lines = text.split('\n').filter((line) => line.includes(SCRIPT));
    expect(lines).toHaveLength(1);
    expect(lines[0]!.trimStart().startsWith('reads:')).toBe(true);
    // `PHASE2.reads` is taken by one line of the gate, and the script's own key is read by one line after it.
    const taken = text.split('\n').filter((line) => line.includes('PHASE2.reads'));
    expect(taken).toHaveLength(1);
    const short = /const (\w+) = PHASE2\.reads;/.exec(taken[0]!)?.[1] ?? '';
    expect(short.length).toBeGreaterThan(0);
    const read = text.split('\n').filter((line) => new RegExp(`(^|[^A-Za-z0-9_$.])${short}\\.items`).test(line));
    expect(read).toHaveLength(1);
    expect(read[0]).toContain(`textOf(${short}.items)`);
  });
});
