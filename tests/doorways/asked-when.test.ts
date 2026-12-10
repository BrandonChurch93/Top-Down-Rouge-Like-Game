// WHAT THE PAGE ASKS OF THE NET IS TOLD BY WHEN IT ASKED (row O1666 of the keeper's list: "to name the files
// asked of the net at a ride's first step and say which of them must come then"; mine by the lead's handing
// out, RULE 24: my file, my pick).
// WHY: the ride-first measure (tests/doorways/ride-first-measure.mjs) counted the menus' files alone, by the
// time its server sent them. A browser sends for six files of one site at a time, so on a slow line a file
// the page asked for at the ride's first step is sent seconds later; and a file asked twice is sent once.
// HELD HERE: an asking is told once, at its first time; it falls by the press of RIDE, in the wait from the
// press to the last painted frame that held no step, or from there to the ride's end, and nowhere twice; an
// asking after the ride's end is none of the three; a file is of a kind by its path alone. No number of the
// game is typed here: the times and the paths below are made for the test.
import { describe, expect, it } from 'vitest';
import { askedWhen, byKind, kindOf } from './asked-when.mjs';

const TIMES = { pressed: 100, stepFrom: 200, ended: 300 };
const ask = (path: string, t: number) => ({ path, t, bytes: 10 });

describe('the askings of a page, by when they were made', () => {
  it('an asking falls in one part: by the press, in the wait, from the first step', () => {
    const told = askedWhen([ask('/a', 50), ask('/b', 100), ask('/c', 101), ask('/d', 200), ask('/e', 201), ask('/f', 299)], TIMES);
    expect(told.byPress.map((r) => r.path)).toEqual(['/a', '/b']);
    expect(told.inWait.map((r) => r.path)).toEqual(['/c', '/d']);
    expect(told.fromStep.map((r) => r.path)).toEqual(['/e', '/f']);
    expect(told.again).toBe(0);
  });

  it('an asking at the end of the ride or after it is none of the three', () => {
    const told = askedWhen([ask('/a', 300), ask('/b', 400)], TIMES);
    expect([told.byPress, told.inWait, told.fromStep].flat()).toEqual([]);
    expect(told.afterEnd.map((r) => r.path)).toEqual(['/a', '/b']);
  });

  it('a file asked twice is told once, at its first asking, and the second is counted beside', () => {
    const told = askedWhen([ask('/a', 150), ask('/a', 250), ask('/b', 250), ask('/a', 260)], TIMES);
    expect(told.inWait.map((r) => r.path)).toEqual(['/a']);
    expect(told.fromStep.map((r) => r.path)).toEqual(['/b']);
    expect(told.again).toBe(2);
  });

  it('the askings need not come in the order of their times', () => {
    const told = askedWhen([ask('/a', 250), ask('/a', 150)], TIMES);
    expect(told.inWait.map((r) => r.path)).toEqual(['/a']);
    expect(told.fromStep).toEqual([]);
  });
});

describe('the kind of a file, by its path alone', () => {
  const of = { lands: ['/assets/xy1/'], menus: (path: string) => path.endsWith('/kit/menu.webp'), menusName: 'menus' };

  it('a land\'s file is the land\'s before all else; a file of the menus\' group is the menus\'', () => {
    expect(kindOf('/assets/xy1/xy1-0.webp', of)).toBe('the land\'s');
    expect(kindOf('/assets/xy1/pack.json', of)).toBe('the land\'s');
    expect(kindOf('/assets/ui/kit/menu.webp', of)).toBe('the menus\'');
  });

  it('a script is a script; another file is of its folder, and of none where it lies in none', () => {
    expect(kindOf('/assets/game-abc.js', of)).toBe('scripts');
    expect(kindOf('/assets/ui/kit/bar.webp', of)).toBe('the folder assets/ui');
    expect(kindOf('/index.html', of)).toBe('other');
    expect(kindOf('/', of)).toBe('other');
  });

  it('the files of a kind are counted with their bytes', () => {
    const kinds = byKind([ask('/assets/xy1/a.webp', 1), ask('/assets/xy1/b.webp', 2), ask('/assets/x.js', 3)], of);
    expect(kinds).toEqual({ 'the land\'s': { files: 2, bytes: 20 }, scripts: { files: 1, bytes: 10 } });
  });
});
