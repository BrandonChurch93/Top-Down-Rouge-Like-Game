import { expect, it, vi } from 'vitest';
import { createSoundDoor, HeardSession, LEVEL_SETTINGS } from '../../src/app/sound-door';
import { firstRideStart } from '../../src/sim/contract/index';
import { createCore } from '../../src/app/core';
import { SEED, windowOf } from './helpers';
import { cueDrop } from '../../tools/local-play/player-cues.mjs';
import { canAssign, musicFile } from '../../tools/local-play/player-music.mjs';
import type { SuppliedCues } from '../../src/app/supplied-cues';
import type { GainLike, SourceLike } from '../../src/sound/engine';

function setup(files?: SuppliedCues, setting: (name: string) => number = () => 100) {
  const voices: SourceLike[] = [];
  const outputs = new Map<unknown, unknown>();
  const decodeAudioData = vi.fn(async (bytes: ArrayBuffer) => ({ bytes }));
  const context = {
    decodeAudioData, state: 'running', destination: {}, resume: async () => {},
    createGain: () => ({ gain: { value: 1 }, connect(to: unknown) { outputs.set(this, to); } }),
    createBufferSource() {
      const source: SourceLike = {
        buffer: null, loop: false, connect(to) { outputs.set(this, to); }, stop: () => {},
        start: () => { voices.push(source); },
      };
      return source;
    },
  };
  const door = createSoundDoor({ makeContext: () => context, setting, suppliedCues: files });
  const hear = (fire: string[], end: string[] = []) => door.hear({ fire, end, cut: [], low: [] });
  function outputLevel(source: SourceLike) {
    let level = 1;
    for (let node = outputs.get(source); node !== context.destination; node = outputs.get(node)) {
      level *= (node as GainLike).gain.value;
    }
    return level;
  }
  return { door, hear, voices, decodeAudioData, outputLevel };
}

it('assigns an ordinary file without renaming, pre-reading or overriding an existing destination', async () => {
  const file = new File([], 'Night Ride.M4A');
  const read = vi.spyOn(file, 'arrayBuffer');
  const { door, hear, voices } = setup({});
  const cues = door.localCues!;
  expect(canAssign(file)).toBe(true);
  const track = musicFile(file, 'S005');
  expect(file.name).toBe('Night Ride.M4A');
  expect(track.name).toBe('S005.M4A');
  expect(cues.addFiles([track, new File([], 's005.wav')])).toEqual({ accepted: 1, duplicate: 1, present: 0, unknown: 0 });
  expect(cues.addFiles([track]).present).toBe(1);
  door.tap();
  hear(['S001']);
  expect(read).not.toHaveBeenCalled();
  hear(['S005'], ['S001']);
  await vi.waitFor(() => expect(voices).toHaveLength(1));
  expect(read).toHaveBeenCalledOnce();
});

it('accepts exact music-plan names in a drop, never a near-match or a guessed destination', async () => {
  const { door, hear, voices } = setup({});
  const canvas = new EventTarget();
  const stop = cueDrop(canvas, door.localCues!.addFiles);
  const files = ['Land 1 Borderland Keep', 'Menu', 'Boss', 'Lord', 'Win', 'Loss', 'Land 1 Ashen Citadel']
    .map(place => new File([], 'Dusk Knight - Music - ' + place + '.mp3'));
  const keep = vi.spyOn(files[0]!, 'arrayBuffer');
  const wrong = vi.spyOn(files.at(-1)!, 'arrayBuffer');
  const alias = new File([], 'S001.wav');
  const duplicate = vi.spyOn(alias, 'arrayBuffer');
  canvas.dispatchEvent(Object.assign(new Event('drop'), {
    dataTransfer: { types: ['Files'], files: [...files, alias, new File([], 'Night Ride.mp3')] },
  }));
  stop();
  expect([...door.localCues!.tracks].sort()).toEqual(['S001', 'S018', 'S020', 'S024', 'S026', 'S027']);
  door.tap();
  hear(['S001']);
  await vi.waitFor(() => expect(voices).toHaveLength(1));
  expect(keep).toHaveBeenCalledOnce();
  expect(wrong).not.toHaveBeenCalled();
  expect(duplicate).not.toHaveBeenCalled();
  for (const name of ['S001.mp3', 'u001.wav', 'S099.ogg', 'track.flac.txt']) {
    expect(canAssign(new File([], name))).toBe(false);
  }
});

