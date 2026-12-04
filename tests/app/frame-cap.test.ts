// The picture's pace under the setting `frame_cap` (game-plan/GAME-PLAN-settings.md l.42: "Caps the render
// frame rate while the simulation stays fixed at `60` per second"; its choices `30`, `60`, `120`, `unlimited`;
// `60` on a fresh save; game-plan/BALANCE-feel.md l.555). The lead's order of Dec 4, 2026, 4:50 AM MT: "the
// loop draws at most frame_cap pictures a second, unlimited is the display's own rate, the fixed step and its
// accumulator untouched, NO stored or judged ride moved".
// No number of the game is typed here: the caps are the plan's own choices, the step is the rules', and the
// displays are rates of screens that are sold, which are no numbers of the game.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { frameClock, onePicture } from '../../src/app/frame-clock';
import { capOf, framePace } from '../../src/app/frame-pace';
import { choicesOf, createStore } from '../../src/app/store';
import { frameStallPauseS, settingNumber } from '../../src/data/index';
import { stepHz } from '../../src/sim/index';
import { quietField, SEED, windowOf } from './helpers';

/** The time limit of a test here that rides the real loop, in ms (the lead's rule of Dec 4, 2026, 1:22 AM MT). Its own, named. */
const RIDES_LOOP_MS = 240_000;
/** The time limit of a test here that reads the plan's table or a source file, in ms (the same rule). Its own, named. */
const READS_FILE_MS = 60_000;

const SETTING = 'frame_cap';
const MS = 1000;
/** The rates of displays, in frames a second: the common ones, one a hair under and one a hair over a cap (NTSC's and a laptop panel's), and two that are a multiple of no cap. */
const DISPLAYS_HZ = [30, 59.94, 60, 60.06, 75, 90, 120, 144, 165, 240];
/** How long each display is watched, in seconds: long enough that a display a hair off the cap drifts a whole frame. */
const WATCH_S = 20;

const choices = choicesOf(SETTING);
const caps = choices.map(Number).filter(Number.isFinite);
/** How the browser may stamp a frame: as it falls, or to the whole ms (a browser that coarsens its clock). */
const STAMPS: Record<string, (t: number) => number> = { exact: (t) => t, 'whole ms': Math.round };
/** The stamps of a display's frames over the watch, from its first. */
const framesOf = (hz: number, stamp: (t: number) => number): number[] => Array.from({ length: Math.floor(hz * WATCH_S) + 1 }, (_, n) => stamp((n * MS) / hz));
/** The frames the pace draws. */
function drawn(frames: readonly number[], cap: number | null): number[] {
  const pace = framePace();
  return frames.filter((t) => pace.draws(t, cap));
}
/** The most pictures any one second of the watch holds. */
function mostInASecond(times: readonly number[]): number {
  let most = 0, from = 0;
  times.forEach((t, to) => { while (t - times[from]! >= MS) from += 1; most = Math.max(most, to - from + 1); });
  return most;
}

/** A ride of the profile begun on the page, its land not yet answered: nothing stepped (as tests/app/frame-clock.test.ts). */
function begun(): Core {
  const core = createCore({ window: windowOf('wide'), seed: SEED, modules: quietField });
  expect(core.act('menu.title.ride')).toBe('screen');
  return core;
}
const tick = (core: Core): number => core.state()!.clock.tick;
const lost = (core: Core): number => core.replay()!.inputs.filter((i) => i.type === 'focusLost').length;
/** The page's loop over a display's frames (src/app/game.ts, `loop`): a frame the pace leaves out does nothing. The answer: the pictures painted and the times of the first and the last. */
function loop(core: Core, frames: readonly number[], cap: number | null): { painted: number; first: number; last: number } {
  const pace = framePace(), clock = frameClock();
  let painted = 0, first = Number.NaN, last = Number.NaN;
  for (const t of frames) {
    if (!pace.draws(t, cap)) continue;
    onePicture(clock, t, true, { step: (frameS) => core.frame(frameS), idle: () => undefined, paint: () => { painted += 1; }, wait: () => undefined });
    if (Number.isNaN(first)) first = t;
    last = t;
  }
  return { painted, first, last };
}

