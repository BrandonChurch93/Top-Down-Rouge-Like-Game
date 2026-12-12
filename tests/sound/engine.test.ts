// The silent engine (game-plan/STORES.md section 4: "Web Audio buffers only, a tap to start, and a gate that
// silences and restores the game's sound round anything that covers the whole screen. ... Proved by: a test
// that covers the screen and uncovers it, with the sound back"; kit/08: no file, no call, ElevenLabs 0).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { musicList, settingNumber, soundCues } from '../../src/data/index';
import { COVER, CUE_IDS, LOOP_CUES, SoundCounter, SoundEngine, isLoop, pairing, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, SourceLike } from '../../src/sound/index';
import { madeFor } from './events';
import { ROOT } from './gen/pairing-gen';
import type { SimEvent } from '../../src/sim/index';
import { start } from './ride';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const AT = { x: 0, y: 0 };
const TICK = 0;

interface FakeGain extends GainLike { to: unknown[] }
interface FakeSource extends SourceLike { to: unknown[]; started: number; stopped: number }

/** A stand-in for the browser's audio context: it keeps what was made and what was joined to what. */
class FakeContext implements ContextLike {
  state = 'suspended';
  readonly destination = { name: 'destination' };
  readonly gains: FakeGain[] = [];
  readonly sources: FakeSource[] = [];
  resumes = 0;
  resume(): Promise<void> {
    this.resumes++;
    this.state = 'running';
    return Promise.resolve();
  }
  createGain(): FakeGain {
    const gain: FakeGain = { gain: { value: Number.NaN }, to: [], connect(to) { this.to.push(to); return to; } };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = {
      buffer: null, loop: false, to: [], started: 0, stopped: 0,
      connect(to) { this.to.push(to); return to; }, start() { this.started++; }, stop() { this.stopped++; },
    };
    this.sources.push(source);
    return source;
  }
}

function engine() {
  const made: FakeContext[] = [];
  const sound = new SoundEngine(() => {
    const context = new FakeContext();
    made.push(context);
    return context;
  });
  return { sound, made };
}

const PERCENT = 100;
const master = settingNumber('audio_master_pct') / PERCENT;
/**
 * One take: a row that has no other, which the plan leaves as it is (game-plan/SOUND.md l.137). A row of more takes
 * sounds through a volume of its own (l.136; tests/sound/vary.test.ts). A count, not a number of the game.
 */
const ONE_TAKE = 1;
const aCue = CUE_IDS.find((cue) => !(cue in musicList) && !isLoop(cue) && soundCues[cue as keyof typeof soundCues]['takes'] === ONE_TAKE)!;
/** A loop the rules ask for at every body that walks in: the horde. */
const aLoop = LOOP_CUES.find((cue) => pairing[cue]!.some((pair) => pair.trigger === 'enemySpawned.form'))!;
/** How often a test asks for a loop that sounds: any number over one. */
const MANY = 1000;
const aTrack = Object.keys(musicList).find((cue) => !isLoop(cue))!;
const BUFFER = { name: 'a decoded buffer of a test' };

