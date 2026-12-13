// The parts of tools/views.mjs with no browser in them: a unit's views read by name from the config, what a
// view lacks, the replay it comes from, its second as a step, the pictures of a clip. The files themselves
// are written in the machine's Chromium (`node tools/views.mjs <unit>`), not here.
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import {
  CLIP, SCROLLS, SHAPE_NEAR, clipPictures, configWindows, kindOf, replayFitsWindow, replayMoments, replayOfView, secondOfStep, stepOfSecond,
  unitViews, viewFile, viewLacks, viewsOf,
} from '../../tools/lib/views-read.mjs';
import { pictureRates } from '../../tools/lib/replay-run.mjs';
import { buildData, firstRideStart } from '../../src/sim/index';
import showcase from '../../config/showcase.json';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: none of this folder's files stands on the runner's own limit, which a loaded machine has run a test
 * of seven times over (the lead's rule of Dec 4, 2026, 1:22 AM MT; tests/capture/time-limits.test.ts).
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const data = buildData();
const hz = data.stepHz;
const windows = configWindows() as Record<string, { width: number; height: number }>;
const windowNames = Object.keys(windows);
const [firstWindow, secondWindow] = windowNames as [string, string];
const windowOf = (name: string): { name: string; width: number; height: number } => ({ ...windows[name]!, name });
const level = firstRideStart().level;
type Unit = { views: Record<string, Record<string, unknown> | null> };
const units = showcase.units as unknown as Record<string, Unit>;

/** A replay as far as these parts read one: recorded in a window's shape, a seed of a level. */
function replayIn(window: string, seed: number, more: Record<string, unknown> = {}): { seed: number; start: { level: string; view: { w: number; h: number } }; inputs: unknown[]; steps: number; checkpoints: unknown[]; end: null } {
  const w = windows[window]!;
  return { seed, start: { level, view: { w: w.width / w.height, h: 1 } }, inputs: [], steps: hz, checkpoints: [], end: null, ...more };
}

describe('a unit\'s views, by name from the config', () => {
  it('gives every view the config holds under the unit, the clip a clip and the others stills', () => {
    for (const [id, unit] of Object.entries(units)) {
      const entries = unitViews(id);
      expect(entries.map((e) => e.name), id).toEqual(Object.keys(unit.views));
      expect(entries.filter((e) => e.kind === 'clip').map((e) => e.name), id).toEqual([CLIP]);
      for (const e of entries) expect(e.view, `${id}.${e.name}`).toEqual(unit.views[e.name]);
    }
    expect(kindOf(CLIP)).toBe('clip');
    expect(kindOf('still1')).toBe('still');
    expect(viewFile('still1', 'still')).toBe('still1.png');
    expect(viewFile(CLIP, 'clip')).toBe(`${CLIP}.mp4`);
  });

  it('refuses a unit the config does not hold, naming the ones it holds', () => {
    expect(() => unitViews('no-such-unit')).toThrow(/There is no unit "no-such-unit".*sample/);
    expect(() => viewsOf(null, 'a file')).toThrow(/a file holds no view/);
    expect(() => viewsOf({}, 'a file')).toThrow(/holds no view/);
  });

  it('says what each view of the config lacks today, and nothing of a view that is whole', () => {
    // The config as it stands: a view lacks exactly the fields the config holds as null (a clip its window too);
    // a still that names a screen needs no seed, level or second (the first screen of `game`, once it is set).
    for (const [id, unit] of Object.entries(units)) {
      for (const entry of unitViews(id)) {
        const lacks = viewLacks(entry, windowNames);
        const view = unit.views[entry.name];
        if (view === null) { expect(lacks, `${id}.${entry.name}`).toEqual(['the whole view (it is null)']); continue; }
        const nulls = Object.keys(view).filter((k) => view[k] === null);
        // A clip of a route (tools/lib/views-read.mjs, CLIP_ROUTES) is of no replay: it needs its seed, the level its route enters and that level's first second, and no replay.
        const ofARoute = entry.kind === 'clip' && typeof view.route === 'string';
        const ofARun = typeof view.screen === 'string' && entry.kind === 'still' ? [] : ['seed', 'level', 'second'];
        expect(lacks, `${id}.${entry.name}`).toEqual(['window', ...ofARun, 'lengthSeconds', ...(ofARoute ? [] : ['replay'])].filter((k) => nulls.includes(k)));
      }
    }
    const still = { window: firstWindow, shows: 'x', seed: 0, level, second: 1.5 };
    expect(viewLacks({ name: 'still1', kind: 'still', view: still }, windowNames)).toEqual([]);
    expect(viewLacks({ name: CLIP, kind: 'clip', view: still }, windowNames)).toEqual(['lengthSeconds', 'replay']);
    expect(viewLacks({ name: CLIP, kind: 'clip', view: { ...still, lengthSeconds: 2, replay: 'a' } }, windowNames)).toEqual([]);
    expect(viewLacks({ name: CLIP, kind: 'clip', view: { ...still, lengthSeconds: 0, replay: 'a' } }, windowNames)).toEqual(['lengthSeconds']);
    expect(viewLacks({ name: 'still1', kind: 'still', view: { ...still, window: 'no-such-window' } }, windowNames)[0]).toMatch(/a window of the config/);
    expect(viewLacks({ name: 'still1', kind: 'still', view: { ...still, second: -1 } }, windowNames)).toEqual(['second']);
  });

  it('takes a still of a screen by its name in the place of a seed, a level and a second; never a clip', () => {
    const screen = { window: firstWindow, shows: 'a menu', seed: null, level: null, second: null, screen: 'main_menu', moment: 'saved' };
    expect(viewLacks({ name: 'still1', kind: 'still', view: screen }, windowNames)).toEqual([]);
    expect(viewLacks({ name: 'still1', kind: 'still', view: { ...screen, window: null } }, windowNames)).toEqual(['window']);
    expect(viewLacks({ name: CLIP, kind: 'clip', view: screen }, windowNames)).toEqual(['seed', 'level', 'second', 'lengthSeconds', 'replay']);
  });

  it('takes a still of a ride with its list turned, by a word of the list of such words alone; never a screen\'s still or a clip', () => {
    // The lead's row for T53 (Dec 6, 2026, 8:51 AM MT): "the judged list may then hold a scrolled still of a ride's end on both phones".
    const still = { window: firstWindow, shows: 'x', seed: 0, level, second: 1.5 };
    expect(SCROLLS.length).toBeGreaterThan(0);
    for (const word of SCROLLS as string[]) expect(viewLacks({ name: 'still1', kind: 'still', view: { ...still, scroll: word } }, windowNames), word).toEqual([]);
    const other = viewLacks({ name: 'still1', kind: 'still', view: { ...still, scroll: 'no-such-word' } }, windowNames) as string[];
    expect(other).toHaveLength(1);
    for (const word of SCROLLS as string[]) expect(other[0]).toContain(word);
    expect(other[0]).toContain('no-such-word');
    const [word] = SCROLLS as [string];
    const ofScreen = viewLacks({ name: 'still1', kind: 'still', view: { window: firstWindow, shows: 'a menu', screen: 'main_menu', scroll: word } }, windowNames) as string[];
    expect(ofScreen).toEqual([expect.stringMatching(/scroll.*still of a ride/)]);
    const ofClip = viewLacks({ name: CLIP, kind: 'clip', view: { ...still, lengthSeconds: 2, replay: 'a', scroll: word } }, windowNames) as string[];
    expect(ofClip).toEqual([expect.stringMatching(/scroll.*still of a ride/)]);
  });

  it('takes a still some calls of the loop after a ride\'s end, a whole number from none up; never with a turned list, a screen\'s still or a clip', () => {
    // The lead's word for T53 (Dec 6, 2026, 9:45 AM MT): "a view rule for a call of the fall, one judged still a window at the moment the knight is thrown".
    const still = { window: firstWindow, shows: 'x', seed: 0, level, second: 1.5 };
    for (const calls of [0, 1, 7]) expect(viewLacks({ name: 'still1', kind: 'still', view: { ...still, afterEnd: calls } }, windowNames), String(calls)).toEqual([]);
    for (const calls of [-1, 1.5, '3', null]) expect(viewLacks({ name: 'still1', kind: 'still', view: { ...still, afterEnd: calls } }, windowNames), String(calls)).toEqual([expect.stringMatching(/afterEnd.*whole number/)]);
    const [word] = SCROLLS as [string];
    expect(viewLacks({ name: 'still1', kind: 'still', view: { ...still, afterEnd: 1, scroll: word } }, windowNames)).toEqual([expect.stringMatching(/afterEnd.*scroll/)]);
    expect(viewLacks({ name: 'still1', kind: 'still', view: { window: firstWindow, shows: 'a menu', screen: 'main_menu', afterEnd: 1 } }, windowNames)).toEqual([expect.stringMatching(/afterEnd.*still of a ride/)]);
    expect(viewLacks({ name: CLIP, kind: 'clip', view: { ...still, lengthSeconds: 2, replay: 'a', afterEnd: 1 } }, windowNames)).toEqual([expect.stringMatching(/afterEnd.*still of a ride/)]);
  });
});

describe('the replay a view comes from', () => {
  const view = { window: firstWindow, seed: 3, level, second: 1 };
  const entry = { name: 'still1', kind: 'still', view };
  const files = [
    { path: 'replays/a.json', replay: replayIn(firstWindow, 3) },
    { path: 'replays/b.json', replay: replayIn(secondWindow, 3) },
    { path: 'replays/c.json', replay: replayIn(firstWindow, 4) },
  ];

  it('knows a replay by the shape of the window it was recorded in', () => {
    for (const a of windowNames) for (const b of windowNames) expect(replayFitsWindow(replayIn(a, 0), windowOf(b)), `${a} in ${b}`).toBe(a === b);
    const w = windows[firstWindow]!;
    const shape = w.width / w.height;
    expect(replayFitsWindow({ start: { view: { w: shape * (1 + SHAPE_NEAR / 2), h: 1 } } }, windowOf(firstWindow))).toBe(true);
    expect(replayFitsWindow({ start: { view: { w: shape * (1 + SHAPE_NEAR * 2), h: 1 } } }, windowOf(firstWindow))).toBe(false);
    expect(replayFitsWindow({ start: {} }, windowOf(firstWindow))).toBe(false);
  });

  it('finds the one committed replay of the view\'s seed and level recorded in its window', () => {
    expect(replayOfView(entry, null, windowOf(firstWindow), files).path).toBe('replays/a.json');
    expect(replayOfView({ ...entry, view: { ...view, window: secondWindow } }, null, windowOf(secondWindow), files).path).toBe('replays/b.json');
  });

  it('settles nothing by a guess: none found and more than one are faults that name the files', () => {
    expect(() => replayOfView({ ...entry, view: { ...view, seed: 9 } }, null, windowOf(firstWindow), files)).toThrow(/no replay of replays\/ holds seed 9/);
    expect(() => replayOfView({ ...entry, view: { ...view, seed: 4 } }, null, windowOf(secondWindow), files)).toThrow(/replays\/c\.json holds the seed and the level in another window's shape/);
    const twice = [...files, { path: 'replays/d.json', replay: replayIn(firstWindow, 3) }];
    expect(() => replayOfView(entry, null, windowOf(firstWindow), twice)).toThrow(/2 replays.*replays\/a\.json, replays\/d\.json.*must name its replay/);
  });

  it('says so when a named replay is not there', () => {
    expect(() => replayOfView({ ...entry, view: { ...view, replay: 'no-such-replay' } }, null, windowOf(firstWindow), files)).toThrow(/there is no replay file "no-such-replay"/);
    // A still with no replay of its own takes the clip's, when the clip has its seed and level.
    const clip = { name: CLIP, kind: 'clip', view: { ...view, lengthSeconds: 1, replay: 'the-clips-replay' } };
    expect(() => replayOfView(entry, clip, windowOf(firstWindow), files)).toThrow(/there is no replay file "the-clips-replay"/);
    expect(replayOfView(entry, { ...clip, view: { ...clip.view, seed: 8 } }, windowOf(firstWindow), files).path).toBe('replays/a.json');
  });
});

describe('a second of a view on the steps\' clock', () => {
  it('is the data\'s step rate times the second, to the nearest step, and back', () => {
    expect(stepOfSecond(0, hz)).toBe(0);
    expect(stepOfSecond(1, hz)).toBe(hz);
    expect(stepOfSecond(2.5, hz)).toBe(Math.round(2.5 * hz));
    expect(secondOfStep(stepOfSecond(7, hz), hz)).toBe(7);
  });

  it('gives a clip one picture a step at the step rate, each the state as it is', () => {
    const pictures = clipPictures(2, 1, hz, hz);
    expect(pictures.length).toBe(hz);
    expect(pictures[0]).toEqual({ step: 2 * hz, alpha: 1 });
    expect(pictures[pictures.length - 1]).toEqual({ step: 3 * hz - 1, alpha: 1 });
    expect(pictures.every((p, i) => i === 0 || p.step === pictures[i - 1]!.step + 1)).toBe(true);
  });

  it('gives a clip its pictures at every picture rate the plan names: whole steps or between two states, never past the length', () => {
    for (const fps of pictureRates().rates) {
      const pictures = clipPictures(1, 2, fps, hz);
      expect(pictures.length, `${fps}`).toBe(2 * fps);
      expect(pictures[0], `${fps}`).toEqual({ step: hz, alpha: 1 });
      for (const [k, p] of pictures.entries()) {
        expect(p.alpha, `${fps}`).toBeGreaterThan(0);
        expect(p.alpha, `${fps}`).toBeLessThanOrEqual(1);
        // The picture's place in steps is its step less what is left of the last one.
        expect(p.step - 1 + p.alpha, `${fps} picture ${k}`).toBeCloseTo(hz + (k * hz) / fps, 6);
        expect(p.step, `${fps}`).toBeLessThanOrEqual(3 * hz);
      }
    }
    expect(() => clipPictures(0, 1, 0, hz)).toThrow(/above 0/);
    expect(clipPictures(0, 0, hz, hz)).toEqual([]);
  });
});

describe('the moments of a replay a view can be set at', () => {
  it('lists the checkpoints by their reason with their seconds, the ones of plain play counted', () => {
    const replay = replayIn(firstWindow, 0, {
      steps: 4 * hz,
      checkpoints: [
        { gateTick: 0, tick: 0, why: 'rideStart', hash: 'a' },
        { gateTick: hz, tick: hz, why: 'livePlay', hash: 'b' },
        { gateTick: 2 * hz, tick: 2 * hz - 1, why: 'beforeHand', hash: 'c' },
      ],
    });
    const found = replayMoments(replay, hz);
    expect(found.moments).toEqual([
      { why: 'rideStart', step: 0, second: 0, worldTick: 0 },
      { why: 'beforeHand', step: 2 * hz, second: 2, worldTick: 2 * hz - 1 },
    ]);
    expect(found.plainCheckpoints).toBe(1);
    expect(found.lengthSeconds).toBe(4);
    expect(found.end).toBeNull();
  });
});
