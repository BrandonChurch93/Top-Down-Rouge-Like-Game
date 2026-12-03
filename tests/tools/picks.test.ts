// The pure parts of npm run picks: which comments are picks, where each ends, and the file made of them.
import { describe, expect, it } from 'vitest';
import { findPicks, groupOf, render } from '../../tools/picks.mjs';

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