describe('the sound engine', () => {
  it('makes no audio context before the tap, one at the first tap, and no second one after', () => {
    const { sound, made } = engine();
    expect(sound.started).toBe(false);
    expect(sound.fire(aCue)).toBe(false);
    expect(made.length).toBe(0);
    sound.tap();
    expect(sound.started).toBe(true);
    expect(made.length).toBe(1);
    expect(made[0]!.resumes).toBe(1);
    sound.tap();
    expect(made.length).toBe(1);
    expect(made[0]!.resumes).toBe(1);
  });

  it('opens at the volumes of the plan, joined to the output through the master', () => {
    const { sound, made } = engine();
    sound.tap();
    const [masterGain, sfx, music] = made[0]!.gains;
    expect(sound.level).toBe(master);
    expect(masterGain!.gain.value).toBe(planLevels().masterPct / PERCENT);
    expect(sfx!.gain.value).toBe(settingNumber('audio_sfx_pct') / PERCENT);
    expect(music!.gain.value).toBe(settingNumber('audio_music_pct') / PERCENT);
    expect(masterGain!.to).toEqual([made[0]!.destination]);
    expect(sfx!.to).toEqual([masterGain]);
    expect(music!.to).toEqual([masterGain]);
  });

  it('M12.9: covers the screen and uncovers it, with the sound back', () => {
    const { sound, made } = engine();
    sound.tap();
    sound.hold(aCue, BUFFER);
    expect(sound.fire(aCue)).toBe(true);
    sound.cover();
    expect(sound.covered).toBe(true);
    expect(sound.level).toBe(0);
    expect(sound.fire(aCue)).toBe(false);
    // What covered the screen put the context to sleep, as an ad may.
    made[0]!.state = 'suspended';
    sound.uncover();
    expect(sound.covered).toBe(false);
    expect(sound.level).toBe(master);
    expect(made[0]!.state).toBe('running');
    expect(sound.fire(aCue)).toBe(true);
    expect(made[0]!.sources.length).toBe(2);
  });

  it('stays silent until every cover is off, and a cover laid before the tap holds at the tap', () => {
    const { sound } = engine();
    sound.cover(COVER.background);
    sound.tap();
    expect(sound.level).toBe(0);
    sound.cover(COVER.fullScreen);
    sound.uncover(COVER.background);
    expect(sound.level).toBe(0);
    sound.uncover(COVER.fullScreen);
    expect(sound.level).toBe(master);
    sound.uncover(COVER.fullScreen);
    expect(sound.level).toBe(master);
  });

  it('keeps a volume the player moved through a cover', () => {
    const { sound } = engine();
    sound.tap();
    const half = { ...planLevels(), masterPct: planLevels().masterPct / 2 };
    sound.cover();
    sound.setLevels(half);
    expect(sound.level).toBe(0);
    sound.uncover();
    expect(sound.level).toBe(half.masterPct / PERCENT);
  });

  it('holds no buffer today: every cue of the sound list fires and nothing sounds', () => {
    const { sound, made } = engine();
    sound.tap();
    for (const cue of Object.keys(soundCues)) {
      expect(sound.has(cue)).toBe(false);
      expect(sound.fire(cue)).toBe(false);
    }
    expect(made[0]!.sources.length).toBe(0);
  });

  it('plays a held buffer once for a firing, a track through the music volume and a cue through the effects', () => {
    const { sound, made } = engine();
    sound.tap();
    sound.hold(aCue, BUFFER);
    sound.hold(aTrack, BUFFER);
    sound.fire(aCue);
    sound.fire(aTrack);
    const [, sfx, music] = made[0]!.gains;
    const [cue, track] = made[0]!.sources;
    expect(cue!.buffer).toBe(BUFFER);
    expect(cue!.started).toBe(1);
    expect(cue!.to).toEqual([sfx]);
    expect(track!.to).toEqual([music]);
  });

  it('a browser that refuses to wake the sound does not stop the game', async () => {
    const context = new FakeContext();
    context.resume = () => Promise.reject(new Error('no touch yet'));
    const sound = new SoundEngine(() => context);
    expect(() => sound.tap()).not.toThrow();
    await Promise.resolve();
    expect(sound.started).toBe(true);
  });
});

