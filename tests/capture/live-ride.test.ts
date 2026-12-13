// THE DRIVER OF A LIVE RIDE OPENS EVERY WINDOW BY THE OPENER, SAYS WHAT THE PAGE LAID IN EVERY LOG, AND RIDES NO
// WINDOW WHOSE FAMILY IS NOT ITS OWN (the keeper's row O3484, PICK 1676 of Dec 12, 2026, 9:24 PM MT: "a live ride
// of a touch window is opened as tests/doorways/window-opened.mjs opens it (the size in points, the device's
// scale, touch); the driver and the probe print in every log the family and the scale the page laid; a ride whose
// family is not the named window's own stops with a word. A failing test first."; the lead's cap102 of Dec 13,
// 2026, 4:53 AM MT: "The driver of a live ride is a tool of YOUR paths: a new file under tools (tools/live-ride.mjs
// or a name of your pick) that opens every window by openLivePage, prints laidLine in every log and stops with
// the word where the family the page laid is not the named windows own.").
//
// WHY: until this head the driver of a live ride was a scratch file of a floor reader, on no path of main
// (hand3.mjs, 251 lines, read whole Dec 13, 2026, 4:55 AM MT): with --live it opened each window by its pixels at
// one px a point and read no family, so its rides under the names ipad, phoneUpright and phoneSideways were
// rides of the computer's lay (the lead's kp110 of Dec 12, 2026). The opener (tools/lib/game-page.mjs,
// openLivePage) stands since the first head of this row; no driver opened by it.
//
// HELD of tools/live-ride.mjs:
//  1. rideWindows opens every window asked, in the order asked, by openLivePage: each as its device (the points,
//     the scale, touch), on the plain address. The log holds each window's line of what the page laid ONCE, and
//     before any line of that window's hands. The hands are handed the open page, the window's own shape, what
//     the page laid, that line, and a `say` whose lines go into the same log under the window's name. What was
//     opened for a window is closed before the next is opened.
//  2. A window in which the page lays another family than its own is NOT RIDDEN: its hands are never called,
//     the log holds the line with the word, what was opened is closed, and the run is not ok. The other windows
//     are ridden.
//  3. Hands that stop with a fault: said in the log with the words NOT RIDDEN TO ITS END, what was opened is
//     closed, the run is not ok; the other windows are ridden.
//  4. After the hands, for every window opened: the faults the page said and the requests that would have left
//     this machine (all refused by the opener) are said in the log, each by name, and kept in the window's row.
//  5. The command (main) refuses before a browser or a server is started: a word that is not its own, a bare
//     word, no --hands, a hands file that is not there or gives no function, a window of no name, a folder of
//     --dist that holds no built page. It builds nothing.
//  6. The command rides the windows asked with the hands of the file, writes its record with every window's
//     line, closes the browser and the server, and gives 0 where every window was ridden and 1 where not.
//  7. The driver's own text opens no page by itself: every page is the opener's (read in the text).
// NOT HELD HERE (said): what a real browser lays, and that a real page is ridden. That is a browser's measure on
// the built page (the record of the head names it). THE PAGE OF THIS TEST is a page of words, as in
// tests/capture/live-window.test.ts: no browser and no server is started by any case of this file; the
// command's two doors to them (launch, serveDist) are handed in by the test, as words.
// WRITES: one folder of its own under the ignored out/work/, taken out when the file ends.
// No number of the game is typed: every size is the config's or the data's; the patience is the test's own.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import showcase from '../../config/showcase.json';
import { openedAs } from '../doorways/window-opened.mjs';
import { at } from '../../tools/lib.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on the runner's own limit, and at least 60,000
 * for a test that reads a carried file; tests/capture/time-limits.test.ts): each case loads the driver's file and the config.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

