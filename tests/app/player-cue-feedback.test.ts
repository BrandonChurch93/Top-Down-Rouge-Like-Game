import { expect, it, vi } from 'vitest';
import { cueDrop } from '../../tools/local-play/player-cues.mjs';
import { createSoundDoor } from '../../src/app/sound-door';
import { composed, makeCore, windowOf } from './helpers';

it('fits a cancellable local file input opposite Back on touch Sound and ignores a late choice after leaving', () => {
  const network = vi.fn();
  vi.stubGlobal('fetch', network);
  const makeContext = vi.fn(() => { throw new Error('unexpected audio'); });
  const door = createSoundDoor({ suppliedCues: {}, setting: () => 100, makeContext });
  const append = vi.fn();
  const input = { type: '', multiple: false, style: {}, setAttribute: vi.fn(), value: '', files: [] as {name: string}[],
    parentNode: null as unknown, blur: vi.fn(), oncancel() {}, onchange() {} };
  const label = { style: {} as Record<string, string>, remove: vi.fn(), append(child: typeof input) { child.parentNode = this; } };
  const canvas = Object.assign(new EventTarget(), { width: 0, height: 0, style: { width: '', height: '' }, ownerDocument: {
    body: { append }, createElement: (tag: string) => tag === 'input' ? input : tag === 'label' ? label :
      { style: {}, setAttribute() {}, remove() {} },
  } });
  const stop = cueDrop(canvas, door.localCues!.addFiles);
  try {
    expect(append).not.toHaveBeenCalled();
    for (const name of ['phoneUpright', 'phoneSideways', 'ipad']) {
      const core = makeCore(name);
      const { width, height, deviceScale: scale } = windowOf(name);
      Object.assign(canvas, { width, height, style: { width: width / scale + 'px', height: height / scale + 'px' } });
      core.act('settings');
      expect(core.screen().moment).toBe('group_sound');
      const controls = composed(core).controls;
      stop.sound(controls.find(c => c.id === 'back' && c.enabled)!.drawn);
      expect(input).toMatchObject({ type: 'file', multiple: true, parentNode: label });
      const [x, y, w, h] = ['left', 'top', 'width', 'height'].map(key => parseFloat(label.style[key]!) * scale);
      expect(Math.min(w!, h!) / scale).toBeGreaterThanOrEqual(44);
      expect(x! + w! / 2).toBeLessThanOrEqual(width);
      expect(controls.filter(({hit: r}) => x! - w! / 2 < r.x + r.width && x! + w! / 2 > r.x
        && y! - h! / 2 < r.y + r.height && y! + h! / 2 > r.y)).toHaveLength(0);
    }
    expect(append).toHaveBeenCalledOnce();
    input.oncancel();
    expect(input.blur).toHaveBeenCalledOnce();
    expect(append).toHaveBeenCalledOnce();
    const read = vi.fn();
    const choice = { name: 'S027.mp3', arrayBuffer: read };
    input.files = [choice, { name: 'private.txt' }];
    input.value = 'selection';
    input.onchange();
    expect(input.blur).toHaveBeenCalledTimes(2);
    expect(input.value).toBe('');
    expect(append.mock.lastCall![0].textContent).toBe('1 accepted · 1 unknown · This tab only');
    input.files = [choice];
    input.onchange();
    expect(append.mock.lastCall![0].textContent).toBe('1 already present · This tab only');
    stop.sound(undefined);
    expect(label.remove).toHaveBeenCalledOnce();
    input.files = [{ name: 'S001.mp3' }];
    input.onchange();
    expect([...door.localCues!.tracks]).toEqual(['S027']);
    expect(read).not.toHaveBeenCalled();
    expect(makeContext).not.toHaveBeenCalled();
    expect(network).not.toHaveBeenCalled();
  } finally {
    stop();
    vi.unstubAllGlobals();
  }
});

function player() {
  const decodeAudioData = vi.fn(async () => ({}));
  const context = {
    decodeAudioData, state: 'running', destination: {}, resume: async () => {},
    createGain: () => ({ gain: { value: 0 }, connect() {} }),
    createBufferSource: () => ({ buffer: null, loop: false, connect() {}, start() {}, stop() {} }),
  };
  const door = createSoundDoor({ suppliedCues: {}, setting: () => 100, makeContext: () => context });
  let visible = '';
  const canvas = Object.assign(new EventTarget(), { ownerDocument: {
    createElement: () => ({ style: {}, setAttribute() {}, remove() { visible = ''; } }),
    body: { append(node: { textContent: string }) { visible = node.textContent; } },
  } });
  const stop = cueDrop(canvas, door.localCues!.addFiles);
  const drop = (...files: File[]) => canvas.dispatchEvent(Object.assign(new Event('drop'), {
    dataTransfer: { types: ['Files'], files },
  }));
  return { door, decodeAudioData, stop, drop, notice: () => visible };
}