describe('a loop that already sounds', () => {
  it('the data says which cues loop, the horde among them, and a cue played once is none', () => {
    expect(LOOP_CUES.length).toBeGreaterThan(0);
    for (const cue of LOOP_CUES) expect(soundCues[cue as keyof typeof soundCues]['loop']).toBe('loop');
    expect(isLoop(aLoop)).toBe(true);
    expect(isLoop(aCue)).toBe(false);
    expect(Object.keys(soundCues).filter((cue) => !isLoop(cue)).length + LOOP_CUES.length).toBe(Object.keys(soundCues).length);
  });

  it('is held, not started again: a thousand firings make one voice in the graph, and it loops', () => {
    const { sound, made } = engine();
    sound.tap();
    sound.hold(aLoop, BUFFER);
    expect(sound.fire(aLoop)).toBe(true);
    for (let n = 0; n < MANY; n++) expect(sound.fire(aLoop)).toBe(false);
    const sources = made[0]!.sources;
    expect(sources.length).toBe(1);
    expect(sources[0]!.loop).toBe(true);
    expect(sources[0]!.started).toBe(1);
    expect(sources[0]!.stopped).toBe(0);
    // The loop sounds through a volume of its own, which its ramp runs down (tests/sound/ramp.test.ts), into the effects'.
    const own = made[0]!.gains.at(-1)!;
    expect(made[0]!.gains.indexOf(own)).toBeGreaterThan(1);
    expect(sources[0]!.to.length).toBe(1);
    expect(sources[0]!.to[0]).toBe(own);
    expect(own.to.length).toBe(1);
    expect(own.to[0]).toBe(made[0]!.gains[1]);
    expect(sound.sounding(aLoop)).toBe(true);
  });

  it('the rules ask for the horde at every regular that walks in: the count is every asking, the graph holds one voice', () => {
    const { sound, made } = engine();
    sound.tap();
    sound.hold(aLoop, BUFFER);
    const counter = new SoundCounter(start);
    const walksIn = madeFor('enemySpawned.form', pairing[aLoop]![0]!.key, start)!.events;
    for (let n = 0; n < MANY; n++) for (const event of walksIn) for (const cue of counter.event(event)) sound.fire(cue);
    expect(counter.counts()[aLoop]).toBe(MANY * walksIn.length);
    expect(made[0]!.sources.filter((source) => source.loop).length).toBe(1);
  });

  it('ends with the last regular: the moves of the events stop its voice in the graph, and the next regular starts one more', () => {
    const { sound, made } = engine();
    sound.tap();
    sound.hold(aLoop, BUFFER);
    const counter = new SoundCounter(start);
    const form = pairing[aLoop]![0]!.key as 'regular';
    const comes = (id: number): SimEvent => ({ type: 'enemySpawned', id, body: 'a body of a test', form, pos: AT, tick: TICK });
    const goes = (id: number): SimEvent => ({ type: 'enemyKilled', id, body: 'a body of a test', form, weapon: null, credit: true, pos: AT, tick: TICK });
    const loops = () => made[0]!.sources.filter((source) => source.loop);
    for (const event of [comes(0), comes(1), goes(0)]) sound.hear(counter.eventMoves(event));
    expect(loops().map((source) => source.stopped)).toEqual([0]);
    expect(sound.sounding(aLoop)).toBe(true);
    sound.hear(counter.eventMoves(goes(1)));
    expect(loops().map((source) => source.stopped)).toEqual([1]);
    expect(sound.sounding(aLoop)).toBe(false);
    sound.hear(counter.eventMoves(comes(0)));
    expect(loops().map((source) => source.stopped)).toEqual([1, 0]);
    expect(sound.sounding(aLoop)).toBe(true);
  });

  it('a cue played once has a voice for each firing', () => {
    const { sound, made } = engine();
    sound.tap();
    sound.hold(aCue, BUFFER);
    sound.fire(aCue);
    sound.fire(aCue);
    expect(made[0]!.sources.length).toBe(2);
    expect(made[0]!.sources.every((source) => !source.loop)).toBe(true);
  });

  it('stops when it ends, and a firing after that starts it once more', () => {
    const { sound, made } = engine();
    sound.tap();
    sound.hold(aLoop, BUFFER);
    sound.fire(aLoop);
    sound.stop(aLoop);
    expect(made[0]!.sources[0]!.stopped).toBe(1);
    expect(sound.sounding(aLoop)).toBe(false);
    sound.stop(aLoop);
    expect(made[0]!.sources[0]!.stopped).toBe(1);
    expect(sound.fire(aLoop)).toBe(true);
    sound.fire(aLoop);
    expect(made[0]!.sources.length).toBe(2);
  });

  it('asked for before the tap, or before it has a buffer, gets its one voice when it can sound', () => {
    const { sound, made } = engine();
    sound.hold(aLoop, BUFFER);
    for (let n = 0; n < MANY; n++) expect(sound.fire(aLoop)).toBe(false);
    expect(made.length).toBe(0);
    sound.tap();
    expect(made[0]!.sources.length).toBe(1);
    const later = LOOP_CUES.find((cue) => cue !== aLoop)!;
    sound.fire(later);
    expect(made[0]!.sources.length).toBe(1);
    sound.hold(later, BUFFER);
    sound.fire(later);
    expect(made[0]!.sources.length).toBe(2);
    expect(sound.sounding(later)).toBe(true);
  });

  it('ended before it could sound, it never starts', () => {
    const { sound, made } = engine();
    sound.fire(aLoop);
    sound.stop(aLoop);
    sound.hold(aLoop, BUFFER);
    sound.tap();
    expect(made[0]!.sources.length).toBe(0);
  });

  it('runs on unheard under a cover and is back with the sound, with no second voice', () => {
    const { sound, made } = engine();
    sound.tap();
    sound.hold(aLoop, BUFFER);
    sound.cover();
    sound.fire(aLoop);
    expect(sound.level).toBe(0);
    expect(made[0]!.sources.length).toBe(1);
    sound.fire(aLoop);
    sound.uncover();
    sound.fire(aLoop);
    expect(sound.level).toBe(master);
    expect(made[0]!.sources.length).toBe(1);
    expect(made[0]!.sources[0]!.stopped).toBe(0);
  });
});

