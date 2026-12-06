// The pure parts of npm run picks: which comments are picks, where each ends, and the file made of them.
import { describe, expect, it, vi } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { FOLDERS, SAMPLES, findPicks, foldersInWords, gather, groupOf, render } from '../../tools/picks.mjs';
import * as tool from '../../tools/picks.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack, a carried file or
 * decodes pictures; no test of this file rides the real loop). A test that names a limit of its own keeps it.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

describe('the comments that are picks', () => {
  it('takes a line comment that begins with the word and the comment lines that follow it', () => {
    const text = ['const a = 1;', '  // PICK (l.108 "at least 2 L"): a mark nearer than that', '  // is slid round the wall.', '  go();'].join('\n');
    expect(findPicks(text)).toEqual([{ line: 2, words: 'PICK (l.108 "at least 2 L"): a mark nearer than that is slid round the wall.' }]);
  });

  it('takes a pick inside a block and ends it at the block\'s end', () => {
    const text = ['/**', ' * Put a gem on the ground.', ' * PICK (BALANCE-build.md l.134 names no line): the line of the', ' * joined value.', ' */', 'function f() {}'].join('\n');
    expect(findPicks(text)).toEqual([{ line: 3, words: 'PICK (BALANCE-build.md l.134 names no line): the line of the joined value.' }]);
  });

  it('ends a pick at an empty comment line, at a tag and at the next pick', () => {
    const text = [
      '// PICK 1  the first',
      '// PICK 2  the second',
      '//',
      '// not of the pick',
      '/**',
      ' * PICK: the third',
      ' *',
      ' * another paragraph',
      ' * PICK, a stand-in: the fourth',
      ' * @param x a thing',
      ' */',
    ].join('\n');
    expect(findPicks(text).map((p) => [p.line, p.words])).toEqual([
      [1, 'PICK 1 the first'],
      [2, 'PICK 2 the second'],
      [6, 'PICK: the third'],
      [9, 'PICK, a stand-in: the fourth'],
    ]);
  });

  it('takes a pick written after code on its line, and one closed on its own line', () => {
    const text = ['const ORDER = 10; // PICK (no plan line): a factor of ten', 'const b = 2;', '/* PICK: one line */', 'const c = 3;'].join('\n');
    expect(findPicks(text)).toEqual([
      { line: 1, words: 'PICK (no plan line): a factor of ten' },
      { line: 3, words: 'PICK: one line' },
    ]);
  });

  it('leaves alone the word inside a longer word, in code, and in the middle of a sentence', () => {
    const text = [
      '// PICKS (the plan does not speak of these):',
      'import { PICKUP } from "./field";',
      'const PICK = 3;',
      '// the left is the aim less the offset (the module\'s PICK of l.280).',
    ].join('\n');
    expect(findPicks(text)).toEqual([]);
  });

  it('takes a pick written after a sentence of the same comment, from the word on', () => {
    const text = [
      '/**',
      ' * The options as they stand. PICK (BALANCE-feel.md l.467, "Reads OS Reduce',
      ' * Motion on frame 1"; the contract\'s PICK 3 of CONTRACT OPTIONS): on `auto` the app gives what the device says.',
      ' */',
      '// "half damage past 4.5 L" (WPN l.1101), the data\'s view; PICK: scaled by Area.',
      '// The wallet: PICK (the store keeps no gold): the mark of no value.',
      '// The reach at which a pickup is taken. PICK',
      '// (the plan gives no line): twice the radius.',
    ].join('\n');
    expect(findPicks(text).map((p) => [p.line, p.words])).toEqual([
      [2, 'PICK (BALANCE-feel.md l.467, "Reads OS Reduce Motion on frame 1"; the contract\'s PICK 3 of CONTRACT OPTIONS): on `auto` the app gives what the device says.'],
      [5, 'PICK: scaled by Area.'],
      [6, 'PICK (the store keeps no gold): the mark of no value.'],
      [7, 'PICK (the plan gives no line): twice the radius.'],
    ]);
  });

  it('ends a pick at the next one, where that one begins in the middle of a line or of the same line', () => {
    const text = ['// PICK (a): the first. It goes on', '// here and ends. PICK (b): the second. PICK (c): the third.'].join('\n');
    expect(findPicks(text).map((p) => [p.line, p.words])).toEqual([
      [1, 'PICK (a): the first. It goes on here and ends.'],
      [2, 'PICK (b): the second.'],
      [2, 'PICK (c): the third.'],
    ]);
  });

  it('takes a pick in brackets that holds its reading, and leaves a pointer in brackets', () => {
    const text = [
      '// the ring is drawn when the warning has',
      '// ended (PICK, ENEMIES-bosses.md l.83, "rises in 0.5 s": the rise',
      '// is the last half second).',
      'if (!(ax < P52)) return NaN; // past the range (PICK 1)',
      '// At 2^52 and past it: NaN (PICK, see below).',
      '/** pow hands a whole exponent to powInt (PICK 2). */',
      '// not on (the PICK of optionOn).',
    ].join('\n');
    expect(findPicks(text)).toEqual([{ line: 2, words: 'PICK, ENEMIES-bosses.md l.83, "rises in 0.5 s": the rise is the last half second).' }]);
  });

  it('takes a comment that lists several under PICKs, and leaves a heading over the marks that follow', () => {
    const text = [
      '/**',
      ' * The key of the event.',
      ' * PICKs: (1) a row that names no event shows the new foes; (2) a lesson',
      ' * shows none.',
      ' */',
      '// PICKS (the plan does not speak of these; each is the reading easiest to undo):',
      '//   PICK 1  sin of a far angle gives NaN.',
      '//   PICK 2  pow uses powInt.',
    ].join('\n');
    expect(findPicks(text).map((p) => [p.line, p.words])).toEqual([
      [3, 'PICKs: (1) a row that names no event shows the new foes; (2) a lesson shows none.'],
      [7, 'PICK 1 sin of a far angle gives NaN.'],
      [8, 'PICK 2 pow uses powInt.'],
    ]);
  });

  it('leaves a test\'s name and a string of the code alone', () => {
    const text = ["it('PICK: the safety of the closed rewards is no grace', () => {", "const a = { kind: PICKUP.food, words: 'see. PICK: no' };"].join('\n');
    expect(findPicks(text)).toEqual([]);
  });
});

