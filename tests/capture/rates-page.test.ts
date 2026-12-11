// The parts of tools/rates.mjs with no browser in them: the page's address, the picture clock put in the
// page, and what the pictures of one rate say against the headless play. The proof itself runs in the
// machine's Chromium (`node tools/rates.mjs <replay>`), not here.
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { REPLAY_NAME, address, pictureClock, readRate, runPictures, untilRun } from '../../tools/rates.mjs';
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

describe('the pictures before the run', () => {
  it('are given until a run stands: the page\'s ready waits for its first screen, and a screen is laid in a picture', () => {
    // A page as far as the clock reads it, as the built page boots today: its first screen is laid in a
    // picture, its `ready` follows that screen, and the run stands some pictures after `ready`.
    type Clock = { given: number; before: number; toRun: (count: number, fps: number) => { stands: boolean; failed: string | null; before: number }; give: (count: number, fps: number, toStep: number) => unknown[][] };
    const run = { step: 0, hash: 'h0', end: null as null | { route: string } };
    let stands = false;
    const times: number[] = [];
    const TO_SCREEN = 2;
    const TO_RUN = 5;
    const page = { showcase: { ready: new Promise<void>(() => {}), run: () => (stands ? { ...run } : null) } } as unknown as { showcase: object; requestAnimationFrame: (f: (t: number) => void) => number; __pictures: Clock };
    const before = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = page;
    try {
      pictureClock();
      // Nothing asked a picture yet (the page is still loading): none is given, and no run stands.
      const fps = 4;
      expect(page.__pictures.toRun(3, fps)).toEqual({ stands: false, failed: null, before: 0 });
      const loop = (time: number): void => { times.push(time); if (times.length >= TO_RUN) stands = true; if (stands && times.length > TO_RUN) { run.step += 1; run.hash = `h${run.step}`; } page.requestAnimationFrame(loop); };
      page.requestAnimationFrame(loop);
      // The first screen: pictures are given, the run does not stand yet.
      expect(page.__pictures.toRun(TO_SCREEN, fps)).toEqual({ stands: false, failed: null, before: TO_SCREEN });
      // To the run and no picture further, however many are offered; and none more once it stands.
      expect(page.__pictures.toRun(TO_RUN * 2, fps)).toEqual({ stands: true, failed: null, before: TO_RUN });
      expect(page.__pictures.toRun(TO_RUN * 2, fps)).toEqual({ stands: true, failed: null, before: TO_RUN });
      expect(run.step).toBe(0);
      // The run's own pictures follow in one count and one time: each 1/fps of a second after the last.
      expect(page.__pictures.give(2, fps, 9)).toEqual([[TO_RUN + 1, 1, 'h1', null], [TO_RUN + 2, 2, 'h2', null]]);
      expect(times).toEqual(Array.from({ length: TO_RUN + 2 }, (_, i) => ((i + 1) * 1000) / fps));
      expect(page.__pictures.given).toBe(TO_RUN + 2);
      expect(page.__pictures.before).toBe(TO_RUN);
    } finally {
      (globalThis as { window?: unknown }).window = before;
    }
  });

  it('tells the page\'s own word where its ready failed, and gives no picture after', async () => {
    type Clock = { toRun: (count: number, fps: number) => { stands: boolean; failed: string | null; before: number } };
    const WORD = 'the page could not start';
    const failed = Promise.reject(new Error(WORD));
    const page = { showcase: { ready: failed, run: () => null } } as unknown as { showcase: object; requestAnimationFrame: (f: (t: number) => void) => number; __pictures: Clock };
    const before = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = page;
    try {
      pictureClock();
      let called = 0;
      const loop = (): void => { called += 1; page.requestAnimationFrame(loop); };
      page.requestAnimationFrame(loop);
      expect(page.__pictures.toRun(1, 4)).toEqual({ stands: false, failed: null, before: 1 });
      await failed.catch(() => {});
      await Promise.resolve();
      expect(page.__pictures.toRun(3, 4)).toEqual({ stands: false, failed: WORD, before: 1 });
      expect(called).toBe(1);
    } finally {
      (globalThis as { window?: unknown }).window = before;
    }
  });
});

describe('the command\'s side of the pictures', () => {
  type Read = [number, number, string, string | null];

  it('gives pictures and waits in turn until a run stands, and says how many came before it', async () => {
    const answers = [{ stands: false, failed: null, before: 0 }, { stands: false, failed: null, before: 1 }, { stands: true, failed: null, before: 2 }];
    let asked = 0;
    let waits = 0;
    const before = await untilRun(async () => answers[asked++]!, async () => { waits += 1; });
    expect(before).toBe(answers[answers.length - 1]!.before);
    expect(asked).toBe(answers.length);
    expect(waits).toBe(answers.length - 1);
  });

  it('ends with the page\'s own word where its ready failed, and with a line of its own where no run stands', async () => {
    const WORD = 'the page could not start';
    await expect(untilRun(async () => ({ stands: false, failed: WORD, before: 1 }), async () => {})).rejects.toThrow(new RegExp(`did not come ready: ${WORD}`));
    const CALLS = 3;
    let asked = 0;
    await expect(untilRun(async () => { asked += 1; return { stands: false, failed: null, before: asked }; }, async () => {}, { calls: CALLS })).rejects.toThrow(new RegExp(`no run stood on the page after ${CALLS} calls and ${CALLS} pictures given`));
    expect(asked).toBe(CALLS);
  });

  it('gives the pictures one call and one wait at a time until the run\'s first step, then by the batch with no wait', async () => {
    // A page whose run stands at its first step for some pictures (the level's files are read), then steps
    // once a picture to the step asked for.
    const AT_START = 3;
    const TO_STEP = 7;
    const BATCH = 4;
    let picture = 0;
    let step = 0;
    const counts: number[] = [];
    let waits = 0;
    const give = async (count: number): Promise<Read[]> => {
      counts.push(count);
      const read: Read[] = [];
      for (let i = 0; i < count && step < TO_STEP; i++) {
        picture += 1;
        if (picture > AT_START) step += 1;
        read.push([picture, step, `h${step}`, null]);
      }
      return read;
    };
    const got = await runPictures(give, async () => { waits += 1; }, 0, { batch: BATCH, startBatch: 1, calls: AT_START + 1 });
    expect(got.picturesAtStart).toBe(AT_START);
    expect(waits).toBe(AT_START);
    expect(got.read.map((r: Read) => r[1])).toEqual([...Array.from({ length: AT_START }, () => 0), ...Array.from({ length: TO_STEP }, (_, i) => i + 1)]);
    // One a call at the start and for the first step; then the batch, to the call that gives fewer than it may.
    expect(counts).toEqual([...Array.from({ length: AT_START + 1 }, () => 1), BATCH, BATCH]);
  });

  it('ends at once where the run already stands at the step asked for, and with a line of its own where it never steps', async () => {
    expect(await runPictures(async () => [], async () => {}, 0)).toEqual({ read: [], picturesAtStart: 0 });
    const CALLS = 2;
    let picture = 0;
    const never = async (): Promise<Read[]> => { picture += 1; return [[picture, 0, 'h0', null]]; };
    await expect(runPictures(never, async () => {}, 0, { startBatch: 1, calls: CALLS })).rejects.toThrow(new RegExp(`took no step on the page after ${CALLS} calls and ${CALLS} pictures given`));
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
