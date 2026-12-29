import { expect, it, vi } from 'vitest';
import { cueDrop } from '../../tools/local-play/player-cues.mjs';
import { createSoundDoor } from '../../src/app/sound-door';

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
