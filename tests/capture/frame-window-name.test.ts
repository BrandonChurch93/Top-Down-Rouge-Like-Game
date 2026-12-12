// A WINDOW, A FORMAT AND A TIER ARE ASKED OF THE FRAME INTERFACE BY NAME, AND A NAME THAT IS NONE IS REFUSED
// BY NAME (the keeper's row O3307: "the plain lookup of a window's name in src/capture/frame-interface.ts l.66
// (`config.windows[name]`) and l.68 (`referenceShapes[name]`)").
//
// THE FAULT: a plain lookup of a name in an object finds what every object inherits as well as what the
// object holds. `?mode=capture&window=constructor` (or `window.showcase.setWindow('toString')`) so found a
// "window" that is a function of the language: no error, and a window whose width and height are undefined
// went on to the stage. The same in `setTier`, by the word `in`. No player meets it (a name is typed by a
// tool or in the address of a driven page); a tool that mistypes a name is owed the error that names the
// windows there are.
//
// HELD HERE: every name that an object inherits (read from the language itself, not typed) is refused by
// `namedWindow`, at the page's address, by `setWindow` and by `setTier`, with the error that lists the names
// there are; every window of the config is still given, with the config's own width and height and its
// reference shape's scale and touch; every tier of the config is still taken; and a window that a config
// holds under such a name, for which the plan has no reference shape, is refused for that and given no shape
// the language lends (the second lookup, l.68). No number of the game is typed.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import config from 'virtual:showcase-config';
import { referenceShapes } from '../../src/scenes/test/plan';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT; tests/capture/time-limits.test.ts).
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

// The stage of a page that is not ready yet: it never comes. What is held here is asked before it.
vi.mock('../../src/core/renderer', () => ({ createStage: () => new Promise(() => undefined), finish: () => undefined }));

// The drawing library asks for the browser's `navigator` as it is read (as tests/app/mark-doors.test.ts lays it).
type FrameModule = typeof import('../../src/capture/frame-interface');
let frames: FrameModule;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  frames = await import('../../src/capture/frame-interface');
});
const namedWindow = (name: string) => frames.namedWindow(name);

/** The names every object inherits, from the language itself. */
const INHERITED = Object.getOwnPropertyNames(Object.prototype);
const WINDOWS = Object.keys(config.windows);
const TIERS = Object.keys(config.tiers);

/** The capture page before its stage is ready, at an address that names a window or none. */
function page(window: string | null) {
  vi.stubGlobal('window', {});
  return frames.installFrameInterface({ style: {} } as unknown as HTMLCanvasElement, { mode: 'capture', window, diagnostic: null });
}

describe('a window asked of the frame interface by name', () => {
  it('reads the language for names an object inherits, and the config for windows and tiers', () => {
    expect(INHERITED).toContain('constructor');
    expect(INHERITED.length).toBeGreaterThan(1);
    expect(WINDOWS.length).toBeGreaterThan(1);
    expect(TIERS.length).toBeGreaterThan(0);
    for (const name of INHERITED) { expect(WINDOWS, name).not.toContain(name); expect(TIERS, name).not.toContain(name); }
  });

  it.each(INHERITED)('refuses the name "%s", which no window bears, with the windows there are', (name) => {
    expect(() => namedWindow(name)).toThrow(`There is no window "${name}". The windows are: ${WINDOWS.join(', ')}.`);
  });

  it.each(WINDOWS)('gives the window "%s": the config\'s width and height, its reference shape\'s scale and touch', (name) => {
    const spec = namedWindow(name);
    const shape = referenceShapes[name]!;
    expect(spec.name).toBe(name);
    expect([spec.width, spec.height]).toEqual([config.windows[name]!.width, config.windows[name]!.height]);
    expect([spec.width, spec.height].every((n) => Number.isInteger(n) && n > 0)).toBe(true);
    expect([spec.deviceScale, spec.touch]).toEqual([shape.deviceScale, shape.touch]);
  });
});

describe('a window the config holds under a name an object inherits', () => {
  it.each(INHERITED)('"%s" is refused for the reference shape the plan does not have, and is lent none', async (name) => {
    // A config as the page's, with one window more under that name: the first window's own size.
    const more = { ...config, windows: { ...config.windows, [name]: { ...config.windows[WINDOWS[0]!]!, name } } };
    expect(Object.hasOwn(more.windows, name)).toBe(true);
    vi.resetModules();
    vi.doMock('virtual:showcase-config', () => ({ default: more }));
    try {
      const withMore = await import('../../src/capture/frame-interface');
      expect(() => withMore.namedWindow(name)).toThrow(`The window "${name}" has no reference shape in the plan`);
      expect(withMore.namedWindow(WINDOWS[0]!).name).toBe(WINDOWS[0]);
    } finally {
      vi.doUnmock('virtual:showcase-config');
      vi.resetModules();
    }
  });
});

describe('the page\'s own doors', () => {
  it.each(INHERITED)('the address `window=%s` is refused as the page opens', (name) => {
    expect(() => page(name)).toThrow(`There is no window "${name}".`);
  });

  it.each(INHERITED)('setWindow("%s") is refused and the window that stood stays', (name) => {
    const api = page(null);
    const before = api.info().window;
    expect(() => api.setWindow(name)).toThrow(`There is no window "${name}".`);
    expect(api.info().window).toEqual(before);
  });

  it.each(INHERITED)('setTier("%s") is refused and the tier that stood stays', (name) => {
    const api = page(null);
    const before = api.info().tier;
    expect(() => api.setTier(name)).toThrow(`There is no tier "${name}". The tiers are: ${TIERS.join(', ')}.`);
    expect(api.info().tier).toBe(before);
  });

  it('every window and every tier of the config is still taken by its name', () => {
    const api = page(null);
    for (const name of WINDOWS) { api.setWindow(name); expect((api.info().window as { name: string }).name).toBe(name); }
    for (const name of TIERS) { api.setTier(name); expect(api.info().tier).toBe(name); }
    for (const name of WINDOWS) expect((page(name).info().window as { name: string }).name).toBe(name);
  });
});