describe('the file made of the picks', () => {
  it('names a module of the rules by its folder and other files by their first two folders', () => {
    expect(groupOf('src/sim/boss/index.ts')).toBe('src/sim/boss');
    expect(groupOf('tests/sim/boss/giant.test.ts')).toBe('tests/sim/boss');
    expect(groupOf('src/sim/index.ts')).toBe('src/sim');
    expect(groupOf('src/core/math.ts')).toBe('src/core');
    expect(groupOf('bots/run.mjs')).toBe('bots');
  });

  it('counts the picks, orders the files and writes no date', () => {
    const text = render([
      { path: 'src/sim/field/index.ts', picks: [{ line: 5, words: 'PICK: b' }] },
      { path: 'src/core/math.ts', picks: [] },
      { path: 'src/sim/boss/index.ts', picks: [{ line: 9, words: 'PICK: a' }, { line: 12, words: 'PICK: c' }] },
    ]);
    expect(text).toContain('3 picks in 2 files.');
    expect(text.indexOf('## src/sim/boss (2)')).toBeLessThan(text.indexOf('## src/sim/field (1)'));
    expect(text).toContain('- `src/sim/boss/index.ts` l.9: PICK: a');
    expect(text).not.toMatch(/20\d\d/);
    expect(text.endsWith('\n')).toBe(true);
  });
});