type Laid = { family: string | null; scale: number | null };
type Context = { viewport: { width: number; height: number }; deviceScaleFactor: number; hasTouch: boolean };
type Own = { name: string; family: string; widthPx: number; heightPx: number; context: Context };
type Ride = { page: Page; window: Own; laid: Laid & Record<string, unknown>; line: string; say: (line: string) => void; out: string | null };
type Hands = (ride: Ride) => Promise<void> | void;
type Row = { window: string; line: string | null; laid: (Laid & Record<string, unknown>) | null; ridden: boolean; why: string | null; faults: string[]; outside: string[] };
type Ridden = { ok: boolean; rows: Row[] };
type Asked = { _?: string[]; [word: string]: unknown };
type Doors = { launch: () => Promise<{ browser: unknown; version: string; drawing: string }>; serveDist: (dir: string) => Promise<{ url: string; close: () => Promise<void> }> };
/** What this test asks of the driver's file (read through a cast: on the head before the cure the file is not there, and each case says so by name). */
type Driver = {
  WORDS: Record<string, 'value' | 'alone' | 'either'>;
  NOT_RIDDEN: string;
  rideWindows: (ask: { browser: unknown; baseUrl: string; names: string[]; hands: Hands; say: (line: string) => void; out?: string | null }) => Promise<Ridden>;
  main: (a: Asked, doors: Doors) => Promise<number>;
};

/** The driver's file, from the repo's top, and from this file. */
const TOOL = 'tools/live-ride.mjs';
const TOOL_FROM_HERE = '../../tools/live-ride.mjs';
/** The driver, loaded where a case asks it: on the head before the cure it is not there, and the case says so. */
async function driver(): Promise<Driver> {
  if (!existsSync(at(TOOL))) throw new Error(`${TOOL} is not there: the driver of a live ride is not built (row O3484, the lead's cap102)`);
  return (await import(/* @vite-ignore */ TOOL_FROM_HERE)) as Driver;
}

const WINDOWS: string[] = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => (typeof entry === 'object' && entry !== null ? [name] : []));
/** A window as the data opens it (openedAs): the family and the browser's context; none is typed here. */
const data = (name: string): { family: string; context: Context } => openedAs(name) as { family: string; context: Context };
/** The windows a finger touches, by the data's own word, and the family of one that no finger touches. */
const TOUCH = WINDOWS.filter((name) => data(name).context.hasTouch === true);
const UNTOUCHED_FAMILY = data(WINDOWS.find((name) => !TOUCH.includes(name)) ?? '').family;
const BASE = 'http://127.0.0.1:1/';
/** An address that leaves this machine, and a fault a page says: words of the test's own. */
const OUTSIDE = 'https://elsewhere.invalid/a-file';
const FAULT = 'a fault of the page of words';
/** The word of the opener's stop, as tools/lib/game-page.mjs says it (tests/capture/live-window.test.ts holds it there). */
const WORD = 'NOT THE WINDOW\'S OWN FAMILY';
/** What a page lays that lays the window's own. */
const ownLay = (name: string): Laid => ({ family: data(name).family, scale: data(name).context.deviceScaleFactor });

type Page = { on: (what: string, heard: (given: unknown) => void) => void; goto: (url: string) => Promise<void>; evaluate: (fn: (given: unknown) => unknown, given?: unknown) => Promise<unknown>; name: string };

/**
 * A browser of words. `lays`: for each window what its page's layout answers (the window's own lay where the
 * window is not named). It tells the window of a context by the context itself (the data's points, scale and
 * touch), stands that window's page of words before the opener reads it, and keeps what was asked of it.
 */