it('mixes a dropped S001 through Music and Master on the first Ride, independently of effects', async () => {
  const levels: Record<string, number> = {
    [LEVEL_SETTINGS.masterPct]: 50, [LEVEL_SETTINGS.musicPct]: 80, [LEVEL_SETTINGS.sfxPct]: 0,
  };
  const { door, voices, outputLevel } = setup({}, name => levels[name]!);
  const session = new HeardSession(door.hear, door.localCues!.tracks);
  const canvas = new EventTarget();
  const stop = cueDrop(canvas, door.localCues!.addFiles);
  canvas.dispatchEvent(Object.assign(new Event('drop'), {
    dataTransfer: { types: ['Files'], files: [new File([], 'S001.mp3')] },
  }));
  stop();
  door.tap();
  session.runBegins(firstRideStart());
  await vi.waitFor(() => expect(voices).toHaveLength(1));
  const track = voices[0]!;
  expect(track.loop).toBe(true);
  expect(outputLevel(track)).toBeCloseTo(0.4);
  levels[LEVEL_SETTINGS.musicPct] = 0;
  door.settingsMoved();
  expect(outputLevel(track)).toBe(0);
  levels[LEVEL_SETTINGS.musicPct] = 80;
  door.settingsMoved();
  expect(outputLevel(track)).toBeCloseTo(0.4);
  expect(voices).toHaveLength(1);
});

it('does not read during prewarm; a requested Title loop starts once with supplied points after tap', async () => {
  const bytes = new ArrayBuffer(1);
  const file = { arrayBuffer: vi.fn(async () => bytes) };
  const { door, hear, voices, decodeAudioData } = setup({ S027: { file, points: { startS: 1, endS: 3 } } });
  door.ahead();
  hear(['S027']);
  expect(file.arrayBuffer).not.toHaveBeenCalled();
  door.tap();
  door.tap();
  hear(['S027']);
  await vi.waitFor(() => expect(voices).toHaveLength(1));
  expect(voices[0]).toMatchObject({ buffer: { bytes }, loop: true, loopStart: 1, loopEnd: 3 });
  expect(decodeAudioData).toHaveBeenCalledTimes(1);
  hear([], ['S027']);
  expect(door.engine!.has('S027')).toBe(false);
});

it('never reads an unused track or reinstalls it after a late decode', async () => {
  const file = { arrayBuffer: vi.fn(async () => new ArrayBuffer(1)) };
  const { door, hear, voices, decodeAudioData } = setup({ S001: { file } });
  let finish!: () => void;
  const pending = new Promise<void>(resolve => { finish = resolve; });
  decodeAudioData.mockImplementationOnce(async bytes => { await pending; return { bytes }; });
  door.tap();
  expect(file.arrayBuffer).not.toHaveBeenCalled();
  hear(['S001']);
  await vi.waitFor(() => expect(decodeAudioData).toHaveBeenCalledOnce());
  hear([], ['S001']);
  finish();
  await decodeAudioData.mock.results[0]!.value;
  expect(door.engine!.has('S001')).toBe(false);
  expect(voices).toHaveLength(0);
});

it('keeps missing and failed cues silent without losing another supplied one-shot', async () => {
  const file = { arrayBuffer: async () => new ArrayBuffer(1) };
  const { door, hear, voices, decodeAudioData } = setup({ S027: { file }, U001: { file } });
  decodeAudioData.mockRejectedValueOnce(new Error('unsupported'));
  hear(['S027']);
  door.tap();
  await vi.waitFor(() => expect(door.engine!.has('U001')).toBe(true));
  expect(door.engine!.has('S027')).toBe(false);
  expect(voices).toHaveLength(0);
  hear(['S002', 'U001']);
  expect(voices).toHaveLength(1);
  expect(voices[0]!.loop).toBe(false);
});

it('keeps the default door silent without any supplied files', () => {
  const { door, hear, voices, decodeAudioData } = setup();
  door.tap();
  hear(['S027', 'U001']);
  expect(decodeAudioData).not.toHaveBeenCalled();
  expect(voices).toHaveLength(0);
});

