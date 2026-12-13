// The mapper's row O308 (kit/07-QUALITY-BAR.md M4; kit/09-QA-GAUNTLET.md H8, "so every film frame can be drawn
// again"): a stored ride's picture at a step, drawn twice in two browsers launched afresh, and the two files
// compared byte for byte (`node tools/determinism.mjs --stills-only`). Here the leg's own reading, with no
// browser: which step of a ride is drawn, in which window, and what two pictures prove.
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPLAY_DIR, committedReplays, readReplay } from '../../tools/lib/replay-run.mjs';
import { configWindows, rideWindow, twicePlaces, twiceVerdict, twiceWords } from '../../tools/lib/views-read.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests read carried files (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for such a
 * test, none on the runner's own limit).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

const ROOT = join(import.meta.dirname, '../..');
const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as object;
const windows = configWindows(cfg) as Record<string, { width: number; height: number }>;
const names = Object.keys(windows);

/** A made-up ride with checkpoints at these steps (the steps are this test's own, no number of the game). */
const rideAt = (steps: number[], view: { w: number; h: number } | null = null) => ({ start: { view }, inputs: [], steps: steps.at(-1) ?? 0, checkpoints: steps.map((gateTick) => ({ gateTick, tick: gateTick, why: 'made', hash: 'h' })) });

describe('the step of a stored ride that is drawn twice', () => {
  it('is the step of the ride\'s middle checkpoint, with the nearest checkpoint of an earlier step before it: both the file\'s own', () => {
    expect(twicePlaces(rideAt([0, 4, 9, 15, 22]))).toEqual({ at: 9, before: 4 });
    // Two checkpoints of one step (a hand opens where another closed): the earlier STEP is taken, not the earlier row.
    expect(twicePlaces(rideAt([0, 4, 9, 9, 22]))).toEqual({ at: 9, before: 4 });
    expect(twicePlaces(rideAt([0, 7]))).toEqual({ at: 7, before: 0 });
  });

  it('is the step the command names, where it names one: a whole step of the ride, with the nearest checkpoint of an earlier step before it', () => {
    const ride = rideAt([0, 4, 9, 15, 22]);
    expect(twicePlaces(ride, 12)).toEqual({ at: 12, before: 9 });
    expect(twicePlaces(ride, 15)).toEqual({ at: 15, before: 9 });
    expect(twicePlaces(ride, ride.steps)).toEqual({ at: ride.steps, before: 15 });
    expect(() => twicePlaces(ride, ride.steps + 1)).toThrow(/is no whole step of the ride/);
    expect(() => twicePlaces(ride, 4.5)).toThrow(/is no whole step of the ride/);
    expect(() => twicePlaces(ride, 0)).toThrow(/no checkpoint of an earlier step than the one asked/);
  });

  it('is refused by name where the file holds no two steps to tell a picture from another', () => {
    expect(() => twicePlaces(rideAt([]))).toThrow(/holds no checkpoint/);
    expect(() => twicePlaces(rideAt([5]))).toThrow(/no checkpoint of an earlier step/);
    expect(() => twicePlaces(rideAt([5, 5, 5]))).toThrow(/no checkpoint of an earlier step/);
    expect(() => twicePlaces({ start: {}, inputs: [], steps: 0 })).toThrow(/holds no checkpoint/);
  });

  it('is found in every committed ride of the stored rides\' folder', () => {
    const files = committedReplays([REPLAY_DIR]) as string[];
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const { replay } = readReplay(file) as { replay: { steps: number; checkpoints: { gateTick: number }[] } };
      const { at, before } = twicePlaces(replay) as { at: number; before: number };
      expect(before, file).toBeLessThan(at);
      expect(at, file).toBeLessThanOrEqual(replay.steps);
      expect(replay.checkpoints.map((c) => c.gateTick), file).toEqual(expect.arrayContaining([at, before]));
    }
  });
});

describe('the window a stored ride is drawn in', () => {
  it('is the one window of the config with the shape the ride was recorded in', () => {
    for (const name of names) expect(rideWindow(rideAt([0, 1], { w: windows[name]!.width, h: windows[name]!.height }), windows)).toBe(name);
  });

  it('is refused by name where no window has the ride\'s shape, or the ride names no view', () => {
    const [first] = names as [string];
    const { width, height } = windows[first]!;
    // A shape between no two windows: a strip far longer than any window of the config.
    const long = names.reduce((most, n) => Math.max(most, windows[n]!.width / windows[n]!.height), 0) * (width + height);
    expect(() => rideWindow(rideAt([0, 1], { w: long, h: 1 }), windows)).toThrow(/no window of the config has the shape/);
    expect(() => rideWindow(rideAt([0, 1], null), windows)).toThrow(/no window of the config has the shape/);
  });

  it('is found for every committed ride of the stored rides\' folder', () => {
    for (const file of committedReplays([REPLAY_DIR]) as string[]) expect(names, file).toContain(rideWindow((readReplay(file) as { replay: object }).replay, windows));
  });
});

describe('what two pictures of one step prove', () => {
  const picture = (...bytes: number[]) => Buffer.from(bytes);

  it('passes where the two are equal byte for byte and the picture of the earlier step is another', () => {
    const v = twiceVerdict({ first: picture(1, 2, 3), again: picture(1, 2, 3), before: picture(1, 2, 4) });
    expect(v).toEqual({ equal: true, moves: true, pass: true, firstOther: null });
  });

  it('fails where the two differ, and says the first byte that does', () => {
    const v = twiceVerdict({ first: picture(1, 2, 3), again: picture(1, 9, 3), before: picture(7) });
    expect(v).toMatchObject({ equal: false, pass: false, firstOther: 1 });
    // One a beginning of the other: the first byte the shorter lacks.
    expect(twiceVerdict({ first: picture(1, 2, 3), again: picture(1, 2), before: picture(7) })).toMatchObject({ equal: false, pass: false, firstOther: 2 });
  });

  it('fails where the picture does not move with the step: two equal pictures of a still page prove nothing', () => {
    const v = twiceVerdict({ first: picture(1, 2, 3), again: picture(1, 2, 3), before: picture(1, 2, 3) });
    expect(v).toMatchObject({ equal: true, moves: false, pass: false });
  });

  it('says in one line what was drawn and what was found', () => {
    const base = { file: 'r/a.json', window: 'a window', at: 9, before: 4, bytes: 3, sha256: 'abcdef0123456789' };
    const pass = twiceWords({ ...base, equal: true, moves: true, pass: true, firstOther: null });
    expect(pass).toBe('r/a.json at step 9 in a window: two pictures, each drawn in a browser launched afresh, are equal byte for byte (3 bytes, sha256 abcdef012345); the picture of step 4 is another');
    const differ = twiceWords({ ...base, equal: false, moves: true, pass: false, firstOther: 1 });
    expect(differ).toContain('DIFFER, first at byte 1');
    const still = twiceWords({ ...base, equal: true, moves: false, pass: false, firstOther: null });
    expect(still).toContain('the picture of step 4 is THE SAME: the picture does not move with the step');
  });
});
