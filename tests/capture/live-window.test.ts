// A LIVE RIDE OF A TOUCH WINDOW IS OPENED AS ITS DEVICE OPENS IT, SAYS WHAT THE PAGE LAID, AND STOPS ON ANOTHER
// FAMILY (the keeper's row O3484, PICK 1676 of Dec 12, 2026, 9:24 PM MT: "a live ride of a touch window is opened
// as tests/doorways/window-opened.mjs opens it (the size in points, the device's scale, touch); the driver and
// the probe print in every log the family and the scale the page laid; a ride whose family is not the named
// window's own stops with a word. A failing test first.").
//
// WHY (the lead's kp110 of Dec 12, 2026, 9:33 PM MT, MEASURED by floor reader 1): on the LIVE address the page
// drops the window's name (src/app/mode.ts: "Never read in `live`") and lays a family by the window's points
// and its touch alone. A window opened by its pixels at one px a point is laid as the COMPUTER in all four
// windows, so every figure of a ride so opened "under the names ipad, phoneUpright and phoneSideways ... is a
// figure of the computer's lay in a window of that many pixels". The opener of the driven page
// (openGamePage) opens by pixels and may: the driven address names its window and the page lays that window's
// own family (MEASURED Dec 12, 2026, 10:17 PM MT, row O3482: all six openings their own family at scale 1).
//
// HELD of tools/lib/game-page.mjs:
//  1. deviceWindow(name) is, for every window of config/showcase.json, what openedAs(name) of
//     tests/doorways/window-opened.mjs is: the same family, the same context (points, px a point, touch); and
//     its points times its scale are the window's pixels in the config.
//  2. openLivePage opens the context of deviceWindow, goes to the PLAIN address (no word of a mode or a
//     window), says ONE line through the caller's `say` (console.log where none is given: no caller can leave
//     it out) with the window, the family and the scale the page laid, and hands the page with what was laid.
//  3. Where the page lays another family than the window's own it says the line, closes what it opened and
//     THROWS with the word: nothing of that window is ridden.
//  4. An address that carries a word of a mode or of a window is refused before anything is opened; a page that
//     never says ready is given up after the caller's patience; a window of no name is refused by name.
//  5. laidLine alone: its word for the own family and for another.
// NOT HELD HERE (said): what a real browser lays in such a context. That is a page's measure, ridden by a
// browser on the built page, and no test of Node (the measure of O3482 and floor reader 1's of kp110 are such).
// THE PAGE OF THIS TEST is a page of words: its `evaluate` calls the function it is given with a `window` that
// answers as window.showcase does, so the opener's own lines are ridden and no browser is opened.
// No number of the game is typed: every size is the config's or the data's; the patience is the test's own.
import { afterEach, describe, expect, it, vi } from 'vitest';
import showcase from '../../config/showcase.json';
import { openedAs } from '../doorways/window-opened.mjs';
import * as gamePage from '../../tools/lib/game-page.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on the runner's own limit, and at least 60,000
 * for a test that reads a carried file; tests/capture/time-limits.test.ts): each case loads the opener's file and the config.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

type Laid = { family: string | null; scale: number | null };
type Context = { viewport: { width: number; height: number }; deviceScaleFactor: number; hasTouch: boolean };
type Own = { name: string; family: string; widthPx: number; heightPx: number; context: Context };
type Opened = { page: unknown; own: Own; laid: Laid & Record<string, unknown>; line: string; address: string; close(): Promise<void> };
/** The doors this test asks of the opener's file (read through a cast: on the head before the cure they are not there, and each case says so by name). */
const doors = gamePage as unknown as {
  deviceWindow?: (name: string) => Own;
  laidLine?: (own: Own, laid: Laid | null) => { ok: boolean; text: string };
  openLivePage?: (browser: unknown, baseUrl: string, name: string, options?: { say?: (line: string) => void; address?: string; patienceMs?: number }) => Promise<Opened>;
};
const door = <K extends keyof typeof doors>(name: K): NonNullable<(typeof doors)[K]> => {
  const found = doors[name];
  if (typeof found !== 'function') throw new Error(`tools/lib/game-page.mjs has no ${name}: the opener of a live ride is not built (row O3484)`);
  return found as NonNullable<(typeof doors)[K]>;
};

const WINDOWS: string[] = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => (typeof entry === 'object' && entry !== null ? [name] : []));
const SIZE = showcase.windows as unknown as Record<string, { width: number; height: number }>;
/** The windows a finger touches, by the data's own word (openedAs), and the one that is not. */
const TOUCH = WINDOWS.filter((name) => openedAs(name).context.hasTouch === true);
const BASE = 'http://127.0.0.1:1/';
/** The test's own patience for a page that never answers: no number of the game. */
const SHORT_MS = 200;
/** What a page lays that lays the window's own: the family and the scale of the data's own word (openedAs); none is typed here. */
const ownLay = (name: string): Laid => {
  const tests = openedAs(name) as { family: string; context: Context };
  return { family: tests.family, scale: tests.context.deviceScaleFactor };
};