describe('the sound\'s folder', () => {
  const folder = join(ROOT, 'src', 'sound');
  const files = readdirSync(folder).filter((name) => name.endsWith('.ts'));
  // A comment may say what the code never does.
  const code = (name: string) => readFileSync(join(folder, name), 'utf8').split('\n').filter((line) => !line.trim().startsWith('//') && !line.trim().startsWith('*') && !line.trim().startsWith('/*')).join('\n');

  it('reads no file, calls no address and names no window', () => {
    for (const name of files) {
      const text = code(name);
      for (const word of ['fetch(', 'XMLHttpRequest', 'http://', 'https://', 'new Audio', 'decodeAudioData', 'window.', 'document.', 'elevenlabs', 'ElevenLabs']) {
        expect(text.includes(word), `${name}: ${word}`).toBe(false);
      }
    }
  });

  // Until SOUND 36 the word of the audio context's time stood in the list above: the engine read no time at all.
  // HIS RULING (the lead's mail of Dec 5, 2026, 2:30 PM MT: "A loop ends by a ramp: YES"): a ramp ends at a time,
  // and the one time the engine may read is the audio context's own (tests/sound/ramp.test.ts).
  it('reads the audio context\'s own time in one place, the end of a ramp, and no other file of the sound names it', () => {
    const TIME = 'currentTime';
    for (const name of files) {
      const lines = code(name).split('\n').filter((line) => line.includes(TIME));
      if (name !== 'engine.ts') expect(lines, name).toEqual([]);
      else {
        // The face of the context names it; one line reads it.
        const reads = lines.filter((line) => line.includes(`.${TIME}`));
        expect(reads.length, lines.join('\n')).toBe(1);
        expect(lines.length - reads.length, lines.join('\n')).toBe(1);
      }
    }
  });

  it('holds no sound file', () => {
    expect(readdirSync(folder).filter((name) => /\.(mp3|ogg|wav|m4a|aac|flac|webm)$/i.test(name))).toEqual([]);
  });

  it('counts with nothing of the app or the browser: the count, the signals and the pairing import only the data, the contract and each other', () => {
    for (const name of ['count.ts', 'signals.ts', 'pairing.ts', 'elite.ts', 'low.ts', 'triggers.ts', 'ends.ts', 'match.ts', 'loops.ts', 'lines.ts']) {
      const from = [...code(name).matchAll(/from '([^']+)'/g)].map((m) => m[1]!);
      for (const path of from) expect(path.startsWith('./') || path === '../sim/contract/index' || path === '../data/index', `${name}: ${path}`).toBe(true);
    }
  });
});
