// The pure parts of npm run picks: which comments are picks, where each ends, and the file made of them.
import { describe, expect, it, vi } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { FOLDERS, SAMPLES, findPicks, foldersInWords, gather, groupOf, render } from '../../tools/picks.mjs';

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