function browserOfWords(lays: Record<string, Laid | null> = {}) {
  const asked: { opened: string[]; gone: string[]; closed: string[]; pages: Record<string, { faults: ((given: unknown) => void)[]; route: ((route: unknown) => unknown) | null }> } = { opened: [], gone: [], closed: [], pages: {} };
  const windowOf = (options: Context): string => {
    const found = WINDOWS.find((name) => {
      const { viewport, deviceScaleFactor, hasTouch } = data(name).context;
      return viewport.width === options.viewport.width && viewport.height === options.viewport.height && deviceScaleFactor === options.deviceScaleFactor && hasTouch === options.hasTouch;
    });
    if (found === undefined) throw new Error(`the browser of words was asked for a context that is no window's as its device opens it: ${JSON.stringify(options)}`);
    return found;
  };
  const browser = {
    newContext: async (options: Context) => {
      const name = windowOf(options);
      if (asked.opened.length !== asked.closed.length) throw new Error(`${name} was opened while ${asked.opened[asked.opened.length - 1]} was still open`);
      asked.opened.push(name);
      const kept: { faults: ((given: unknown) => void)[]; route: ((route: unknown) => unknown) | null } = { faults: [], route: null };
      asked.pages[name] = kept;
      const { viewport, deviceScaleFactor, hasTouch } = data(name).context;
      const lay = name in lays ? lays[name]! : ownLay(name);
      (globalThis as { window?: unknown }).window = {
        devicePixelRatio: deviceScaleFactor, innerWidth: viewport.width, innerHeight: viewport.height,
        navigator: { maxTouchPoints: hasTouch ? 1 : 0 },
        showcase: { ready: Promise.resolve(), layout: () => (lay === null ? null : { ...lay, widthPx: viewport.width * deviceScaleFactor, heightPx: viewport.height * deviceScaleFactor }) },
      };
      const page: Page = {
        name,
        on: (what, heard) => { if (what === 'pageerror') kept.faults.push(heard); },
        goto: async (url) => { asked.gone.push(url); },
        evaluate: async (fn, given) => fn(given),
      };
      return {
        route: async (_what: string, handler: (route: unknown) => unknown) => { kept.route = handler; },
        addInitScript: async () => undefined,
        newPage: async () => page,
        close: async () => { asked.closed.push(name); },
      };
    },
  };
  /** The page of `name` says a fault, and asks for an address that leaves this machine: what the opener's own ears and route then keep. */
  const trouble = (name: string): { aborted: number } => {
    const kept = asked.pages[name]!;
    const count = { aborted: 0 };
    for (const heard of kept.faults) heard(new Error(FAULT));
    kept.route?.({ request: () => ({ url: () => OUTSIDE }), continue: () => undefined, abort: () => { count.aborted++; } });
    return count;
  };
  return { browser, asked, trouble };
}

/** The folder of this file's own under the ignored out/work/: the hands files and the records of its cases. */
mkdirSync(at('out/work'), { recursive: true });
const SCRATCH = mkdtempSync(join(at('out/work'), 'live-ride-test-'));
afterAll(() => { rmSync(SCRATCH, { recursive: true, force: true }); });
/** A folder that holds a built page as serveDist asks one (an index.html), of words: no case serves it. */
const BUILT = join(SCRATCH, 'built');
mkdirSync(BUILT, { recursive: true });
writeFileSync(join(BUILT, 'index.html'), '<!doctype html><title>a page of words</title>\n');
/** A hands file: its one function says a line and keeps the window's name on the page of words. */
const HANDS = join(SCRATCH, 'hands.mjs');
writeFileSync(HANDS, 'export default async function hands({ page, window, say }) {\n  say(`the hands ride ${window.name}`);\n  page.ridden = window.name;\n}\n');
/** A file that gives no function. */
const NO_HANDS = join(SCRATCH, 'no-hands.mjs');
writeFileSync(NO_HANDS, 'export const hands = 1;\n');

/** The command's two doors as words: they count what was started and closed, and hand the browser of words. */
function doorsOfWords(browser: unknown) {
  const count = { launched: 0, served: [] as string[], browserClosed: 0, serverClosed: 0 };
  const doors: Doors = {
    launch: async () => { count.launched++; return { browser: Object.assign(browser as object, { close: async () => { count.browserClosed++; } }), version: 'a browser of words', drawing: 'words' }; },
    serveDist: async (dir) => { count.served.push(dir); return { url: BASE, close: async () => { count.serverClosed++; } }; },
  };
  return { doors, count };
}