describe('the setting frame_cap', () => {
  it('its choices are the plan\'s: caps in pictures a second and one choice that is no number; a fresh save holds one of the caps, the data\'s own', () => {
    expect(caps.length).toBeGreaterThan(1);
    expect(choices.filter((c) => !Number.isFinite(Number(c)))).toHaveLength(1);
    const fresh = createStore().setting(SETTING);
    expect(fresh).toBe(settingNumber(SETTING));
    expect(caps).toContain(fresh);
    expect(capOf(fresh)).toBe(fresh);
    for (const cap of caps) expect(capOf(cap)).toBe(cap);
    expect(capOf(choices.find((c) => !Number.isFinite(Number(c)))!)).toBeNull();
  }, READS_FILE_MS);

  it('the loop draws at most frame_cap pictures a second, on every display, however its frames are stamped', () => {
    const table: string[] = [];
    for (const cap of caps) for (const hz of DISPLAYS_HZ) for (const [how, stamp] of Object.entries(STAMPS)) {
      const frames = framesOf(hz, stamp);
      const times = drawn(frames, cap);
      const line = `cap ${cap} on ${hz} Hz (${how})`;
      // Over the watch: never more than the cap gives (and the first picture), in any one second either.
      expect(times.length, line).toBeLessThanOrEqual(cap * WATCH_S + 1);
      expect(mostInASecond(times), line).toBeLessThanOrEqual(cap + 1);
      // And no fewer than the cap gives where the display can show them: the cap takes away no picture it allows.
      // A display a hair faster than the cap gives up the frames it is faster by; one more is the watch's own end.
      expect(times.length, line).toBeGreaterThanOrEqual(Math.floor(Math.min(hz, cap) * WATCH_S) - 1);
      // A display no faster than the cap draws its every frame.
      if (hz <= cap) expect(times.length, line).toBe(frames.length);
      if (how === 'exact') {
        const gaps = times.slice(1).map((t, n) => Math.round(((t - times[n]!) * hz) / MS));
        table.push(`${line}: ${times.length} pictures of ${frames.length} frames in ${WATCH_S} s; a picture stays ${[...new Set(gaps)].sort((a, b) => a - b).join(' or ')} of the display's frames`);
      }
    }
    console.log(`THE PACE BY CAP AND DISPLAY, MEASURED\n${table.join('\n')}`);
  }, READS_FILE_MS);

  it('the choice that is no number is the display\'s own rate: every frame is drawn', () => {
    for (const hz of DISPLAYS_HZ) for (const stamp of Object.values(STAMPS)) {
      const frames = framesOf(hz, stamp);
      expect(drawn(frames, null)).toEqual(frames);
    }
  }, READS_FILE_MS);

  it('a cap changed in mid-ride begins its own schedule at the next frame, and no frame is drawn twice', () => {
    const pace = framePace();
    const [slow, quick] = [Math.min(...caps), Math.max(...caps)];
    const hz = Math.max(...DISPLAYS_HZ);
    const frames = framesOf(hz, STAMPS.exact!);
    const half = Math.floor(frames.length / 2);
    const first = frames.slice(0, half).filter((t) => pace.draws(t, slow));
    const second = frames.slice(half).filter((t) => pace.draws(t, quick));
    expect(second[0]).toBe(frames[half]);
    expect(first.length).toBeLessThanOrEqual((slow * WATCH_S) / 2 + 1);
    expect(second.length).toBeLessThanOrEqual((quick * WATCH_S) / 2 + 1);
    expect(second.length).toBeGreaterThan(first.length);
  }, READS_FILE_MS);

  it('the simulation stays fixed at its own rate at every cap, on every display: the ticks are the watch\'s, no Pause is laid, and the ride is the ride of as many fixed steps', () => {
    /** The ride of `ticks` fixed steps with nothing held: what the rules give, whatever the pictures. */
    const fixed = begun();
    const before = tick(fixed);
    const hashAt = new Map<number, string | null>();
    const stepS = 1 / stepHz();
    const hashOf = (ticks: number): string | null => {
      while (tick(fixed) - before < ticks) { fixed.frame(stepS); hashAt.set(tick(fixed) - before, fixed.stateHash()); }
      return hashAt.get(ticks) ?? null;
    };
    // The slowest cap's picture is far under the stall length: the plan's stall rule is not met by a cap (BALANCE-feel.md l.412).
    expect(1 / Math.min(...caps)).toBeLessThan(frameStallPauseS());
    for (const cap of [...caps, null]) for (const hz of DISPLAYS_HZ) {
      const core = begun();
      expect(tick(core)).toBe(before);
      const { painted, first, last } = loop(core, framesOf(hz, STAMPS['whole ms']!), cap);
      const line = `cap ${cap ?? 'none'} on ${hz} Hz`;
      // The clock begins at the picture after the land's first (src/app/frame-clock.ts): the ride's time is from there.
      const ran = tick(core) - before;
      expect(painted, line).toBeGreaterThan(stepHz());
      expect(Math.abs(ran - ((last - first) / MS) * stepHz()), line).toBeLessThanOrEqual(1 + stepHz() / Math.min(hz, cap ?? hz));
      expect(lost(core), line).toBe(0);
      expect(core.state()!.run.pause, line).toBeNull();
      expect(core.stateHash(), line).not.toBeNull();
      expect(core.stateHash(), line).toBe(hashOf(ran));
    }
  }, RIDES_LOOP_MS);

  it('the page\'s loop asks the pace before anything of a frame, with the player\'s own setting; the fixed step\'s file is not this rev\'s', () => {
    const source = readFileSync(new URL('../../src/app/game.ts', import.meta.url), 'utf8');
    const body = source.slice(source.indexOf('function loop('), source.indexOf('raf = requestAnimationFrame(loop);', source.indexOf('onePicture(clock, t,')));
    // The frame left out does nothing: the one picture of the loop stands under the pace's answer, and nothing else of a frame stands beside it.
    expect(body).toContain(`if (pace.draws(t, capOf(core.store.setting('${SETTING}')))) onePicture(clock, t,`);
    expect(body.match(/\b(core\.frame|paint|pollPad|steerFromKeys|steerFromTouch|finish)\(/g)?.length).toBe(body.slice(body.indexOf('onePicture(clock, t,')).match(/\b(core\.frame|paint|pollPad|steerFromKeys|steerFromTouch|finish)\(/g)?.length);
    // No clock is read for the pace: the frame's own time is the browser's.
    const paceSource = readFileSync(new URL('../../src/app/frame-pace.ts', import.meta.url), 'utf8');
    expect(paceSource).not.toMatch(/performance\.now|Date\b|setInterval|setTimeout|Math\.random/);
  }, READS_FILE_MS);
});
