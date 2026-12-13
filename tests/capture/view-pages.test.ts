// A VIEW OF NO STORED RIDE IS DRAWN IN A BROWSER OF ITS OWN (the lead's ruling of Dec 9, 2026, 10:08 AM MT: "a page
// of its own for each screens still, YES as a working cure, a failing test first ... NO tolerance in any check";
// the mapper's row O2318). Found on the build of main 988badfc: a screen's still is one picture for one command
// and another, by up to 12 pixels of 1 part in 255 in the letters of RIDE, after another history of its
// BROWSER. MEASURED Dec 9, 2026, MT, in the machine's Chromium on the first screen (title/first_ride, upright
// phone), each line a browser launched for it:
//   the browser's first page, the screen opened at once, after 3 s, or after a picture   ea97c41cce3d
//   a page before it that did no more than ask its screen and close                      331aef44625d
//   a page before it that loaded a ride and closed                                       875fd2ac96ec
//   a page before it that rode 840 steps, drew and closed at once                        331aef44625d
//   the same, the page before left open 3 s before it closed                             ea97c41cce3d
//   on the page of the ride itself, after 840 steps and a picture                        c78527a235f0
//   the same after the calls layout, screen and checkReplay, which draw nothing          a8f51af8d56c
// So a page of its own in the browser of the other views does NOT cure it (the first cure tried: the still of
// the game's first screen came out 331aef44625d, a third picture): what the browser did before reaches the
// page, by how long ago as well as by what. The cause is UNKNOWN. The picture of a screen is the one of a
// browser that did nothing before, and the tool launches one for it.
// The parts with no browser in them: how a window's views are laid on pages, and the engine on browsers made
// up for the test whose pictures carry how many pages their browser opened before and how many pictures their
// page drew before. The pictures themselves are drawn in the machine's Chromium (node tools/views.mjs <unit>),
// not here.
import { rmSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { at } from '../../tools/lib.mjs';
import { windowsAsked } from '../../tools/lib/game-page.mjs';
import { pagesOf, writeWindow } from '../../tools/views.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: none of this folder's files stands on the runner's own limit (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT; tests/capture/time-limits.test.ts), and this one writes pictures.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

/** Where the test's pictures are written, under a folder git ignores; taken away after each test. */
const OUT = 'out/work/test-view-pages';
afterEach(() => { rmSync(at(OUT), { recursive: true, force: true }); vi.unstubAllGlobals(); });

type Job = { entry: { name: string; kind: string; view: Record<string, unknown> }; replay: { path: string; replay: unknown } | null };
const screenStill = (name: string, screen: string): Job => ({ entry: { name, kind: 'still', view: { screen } }, replay: null });
const rideStill = (name: string, path: string, second: number): Job => ({ entry: { name, kind: 'still', view: { second } }, replay: { path, replay: {} } });

describe('the pages a window\'s views are drawn on', () => {
  it('lays the views of stored rides on one page, a ride\'s views together in the order of their places', () => {
    const jobs = [rideStill('late of b', 'b', 2), rideStill('of a', 'a', 1), rideStill('early of b', 'b', 1)];
    const pages = pagesOf(jobs) as Job[][];
    expect(pages.map((page) => page.map((j) => j.entry.name))).toEqual([['of a', 'early of b', 'late of b']]);
  });

  it('gives each view of no stored ride a page of its own, after the rides, in the order they were given', () => {
    const jobs = [screenStill('first screen', 'x'), rideStill('ride', 'a', 1), { entry: { name: 'route', kind: 'clip', view: { route: 'y' } }, replay: null }, screenStill('last screen', 'z')];
    const pages = pagesOf(jobs) as Job[][];
    expect(pages.map((page) => page.map((j) => j.entry.name))).toEqual([['ride'], ['first screen'], ['route'], ['last screen']]);
    // The jobs themselves, none made anew and none lost.
    expect(new Set(pages.flat())).toEqual(new Set(jobs));
  });

  it('opens no page for nothing: no rides, no page of rides; no views, no page', () => {
    expect((pagesOf([screenStill('alone', 'x')]) as Job[][]).map((page) => page.length)).toEqual([1]);
    expect(pagesOf([])).toEqual([]);
  });
});

/** The eight bytes a PNG begins with, and its first chunk's name: the file format's, no number of the game. */
const PNG_HEAD = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const FIRST_CHUNK = 'IHDR';

/** The head of a PNG that says a width and a height, and after it the words it was drawn with: a data URL, as gamePng gives one. */
function pngUrl(width: number, height: number, words: string): string {
  const sizes = Buffer.alloc(FIRST_CHUNK.length * 3);
  sizes.writeUInt32BE(width, FIRST_CHUNK.length);
  sizes.writeUInt32BE(height, FIRST_CHUNK.length * 2);
  const bytes = Buffer.concat([Buffer.from(PNG_HEAD), sizes.subarray(0, FIRST_CHUNK.length), Buffer.from(FIRST_CHUNK, 'latin1'), sizes.subarray(FIRST_CHUNK.length), Buffer.from(words, 'utf8')]);
  return `data:image/png;base64,${bytes.toString('base64')}`;
}

/**
 * A browser made up for the test. Each page of it holds a game whose picture carries the screen that stands,
 * HOW MANY PAGES THE BROWSER OPENED BEFORE THIS ONE and how many pictures the page drew before: the fault as
 * it was measured, made plain. `opened` counts the pages opened, `closed` the ones closed, `shut` says whether
 * the browser itself was closed.
 */
function browserOf(window: { width: number; height: number }): { browser: unknown; opened: () => number; closed: () => number; shut: () => boolean } {
  let opened = 0;
  let closed = 0;
  let shut = false;
  const newContext = (): Promise<unknown> => {
    const before = opened;
    opened += 1;
    let drawn = 0;
    let stands = { id: 'the page\'s first screen', moment: 'none' };
    const refuse = (): never => { throw new Error('the game made up for the test rides no ride'); };
    const showcase = {
      ready: Promise.resolve(),
      loadReplay: refuse, toTick: refuse, checkReplay: refuse, advance: refuse,
      run: () => null,
      layout: () => ({ capRow: 'none' }),
      openScreen: (id: string, moment = 'none') => { stands = { id, moment }; },
      screen: () => stands,
      gamePng: () => { const url = pngUrl(window.width, window.height, `${stands.id}/${stands.moment} after ${before} pages of this browser and ${drawn} pictures of this page`); drawn += 1; return url; },
    };
    const page = {
      on: () => undefined,
      goto: () => Promise.resolve(),
      // A call of the tool is run as the browser runs one: by its text, on the page's own window, which is the
      // game's (a function of the tool that names `window` means the page's, never a word of the tool's own).
      evaluate: (f: (given?: unknown) => unknown, given?: unknown) => {
        vi.stubGlobal('window', { showcase });
        const onPage = new Function(`return (${String(f)});`)() as (given?: unknown) => unknown;
        return Promise.resolve().then(() => onPage(given));
      },
    };
    return Promise.resolve({ route: () => Promise.resolve(), newPage: () => Promise.resolve(page), close: () => { closed += 1; return Promise.resolve(); } });
  };
  return { browser: { newContext, close: () => { shut = true; return Promise.resolve(); } }, opened: () => opened, closed: () => closed, shut: () => shut };
}

type Done = { name: string; sha256?: string; fault?: string; screen?: { id: string } };

describe('a still of a screen', () => {
  const window = (windowsAsked(null) as { name: string; width: number; height: number }[])[0]!;
  /** The browsers launched for single views, in the order they were asked for. */
  const launcher = (): { own: () => Promise<{ browser: unknown }>; made: ReturnType<typeof browserOf>[] } => {
    const made: ReturnType<typeof browserOf>[] = [];
    return { made, own: () => { const b = browserOf(window); made.push(b); return Promise.resolve({ browser: b.browser }); } };
  };
  const write = (browser: unknown, jobs: Job[], out: string, own: (() => Promise<{ browser: unknown }>) | null): Promise<Done[]> =>
    writeWindow(browser, 'http://the.test', window, jobs, 1, 1, out, false, null, own) as Promise<Done[]>;

  it('is the picture of a browser that did nothing before it, whatever views its window drew before', async () => {
    const lone = await write(browserOf(window).browser, [screenStill('still', 'second screen')], `${OUT}/alone`, launcher().own);
    expect(lone.map((d) => d.fault)).toEqual([undefined]);
    const both = await write(browserOf(window).browser, [screenStill('before', 'first screen'), screenStill('still', 'second screen')], `${OUT}/together`, launcher().own);
    expect(both.map((d) => d.fault)).toEqual([undefined, undefined]);
    expect(both.map((d) => d.screen?.id)).toEqual(['first screen', 'second screen']);
    // The same screen, the same picture: on a page of its own in one browser it carried the page opened before it.
    expect(both[1]!.sha256).toBe(lone[0]!.sha256);
    expect(both[0]!.sha256).not.toBe(both[1]!.sha256);
  });

  it('has a browser launched for it and closed after it, and opens no page in the browser of the other views', async () => {
    const shared = browserOf(window);
    const launched = launcher();
    const jobs = [screenStill('a', 'x'), screenStill('b', 'y'), screenStill('c', 'z')];
    const done = await write(shared.browser, jobs, `${OUT}/three`, launched.own);
    expect(done.map((d) => d.name)).toEqual(jobs.map((j) => j.entry.name));
    expect(done.map((d) => d.fault)).toEqual(jobs.map(() => undefined));
    expect(launched.made.length).toBe(jobs.length);
    // One page in each, closed, and the browser closed after it.
    expect(launched.made.map((b) => [b.opened(), b.closed(), b.shut()])).toEqual(jobs.map(() => [1, 1, true]));
    expect(shared.opened()).toBe(0);
    expect(shared.shut()).toBe(false);
  });

  it('is a fault by name where no browser of its own can be launched, and no picture of the other views\' browser', async () => {
    const shared = browserOf(window);
    const done = await write(shared.browser, [screenStill('still', 'x')], `${OUT}/none`, null);
    expect(done.length).toBe(1);
    expect(done[0]!.fault).toMatch(/browser of its own/);
    expect(done[0]!.sha256).toBeUndefined();
    expect(shared.opened()).toBe(0);
    // A launch that fails is the view's fault as well, said with the launch's own words.
    const failed = await write(shared.browser, [screenStill('still', 'x')], `${OUT}/failed`, () => Promise.reject(new Error('no browser on this machine')));
    expect(failed[0]!.fault).toMatch(/no browser on this machine/);
    expect(shared.opened()).toBe(0);
  });
});