/** A browser of words. `lays`: what the page's layout answers; `ready`: the page's promise. It keeps what was asked of it. */
function browserOfWords(lays: Laid | null, ready: Promise<void> = Promise.resolve()) {
  const asked: { contexts: unknown[]; gone: string[]; closed: number; routes: number } = { contexts: [], gone: [], closed: 0, routes: 0 };
  const page = {
    on: () => undefined,
    goto: async (url: string) => { asked.gone.push(url); },
    evaluate: async (fn: (given: unknown) => unknown, given?: unknown) => fn(given),
  };
  const context = {
    route: async () => { asked.routes++; },
    addInitScript: async () => undefined,
    newPage: async () => page,
    close: async () => { asked.closed++; },
  };
  const browser = { newContext: async (options: unknown) => { asked.contexts.push(options); return context; } };
  const points = (name: string): Record<string, unknown> => {
    const { viewport, deviceScaleFactor, hasTouch } = openedAs(name).context as Context;
    return {
      devicePixelRatio: deviceScaleFactor, innerWidth: viewport.width, innerHeight: viewport.height,
      navigator: { maxTouchPoints: hasTouch ? 1 : 0 },
      showcase: { ready, layout: () => (lays === null ? null : { ...lays, widthPx: viewport.width * deviceScaleFactor, heightPx: viewport.height * deviceScaleFactor }) },
    };
  };
  return { browser, asked, stand: (name: string) => { (globalThis as { window?: unknown }).window = points(name); } };
}

