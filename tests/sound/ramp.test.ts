// A loop ends by a ramp, not by a cut (game-plan/SOUND.md l.167: "a tell sound whose attack is cleared fades out in
// about 80 ms and is not cut"; l.1543, R025: "the sounds of the Moments skipped fade out in about 80 ms and are not
// cut"; kit addendum 030, rule 8, of a count that a Skip cuts).
// HIS RULING (the lead's mail of Dec 5, 2026, 2:30 PM MT): "A loop ends by a ramp: YES, for T50 (your SOUND 36), red
// first, the ramps length a setting read by name."
//
// The length is handed to the engine in its budget (src/sound/engine.ts, SoundBudget.rampS). Every length here is a
// made one of this file, not the plan's: the plan's own is read by name where the data has its row.
import { describe, expect, it, vi } from 'vitest';
import { musicList } from '../../src/data/index';
import { CUE_IDS, CUT_CUES, LOOP_CUES, SoundEngine, isLoop, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, SourceLike } from '../../src/sound/index';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

/** A made length of a ramp, in seconds: any time over nothing. */
const RAMP_S = 0.5;
/** A made reading of the audio context's own time, in seconds: any time. */
const NOW_S = 12;
/** A later one. */
const LATER_S = 40;
const SILENT = 0;
const FULL = 1;

/** What a test's gain was told: a value set at a time, a ramp to a value that ends at a time. */
interface Told { how: 'set' | 'ramp'; value: number; at: number }
interface FakeGain extends GainLike { to: unknown[]; told: Told[] }
interface FakeSource extends SourceLike { to: unknown[]; started: number; stops: (number | undefined)[] }

/** A stand-in for the browser's audio context, with a time of its own that a test sets. */
class FakeContext implements ContextLike {
  state = 'running';
  currentTime = NOW_S;
  readonly destination = { name: 'destination' };
  readonly gains: FakeGain[] = [];
  readonly sources: FakeSource[] = [];
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): FakeGain {
    const told: Told[] = [];
    const gain: FakeGain = {
      gain: {
        value: FULL,
        setValueAtTime(value: number, at: number) { told.push({ how: 'set', value, at }); },
        linearRampToValueAtTime(value: number, at: number) { told.push({ how: 'ramp', value, at }); },
      },
      to: [], told,
      connect(to) { this.to.push(to); return to; },
    };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = {
      buffer: null, loop: false, to: [], started: 0, stops: [],
      connect(to) { this.to.push(to); return to; }, start() { this.started++; }, stop(at?: number) { this.stops.push(at); },
    };
    this.sources.push(source);
    return source;
  }
}

/** The three volumes the engine makes at its tap: the master, the effects, the music. */
const BUSES = 3;
const BUFFER = { name: 'a decoded buffer of a test' };
const aLoop = LOOP_CUES.find((cue) => !(cue in musicList))!;
const aTrackLoop = LOOP_CUES.find((cue) => cue in musicList);
const aCut = CUT_CUES.find((cue) => !isLoop(cue))!;
const aCue = CUE_IDS.find((cue) => !(cue in musicList) && !isLoop(cue) && !CUT_CUES.includes(cue))!;

function engine(rampS?: number) {
  const context = new FakeContext();
  const sound = new SoundEngine(() => context, planLevels(), rampS === undefined ? {} : { rampS });
  sound.tap();
  return { sound, context };
}

