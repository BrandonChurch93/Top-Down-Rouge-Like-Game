import { expect, it, vi } from 'vitest';
import { cueDrop } from '../../tools/local-play/player-cues.mjs';
import { createSoundDoor } from '../../src/app/sound-door';

it('replaces recognition with private retry guidance when requested music fails to decode', async () => {
  const decodeAudioData = vi.fn(async () => { throw new Error('private decoder detail'); });
  const context = {
    decodeAudioData, state: 'running', destination: {}, resume: async () => {},
    createGain: () => ({ gain: { value: 0 }, connect() {} }),
    createBufferSource(): never { throw new Error('unexpected playback'); },
  };
  const door = createSoundDoor({ suppliedCues: {}, setting: () => 100, makeContext: () => context });
  let visible = '';
  const canvas = Object.assign(new EventTarget(), { ownerDocument: {
    createElement: () => ({ style: {}, setAttribute() {}, remove() { visible = ''; } }),
    body: { append(node: { textContent: string }) { visible = node.textContent; } },
  } });
  const stop = cueDrop(canvas, door.localCues!.addFiles);
  try {
    const file = new File([], 'S027.mp3');
    canvas.dispatchEvent(Object.assign(new Event('drop'), { dataTransfer: { types: ['Files'], files: [file] } }));
    await vi.dynamicImportSettled();
    expect(visible).toContain('1 cue name recognized');
    expect(decodeAudioData).not.toHaveBeenCalled();
    door.hear({ fire: ['S027'], end: [], cut: [], low: [] });
    door.tap();
    await vi.waitFor(() => expect(door.localCues!.tracks.has('S027')).toBe(false));
    expect(decodeAudioData).toHaveBeenCalledOnce();
    expect(door.engine!.has('S027')).toBe(false);
    expect(visible).toMatch(/could not play.*drop.*again.*this tab only/i);
    expect(visible).not.toMatch(/recognized|S027|private/i);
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
    await vi.dynamicImportSettled();
    expect([...door.localCues!.tracks]).toEqual(['S027', 'S001']);
    const first = append.mock.calls[0]![0];
    expect(first.textContent).toMatch(/2 cue names recognized.*1 repeated.*3 unrecognized.*This tab only/);
    expect(first.textContent).not.toMatch(/private-name|B491|S003|S001|S027/);
    expect(first.style.cssText).toContain('pointer-events:none');
    vi.advanceTimersByTime(2500);
    drop('private-name.mp3');
    await vi.dynamicImportSettled();
    expect(first.remove).toHaveBeenCalledOnce();
    const second = append.mock.calls[1]![0];
    expect(second.textContent).toMatch(/^1 unrecognized.*Use a cue ID like S027.*This tab only/);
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