describe('a live ride of a touch window is opened as its device opens it (row O3484)', () => {
  afterEach(() => { delete (globalThis as { window?: unknown }).window; });

  it('the config names windows, and a finger touches some of them', () => {
    expect(WINDOWS.length).toBeGreaterThan(0);
    expect(TOUCH.length).toBeGreaterThan(0);
    expect(TOUCH.length).toBeLessThan(WINDOWS.length);
  });

  it('deviceWindow is what tests/doorways/window-opened.mjs opens, for every window: the family, the points, the scale, touch', () => {
    const deviceWindow = door('deviceWindow');
    for (const name of WINDOWS) {
      const own = deviceWindow(name);
      const tests = openedAs(name) as { family: string; context: Context };
      expect(own.family, name).toBe(tests.family);
      expect(own.context, name).toEqual(tests.context);
      expect(own.name).toBe(name);
      expect([own.widthPx, own.heightPx], name).toEqual([SIZE[name]!.width, SIZE[name]!.height]);
      expect([own.context.viewport.width * own.context.deviceScaleFactor, own.context.viewport.height * own.context.deviceScaleFactor], `${name}: points times the scale are the window's pixels`).toEqual([SIZE[name]!.width, SIZE[name]!.height]);
    }
    expect(() => deviceWindow('no such window')).toThrow(/no such window/);
  });

  it('the line: the window, the family and the scale laid, and the word where the family is another', () => {
    const deviceWindow = door('deviceWindow');
    const laidLine = door('laidLine');
    for (const name of WINDOWS) {
      const own = deviceWindow(name);
      const scale = own.context.deviceScaleFactor;
      const good = laidLine(own, { family: own.family, scale });
      expect(good.ok, name).toBe(true);
      expect(good.text, name).toContain(name);
      expect(good.text, name).toContain(`the family ${own.family} at scale ${scale}`);
      expect(good.text, name).not.toContain('NOT THE WINDOW\'S OWN FAMILY');
      const other = WINDOWS.map((n) => deviceWindow(n).family).find((f) => f !== own.family)!;
      const bad = laidLine(own, { family: other, scale });
      expect(bad.ok, name).toBe(false);
      expect(bad.text, name).toContain(`the family ${other} at scale ${scale}`);
      expect(bad.text, name).toContain(`the window's own family is ${own.family}`);
      expect(bad.text, name).toContain('NOT THE WINDOW\'S OWN FAMILY');
      // A page that answers no layout is no pass.
      expect(laidLine(own, null).ok, name).toBe(false);
      expect(laidLine(own, { family: null, scale: null }).ok, name).toBe(false);
    }
  });

  it('openLivePage opens every window as its device, on the plain address, says its one line and hands what was laid', async () => {
    const openLivePage = door('openLivePage');
    for (const name of WINDOWS) {
      const tests = openedAs(name) as { family: string; context: Context };
      const words = browserOfWords({ family: tests.family, scale: tests.context.deviceScaleFactor });
      words.stand(name);
      const said: string[] = [];
      const opened = await openLivePage(words.browser, BASE, name, { say: (line) => said.push(line) });
      // The context is the device's: the points, the scale, touch; never the window's pixels at one px a point.
      expect(words.asked.contexts.length, name).toBe(1);
      expect(words.asked.contexts[0], name).toMatchObject(tests.context);
      // The plain address: the page is told no mode and no window.
      expect(words.asked.gone, name).toEqual([BASE]);
      expect(opened.address, name).toBe('');
      // One line, with the family and the scale the page laid.
      expect(said.length, name).toBe(1);
      expect(said[0], name).toContain(name);
      expect(said[0], name).toContain(`the family ${tests.family} at scale ${tests.context.deviceScaleFactor}`);
      expect(opened.line, name).toBe(said[0]);
      expect(opened.laid.family, name).toBe(tests.family);
      expect(opened.laid.scale, name).toBe(tests.context.deviceScaleFactor);
      expect(opened.own.family, name).toBe(tests.family);
      // Every request that leaves the machine is under the opener's route.
      expect(words.asked.routes, name).toBe(1);
      expect(words.asked.closed, name).toBe(0);
      await opened.close();
      expect(words.asked.closed, name).toBe(1);
    }
  });

  it('a touch window in which the page lays another family is not ridden: the line is said, what was opened is closed, and it throws with the word', async () => {
    const openLivePage = door('openLivePage');
    const deviceWindow = door('deviceWindow');
    // The family of a window no finger touches: what the page laid in every window opened by pixels (kp110).
    const untouched = deviceWindow(WINDOWS.find((name) => !TOUCH.includes(name))!).family;
    for (const name of TOUCH) {
      const own = deviceWindow(name);
      expect(own.family, name).not.toBe(untouched);
      const words = browserOfWords({ family: untouched, scale: own.context.deviceScaleFactor });
      words.stand(name);
      const said: string[] = [];
      let thrown: unknown = null;
      let handed: unknown = null;
      try { handed = await openLivePage(words.browser, BASE, name, { say: (line) => said.push(line) }); } catch (e) { thrown = e; }
      expect(handed, `${name}: no page is handed`).toBe(null);
      expect(String((thrown as Error | null)?.message), name).toContain('NOT THE WINDOW\'S OWN FAMILY');
      expect(String((thrown as Error | null)?.message), name).toContain(name);
      expect(said.length, `${name}: the line is said before the stop`).toBe(1);
      expect(said[0], name).toContain(`the family ${untouched}`);
      expect(said[0], name).toContain(`the window's own family is ${own.family}`);
      expect(words.asked.closed, `${name}: what was opened is closed`).toBe(1);
    }
  });

  it('a page that answers no layout is stopped as another family is', async () => {
    const openLivePage = door('openLivePage');
    const name = TOUCH[0]!;
    const words = browserOfWords(null);
    words.stand(name);
    const said: string[] = [];
    await expect(openLivePage(words.browser, BASE, name, { say: (line) => said.push(line) })).rejects.toThrow(/NOT THE WINDOW'S OWN FAMILY/);
    expect(said.length).toBe(1);
    expect(words.asked.closed).toBe(1);
  });

  it('an address with a word of a mode or of a window is refused before anything is opened; a window of no name is refused by name', async () => {
    const openLivePage = door('openLivePage');
    const name = TOUCH[0]!;
    for (const address of [`?mode=capture&window=${name}&scene=game`, `?window=${name}`, '?save=page&mode=autopilot']) {
      const words = browserOfWords(ownLay(name));
      words.stand(name);
      await expect(openLivePage(words.browser, BASE, name, { address, say: () => undefined }), address).rejects.toThrow(/live/);
      expect(words.asked.contexts.length, address).toBe(0);
      expect(words.asked.gone, address).toEqual([]);
    }
    // The page of a window's own lay: the window of no name is refused before any page is read.
    const words = browserOfWords(ownLay(name));
    await expect(openLivePage(words.browser, BASE, 'no such window', { say: () => undefined })).rejects.toThrow(/no such window/);
    expect(words.asked.contexts.length).toBe(0);
  });

  it('a page that never says ready is given up after the caller\'s patience, and closed', async () => {
    const openLivePage = door('openLivePage');
    const name = TOUCH[0]!;
    const words = browserOfWords(ownLay(name), new Promise<void>(() => undefined));
    words.stand(name);
    const said: string[] = [];
    await expect(openLivePage(words.browser, BASE, name, { say: (line) => said.push(line), patienceMs: SHORT_MS })).rejects.toThrow(/ready/);
    expect(said).toEqual([]);
    expect(words.asked.closed).toBe(1);
  });
});
