// THE APP MAKES THE SOUND ENGINE (work/OWED.md O73: "the app does not make the engine (no tap, no cover,
// `audio_mute_background` not read)"): src/app/sound-door.ts over a stand-in for the browser's audio context.
// Nothing sounds: the engine holds no buffer (kit/08: "silent until a file exists"), and no number of the game
// is typed: the volumes and the flag are the data's own settings, set here to values of their own rows.
import { describe, expect, it, vi } from 'vitest';
import { LEVEL_SETTINGS, MUTE_BACKGROUND, HeardSession, createSoundDoor } from '../../src/app/sound-door';
import { firstRideStart } from '../../src/sim/contract/index';
import type { SimEvent } from '../../src/sim/contract/index';
import type { ContextLike, GainLike, SourceLike } from '../../src/sound/engine';
import type { Moves } from '../../src/sound/count';
import { SoundSession } from '../../src/sound/session';
import type { AppMove } from '../../src/sound/session';
import { linesFrom } from '../../src/sound/index';
import { flagWords, settingRow, settingRows } from '../../src/ui/settings-rows';
import type { RangeRow } from '../../src/ui/settings-rows';

/** The limit of a test of this file: it reads the carried data (the lead's ruling: at least 60,000 ms, a named number of its own). */
const READS_FILES_MS = 60_000;
vi.setConfig({ testTimeout: READS_FILES_MS });
/** A hundred per cent: a unit, not a number of the game. */
const PERCENT = 100;
/** Where every clock starts: a count, not a number of the game. */
const FIRST_TICK = 0;

/** A stand-in for the browser's audio context: it keeps the volumes made, in the order the engine makes them. */
class FakeContext implements ContextLike {
  state = 'suspended';
  readonly destination = { name: 'destination' };
  readonly gains: GainLike[] = [];
  resumes = 0;
  resume(): Promise<void> {
    this.resumes++;
    this.state = 'running';
    return Promise.resolve();
  }
  createGain(): GainLike {
    const gain: GainLike = { gain: { value: Number.NaN }, connect: (to) => to };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): SourceLike {
    return { buffer: null, loop: false, connect: (to) => to, start: () => undefined, stop: () => undefined };
  }
}

const [ON, OFF] = flagWords();
const range = (name: string): RangeRow => {
  const row = settingRow(name);
  if (row === null || row.kind !== 'range') throw new Error(`${name} is no slider of the data's settings`);
  return row;
};

/** A store of settings as the player set them: each volume one step under its most, the mute as the plan opens it. */
function store(): { values: Record<string, string | number>; setting(name: string): string | number } {
  const values: Record<string, string | number> = { [MUTE_BACKGROUND]: ON };
  for (const name of Object.values(LEVEL_SETTINGS)) values[name] = range(name).most - range(name).step;
  return { values, setting: (name) => values[name]! };
}

function make(): { context: FakeContext[]; kept: ReturnType<typeof store>; door: ReturnType<typeof createSoundDoor> } {
  const context: FakeContext[] = [];
  const kept = store();
  const door = createSoundDoor({ makeContext: () => { const made = new FakeContext(); context.push(made); return made; }, setting: kept.setting });
  return { context, kept, door };
}