it('takes a local Title drop after the real screen request, without reading other files or fetching', async () => {
  const { door, voices, decodeAudioData } = setup({});
  const sounds = new HeardSession(door.hear, door.localCues!.tracks);
  const core = createCore({ window: windowOf('wide'), seed: SEED, sounds });
  core.step();
  expect(sounds.loops()).toContain('S027');
  const canvas = new EventTarget();
  const stop = cueDrop(canvas, door.localCues!.addFiles);
  const local = new File([], 'S027.mp3');
  const ignored = new File([], 'S999.mp3');
  const read = vi.spyOn(local, 'arrayBuffer');
  const unused = vi.spyOn(ignored, 'arrayBuffer');
  const transfer = { types: ['Files'], files: [local, ignored] };
  const send = (type: string) => canvas.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { dataTransfer: transfer }));
  const network = vi.fn();
  vi.stubGlobal('fetch', network);
  try {
    expect(send('dragover')).toBe(false);
    expect(send('drop')).toBe(false);
    expect(read).not.toHaveBeenCalled();
    door.tap();
    await vi.waitFor(() => expect(voices).toHaveLength(1));
    expect(door.engine!.has('S027')).toBe(true);
    expect(read).toHaveBeenCalledOnce();
    expect(decodeAudioData).toHaveBeenCalledOnce();
    expect(unused).not.toHaveBeenCalled();
    expect(network).not.toHaveBeenCalled();
  } finally {
    stop();
    vi.unstubAllGlobals();
  }
  expect(send('drop')).toBe(true);
});

it('retries an undecodable Title drop on the same screen without a second tap', async () => {
  const { door, hear, voices, decodeAudioData } = setup({});
  const canvas = new EventTarget();
  const stop = cueDrop(canvas, door.localCues!.addFiles);
  const drop = () => canvas.dispatchEvent(Object.assign(new Event('drop', { cancelable: true }), {
    dataTransfer: { types: ['Files'], files: [new File([], 'S027.mp3')] },
  }));
  try {
    hear(['S027']);
    decodeAudioData.mockRejectedValueOnce(new Error('undecodable'));
    expect(drop()).toBe(false);
    door.tap();
    await vi.waitFor(() => expect(door.localCues!.tracks.has('S027')).toBe(false));
    expect(voices).toHaveLength(0);
    expect(drop()).toBe(false);
    await vi.waitFor(() => expect(voices).toHaveLength(1));
    expect(decodeAudioData).toHaveBeenCalledTimes(2);
    expect(door.engine!.has('S027')).toBe(true);
  } finally {
    stop();
  }
});

it('joins a late exact track on first tap only in the Archon ring that asked for it', async () => {
  for (const card of ['The Dawn Archon', 'The Huntsman']) {
    const { door, voices, decodeAudioData } = setup({});
    const sounds = new HeardSession(door.hear, door.localCues!.tracks);
    sounds.runBegins(firstRideStart());
    sounds.event({ type: 'bossWarning', fight: 1, tick: 1, role: 'lord', card });
    sounds.event({ type: 'ringLocked', fight: 1, tick: 2, role: 'lord' });
    expect(sounds.loops()).toContain('S020');
    const canvas = new EventTarget();
    const stop = cueDrop(canvas, door.localCues!.addFiles);
    const file = new File([], 'S021.mp3');
    const read = vi.spyOn(file, 'arrayBuffer');
    canvas.dispatchEvent(Object.assign(new Event('drop'), { dataTransfer: { types: ['Files'], files: [file] } }));
    expect(read).not.toHaveBeenCalled();
    door.tap();
    if (card === 'The Dawn Archon') {
      await vi.waitFor(() => expect(door.engine!.sounding('S021')).toBe(true));
      expect(voices).toHaveLength(1);
      expect(voices[0]!.loop).toBe(true);
      expect(decodeAudioData).toHaveBeenCalledOnce();
      expect(sounds.loops()).toContain('S021');
      expect(sounds.loops()).not.toContain('S020');
    } else {
      expect(read).not.toHaveBeenCalled();
      expect(sounds.loops()).toContain('S020');
    }
    stop();
  }
});

