// The count of a sitting of the app (src/sound/session.ts), and that the app's core counts with it: the one
// edit of src/app/core.ts (SOUND 3). The core is made as tests/app/core.test.ts makes it.
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { BED_SEEDS } from './ride';
import { firstRideStart, stepHz } from '../../src/sim/index';
import { CUES_OF_TODAY, CUE_IDS, SoundCounter, SoundSession, cuesOf, isLoop, linesFrom } from '../../src/sound/index';
import type { Signal } from '../../src/sound/index';
import { referenceSize, referenceWindow } from '../../src/ui/window-rule';

const ref = referenceSize('computer');
const wide = referenceWindow('wide', { width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt });
const SEED = BED_SEEDS[0]!;
const start = firstRideStart();

/** The one cue a signal fires. */
const cueOf = (signal: Signal): string => {
  const cues = cuesOf(signal);
  expect(cues.length, `${signal.trigger} ${signal.key}`).toBe(1);
  return cues[0]!;
};
const PAUSE = cueOf({ trigger: 'app.pause', key: '' });
const RESUME = cueOf({ trigger: 'app.resume', key: '' });
const RUN_BEGINS = cueOf({ trigger: 'runBegins', key: '' });

describe('the count of a sitting of the app', () => {
  it('a run\'s beginning fires what the riders\' counter fires, and an event before the first run fires nothing', () => {
    const session = new SoundSession();
    expect(session.event({ type: 'freezeEnded' } as never)).toEqual({ end: [], fire: [] });
    expect(session.counts()).toEqual({});
    const counter = new SoundCounter(start);
    expect(session.runBegins(start).fire).toEqual(counter.begin());
    expect(session.counts()).toEqual(counter.counts());
    expect(session.loops()).toEqual(counter.loops());
    expect(session.counts()[RUN_BEGINS]).toBe(1);
  });

  it('counts run after run, and the app\'s moves by their short names', () => {
    const session = new SoundSession();
    const once = new SoundCounter(start);
    once.begin();
    session.runBegins(start);
    session.app('pause');
    session.app('resume');
    session.runBegins(start);
    const counts = session.counts();
    for (const [cue, count] of Object.entries(once.counts())) expect(counts[cue], cue).toBe(count + count);
    expect(counts[PAUSE]).toBe(1);
    expect(counts[RESUME]).toBe(1);
  });

  it('a loop of the menus ends when a run begins, and every line the app must send is a move it can name', () => {
    const session = new SoundSession();
    const screens = linesFrom('app').filter((line) => line.trigger === 'app.screen' && line.fires.some(isLoop));
    expect(screens.length).toBeGreaterThan(0);
    const first = screens[0]!;
    session.app('screen', first.key);
    const menus = session.loops();
    expect(menus.length).toBeGreaterThan(0);
    for (const cue of menus) expect(first.fires).toContain(cue);
    session.runBegins(start);
    for (const cue of menus) expect(session.loops(), cue).not.toContain(cue);
    for (const cue of session.loops()) expect(isLoop(cue)).toBe(true);
    // Every line of the app, sent by its short name, is counted: no line is out of reach of app().
    const all = new SoundSession();
    for (const line of linesFrom('app')) {
      const fired = all.app(line.trigger.slice('app.'.length) as never, line.key).fire;
      for (const cue of line.fires) expect(fired, `${line.trigger} ${line.key}`).toContain(cue);
    }
  });
});

describe('the app\'s core counts with the sound\'s session', () => {
  it('a run begun, paused and resumed in the core counts the run\'s beginning, the pause and the resume', () => {
    const core = createCore({ window: wide, seed: SEED });
    expect(core.soundCounts()).toEqual({});
    core.startRun(start, SEED, 'computer');
    const counter = new SoundCounter(start);
    counter.begin();
    expect(core.soundCounts()).toEqual(counter.counts());
    const second = stepHz();
    for (let i = 0; i < second; i++) core.step();
    expect(core.act('pause')).not.toBe('none');
    core.step();
    expect(core.soundCounts()[PAUSE]).toBe(1);
    expect(core.act('run.pause.resume')).not.toBe('none');
    core.step();
    expect(core.soundCounts()[RESUME]).toBe(1);
    const today = new Set(CUES_OF_TODAY);
    const ids = new Set(CUE_IDS);
    for (const cue of Object.keys(core.soundCounts())) {
      expect(ids.has(cue), cue).toBe(true);
      // A cue the core counts is a cue of today's rules or one the app itself sends.
      expect(today.has(cue) || cue === PAUSE || cue === RESUME, cue).toBe(true);
    }
  });
});