describe('the folders read', () => {
  const aPick = '// PICK (a made-up line): a made-up reading\n';
  const tree = (files: Record<string, string>): string => {
    const root = mkdtempSync(join(tmpdir(), 'picks-'));
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    return root;
  };

  it('reads tools/ beside the four folders, so the picks of the gate and of the capture are listed', () => {
    expect(FOLDERS).toContain('tools');
    const root = tree({
      'src/a.ts': aPick,
      'bots/b.mjs': aPick,
      'pipeline/c.mjs': aPick,
      'tests/d.test.ts': aPick,
      'tools/gate.mjs': aPick,
      'tools/lib/sum.mjs': aPick,
      'tools/no-pick.mjs': '// the word PICK inside a sentence is no mark\n',
      'kit/e.mjs': aPick,
      'tools/out/f.mjs': aPick,
      'tools/notes.md': aPick,
    });
    try {
      const found = gather(root);
      const withPicks = found.filter((f) => f.picks.length > 0).map((f) => f.path).sort();
      expect(withPicks).toEqual(['bots/b.mjs', 'pipeline/c.mjs', 'src/a.ts', 'tests/d.test.ts', 'tools/gate.mjs', 'tools/lib/sum.mjs']);
      expect(found.find((f) => f.path === 'tools/no-pick.mjs')?.picks).toEqual([]);
      const text = render(found);
      expect(text).toContain('## tools (1)');
      expect(text).toContain('## tools/lib (1)');
      expect(text).toContain('- `tools/gate.mjs` l.1: PICK (a made-up line): a made-up reading');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('leaves this tool and its own test out: their comments explain the mark and are no picks', () => {
    expect([...SAMPLES].sort()).toEqual(['tests/tools/picks.test.ts', 'tools/picks.mjs']);
    const root = tree({ 'tools/picks.mjs': aPick, 'tests/tools/picks.test.ts': aPick, 'tools/other.mjs': aPick });
    try {
      expect(gather(root).map((f) => f.path)).toEqual(['tools/other.mjs']);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('names every folder read in the first lines of the file', () => {
    expect(foldersInWords(['a', 'b', 'c'])).toBe('`a/`, `b/` and `c/`');
    expect(foldersInWords(['a'])).toBe('`a/`');
    for (const folder of FOLDERS) expect(render([])).toContain(`\`${folder}/\``);
  });
});

// Dec 6, 2026 (the lead's row of 12:53 AM MT): `picks --check` read exit 1 on main itself and said only
// "is not what a fresh writing gives (2317 picks in 494 files). Run npm run picks." MEASURED that night: the
// file on main held 703 picks in 176 files, written last at 5228ca74 (Dec 3, 5:31 AM MT) and at no landing
// since T28; no row and no rule of the reader was at fault. The red named neither what the file held nor what
// differed, and told whoever read it to write a file that only its keeper commits. And any argument but
// `--check`, a slip of the hand among them, wrote the file.
describe('the check says what differs, and a slip of the hand writes nothing', () => {
  const made = (files: Record<string, { line: number, words: string }[]>): string => render(Object.entries(files).map(([path, picks]) => ({ path, picks })));
  const a = { line: 5, words: 'PICK (a made-up line): a' };
  const b = { line: 9, words: 'PICK (a made-up line): b' };
  const c = { line: 12, words: 'PICK (a made-up line): c' };

  it('reads the rows of a picks file back: file, line and words', () => {
    expect(tool.rowsOf(made({ 'src/x.ts': [a, b], 'tools/y.mjs': [c] }))).toEqual([
      { path: 'src/x.ts', ...a }, { path: 'src/x.ts', ...b }, { path: 'tools/y.mjs', ...c },
    ]);
    expect(tool.rowsOf('# Every pick of the build\n\n0 picks in 0 files.\n')).toEqual([]);
  });

  it('tells a row that only moved from one that is new and one that is gone', () => {
    const held = made({ 'src/x.ts': [a, b], 'src/gone.ts': [c] });
    const fresh = made({ 'src/x.ts': [a, { ...b, line: 14 }, { line: 20, words: 'PICK (a made-up line): new' }], 'tools/y.mjs': [c] });
    const d = tool.compare(held, fresh);
    expect(d.equal).toBe(false);
    expect(d.held).toEqual({ picks: 3, files: 2 });
    expect(d.fresh).toEqual({ picks: 4, files: 2 });
    expect(d.same).toBe(1);
    expect(d.moved).toBe(1);
    expect(d.added.map((r: { path: string, line: number }) => `${r.path} l.${r.line}`)).toEqual(['src/x.ts l.20', 'tools/y.mjs l.12']);
    expect(d.gone.map((r: { path: string, line: number }) => `${r.path} l.${r.line}`)).toEqual(['src/gone.ts l.12']);
    // The same words twice in one file are two rows: one more of them is one row added, not none.
    const twice = tool.compare(made({ 'src/x.ts': [a] }), made({ 'src/x.ts': [a, { ...a, line: 30 }] }));
    expect([twice.same, twice.moved, twice.added.length, twice.gone.length]).toEqual([1, 0, 1, 0]);
    expect(tool.compare(held, held)).toMatchObject({ equal: true, same: 3, moved: 0, added: [], gone: [] });
  });

  it('says in its red what the file holds, what the tree gives, and which files differ', () => {
    const held = made({ 'src/x.ts': [a, b], 'src/gone.ts': [c] });
    const fresh = made({ 'src/x.ts': [a, { ...b, line: 14 }, { line: 20, words: 'PICK (a made-up line): new' }], 'tools/y.mjs': [c] });
    const words = tool.checkWords(held, fresh);
    expect(words[0]).toBe('picks: work/PICKS.md is not what a fresh writing gives: it holds 3 picks in 2 files, this tree 4 picks in 2 files; 1 row equal, 1 with the same words on another line, 2 in the code and not in the file (new, or worded anew), 1 in the file and no more in the code');
    expect(words[1]).toBe('picks: in the code and not in the file, by file: src/x.ts 1 (l.20), tools/y.mjs 1 (l.12)');
    expect(words[2]).toBe('picks: in the file and no more in the code, by file: src/gone.ts 1 (l.12)');
    // Whose the file is, in the kit's own words: the red is no order to write it.
    expect(words[3]).toContain('kit/PROGRESS.md');
    expect(words[3]).toContain('never by an agent');
    expect(words.join('\n')).not.toContain('Run npm run picks');
    // Rows that only moved: said as that, with no file named as new or gone.
    const moved = tool.checkWords(made({ 'src/x.ts': [a] }), made({ 'src/x.ts': [{ ...a, line: 6 }] }));
    expect(moved[0]).toContain('0 rows equal, 1 with the same words on another line, 0 in the code and not in the file (new, or worded anew), 0 in the file and no more in the code');
    expect(moved.filter((l: string) => l.includes('by file:'))).toEqual([]);
    // No file at all, and an equal one.
    expect(tool.checkWords(null, fresh)[0]).toBe('picks: there is no work/PICKS.md; a fresh writing gives 4 picks in 2 files');
    expect(tool.checkWords(fresh, fresh)).toEqual(['picks: work/PICKS.md equals a fresh writing, 4 picks in 2 files']);
    // Many files: the first are named and the rest counted, so the red stays a few lines long.
    const many = Object.fromEntries(Array.from({ length: tool.FILES_NAMED + 3 }, (_, i) => [`src/f${String(i).padStart(2, '0')}.ts`, [a]]));
    expect(tool.checkWords(made({}), made(many))[1]).toMatch(new RegExp(`, src/f${String(tool.FILES_NAMED - 1).padStart(2, '0')}\\.ts 1 \\(l\\.5\\) and 3 more files$`));
  });

  it('knows its two ways of running and refuses every other argument', () => {
    expect(tool.modeOf([])).toEqual({ mode: 'write' });
    expect(tool.modeOf(['--check'])).toEqual({ mode: 'check' });
    for (const slip of [['--chek'], ['check'], ['--check', '--fix'], ['-c'], ['--help']]) {
      expect(tool.modeOf(slip).mode).toBeUndefined();
      expect(tool.modeOf(slip).fault).toContain(slip.find((x) => x !== '--check'));
    }
  });

  it('writes on a bare run alone: a check and a slip of the hand leave the file as it is', () => {
    const root = mkdtempSync(join(tmpdir(), 'picks-run-'));
    const file = join(root, tool.PICKS_FILE);
    const said: string[] = [];
    const run = (argv: string[]): number => { said.length = 0; return tool.run({ argv, root, say: (l: string) => said.push(l) }); };
    try {
      mkdirSync(join(root, 'src'), { recursive: true });
      writeFileSync(join(root, 'src/a.ts'), '// PICK (a made-up line): a made-up reading\n');
      // No file yet: the check is red and writes none; a slip is refused and writes none.
      expect(run(['--check'])).toBe(1);
      expect(said[0]).toBe('picks: there is no work/PICKS.md; a fresh writing gives 1 picks in 1 files');
      expect(existsSync(file)).toBe(false);
      expect(run(['--chek'])).toBe(2);
      expect(said.join('\n')).toContain('--chek');
      expect(said.join('\n')).toContain('nothing was written');
      expect(existsSync(file)).toBe(false);
      // The bare run writes; the check is then green.
      expect(run([])).toBe(0);
      const written = readFileSync(file, 'utf8');
      expect(written).toContain('- `src/a.ts` l.1: PICK (a made-up line): a made-up reading');
      expect(run(['--check'])).toBe(0);
      expect(said).toEqual(['picks: work/PICKS.md equals a fresh writing, 1 picks in 1 files']);
      // The code moves on: the check is red and says how, a slip is refused, and neither touches the file.
      writeFileSync(join(root, 'src/a.ts'), '\n// PICK (a made-up line): a made-up reading\n// PICK (another): a second\n');
      expect(run(['--check'])).toBe(1);
      expect(said[0]).toContain('it holds 1 picks in 1 files, this tree 2 picks in 1 files; 0 rows equal, 1 with the same words on another line, 1 in the code and not in the file');
      expect(run(['--check', '--write'])).toBe(2);
      expect(readFileSync(file, 'utf8')).toBe(written);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

// Dec 6, 2026 (the lead's ruling of 1:03 AM MT, (2), and his next row): from T50 on a landing makes the file
// again in two steps, a bare run and then the check, and the miss since Dec 3 was a step forgotten. One
// command does both on a tree and prints the three figures, so no landing forgets it: `--land`.
describe('the landing: one command writes the file, checks what it wrote and says three figures', () => {
  const tree = (): { root: string, file: string, said: string[], run: (argv: string[]) => number } => {
    const root = mkdtempSync(join(tmpdir(), 'picks-land-'));
    const said: string[] = [];
    return { root, file: join(root, tool.PICKS_FILE), said, run: (argv) => { said.length = 0; return tool.run({ argv, root, say: (l: string) => said.push(l) }); } };
  };
  const one = '// PICK (a made-up line): a made-up reading\n';

  it('knows the landing as a third way of running, alone', () => {
    expect(tool.modeOf(['--land'])).toEqual({ mode: 'land' });
    for (const slip of [['--land', '--check'], ['--check', '--land'], ['--land', '--land'], ['--landing'], ['land']]) {
      expect(tool.modeOf(slip).mode).toBeUndefined();
      expect(tool.modeOf(slip).fault).toContain('nothing was written');
    }
    expect(tool.modeOf(['--chek']).fault).toContain('--land');
  });

  it('writes the file, checks it and ends on one line of picks, files and the exit of the check', () => {
    const t = tree();
    try {
      mkdirSync(join(t.root, 'src'), { recursive: true });
      mkdirSync(join(t.root, 'tools'), { recursive: true });
      writeFileSync(join(t.root, 'src/a.ts'), one + '// PICK (another): a second\n');
      writeFileSync(join(t.root, 'tools/b.mjs'), one);
      expect(t.run(['--land'])).toBe(0);
      expect(t.said.at(-1)).toBe('picks: landing: 3 picks, 2 files, check exit 0; work/PICKS.md was made anew and is not committed: the commit is the lead\'s');
      expect(tool.landingOf(t.said.at(-1) ?? '')).toEqual({ picks: 3, files: 2, exit: 0 });
      // The check's own line stands above it, and the file is what a bare run writes.
      expect(t.said).toContain('picks: work/PICKS.md equals a fresh writing, 3 picks in 2 files');
      const landed = readFileSync(t.file, 'utf8');
      expect(t.run(['--check'])).toBe(0);
      expect(t.run([])).toBe(0);
      expect(readFileSync(t.file, 'utf8')).toBe(landed);
      // A second landing on the same tree: the same figures, and it says there is nothing to commit.
      expect(t.run(['--land'])).toBe(0);
      expect(t.said.at(-1)).toBe('picks: landing: 3 picks, 2 files, check exit 0; work/PICKS.md was equal already: nothing to commit');
      expect(readFileSync(t.file, 'utf8')).toBe(landed);
      // The code moves on: the landing makes the file anew and is green again.
      writeFileSync(join(t.root, 'tools/b.mjs'), '// no reading here\n');
      expect(t.run(['--check'])).toBe(1);
      expect(t.run(['--land'])).toBe(0);
      expect(tool.landingOf(t.said.at(-1) ?? '')).toEqual({ picks: 2, files: 1, exit: 0 });
      expect(t.said.at(-1)).toContain('was made anew');
    } finally {
      rmSync(t.root, { recursive: true, force: true });
    }
  });

  it('takes its figures from the file on the disk, and is red where the file is not what the tree gives', () => {
    const t = tree();
    try {
      mkdirSync(join(t.root, 'src'), { recursive: true });
      writeFileSync(join(t.root, 'src/a.ts'), one);
      // A writing that does not reach the disk whole (a full disk, a file cut short): the check reads the
      // disk, so the landing is red and its figures are the file's, not the tree's.
      const cut = (file: string, text: string): void => writeFileSync(file, text.replace(/^- `src\/a\.ts`.*\n/m, ''));
      const said: string[] = [];
      expect(tool.run({ argv: ['--land'], root: t.root, say: (l: string) => said.push(l), write: cut })).toBe(1);
      expect(said.at(-1)).toMatch(/^picks: landing: 0 picks, 0 files, check exit 1; /);
      expect(tool.landingOf(said.at(-1) ?? '')).toEqual({ picks: 0, files: 0, exit: 1 });
      expect(said.join('\n')).toContain('it holds 0 picks in 0 files, this tree 1 picks in 1 files');
      // A file that cannot be written at all: said with the fault's own words, red, three figures still.
      rmSync(t.file, { force: true });
      mkdirSync(t.file, { recursive: true });
      expect(t.run(['--land'])).toBe(1);
      expect(t.said.join('\n')).toContain('could not be written');
      expect(t.said.at(-1)).toMatch(/^picks: landing: 0 picks, 0 files, check exit 1; /);
    } finally {
      rmSync(t.root, { recursive: true, force: true });
    }
  });

  it('reads no figures out of a line that is not the landing\'s', () => {
    expect(tool.landingOf('picks: work/PICKS.md written, 3 picks in 2 files')).toBeNull();
    expect(tool.landingOf('picks: landing: 2317 picks, 494 files, check exit 0; x')).toEqual({ picks: 2317, files: 494, exit: 0 });
  });
});