describe('a loop ends by a ramp', () => {
  it('the list has a loop of the effects, a cue played once and a cue a moment cuts short', () => {
    expect(isLoop(aLoop)).toBe(true);
    expect(isLoop(aCue)).toBe(false);
    expect(isLoop(aCut)).toBe(false);
  });

  it('with a ramp handed, the voice of a loop sounds through a volume of its own, at full', () => {
    const { sound, context } = engine(RAMP_S);
    sound.hold(aLoop, BUFFER);
    expect(sound.fire(aLoop)).toBe(true);
    expect(context.sources.length).toBe(1);
    expect(context.gains.length).toBe(BUSES + 1);
    const own = context.gains[BUSES]!;
    expect(context.sources[0]!.to).toEqual([own]);
    expect(own.to).toEqual([context.gains[1]]);
    expect(own.gain.value).toBe(FULL);
    expect(own.told).toEqual([]);
  });

  it('its end is no stop at once: its volume runs from where it stands to nothing over the ramp, and the voice stops at the ramp\'s end', () => {
    const { sound, context } = engine(RAMP_S);
    sound.hold(aLoop, BUFFER);
    sound.fire(aLoop);
    sound.stop(aLoop);
    const own = context.gains[BUSES]!;
    expect(own.told).toEqual([
      { how: 'set', value: FULL, at: NOW_S },
      { how: 'ramp', value: SILENT, at: NOW_S + RAMP_S },
    ]);
    expect(context.sources[0]!.stops).toEqual([NOW_S + RAMP_S]);
    expect(sound.sounding(aLoop)).toBe(false);
  });

  it('the ramp is read from the time the end comes, not from the time the loop began', () => {
    const { sound, context } = engine(RAMP_S);
    sound.hold(aLoop, BUFFER);
    sound.fire(aLoop);
    context.currentTime = LATER_S;
    sound.stop(aLoop);
    expect(context.gains[BUSES]!.told.at(-1)).toEqual({ how: 'ramp', value: SILENT, at: LATER_S + RAMP_S });
    expect(context.sources[0]!.stops).toEqual([LATER_S + RAMP_S]);
  });

  it('a loop asked for again while its old voice fades gets a new voice at full, and the old one fades on', () => {
    const { sound, context } = engine(RAMP_S);
    sound.hold(aLoop, BUFFER);
    sound.fire(aLoop);
    sound.stop(aLoop);
    expect(sound.fire(aLoop)).toBe(true);
    expect(context.sources.length).toBe(2);
    expect(context.sources[0]!.stops).toEqual([NOW_S + RAMP_S]);
    expect(context.sources[1]!.stops).toEqual([]);
    expect(context.gains[BUSES + 1]!.gain.value).toBe(FULL);
    expect(context.gains[BUSES + 1]!.told).toEqual([]);
    expect(sound.sounding(aLoop)).toBe(true);
  });

  it('the moves of a moment end a loop the same way', () => {
    const { sound, context } = engine(RAMP_S);
    sound.hold(aLoop, BUFFER);
    sound.fire(aLoop);
    sound.hear({ end: [aLoop], fire: [] });
    expect(context.sources[0]!.stops).toEqual([NOW_S + RAMP_S]);
  });

  it('a loop of the music ends by the same ramp, through the music\'s volume', () => {
    if (aTrackLoop === undefined) return;
    const { sound, context } = engine(RAMP_S);
    sound.hold(aTrackLoop, BUFFER);
    sound.fire(aTrackLoop);
    expect(context.gains[BUSES]!.to).toEqual([context.gains[2]]);
    sound.stop(aTrackLoop);
    expect(context.sources[0]!.stops).toEqual([NOW_S + RAMP_S]);
  });

  it('an end of a loop that does not sound ramps nothing', () => {
    const { sound, context } = engine(RAMP_S);
    sound.hold(aLoop, BUFFER);
    sound.stop(aLoop);
    expect(context.sources.length).toBe(0);
    expect(context.gains.length).toBe(BUSES);
  });

  it('with no ramp handed a loop ends at once, as it did, and has no volume of its own', () => {
    const { sound, context } = engine();
    sound.hold(aLoop, BUFFER);
    sound.fire(aLoop);
    expect(context.gains.length).toBe(BUSES);
    expect(context.sources[0]!.to).toEqual([context.gains[1]]);
    sound.stop(aLoop);
    expect(context.sources[0]!.stops).toEqual([undefined]);
  });

  it('a browser whose volume knows no ramp, or whose context tells no time, ends the loop at once and does not stop the game', () => {
    for (const lack of ['ramp', 'time'] as const) {
      const context = new FakeContext();
      if (lack === 'time') Object.defineProperty(context, 'currentTime', { value: undefined });
      else {
        const make = context.createGain.bind(context);
        context.createGain = () => {
          const gain = make();
          gain.gain = { value: FULL };
          return gain;
        };
      }
      const sound = new SoundEngine(() => context, planLevels(), { rampS: RAMP_S });
      sound.tap();
      sound.hold(aLoop, BUFFER);
      sound.fire(aLoop);
      expect(() => sound.stop(aLoop)).not.toThrow();
      expect(context.sources[0]!.stops, lack).toEqual([undefined]);
    }
  });
});

describe('a cue played once keeps its own end', () => {
  it('it has no volume of its own, and a moment that cuts it short stops it at once (cues.tsv, B302: "stopped at once")', () => {
    const { sound, context } = engine(RAMP_S);
    sound.hold(aCue, BUFFER);
    sound.hold(aCut, BUFFER);
    sound.fire(aCue);
    sound.fire(aCut);
    expect(context.gains.length).toBe(BUSES);
    expect(context.sources.map((source) => source.to)).toEqual([[context.gains[1]], [context.gains[1]]]);
    sound.cut(aCut);
    expect(context.sources[1]!.stops).toEqual([undefined]);
    expect(context.sources[0]!.stops).toEqual([]);
  });
});