it.each(['before', 'after'])('keeps the fallback and retries a corrupt exact track dropped %s ring lock', async timing => {
  const fallback = new ArrayBuffer(0);
  const { door, voices, decodeAudioData } = setup({ S020: { file: { arrayBuffer: async () => fallback } } });
  const sounds = new HeardSession(door.hear, door.localCues!.tracks);
  const canvas = new EventTarget();
  const stop = cueDrop(canvas, door.localCues!.addFiles);
  const drop = (bytes: ArrayBuffer) => canvas.dispatchEvent(Object.assign(new Event('drop'), {
    dataTransfer: { types: ['Files'], files: [{ name: 'S021.mp3', arrayBuffer: async () => bytes }] },
  }));
  const corrupt = new ArrayBuffer(0);
  const valid = new ArrayBuffer(0);
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  decodeAudioData.mockImplementation(async bytes => {
    if (bytes === corrupt) throw new Error('invalid');
    if (bytes === valid) await pending;
    return { bytes };
  });
  door.tap();
  if (timing === 'before') drop(corrupt);
  sounds.signal({ trigger: 'ringLocked.lord', key: 'The Dawn Archon' });
  if (timing === 'after') {
    await vi.waitFor(() => expect(door.engine!.sounding('S020')).toBe(true));
    drop(corrupt);
  }
  await vi.waitFor(() => expect(door.localCues!.tracks.has('S021')).toBe(false));
  expect(door.engine!.sounding('S020')).toBe(true);
  const end = vi.spyOn(voices[0]!, 'stop');
  drop(valid);
  await vi.waitFor(() => expect(decodeAudioData).toHaveBeenCalledTimes(3));
  expect(end).not.toHaveBeenCalled();
  expect(door.engine!.sounding('S020')).toBe(true);
  release();
  await vi.waitFor(() => expect(door.engine!.sounding('S021')).toBe(true));
  expect(end).toHaveBeenCalledOnce();
  expect(voices).toHaveLength(2);
  expect(voices[1]!.buffer).toBe(await decodeAudioData.mock.results[2]!.value);
  stop();
});

it('keeps the playing lord fallback until the exact replacement decodes, without replaying the ring', async () => {
  const { door, voices, decodeAudioData } = setup({ S020: { file: new File([], 'S020.mp3') } });
  const sounds = new HeardSession(door.hear, door.localCues!.tracks);
  const ring = sounds.signal({ trigger: 'ringLocked.lord', key: 'The Dawn Archon' });
  door.tap();
  await vi.waitFor(() => expect(door.engine!.sounding('S020')).toBe(true));
  const stopped = vi.spyOn(voices[0]!, 'stop');
  const canvas = new EventTarget();
  const stop = cueDrop(canvas, door.localCues!.addFiles);
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  decodeAudioData.mockImplementationOnce(async bytes => { await pending; return { bytes }; });
  canvas.dispatchEvent(Object.assign(new Event('drop'), {
    dataTransfer: { types: ['Files'], files: [new File([], 'S021.mp3')] },
  }));
  await vi.waitFor(() => expect(decodeAudioData).toHaveBeenCalledTimes(2));
  expect(door.engine!.sounding('S020')).toBe(true);
  expect(stopped).not.toHaveBeenCalled();
  release();
  await vi.waitFor(() => expect(door.engine!.sounding('S021')).toBe(true));
  expect(door.engine!.sounding('S020')).toBe(false);
  expect(stopped).toHaveBeenCalledOnce();
  expect(voices).toHaveLength(2);
  for (const cue of ring.fire) expect(sounds.counts()[cue]).toBe(1);
  sounds.signal({ trigger: 'lordKilled', key: 'The Dawn Archon' });
  expect(door.engine!.sounding('S021')).toBe(false);
  stop();
});

it('routes a dropped Archon track only in the session that received it', () => {
  const { door } = setup({});
  const sounds = new HeardSession(door.hear, door.localCues!.tracks);
  const canvas = new EventTarget();
  const stop = cueDrop(canvas, door.localCues!.addFiles);
  canvas.dispatchEvent(Object.assign(new Event('drop'), {
    dataTransfer: { types: ['Files'], files: [new File([], 's021.mp3')] },
  }));
  stop();
  const ring = { trigger: 'ringLocked.lord', key: 'The Dawn Archon' } as const;
  const cues = sounds.signal(ring).fire;
  expect(cues).toContain('S021');
  expect(cues).not.toContain('S020');
  expect(new HeardSession(() => {}).signal(ring).fire).toContain('S020');
});
