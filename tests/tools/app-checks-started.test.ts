// WHICH PAGE CHECKS OF tests/app ARE STARTED, AND BY WHAT (row O3724, the keeper's, Dec 13, 2026, 10:14 AM MT, on
// a find of my own beside row O2990: the files `*-check.mjs` of tests/app ride the built page in a browser, and
// "which a script of package.json, a list of the gate or tests/app/page-check.mjs names, and which none names"
// was read by nobody).
// THE READ, as the tree stands: TWO of them are started by a tool: the seams' ledger (tools/store-seams.tsv)
// names both hidden-page checks as commands, and the gate (its M12) and `npm run seams` run the commands of that
// ledger and no other. NO script of package.json names a file of tests/app. The gate's own code names none: the
// one page check its lists hold is the programs' guard, a file of tests/ui. The page's whole check
// (tests/app/page-check.mjs) names others in its comments alone and starts none. No line of code of the walked
// folders (the tests, the source, the pipeline, the tools, the riders) starts one by its name. So every other
// check of the folder was started by nothing in the tree, and rode by its owner's hand alone.
// WHAT THIS HOLDS: that answer, so that a check newly started by a tool, or one the ledger drops, is red here
// until this file says so.
// THE RULE SINCE (the lead's kp139, Dec 13, 2026, 12:50 PM MT, his pick, on the keeper's ask with his rev 323):
// each check stays its owner's proof, and "SO THAT NONE IS DROPPED ... ONE STARTER, a script of package.json
// that starts the checks of tests/app one after another, never two at once"; this file "turns, so that it asks
// that every such file is started by the starter or by a tool it names". So it holds too: the starter
// (tools/app-checks.mjs), asked for its list, names every check the folder holds, each once (it lists the
// folder at its run: no list of names to go stale); and each check is started by the starter, the ledger's two
// by the ledger besides. What the starter does with its list (one at a time, PASS, FAIL or NOT RUN, the three
// counts) is held by tests/tools/app-checks.test.ts, and there too the one script of package.json that starts
// it. This file asks NOTHING of package.json for the starter (the lead's tb236, 12:53 PM MT: "The failing test
// asks nothing of package.json either way"); here the starter is started by its own name.
// WHAT IT DOES NOT SEE: a start whose words stand on another line than the file's name (the reading goes line by
// line); a path built at run time by any tool but the starter (a second tool that lists the folder and runs
// what it finds); a file the clone has not written out; whether a check PASSES, which no test of this folder
// rides (a browser and the built page: the first ride of the starter is the prober's, kp139 (3)); a line of a comment; a run by hand. No name and no number of the game is typed: the paths
// are files of the tree and the ledger's own words.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { PHASE2, ledgerCommands } from '../../tools/gate.mjs';
import { seamsLedger } from '../../tools/lib/gate2.mjs';
import { codeOf } from '../../tools/lib/git-hold.mjs';
import { at } from '../../tools/lib.mjs';
import { SEAMS, seamCommands } from '../../tools/seams.mjs';

/** The time a test of this file may take, in milliseconds, a number of this file's own and none of the game
 *  (the lead's rule: at least 60,000 for a test that reads files; none on the runner's own limit). */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The folder, and how the name of a check of it ends. */
const FOLDER = 'tests/app';
const ENDING = '-check.mjs';
/** The page's whole check. */
const WHOLE = `${FOLDER}/page-check.mjs`;
/** THE ANSWER, FIRST LIST: the checks of the folder the seams' ledger names as commands, in the ledger's order. */
const BY_THE_LEDGER = [`${FOLDER}/save/hidden-page-check.mjs`, `${FOLDER}/hidden-page-check.mjs`];
/** THE ANSWER, SECOND LIST: the lines of code that hold the words of a start and start nothing: a sentence to a
 *  reader that says the command (`<file> > <check>`). Such a line may go: it is not looked for, only let be. */
const SAID_TO_A_READER = [`${FOLDER}/review-plate-sheet.mjs > ${WHOLE}`];
/** The gate's own code, and the two scripts of package.json that run the commands of the seams' ledger. */
const GATE_CODE = ['tools/gate.mjs', 'tools/lib/gate2.mjs'];
const RUN_THE_LEDGER = ['tools/gate.mjs', 'tools/seams.mjs'];
/** THE STARTER (the lead's kp139 (2)): the tool, and the word that asks it for its list, one path a line in the
 *  order it starts them, starting none. */
