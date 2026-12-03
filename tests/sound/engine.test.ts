// The silent engine (game-plan/STORES.md section 4: "Web Audio buffers only, a tap to start, and a gate that
// silences and restores the game's sound round anything that covers the whole screen. ... Proved by: a test
// that covers the screen and uncovers it, with the sound back"; kit/08: no file, no call, ElevenLabs 0).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { musicList, settingNumber, soundCues } from '../../src/data/index';
import { COVER, CUE_IDS, SoundEngine, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';

interface FakeGain extends GainLike { to: unknown[] }
interface FakeSource extends SourceLike { to: unknown[]; started: number }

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
    const source: FakeSource = { buffer: null, to: [], started: 0, connect(to) { this.to.push(to); return to; }, start() { this.started++; } };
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
const aCue = CUE_IDS.find((cue) => !(cue in musicList))!;
const aTrack = Object.keys(musicList)[0]!;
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

describe('the sound\'s folder', () => {
  const folder = join(ROOT, 'src', 'sound');
  const files = readdirSync(folder).filter((name) => name.endsWith('.ts'));
  // A comment may say what the code never does.
  const code = (name: string) => readFileSync(join(folder, name), 'utf8').split('\n').filter((line) => !line.trim().startsWith('//') && !line.trim().startsWith('*') && !line.trim().startsWith('/*')).join('\n');

  it('reads no file, calls no address and names no window', () => {
    for (const name of files) {
      const text = code(name);
      for (const word of ['fetch(', 'XMLHttpRequest', 'http://', 'https://', 'new Audio', 'decodeAudioData', 'window.', 'document.', 'elevenlabs', 'ElevenLabs', 'currentTime']) {
        expect(text.includes(word), `${name}: ${word}`).toBe(false);
      }
    }
  });

  it('holds no sound file', () => {
    expect(readdirSync(folder).filter((name) => /\.(mp3|ogg|wav|m4a|aac|flac|webm)$/i.test(name))).toEqual([]);
  });

  it('counts with nothing of the app or the browser: the count, the signals and the pairing import only the data, the contract and each other', () => {
    for (const name of ['count.ts', 'signals.ts', 'pairing.ts', 'triggers.ts']) {
      const from = [...code(name).matchAll(/from '([^']+)'/g)].map((m) => m[1]!);
      for (const path of from) expect(path.startsWith('./') || path === '../sim/contract/index', `${name}: ${path}`).toBe(true);
    }
  });
});