describe('the driver of a live ride (row O3484, the lead\'s cap102)', () => {
  afterEach(() => { delete (globalThis as { window?: unknown }).window; });

  it('the config names windows, and a finger touches some of them', () => {
    expect(WINDOWS.length).toBeGreaterThan(1);
    expect(TOUCH.length).toBeGreaterThan(0);
    expect(TOUCH.length).toBeLessThan(WINDOWS.length);
  });

  it('opens every window asked by the opener, in order, says what the page laid once and before the hands, and hands the hands the page', async () => {
    const { rideWindows } = await driver();
    const words = browserOfWords();
    const log: string[] = [];
    const handed: Ride[] = [];
    const openAtHands: number[] = [];
    const ridden = await rideWindows({
      browser: words.browser, baseUrl: BASE, names: WINDOWS, say: (line) => log.push(line),
      hands: (ride) => { handed.push(ride); openAtHands.push(words.asked.closed.length); ride.say('a line of the hands'); },
    });
    expect(ridden.ok).toBe(true);
    // Every window, as its device (the browser of words refuses any other context), in the order asked, on the plain address.
    expect(words.asked.opened).toEqual(WINDOWS);
    expect(words.asked.gone).toEqual(WINDOWS.map(() => BASE));
    expect(words.asked.closed).toEqual(WINDOWS);
    // The hands of the k-th window rode while its own page alone was open.
    expect(openAtHands).toEqual(WINDOWS.map((_, k) => k));
    expect(ridden.rows.map((row) => row.window)).toEqual(WINDOWS);
    WINDOWS.forEach((name, k) => {
      const own = data(name);
      const laidWords = `${name}: opened as its device`;
      const lines = log.filter((line) => line.startsWith(laidWords));
      // The line of what the page laid: once in the log, with the family and the scale.
      expect(lines.length, name).toBe(1);
      expect(lines[0], name).toContain(`the page laid the family ${own.family} at scale ${own.context.deviceScaleFactor}`);
      expect(lines[0], name).toContain(`the window's own family is ${own.family}`);
      expect(lines[0], name).not.toContain(WORD);
      // Before the hands' own line, which stands in the same log under the window's name.
      const handsLine = log.findIndex((line) => line.startsWith(`${name}: `) && line.includes('a line of the hands'));
      expect(handsLine, name).toBeGreaterThan(log.indexOf(lines[0]!));
      // What the hands are handed.
      const ride = handed[k]!;
      expect(ride.page.name, name).toBe(name);
      expect(ride.window.name, name).toBe(name);
      expect(ride.window.family, name).toBe(own.family);
      expect(ride.window.context, name).toMatchObject(own.context);
      expect(ride.laid.family, name).toBe(own.family);
      expect(ride.line, name).toBe(lines[0]);
      // The window's row.
      const row = ridden.rows[k]!;
      expect(row.ridden, name).toBe(true);
      expect(row.why, name).toBeNull();
      expect(row.line, name).toBe(lines[0]);
      expect(row.laid?.family, name).toBe(own.family);
    });
  });

  it('a window in which the page lays another family is not ridden, with the word in the log; the others are ridden', async () => {
    const { rideWindows } = await driver();
    for (const wrong of TOUCH) {
      expect(data(wrong).family, wrong).not.toBe(UNTOUCHED_FAMILY);
      const words = browserOfWords({ [wrong]: { family: UNTOUCHED_FAMILY, scale: data(wrong).context.deviceScaleFactor } });
      const log: string[] = [];
      const rode: string[] = [];
      const ridden = await rideWindows({ browser: words.browser, baseUrl: BASE, names: WINDOWS, say: (line) => log.push(line), hands: (ride) => { rode.push(ride.window.name); } });
      expect(ridden.ok, wrong).toBe(false);
      expect(rode, `${wrong}: its hands are never called, the others' are`).toEqual(WINDOWS.filter((name) => name !== wrong));
      // Every window was opened and closed: the wrong one too, by the opener.
      expect(words.asked.opened, wrong).toEqual(WINDOWS);
      expect(words.asked.closed, wrong).toEqual(WINDOWS);
      const lines = log.filter((line) => line.startsWith(`${wrong}: opened as its device`));
      expect(lines.length, wrong).toBe(1);
      expect(lines[0], wrong).toContain(`the page laid the family ${UNTOUCHED_FAMILY}`);
      expect(lines[0], wrong).toContain(`the window's own family is ${data(wrong).family}`);
      expect(lines[0], wrong).toContain(WORD);
      const row = ridden.rows.find((r) => r.window === wrong)!;
      expect(row.ridden, wrong).toBe(false);
      expect(row.why, wrong).toContain(WORD);
      expect(row.line, wrong).toBe(lines[0]);
      for (const other of ridden.rows.filter((r) => r.window !== wrong)) expect(other.ridden, `${wrong}: ${other.window}`).toBe(true);
    }
  });

  it('a page that answers no layout is not ridden either', async () => {
    const { rideWindows } = await driver();
    const name = TOUCH[0]!;
    const words = browserOfWords({ [name]: null });
    const log: string[] = [];
    const rode: string[] = [];
    const ridden = await rideWindows({ browser: words.browser, baseUrl: BASE, names: [name], say: (line) => log.push(line), hands: (ride) => { rode.push(ride.window.name); } });
    expect(ridden.ok).toBe(false);
    expect(rode).toEqual([]);
    expect(log.some((line) => line.includes(WORD))).toBe(true);
    expect(words.asked.closed).toEqual([name]);
  });

  it('hands that stop with a fault: said with the words of the driver, the page closed, the run not ok, the others ridden', async () => {
    const { rideWindows, NOT_RIDDEN } = await driver();
    const stops = WINDOWS[0]!;
    const words = browserOfWords();
    const log: string[] = [];
    const rode: string[] = [];
    const ridden = await rideWindows({
      browser: words.browser, baseUrl: BASE, names: WINDOWS, say: (line) => log.push(line),
      hands: (ride) => { if (ride.window.name === stops) throw new Error('the hands of the test stop here'); rode.push(ride.window.name); },
    });
    expect(typeof NOT_RIDDEN).toBe('string');
    expect(NOT_RIDDEN.length).toBeGreaterThan(0);
    expect(ridden.ok).toBe(false);
    expect(rode).toEqual(WINDOWS.slice(1));
    expect(words.asked.closed).toEqual(WINDOWS);
    const said = log.filter((line) => line.startsWith(`${stops}: `) && line.includes(NOT_RIDDEN));
    expect(said.length).toBe(1);
    expect(said[0]).toContain('the hands of the test stop here');
    const row = ridden.rows[0]!;
    expect(row.ridden).toBe(false);
    expect(row.why).toContain('the hands of the test stop here');
    // Its line of what the page laid stands all the same: the page was the window's own.
    expect(row.line).toContain(`the window's own family is ${data(stops).family}`);
  });

  it('says, after the hands, the faults the page said and the requests that would have left this machine, each by name', async () => {
    const { rideWindows } = await driver();
    const name = WINDOWS[0]!;
    const quiet = WINDOWS[1]!;
    const words = browserOfWords();
    const log: string[] = [];
    let aborted = 0;
    const ridden = await rideWindows({
      browser: words.browser, baseUrl: BASE, names: [name, quiet], say: (line) => log.push(line),
      hands: (ride) => { if (ride.window.name === name) aborted = words.trouble(name).aborted; ride.say('the hands are done'); },
    });
    // The opener's own route refused it: the driver adds no route of its own and lets nothing through.
    expect(aborted).toBe(1);
    expect(ridden.ok).toBe(true);
    const row = ridden.rows[0]!;
    expect(row.faults).toEqual([FAULT]);
    expect(row.outside).toEqual([OUTSIDE]);
    const after = log.slice(log.findIndex((line) => line.startsWith(`${name}: `) && line.includes('the hands are done')) + 1).filter((line) => line.startsWith(`${name}: `));
    expect(after.some((line) => line.includes(FAULT)), 'the fault by name').toBe(true);
    expect(after.some((line) => line.includes(OUTSIDE)), 'the refused address by name').toBe(true);
    // A window whose page said nothing and asked for nothing outside says so in numbers of its own.
    expect(ridden.rows[1]!.faults).toEqual([]);
    expect(ridden.rows[1]!.outside).toEqual([]);
    expect(log.filter((line) => line.startsWith(`${quiet}: `)).some((line) => line.includes(FAULT) || line.includes(OUTSIDE))).toBe(false);
  });

  it('the command refuses, before a browser or a server is started, what it does not know and what it cannot ride', async () => {
    const { main, WORDS } = await driver();
    expect(Object.keys(WORDS)).toContain('hands');
    const refused: [string, Asked, RegExp][] = [
      ['a word that is not its own', { _: [], hands: HANDS, dist: BUILT, 'no-such-word': true }, /has no word --no-such-word/],
      ['a bare word', { _: ['a-bare-word'], hands: HANDS, dist: BUILT }, /takes no word without -- before it/],
      ['no hands', { _: [], dist: BUILT }, /--hands/],
      ['hands left without their file', { _: [], hands: true, dist: BUILT }, /--hands takes a value after it/],
      ['a hands file that is not there', { _: [], hands: join(SCRATCH, 'no-such-hands.mjs'), dist: BUILT }, /no-such-hands\.mjs/],
      ['a hands file that gives no function', { _: [], hands: NO_HANDS, dist: BUILT }, /no-hands\.mjs/],
      ['a window of no name', { _: [], hands: HANDS, dist: BUILT, window: 'no such window' }, /no such window/],
      ['a folder that holds no built page', { _: [], hands: HANDS, dist: join(SCRATCH, 'not-built') }, /not-built/],
    ];
    for (const [what, asked, words] of refused) {
      const { doors, count } = doorsOfWords(browserOfWords().browser);
      await expect(main(asked, doors), what).rejects.toThrow(words);
      expect(count.launched, `${what}: no browser is started`).toBe(0);
      expect(count.served, `${what}: no server is started`).toEqual([]);
    }
  });

  it('the command rides the windows asked with the hands of the file, writes its record with every line, and closes what it started', async () => {
    const { main } = await driver();
    // All windows, each its own lay: 0.
    {
      const words = browserOfWords();
      const { doors, count } = doorsOfWords(words.browser);
      const out = join(SCRATCH, 'record-all');
      expect(await main({ _: [], hands: HANDS, dist: BUILT, out }, doors)).toBe(0);
      expect(count).toEqual({ launched: 1, served: [BUILT], browserClosed: 1, serverClosed: 1 });
      expect(words.asked.opened).toEqual(WINDOWS);
      expect(words.asked.closed).toEqual(WINDOWS);
      const record = JSON.parse(readFileSync(join(out, 'record.json'), 'utf8')) as { ok: boolean; hands: string; dist: string; rows: Row[] };
      expect(record.ok).toBe(true);
      expect(record.hands).toBe(HANDS);
      expect(record.dist).toBe(BUILT);
      expect(record.rows.map((row) => row.window)).toEqual(WINDOWS);
      for (const row of record.rows) {
        expect(row.ridden, row.window).toBe(true);
        expect(row.line, row.window).toContain(`${row.window}: opened as its device`);
        expect(row.line, row.window).toContain(`the page laid the family ${data(row.window).family}`);
      }
    }
    // The windows of --window alone, in the order said; one of them lays another family: 1, and the record says which.
    {
      const wrong = TOUCH[0]!;
      const other = WINDOWS.find((name) => name !== wrong)!;
      const words = browserOfWords({ [wrong]: { family: UNTOUCHED_FAMILY, scale: data(wrong).context.deviceScaleFactor } });
      const { doors, count } = doorsOfWords(words.browser);
      const out = join(SCRATCH, 'record-wrong');
      expect(await main({ _: [], hands: HANDS, dist: BUILT, out, window: `${wrong},${other}` }, doors)).toBe(1);
      expect(count).toEqual({ launched: 1, served: [BUILT], browserClosed: 1, serverClosed: 1 });
      expect(words.asked.opened).toEqual([wrong, other]);
      const record = JSON.parse(readFileSync(join(out, 'record.json'), 'utf8')) as { ok: boolean; rows: Row[] };
      expect(record.ok).toBe(false);
      expect(record.rows.map((row) => [row.window, row.ridden])).toEqual([[wrong, false], [other, true]]);
      expect(record.rows[0]!.line).toContain(WORD);
    }
  });

  it('the driver\'s own text opens no page by itself: every page is the opener\'s', async () => {
    await driver();
    // The lines of code alone: a line of a comment may name what the code must not do.
    const code = readFileSync(at(TOOL), 'utf8').split('\n').filter((line) => !/^\s*(\/\/|\/?\*)/.test(line)).join('\n');
    expect(code).toContain('openLivePage(');
    for (const never of ['newContext(', '.goto(', 'openGamePage', 'openPage(', 'mode=', 'ensureBuilt']) expect(code.includes(never), never).toBe(false);
  });
});