const STARTER = 'tools/app-checks.mjs';
const LIST_WORD = '--list';

/** The starts of node:child_process, the word a command line starts a script by, and the running node's own path. */
const STARTS = ['execFile', 'execFileSync', 'spawn', 'spawnSync', 'exec', 'execSync', 'fork'];
const RUNNER = 'node';
const OWN_NODE = 'process.execPath';
const QUOTES = ["'", '"', '`'];
/** How a line of a comment begins, once its leading blanks are off. */
const COMMENTS = ['//', '/*', '*', '#'];

const nameOf = (script: string): string => script.slice(script.lastIndexOf('/') + 1);
const isComment = (line: string): boolean => COMMENTS.some((c) => line.trimStart().startsWith(c));
/** Whether a line names a script: by its path, or by its name alone as a whole quoted word or after `./`. */
const names = (line: string, script: string): boolean =>
  line.includes(script) || line.includes(`./${nameOf(script)}`) || QUOTES.some((q) => line.includes(`${q}${nameOf(script)}${q}`));

/** The lines of code of a text, counted from one, that name the script. */
export const linesNaming = (text: string, script: string): number[] => {
  const found: number[] = [];
  text.split('\n').forEach((line, i) => { if (!isComment(line) && names(line, script)) found.push(i + 1); });
  return found;
};

/** The lines of code of a text, counted from one, that start the script. */
export const startsOf = (text: string, script: string): number[] => {
  const lines = text.split('\n');
  return linesNaming(text, script).filter((n) => {
    const line = lines[n - 1]!;
    const byWord = line.includes(`${RUNNER} ${script}`) || line.includes(`${RUNNER} ./${nameOf(script)}`);
    const byStart = STARTS.some((s) => new RegExp(`(^|[^A-Za-z0-9_$])${s}\\(`).test(line));
    return byWord || byStart || line.includes(OWN_NODE);
  });
};

/** The scripts of a package.json, by name, whose words hold one of the given words. */
export const scriptsHolding = (scripts: Record<string, string>, words: string[]): string[] =>
  Object.entries(scripts).filter(([, command]) => words.some((word) => command.includes(word))).map(([name]) => name);

/** The checks of the folder, as the tree holds them. */
const checksOfTheTree = (): string[] =>
  (readdirSync(at(FOLDER), { recursive: true }) as string[])
    .map((file) => `${FOLDER}/${file.split('\\').join('/')}`)
    .filter((file) => file.endsWith(ENDING))
    .sort();

const textOf = (file: string): string => readFileSync(at(file), 'utf8');
const scriptsOfThePackage = (): Record<string, string> => (JSON.parse(textOf('package.json')) as { scripts?: Record<string, string> }).scripts ?? {};