describe('the door of the sound engine', () => {
  it('reads settings that are the data\'s own: three sliders and a flag', { timeout: READS_FILES_MS }, () => {
    const names = settingRows().map((row) => row.setting);
    for (const name of Object.values(LEVEL_SETTINGS)) {
      expect(names, name).toContain(name);
      expect(settingRow(name)!.kind, name).toBe('range');
    }
    const mute = settingRow(MUTE_BACKGROUND)!;
    expect(mute.kind === 'choice' && mute.flag).toBe(true);
  });

  it('makes no audio context before the first press, one at it, and none at a later press', { timeout: READS_FILES_MS }, () => {
    const { context, door } = make();
    expect(door.engine).not.toBeNull();
    expect(door.engine!.started).toBe(false);
    expect(context.length).toBe(0);
    door.tap();
    expect(context.length).toBe(1);
    expect(door.engine!.started).toBe(true);
    expect(context[0]!.resumes).toBe(1);
    door.tap();
    expect(context.length).toBe(1);
  });

  // ROW O3078 (the lead's row of Dec 11, 2026, 4:17 AM MT: "the press is drawn at once, before the heavy work of the
  // page"; MEASURED on the built page that day: of the 308 ms the first press of RIDE held the page before its
  // picture, 195 ms were the making of the audio context). The page says when its first picture stands, and the
  // context is made then, outside every press; the first press wakes it and makes none. No voice plays before
  // that press (game-plan/SOUND.md l.216, "No sound before the first tap"): the engine is not started by it.
  it('where the page said its first picture stands the context is made then, and the first press makes none: it wakes the one made', { timeout: READS_FILES_MS }, () => {
    const { context, door } = make();
    door.ahead();
    expect(context.length).toBe(1);
    expect(door.engine!.started).toBe(false);
    expect(context[0]!.gains.length).toBe(0);
    expect(context[0]!.resumes).toBe(0);
    door.ahead();
    expect(context.length).toBe(1);
    door.tap();
    expect(context.length).toBe(1);
    expect(door.engine!.started).toBe(true);
    expect(context[0]!.gains.length).toBeGreaterThan(0);
    expect(context[0]!.resumes).toBe(1);
    door.ahead();
    door.tap();
    expect(context.length).toBe(1);
  });

  it('a browser that refuses a context ahead of a press throws nothing at the page and is asked again at the press', { timeout: READS_FILES_MS }, () => {
    const context: FakeContext[] = [];
    let refuses = true;
    const kept = store();
    const door = createSoundDoor({ makeContext: () => { if (refuses) throw new Error('no context yet'); const made = new FakeContext(); context.push(made); return made; }, setting: kept.setting });
    expect(() => door.ahead()).not.toThrow();
    expect(context.length).toBe(0);
    refuses = false;
    door.tap();
    expect(context.length).toBe(1);
    expect(door.engine!.started).toBe(true);
  });

  it('keeps input working after refusal and retries only on a press with the latest volumes', () => {
    const kept = store();
    const context = new FakeContext();
    let blocked = true;
    const makeContext = vi.fn(() => {
      if (blocked) throw new DOMException('audio blocked', 'NotAllowedError');
      return context;
    });
    const door = createSoundDoor({ makeContext, setting: kept.setting });
    door.ahead();
    door.ahead();
    expect(makeContext).toHaveBeenCalledTimes(1);
    door.tap();
    door.ahead();
    door.tap();
    door.ahead();
    expect(makeContext).toHaveBeenCalledTimes(3);
    expect(door.engine!.started).toBe(false);
    door.hidden(true);
    kept.values[LEVEL_SETTINGS.sfxPct] = 25;
    blocked = false;
    door.tap();
    expect(door.engine!.level).toBe(0);
    door.hidden(false);
    expect(context.gains.map(({ gain }) => gain.value)).toEqual(
      Object.values(LEVEL_SETTINGS).map((name) => Number(kept.setting(name)) / PERCENT),
    );
    expect(context.resumes).toBe(1);
    expect(makeContext).toHaveBeenCalledTimes(4);
  });

  it('closes an unusable prewarmed context and discards a partially initialized mixer', () => {
    const failed = Object.assign(new FakeContext(), { close: vi.fn().mockResolvedValue(undefined) });
    vi.spyOn(failed, 'createGain').mockImplementationOnce(() => { throw new Error('gain unavailable'); });
    const partial = Object.assign(new FakeContext(), { close: vi.fn().mockRejectedValue(new Error('closed')) });
    const gain = partial.createGain();
    Object.defineProperty(gain.gain, 'value', { set() { throw new Error('gain write failed'); } });
    vi.spyOn(partial, 'createGain').mockReturnValueOnce(gain);
    const good = new FakeContext();
    const makeContext = vi.fn(() => good).mockReturnValueOnce(failed).mockReturnValueOnce(partial);
    const door = createSoundDoor({ makeContext, setting: store().setting });
    door.ahead();
    door.tap();
    expect(failed.close).toHaveBeenCalledOnce();
    expect(door.engine!.started).toBe(false);
    door.ahead();
    door.tap();
    expect(partial.close).toHaveBeenCalledOnce();
    expect(door.engine!.started).toBe(false);
    door.settingsMoved();
    door.hidden(true);
    door.hidden(false);
    door.tap();
    expect(door.engine!.started).toBe(true);
    expect(good.resumes).toBe(1);
    expect(makeContext).toHaveBeenCalledTimes(3);
  });

  it('handles a synchronous resume refusal on first tap and on return without losing the mixer', () => {
    const { context, door } = make();
    door.ahead();
    const resume = vi.spyOn(context[0]!, 'resume')
      .mockImplementationOnce(() => { throw new Error('tap refused'); })
      .mockImplementationOnce(() => { throw new Error('wake refused'); });
    door.tap();
    door.hidden(true);
    door.hidden(false);
    door.tap();
    expect(context).toHaveLength(1);
    expect(context[0]!.state).toBe('running');
    expect(resume).toHaveBeenCalledTimes(3);
  });

  it('after the first press nothing is made ahead: the context that sounds is the one', { timeout: READS_FILES_MS }, () => {
    const { context, door } = make();
    door.tap();
    door.ahead();
    expect(context.length).toBe(1);
  });

  it('reads no setting before the first press: the page makes the door before the core whose store it reads', { timeout: READS_FILES_MS }, () => {
    const kept = store();
    let ready = false;
    const read: string[] = [];
    const door = createSoundDoor({
      makeContext: () => new FakeContext(),
      setting: (name) => { if (!ready) throw new Error(`${name} read before the store stood`); read.push(name); return kept.setting(name); },
    });
    ready = true;
    const master = range(LEVEL_SETTINGS.masterPct);
    kept.values[LEVEL_SETTINGS.masterPct] = master.least;
    door.tap();
    expect(read).toEqual(expect.arrayContaining(Object.values(LEVEL_SETTINGS)));
    expect(door.engine!.level).toBe(master.least / PERCENT);
  });

  it('sets the three volumes as the store holds them, and again when a setting moved', { timeout: READS_FILES_MS }, () => {
    const { context, kept, door } = make();
    door.tap();
    const master = range(LEVEL_SETTINGS.masterPct);
    // The engine makes the master's volume first (src/sound/engine.ts, tap).
    expect(context[0]!.gains[0]!.gain.value).toBe((master.most - master.step) / PERCENT);
    expect(door.engine!.level).toBe((master.most - master.step) / PERCENT);
    kept.values[LEVEL_SETTINGS.masterPct] = master.least;
    expect(door.engine!.level).toBe((master.most - master.step) / PERCENT);
    door.settingsMoved();
    expect(door.engine!.level).toBe(master.least / PERCENT);
    const others = [LEVEL_SETTINGS.sfxPct, LEVEL_SETTINGS.musicPct].map((name) => (range(name).most - range(name).step) / PERCENT);
    expect(context[0]!.gains.slice(1).map((gain) => gain.gain.value)).toEqual(others);
  });

  it('is silent while the page is hidden with the mute on, and back as it was when the page shows', { timeout: READS_FILES_MS }, () => {
    const { door } = make();
    door.tap();
    const whole = door.engine!.level;
    expect(whole).toBeGreaterThan(0);
    door.hidden(true);
    expect(door.engine!.covered).toBe(true);
    expect(door.engine!.level).toBe(0);
    door.hidden(false);
    expect(door.engine!.covered).toBe(false);
    expect(door.engine!.level).toBe(whole);
  });

  it('sounds on behind a hidden page with the mute off, and follows the flag when it is moved', { timeout: READS_FILES_MS }, () => {
    const { kept, door } = make();
    kept.values[MUTE_BACKGROUND] = OFF;
    door.tap();
    const whole = door.engine!.level;
    door.hidden(true);
    expect(door.engine!.covered).toBe(false);
    expect(door.engine!.level).toBe(whole);
    // The flag is switched on while the page is hidden (a setting an import or another tab moved): silent now.
    kept.values[MUTE_BACKGROUND] = ON;
    door.settingsMoved();
    expect(door.engine!.covered).toBe(true);
    kept.values[MUTE_BACKGROUND] = OFF;
    door.settingsMoved();
    expect(door.engine!.covered).toBe(false);
  });

  it('is silent under a thing that covers the whole screen, whatever the flag says, until both covers are off', { timeout: READS_FILES_MS }, () => {
    const { kept, door } = make();
    kept.values[MUTE_BACKGROUND] = OFF;
    door.tap();
    door.covered(true);
    expect(door.engine!.covered).toBe(true);
    door.covered(false);
    expect(door.engine!.covered).toBe(false);
    kept.values[MUTE_BACKGROUND] = ON;
    door.covered(true);
    door.hidden(true);
    door.covered(false);
    expect(door.engine!.covered).toBe(true);
    door.hidden(false);
    expect(door.engine!.covered).toBe(false);
  });

  it('a page hidden before the first press is silent from the press on, and no context is made by the hiding', { timeout: READS_FILES_MS }, () => {
    const { context, door } = make();
    door.hidden(true);
    expect(context.length).toBe(0);
    door.tap();
    expect(door.engine!.level).toBe(0);
    door.hidden(false);
    expect(door.engine!.level).toBeGreaterThan(0);
  });

  it('hands the moves of a moment to the engine', { timeout: READS_FILES_MS }, () => {
    const { door } = make();
    const hear = vi.spyOn(door.engine!, 'hear');
    const moves: Moves = { end: [], cut: [], fire: [], low: [] };
    door.hear(moves);
    expect(hear).toHaveBeenCalledTimes(1);
    expect(hear).toHaveBeenCalledWith(moves);
  });

  it('with no audio context to make (a browser without one) does nothing and throws nothing', { timeout: READS_FILES_MS }, () => {
    const kept = store();
    const door = createSoundDoor({ makeContext: null, setting: kept.setting });
    expect(door.engine).toBeNull();
    door.tap();
    door.hidden(true);
    door.covered(true);
    door.settingsMoved();
    door.hear({ end: [], cut: [], fire: [], low: [] });
  });

});

