// The parts of tools/rates.mjs with no browser in them: the page's address, the picture clock put in the
// page, and what the pictures of one rate say against the headless play. The proof itself runs in the
// machine's Chromium (`node tools/rates.mjs <replay>`), not here.
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { REPLAY_NAME, address, pictureClock, readRate } from '../../tools/rates.mjs';
import { GAME_QUERY, parseAddress, parseGameAsk } from '../../src/app/mode';
import { windowNames } from '../../tools/lib/game-page.mjs';
import showcase from '../../config/showcase.json';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: none of this folder's files stands on the runner's own limit, which a loaded machine has run a test
 * of seven times over (the lead's rule of Dec 4, 2026, 1:22 AM MT; tests/capture/time-limits.test.ts).
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const [firstWindow] = windowNames() as [string];

describe('the address of the page\'s own loop', () => {
  it('is the autopilot with the replay named by a relative path: the clock drive', () => {
    const search = address(firstWindow);
    const parsed = parseAddress(search, showcase.modes);
    expect(parsed).toMatchObject({ mode: 'autopilot', window: firstWindow });
    expect(parseGameAsk(search, parsed.mode)).toEqual({ game: true, drive: 'clock', replay: REPLAY_NAME });
    expect(new URLSearchParams(search).get(GAME_QUERY.replay)).toBe(REPLAY_NAME);
  });
});

describe('the picture clock put in the page', () => {
  it('gives the page\'s pictures by hand, each at its own time, and stops at the step asked or at the run\'s end', () => {
    // A page as far as the clock reads it: a loop that asks for the next picture and steps once a picture.
    const run = { step: 0, hash: 'h0', end: null as null | { route: string } };
    const times: number[] = [];
    const page = { showcase: { run: () => ({ ...run }) } } as unknown as { showcase: object; requestAnimationFrame: (f: (t: number) => void) => number; cancelAnimationFrame: (n: number) => void; __pictures: { given: number; give: (count: number, fps: number, toStep: number) => [number, number, string, string | null][] } };
    const before = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = page;
    try {
      pictureClock();
      const loop = (time: number): void => { times.push(time); run.step += 1; run.hash = `h${run.step}`; page.requestAnimationFrame(loop); };
      page.requestAnimationFrame(loop);
      const dropped = page.requestAnimationFrame(() => { throw new Error('a picture that was called off'); });
      page.cancelAnimationFrame(dropped);
      const fps = 4;
      expect(page.__pictures.give(2, fps, 5)).toEqual([[1, 1, 'h1', null], [2, 2, 'h2', null]]);
      expect(times).toEqual([1000 / fps, 2000 / fps]);
      // To the step asked, and no further, however many pictures are offered.
      expect(page.__pictures.give(10, fps, 5).map((r) => r[1])).toEqual([3, 4, 5]);
      expect(page.__pictures.give(10, fps, 5)).toEqual([]);
      run.end = { route: 'clear' };
      expect(page.__pictures.give(10, fps, 9)).toEqual([]);
      expect(page.__pictures.given).toBe(5);
    } finally {
      (globalThis as { window?: unknown }).window = before;
    }
  });
});

describe('what the pictures of one rate say', () => {
  const headless = (step: number): string => `h${step}`;

  it('counts the pictures, the steps in one and the pictures with no step, and holds every new state against the headless play', () => {
    const got = readRate([[1, 0, 'h0', null], [2, 2, 'h2', null], [3, 2, 'h2', null], [4, 3, 'h3', 'clear']], headless);
    expect(got).toEqual({ pictures: 4, step: 3, hash: 'h3', end: 'clear', mostStepsInAPicture: 2, picturesWithNoStep: 2, statesCompared: 2, differs: null });
  });

  it('names the first state that differs', () => {
    const got = readRate([[1, 1, 'h1', null], [2, 2, 'other', null], [3, 3, 'another', null]], headless);
    expect(got.differs).toEqual({ picture: 2, step: 2, page: 'other', headless: 'h2' });
    expect(got.statesCompared).toBe(3);
  });

  it('reads nothing from no picture', () => {
    expect(readRate([], headless)).toMatchObject({ pictures: 0, step: 0, hash: null, statesCompared: 0, differs: null });
  });
});
