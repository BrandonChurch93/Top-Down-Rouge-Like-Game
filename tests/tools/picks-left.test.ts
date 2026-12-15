// The comment lines that hold the mark and are not gathered (row O4061, the lead's fr2bq (5) and tl41 of
// Dec 14, 2026): named by the tool at every landing, in the run the landing makes anyway, so that the next
// such line is seen at the landing where it enters, without a reader and without a run of its own.
// The samples are laid with the mark as a value (`P`), and no comment of this file spells it, so that no
// line of this file is itself read as a pick, or named as left, by the tool.
import { describe, expect, it, vi } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { FOLDERS, LEFT_FILE, LEFT_FOLDERS, findLeft, findPicks, gather, gatherLeft, landingOf, modeOf, rowsOf, run } from '../../tools/picks.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT; no test of this file rides the real loop).
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The mark, as a value. */
const P = 'PICK';

/** A folder a test makes, with the files given; the caller removes it. */
function tree(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'picks-left-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

/** A line the tool leaves: the mark inside a sentence. */
const INSIDE = `const a = 1; // the module's ${P} of l.280 stands\n`;
/** A line the tool gathers: the mark opens the comment, with its reading. */
const TRUE_PICK = `// ${P} (a made-up line): a made-up reading\n`;
/** A comment of a python file that holds the mark. */
const PY = `x = 1  # ${P} (a made-up line): a made-up reading\n`;

describe('the comment lines that hold the mark and are not gathered', () => {
  it('names the mark inside a sentence, a pointer in brackets and a heading; none of them once it is a true pick', () => {
    const left = [
      `const a = 1; // the module's ${P} of l.280 stands`,
      'go();',
      `// (${P} 2) points at the second`,
      'go();',
      `// ${P}s of this module:`,
      'go();',
    ].join('\n');
    expect(findPicks(left)).toEqual([]);
    expect(findLeft(left)).toEqual([
      { line: 1, words: `the module's ${P} of l.280 stands` },
      { line: 3, words: `(${P} 2) points at the second` },
      { line: 5, words: `${P}s of this module:` },
    ]);
    // The control: the same three lines with the mark opening a sentence and holding a reading.
    const cured = [
      `const a = 1; // ${P} (plan l.280): the reading stands`,
      'go();',
      `// (${P}, plan l.2: the second reading)`,
      'go();',
      `// ${P}s of this module: one reading and a second`,
      'go();',
    ].join('\n');
    expect(findPicks(cured).map((p: { line: number }) => p.line)).toEqual([1, 3, 5]);
    expect(findLeft(cured)).toEqual([]);
  });

  it('leaves the lines of a gathered pick alone, also where they hold the mark a second time', () => {
    const one = [`// ${P} (plan l.3): the reading, which follows`, `// the module's ${P} of l.280.`, 'go();'].join('\n');
    expect(findPicks(one)).toHaveLength(1);
    expect(findLeft(one)).toEqual([]);
    // The control: an empty comment line ends the pick, and the line behind it is no part of it.
    const cut = [`// ${P} (plan l.3): the reading, which ends here.`, '//', `// the module's ${P} of l.280.`, 'go();'].join('\n');
    expect(findPicks(cut)).toHaveLength(1);
    expect(findLeft(cut)).toEqual([{ line: 3, words: `the module's ${P} of l.280.` }]);
  });

  it('leaves a longer word and the code alone', () => {
    const none = [`const ${P}UP = 1; // the ${P}UP radius`, `const s = '${P}';`, `const t = 2; // the ${P}_LIST of the code`].join('\n');
    expect(findLeft(none)).toEqual([]);
    // The control: the word on its own in such a comment is named.
    expect(findLeft(`const r = 1; // the ${P} radius`)).toEqual([{ line: 1, words: `the ${P} radius` }]);
  });

  it('names every comment line of a python file that holds the mark: the tool gathers none of them', () => {
    const text = [`x = 1  # ${P} (plan l.3): a reading`, '# a line without the word', `y = '${P}'`, `# the second ${P} of this file`].join('\n');
    expect(findLeft(text, 'pipeline/a.py')).toEqual([
      { line: 1, words: `${P} (plan l.3): a reading` },
      { line: 4, words: `the second ${P} of this file` },
    ]);
    // The control: the kind of the file decides, and the gathering reads no python comment.
    expect(findLeft(text, 'pipeline/a.ts')).toEqual([]);
    expect(findPicks(text)).toEqual([]);
  });
});

describe('the files read for them, and the landing', () => {
  const made = () => tree({
    'src/a.ts': INSIDE,
    'src/b.ts': TRUE_PICK,
    'pipeline/c.py': PY,
    'assets-src/fx/d.py': PY,
    'docs/f.ts': INSIDE,
    'tools/picks.mjs': INSIDE,
  });

  it('reads the folders of the gathering and the art sources, python files among them, and leaves the tool itself out', () => {
    expect(LEFT_FOLDERS).toEqual([...FOLDERS, 'assets-src']);
    const root = made();
    try {
      expect(gatherLeft(root)).toEqual([
        { path: 'src/a.ts', lines: [{ line: 1, words: `the module's ${P} of l.280 stands` }] },
        { path: 'pipeline/c.py', lines: [{ line: 1, words: `${P} (a made-up line): a made-up reading` }] },
        { path: 'assets-src/fx/d.py', lines: [{ line: 1, words: `${P} (a made-up line): a made-up reading` }] },
      ]);
      // The control: the gathering holds the one true pick of the tree and nothing of the three files above.
      expect(gather(root).filter((f: { picks: unknown[] }) => f.picks.length > 0).map((f: { path: string }) => f.path)).toEqual(['src/b.ts']);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('names at a landing the line that entered since the last, keeps the list beside the picks and closes no check', () => {
    // No way of its own: the naming rides in the landing.
    expect(modeOf(['--left']).mode).toBeUndefined();
    const start = { 'src/a.ts': INSIDE, 'src/b.ts': TRUE_PICK, 'pipeline/c.py': PY };
    const root = tree(start);
    const twin = tree(start);
    const put = (at: string, path: string, text: string): void => writeFileSync(join(at, path), text);
    const land = (at: string): { exit: number, named: string[], last: string } => {
      const said: string[] = [];
      const exit = run({ argv: ['--land'], root: at, say: (l: string) => said.push(l) });
      return { exit, named: said.filter((l) => l.startsWith('picks: not gathered')), last: said.at(-1) ?? '' };
    };
    try {
      // The first landing holds no list: it writes one and says so; the last line is the landing's own, as it was.
      const first = land(root);
      expect(first.exit).toBe(0);
      expect(first.named).toEqual([`picks: not gathered: lines 2, files 2; no ${LEFT_FILE} was held: every line of it is new here`]);
      expect(landingOf(first.last)).toEqual({ picks: 1, files: 1, exit: 0 });
      expect(rowsOf(readFileSync(join(root, LEFT_FILE), 'utf8'))).toEqual([
        { path: 'pipeline/c.py', line: 1, words: `${P} (a made-up line): a made-up reading` },
        { path: 'src/a.ts', line: 1, words: `the module's ${P} of l.280 stands` },
      ]);
      // A second landing of the same tree names nothing new.
      expect(land(root).named).toEqual(['picks: not gathered: lines 2, files 2; new 0, gone 0']);
      // A line enters, and a line that stood only moves down: the landing names the one that entered, and is green.
      put(root, 'src/n.ts', `go(); // see the ${P} above\n`);
      put(root, 'src/a.ts', `go();\n${INSIDE}`);
      const third = land(root);
      expect(third.exit).toBe(0);
      expect(third.named).toEqual([
        `picks: not gathered, new at this landing: \`src/n.ts\` l.1: see the ${P} above`,
        'picks: not gathered: lines 3, files 3; new 1, gone 0',
      ]);
      expect(landingOf(third.last)).toEqual({ picks: 1, files: 1, exit: 0 });
      // The control: the same file entering as a true pick is gathered, and no line is named as new.
      expect(land(twin).exit).toBe(0);
      put(twin, 'src/n.ts', TRUE_PICK);
      const other = land(twin);
      expect(other.named).toEqual(['picks: not gathered: lines 2, files 2; new 0, gone 0']);
      expect(landingOf(other.last)).toEqual({ picks: 2, files: 2, exit: 0 });
      // No check is closed by such a line: the check is green behind the landing and stays green where one more enters.
      const check = (): number => run({ argv: ['--check'], root, say: () => undefined });
      expect(check()).toBe(0);
      put(root, 'src/m.ts', INSIDE);
      expect(check()).toBe(0);
      // The control: a true pick that enters turns the same check red, as it did.
      put(root, 'src/p.ts', TRUE_PICK);
      expect(check()).toBe(1);
    } finally {
      rmSync(root, { recursive: true, force: true });
      rmSync(twin, { recursive: true, force: true });
    }
  });
});