it('keeps loaded music and counts only the first occurrence of each known ID per drop', async () => {
  const { door, decodeAudioData, stop, drop, notice } = player();
  try {
    door.hear({ fire: ['S027'], end: [], cut: [], low: [] });
    door.tap();
    drop(new File([], 'S027.mp3'));
    await vi.waitFor(() => expect(door.engine!.has('S027')).toBe(true));
    const skipped = ['S027.mp3', 's027.wav', 'S001.flac', 'private.mp3'].map(name => new File([], name));
    const reads = skipped.map(file => vi.spyOn(file, 'arrayBuffer'));
    drop(skipped[0]!);
    expect(notice()).toBe('1 already present · This tab only');
    drop(new File([], 'S001.ogg'), ...skipped);
    expect(notice()).toBe('1 accepted · 1 already present · 2 duplicates · 1 unknown · This tab only');
    expect(door.localCues!.tracks.has('S001')).toBe(true);
    for (const read of reads) expect(read).not.toHaveBeenCalled();
    expect(decodeAudioData).toHaveBeenCalledOnce();
  } finally {
    stop();
  }
});

it('explains the supported formats when a valid cue ID has an unsupported extension', () => {
  const { stop, drop, notice } = player();
  try {
    const file = new File([], 'S027.aac');
    const read = vi.spyOn(file, 'arrayBuffer');
    drop(file);
    expect(read).not.toHaveBeenCalled();
    expect(notice()).toMatch(/^1 unknown.*S027.*MP3.*WAV.*M4A.*OGG.*FLAC.*This tab only/);
    expect(notice()).not.toContain(file.name);
  } finally {
    stop();
  }
});

it('replaces acceptance with private retry guidance when requested music fails to decode', async () => {
  const { door, decodeAudioData, stop, drop, notice } = player();
  decodeAudioData.mockRejectedValueOnce(new Error('private decoder detail'));
  try {
    drop(new File([], 'S027.mp3'));
    expect(notice()).toContain('1 accepted');
    expect(decodeAudioData).not.toHaveBeenCalled();
    door.hear({ fire: ['S027'], end: [], cut: [], low: [] });
    door.tap();
    await vi.waitFor(() => expect(door.localCues!.tracks.has('S027')).toBe(false));
    expect(decodeAudioData).toHaveBeenCalledOnce();
    expect(door.engine!.has('S027')).toBe(false);
    expect(notice()).toMatch(/could not play.*drop.*same cue ID.*this tab only/i);
    expect(notice()).not.toMatch(/accepted|S027|private/i);
    drop(new File([], 'S027.mp3'));
    expect(notice()).toBe('1 accepted · This tab only');
    await vi.waitFor(() => expect(door.engine!.sounding('S027')).toBe(true));
    expect(decodeAudioData).toHaveBeenCalledTimes(2);
  } finally {
    stop();
  }
});

it('reports only distinct planned cue names, ignores catalog gaps and removes the quiet tab notice', async () => {
  const door = createSoundDoor({ suppliedCues: {}, setting: () => 100, makeContext: () => {
    throw new Error('A drop must not wake an audio context');
  } });
  const createElement = () => ({
    style: { cssText: '' }, textContent: '', setAttribute: vi.fn(), remove: vi.fn(),
  });
  const append = vi.fn<(node: ReturnType<typeof createElement>) => void>();
  const canvas = Object.assign(new EventTarget(), { ownerDocument: { createElement, body: { append } } });
  const network = vi.fn();
  vi.stubGlobal('fetch', network);
  vi.useFakeTimers();
  const stop = cueDrop(canvas, door.localCues!.addFiles);
  const drop = (...names: string[]) => canvas.dispatchEvent(Object.assign(new Event('drop', { cancelable: true }), {
    dataTransfer: { types: ['Files'], files: names.map(name => ({ name })) },
  }));
  try {
    expect(append).not.toHaveBeenCalled();
    expect(drop('s027.MP3', 'S027.wav', 'S001.ogg', 'B491.mp3', 'S003.txt', 'private-name.mp3')).toBe(false);
    expect([...door.localCues!.tracks]).toEqual(['S027', 'S001']);
    const first = append.mock.calls[0]![0];
    expect(first.textContent).toMatch(/2 accepted.*1 duplicate.*3 unknown.*This tab only/);
    expect(first.textContent).not.toMatch(/private-name|B491|S003|S001|S027/);
    expect(first.style.cssText).toContain('pointer-events:none');
    vi.advanceTimersByTime(2500);
    drop('private-name.mp3');
    expect(first.remove).toHaveBeenCalledOnce();
    const second = append.mock.calls[1]![0];
    expect(second.textContent).toMatch(/^1 unknown.*Use a cue ID like S027.*This tab only/);
    vi.advanceTimersByTime(1500);
    expect(second.remove).not.toHaveBeenCalled();
    vi.advanceTimersByTime(3000);
    expect(second.remove).toHaveBeenCalledOnce();
    expect(network).not.toHaveBeenCalled();
  } finally {
    stop();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});