describe('the count that is heard', () => {
  it('hands on the moves of every door of the count, each once and in order, and counts as the plain count does', { timeout: READS_FILES_MS }, () => {
    const heard: Moves[] = [];
    const session = new HeardSession((moves) => { heard.push(moves); });
    const plain = new SoundSession();
    const answered: Moves[] = [];
    /** One door of the count, asked of both: the answers are the same, and the plain one's is kept. */
    const both = (ask: (of: SoundSession) => Moves): void => {
      const mine = ask(session);
      const theirs = ask(plain);
      expect(mine).toEqual(theirs);
      answered.push(theirs);
    };
    const line = linesFrom('app').find((of) => of.fires.length > 0 && !of.key.includes('*'))!;
    const move = line.trigger.slice('app.'.length) as AppMove;
    const moved: SimEvent = { type: 'riderMoved', moving: true, tick: FIRST_TICK };

    both((of) => of.runBegins(firstRideStart()));
    both((of) => of.app(move, line.key));
    both((of) => of.signal({ trigger: line.trigger, key: line.key }));
    both((of) => of.event(moved));
    expect(session.scene([])).toEqual(plain.scene([]));

    const said = (moves: Moves): boolean => Object.values(moves).some((cues) => cues.length > 0);
    // Every answer that moves a cue was handed on, once, in the order of the asking; an answer that moves none is not.
    expect(heard).toEqual(answered.filter(said));
    expect(heard.length).toBeGreaterThan(1);
    expect(answered[1]!.fire).toEqual(expect.arrayContaining([...line.fires]));
    expect(session.counts()).toEqual(plain.counts());
    expect(session.loops()).toEqual(plain.loops());
  });

  it('is a count of the sound\'s own kind: what stands on a SoundSession stands on it', () => {
    expect(new HeardSession(() => undefined)).toBeInstanceOf(SoundSession);
  });
});