describe('the page checks of tests/app: every one is started by the starter, and two by the seams\' ledger besides', () => {
  const checks = checksOfTheTree();

  it('the reading finds a start of a script in each form, and no line that only names, loads or copies it', () => {
    const script = `a/b/made${ENDING}`;
    const name = nameOf(script);
    expect(name.length).toBeGreaterThan(0);
    expect(script.endsWith(`/${name}`)).toBe(true);
    for (const start of STARTS) for (const quote of QUOTES) {
      expect(startsOf(`const a = 1;\n${start}(${quote}${RUNNER}${quote}, [${quote}${script}${quote}, 'x']);`, script), `${start} ${quote}`).toEqual([2]);
      expect(startsOf(`${start}(${quote}${RUNNER} ${script} x${quote});`, script), `${start} ${quote} one string`).toEqual([1]);
      expect(startsOf(`${start}(${OWN_NODE}, [join(here, ${quote}${name}${quote})]);`, script), `${start} ${quote} the name alone`).toEqual([1]);
      expect(startsOf(`my${start}(a, [${quote}${script}${quote}]);`, script), `${start} ${quote} another function`).toEqual([]);
      expect(startsOf(`${start}(${quote}${RUNNER}${quote}, [${quote}a/b/other-${name}${quote}, ${quote}${name}x${quote}]);`, script), `${start} ${quote} another name`).toEqual([]);
      expect(linesNaming(`${start}(${quote}${RUNNER}${quote}, [${quote}a/b/other-${name}${quote}, ${quote}${name}x${quote}]);`, script), `${start} ${quote} another name, named`).toEqual([]);
    }
    expect(startsOf(`    "x": "${RUNNER} ${script} --y",`, script), 'a script of package.json').toEqual([1]);
    expect(startsOf(`const words = [${OWN_NODE}, '${script}'];`, script), 'the running node').toEqual([1]);
    expect(startsOf(`  const words = ['${RUNNER}', './${name}'];\n  run('${RUNNER} ./${name}');`, script), 'by the word alone').toEqual([2]);
    // What only names, loads or copies it: a list's line, a module's load, a copy; named, and not started.
    const named = [`  { file: '${script}', words: [] },`, `import { a } from './${name}';`, `for (const file of ['a.mjs', '${name}']) cpSync(join(a, file), join(b, file));`];
    expect(linesNaming(named.join('\n'), script)).toEqual(named.map((_, i) => i + 1));
    expect(startsOf(named.join('\n'), script)).toEqual([]);
    // A line of a comment is neither.
    const comments = `//   ${RUNNER} ${script} --x\n * ${RUNNER} ${script}\n  /* ${RUNNER} ${script} */\n# ${RUNNER} ${script}`;
    expect(linesNaming(comments, script)).toEqual([]);
    expect(startsOf(comments, script)).toEqual([]);
    // A script that names another: the same name under another folder is another file.
    expect(linesNaming(`run('a/c/made${ENDING}');`, script)).toEqual([]);
    expect(scriptsHolding({ a: `${RUNNER} a/other.mjs`, b: `${RUNNER} ${script} --y`, c: `x && ${RUNNER} tools/y.mjs` }, [script, 'tools/y.mjs'])).toEqual(['b', 'c']);
  });

  it('the folder holds checks, the page\'s whole check among them, and each the ledger names', () => {
    expect(checks.length).toBeGreaterThan(BY_THE_LEDGER.length);
    expect(checks).toContain(WHOLE);
    for (const check of BY_THE_LEDGER) expect(checks, check).toContain(check);
    expect(new Set(BY_THE_LEDGER).size).toBe(BY_THE_LEDGER.length);
  });

  it('the seams\' ledger names two of them as commands, which the gate and npm run seams run: the answer\'s first list', () => {
    const ledger = seamsLedger(textOf(SEAMS.ledger));
    const { commands, faults } = seamCommands(ledger);
    expect(faults).toEqual([]);
    expect(commands.length).toBeGreaterThan(0);
    expect(commands.map((c: { file: string }) => c.file).filter((file: string) => checks.includes(file))).toEqual(BY_THE_LEDGER);
    // No command of the ledger runs a file of the folder that is not one of its checks.
    expect(commands.map((c: { file: string }) => c.file).filter((file: string) => file.startsWith(`${FOLDER}/`))).toEqual(BY_THE_LEDGER);
    // The gate reads the same commands out of the same ledger, and each file is in the tree (so no NOT BUILT).
    expect(ledgerCommands(ledger).map((c: { file: string }) => c.file).filter((file: string) => file.startsWith(`${FOLDER}/`))).toEqual(BY_THE_LEDGER);
    for (const check of BY_THE_LEDGER) expect(existsSync(at(check)), check).toBe(true);
    // The two tools that run the ledger's commands are each a script of package.json.
    const scripts = scriptsOfThePackage();
    for (const tool of RUN_THE_LEDGER) expect(scriptsHolding(scripts, [`${RUNNER} ${tool}`]).length, tool).toBeGreaterThan(0);
  });

  it('the starter, asked for its list, names every check of the folder, each once: none is dropped', () => {
    expect(existsSync(at(STARTER)), `${STARTER} is not in the tree`).toBe(true);
    const asked = spawnSync(process.execPath, [at(STARTER), LIST_WORD], { cwd: at('.'), encoding: 'utf8' });
    expect(asked.status, `${RUNNER} ${STARTER} ${LIST_WORD}: ${asked.stderr}`).toBe(0);
    const listed = asked.stdout.split('\n').filter((line) => line.length > 0);
    expect(new Set(listed).size).toBe(listed.length);
    const dropped = checks.filter((check) => !listed.includes(check));
    expect(dropped, `checks of ${FOLDER} the starter does not start:\n${dropped.join('\n')}`).toEqual([]);
    // And it lists nothing else: every line is a check of the folder, in the order of their paths.
    expect(listed).toEqual(checks);
    // Every check is started by the starter or by a tool this file names; the ledger's two by both.
    const by = (check: string): string[] => [...(listed.includes(check) ? [STARTER] : []), ...(BY_THE_LEDGER.includes(check) ? [SEAMS.ledger] : [])];
    for (const check of checks) expect(by(check).length, `${check} is started by nothing`).toBeGreaterThan(0);
    for (const check of BY_THE_LEDGER) expect(by(check)).toEqual([STARTER, SEAMS.ledger]);
  });

  it('no script of package.json names a check of the folder, or the folder', () => {
    const scripts = scriptsOfThePackage();
    expect(Object.keys(scripts).length).toBeGreaterThan(0);
    const naming = scriptsHolding(scripts, [`${FOLDER}/`, ...checks.map((check) => `./${nameOf(check)}`)]);
    expect(naming, `package.json names a check of ${FOLDER} by the script(s) ${naming.join(', ')}: turn the answer of this file`).toEqual([]);
  });

  it('the gate\'s own code names no check of the folder: its one page check is the programs\' guard, of another folder', () => {
    const guard: string = PHASE2.programs.tool;
    expect(guard.endsWith(ENDING)).toBe(true);
    expect(guard.startsWith(`${FOLDER}/`)).toBe(false);
    const found: string[] = [];
    let ofTheGuard = 0;
    for (const file of GATE_CODE) {
      const text = textOf(file);
      for (const check of checks) for (const line of linesNaming(text, check)) found.push(`${file}:${line} > ${check}`);
      ofTheGuard += startsOf(text, guard).length;
    }
    expect(found, `the gate's code names a check of ${FOLDER}: turn the answer of this file\n${found.join('\n')}`).toEqual([]);
    // The reading does find the page check the gate holds: its command is a line of the gate's code.
    expect(ofTheGuard).toBeGreaterThan(0);
  });

  it('the page\'s whole check names no other check in a line of its code, and starts none', () => {
    const text = textOf(WHOLE);
    expect(text.split('\n').filter((line) => isComment(line) && line.includes(ENDING)).length).toBeGreaterThan(0);
    const found: string[] = [];
    for (const check of checks) if (check !== WHOLE) for (const line of linesNaming(text, check)) found.push(`l.${line} > ${check}`);
    expect(found, `${WHOLE} names a check in its code: turn the answer of this file\n${found.join('\n')}`).toEqual([]);
  });

  it('no line of code of the walked folders starts a check of the folder by its name: the starter finds them at its run', () => {
    const files: string[] = codeOf(at('.'));
    expect(files.length).toBeGreaterThan(0);
    for (const file of [...GATE_CODE, WHOLE, 'tools/seams.mjs', STARTER]) expect(files, file).toContain(file);
    const found: string[] = [];
    const said: string[] = [];
    for (const file of files) {
      const text = textOf(file);
      if (!text.includes(ENDING)) continue;
      const lines = text.split('\n');
      for (const check of checks) for (const n of startsOf(text, check)) {
        const where = `${file} > ${check}`;
        if (!SAID_TO_A_READER.includes(where)) { found.push(`${file}:${n} > ${check}`); continue; }
        // A sentence to a reader: the words of the command, and no start of a process on the line.
        said.push(where);
        expect(STARTS.some((s) => new RegExp(`(^|[^A-Za-z0-9_$])${s}\\(`).test(lines[n - 1]!)) || lines[n - 1]!.includes(OWN_NODE), `${file}:${n}`).toBe(false);
      }
    }
    expect(found, `a check of ${FOLDER} is started here: turn the answer of this file\n${found.join('\n')}`).toEqual([]);
    expect(said.length).toBeLessThanOrEqual(SAID_TO_A_READER.length);
  });
});
