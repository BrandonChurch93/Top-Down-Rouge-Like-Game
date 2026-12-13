// THE MEASURE OF ROW O3482 ON THE LIVE ADDRESS: BY PIXELS AGAINST BY POINTS, THE TOUCH WINDOWS, THE TITLE AND THE
// FIRST LEVEL UP CHOICE (the keeper's pick 2586 of Dec 13, 2026, 5:36 AM MT: "the same pairs (the three touch
// windows; the title and the first Level up choice; by pixels against by points with the device's scale) on the
// LIVE address, held by ONE test of tests/capture"; the lead's cap99 of Dec 12, 2026, 9:15 PM MT: "Count the
// pixels that differ and send the two stills of the worst pair on one sheet"; his cap100 of 10:42 PM, which
// closed the DRIVEN address: "The LIVE address is not measured and stays UNKNOWN").
//
// WHY ONE TEST AND ONE TOOL: the figure is a browser's on the built page, and the test list has neither. So the
// figure is taken by tests/capture/live-pairs.mjs, ridden by hand (its head says how), and THIS file holds two
// things on every main: what the page's own rule lays in the two openings, and that the tool measures as its
// head says.
//
// HELD:
//  1. BY THE PAGE'S OWN RULE (src/ui/window-rule.ts, layoutWindow, which the live page lays by): a touch window
//     opened BY POINTS (deviceWindow of tools/lib/game-page.mjs: the points, the device's scale, touch) is laid
//     as its own family, every one; opened BY PIXELS (the tool's pixelsContext) NOT every touch window is laid
//     the same on the glass (the family, the pixels a unit, the safe box, the block). So on the live address an
//     opening by pixels is no stand-in for the device.
//  2. pixelsContext is what the opener of the DRIVEN page opens (openGamePage), for every window: read from the
//     opener itself, ridden on a browser of words.
//  3. differ, on pictures the test makes: none for the same picture; the count of pixels with any channel other
//     and of those past EDGE, the greatest step, the box; two sizes said as such and every pixel counted.
//  4. worstOf: the most pixels past EDGE, then the most of any; a pair NOT MEASURED is never the worst and
//     never counted; a pair whose screen moved is not the worst while one at rest is measured; none where
//     nothing was measured. sheetOf: no sheet of two equal stills; a sheet of two
//     that differ, with what proves it.
//  5. openLiveByPixels: the context of pixelsContext; the PLAIN address; ONE line with the family and the scale
//     the page laid; ANOTHER family than the window's own does NOT stop it (it is what is measured) and is said
//     in the line; a page that never says ready is given up and closed.
//  6. twoScreens: the Title at rest, RIDE by the page's own door, real keys held, the page's own Pause resumed by
//     its door, the hand at rest: a screen is taken still after still until two in a row are the same, and
//     those two are kept; a hand that is dealt is waited for; one that never rests is handed as it moves and
//     said so. A Title that never stands, a ride that stands still, a hand that never comes: each said with
//     its reason and no still of it handed.
//  7. measurePairs: each window opened by points and then by pixels, what was opened closed before the next;
//     the figure of each pair and its floor; a screen one opening did not reach, and a window one opening
//     refused, are NOT MEASURED, the run is not ok, and the other windows are measured.
//  8. The command (main) refuses before a browser or a server is started: a word that is not its own, a bare
//     word, a window of no name, no touch window asked, a folder that holds no built page.
//  9. The command opens every touch window of the config first as its device (the opener of a live page) and
//     then by pixels, both on the plain address; writes its record, the stills and the sheet of the worst pair
//     where the two differ; closes the browser and the server; 0 where every pair was measured, 1 where not.
// NOT HELD HERE (said): what a real browser draws. That is the tool's ride on the built page; the record of the
// head names it, with its tree. THE PAGE OF THIS TEST is a page of words, as in tests/capture/live-ride.test.ts:
// no browser and no server is started by any case of this file.
// WRITES: one folder of its own under the ignored out/work/, taken out when the file ends.
// No number of the game is typed: every size is the config's or the data's; the pictures, the spans and the
// counts of the made cases are the test's own.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { layoutWindow } from '../../src/ui/window-rule';
import type { WindowLayout } from '../../src/ui/window-rule';
import { at } from '../../tools/lib.mjs';
import { deviceWindow, openGamePage, windowsAsked } from '../../tools/lib/game-page.mjs';
import { blank, decodePng, encodePng, sha256 } from '../../tools/lib/png.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on the runner's own limit, and at least 60,000
 * for a test that reads a carried file; tests/capture/time-limits.test.ts): each case loads the tool's file and the config.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

type Context = { viewport: { width: number; height: number }; deviceScaleFactor: number; hasTouch: boolean };
type Own = { name: string; family: string; widthPx: number; heightPx: number; context: Context };
type Asked = { name: string; width: number; height: number; touch?: boolean };
type Laid = { family: string | null; scale: number | null };
type Figure = { sizes: number[][]; sameSize: boolean; pixels: number; any: number | null; pastEdge: number | null; greatest: number | null; box: number[] | null };
type Spans = { title: number; start: number; hand: number; steer: number; settle: number };
type Screen = { stills: Uint8Array[] | null; why?: string; rest?: boolean; taken?: number; at?: { screen: string; tick: number | null } };
type PairRow = { window: string; screen: string; measured: boolean; why: string | null; files: string[] | null; sha256: string[] | null; differ: Figure | null; floor: { points: Figure; pixels: Figure } | null; rest: { points: boolean; pixels: boolean } | null; taken: { points: number; pixels: number } | null };
type Opening = { window: string; way: string; opened: boolean; laid: Laid | null; why: string | null; faults: string[]; outside: string[] };
type Measured = { ok: boolean; rows: PairRow[]; openings: Opening[]; stills: Record<string, Uint8Array[]> };
type OpenedPage = { page: unknown; laid: Laid; faults: string[]; outside: string[]; close: () => Promise<void> };
type Words = { _?: string[]; [word: string]: unknown };
type Doors = { launch: () => Promise<{ browser: unknown; version: string; drawing: string }>; serveDist: (dir: string) => Promise<{ url: string; close: () => Promise<void> }> };
/** What this test asks of the tool's file (read through a cast: on the head before the tool it is not there, and each case says so by name). */
type Tool = {
  WORDS: Record<string, 'value' | 'alone' | 'either'>;
  EDGE: number;
  WAYS: string[];
  SCREENS: string[];
  NOT_MEASURED: string;
  STILL_HOLDS: number;
  REST_STILLS: number;
  NOT_AT_REST: string;
  RIDE: string;
  RESUME: string;
  HAND: string;
  PAUSE: string;
  pixelsContext: (window: Asked) => Context;
  differ: (a: Uint8Array, b: Uint8Array) => Figure;
  told: (d: Figure) => string;
  worstOf: <R extends { measured: boolean; differ?: Figure | null; rest?: { points: boolean; pixels: boolean } | null }>(rows: R[]) => R | null;
  sheetOf: (left: Uint8Array, right: Uint8Array) => { bytes: Uint8Array; size: number[]; proved: string } | null;
  openLiveByPixels: (browser: unknown, baseUrl: string, window: Asked, options: { say: (line: string) => void; patienceMs?: number }) => Promise<OpenedPage & { own: Own; line: string }>;
  twoScreens: (page: unknown, say: (line: string) => void, spans?: Spans) => Promise<{ title: Screen; hand: Screen }>;
  measurePairs: (asked: { windows: Asked[]; open: (way: string, window: Asked) => Promise<OpenedPage>; say: (line: string) => void; out?: string | null; spans?: Spans }) => Promise<Measured>;
  main: (a: Words, doors: Doors) => Promise<number>;
};

/** The tool's file, from the repo's top, and from this file. */
const TOOL = 'tests/capture/live-pairs.mjs';
const TOOL_FROM_HERE = './live-pairs.mjs';
/** The tool, loaded where a case asks it: on the head before it is built it is not there, and the case says so. */
async function tool(): Promise<Tool> {
  if (!existsSync(at(TOOL))) throw new Error(`${TOOL} is not there: the measure of the live address is not built (row O3482, the live half)`);
  return (await import(/* @vite-ignore */ TOOL_FROM_HERE)) as Tool;
}

/** The windows of the config as the capture asks them (the pixels, touch by the plan's shape), and those a finger touches. */
const WINDOWS = windowsAsked() as Asked[];
const TOUCH = WINDOWS.filter((window) => window.touch === true);
const UNTOUCHED = WINDOWS.filter((window) => window.touch !== true);
const own = (name: string): Own => deviceWindow(name) as Own;
const BASE = 'http://127.0.0.1:1/';
/** The spans of the made cases, in the page of words' own steps: the test's own, no number of the game. */
const QUICK: Spans = { title: 1, start: 1, hand: 12, steer: 1, settle: 1 };
/** The sides of the pictures the test makes, in px, and two colours: the test's own. */
const SIDE = { width: 12, height: 8 };
const DARK: [number, number, number, number] = [10, 20, 30, 255];
/** The steps of the stills of a hand that is dealt go round under this: the test's own. */
const STEPS_ROUND = 200;

/** A picture of the test's own: all DARK, but for the pixels named, each stepped by `step` in its first channel. */
function picture(stepped: [number, number][] = [], step = 0, size: { width: number; height: number } = SIDE): Uint8Array {
  const made = blank(size.width, size.height, DARK) as { width: number; height: number; data: Uint8Array };
  for (const [x, y] of stepped) made.data[(y * size.width + x) * 4] = DARK[0] + step;
  return encodePng(made) as Uint8Array;
}

/** What the page reads of a browser opened so, as src/app/game.ts reads it (realWindow): the pixels, the scale, touch; no inset of a system. */
const specOf = (context: Context): Parameters<typeof layoutWindow>[0] => ({
  name: null, width: context.viewport.width * context.deviceScaleFactor, height: context.viewport.height * context.deviceScaleFactor,
  deviceScale: context.deviceScaleFactor, touch: context.hasTouch, insets: { top: 0, right: 0, bottom: 0, left: 0 },
});
/** What of a lay stands on the glass, in device pixels. */
const glass = (lay: WindowLayout) => ({ family: lay.family, pxPerUnit: lay.pxPerUnit, widthPx: lay.widthPx, heightPx: lay.heightPx, safe: lay.safe, block: lay.block });

type Plan = {
  /** What the page's layout answers. */
  lays?: Laid | null;
  /** The page's promise of ready. */
  ready?: Promise<void>;
  /** Whether the Title stands with RIDE. */
  title?: boolean;
  /** The holds of a key after which the page stands under its own Pause. */
  pausesAt?: number[];
  /** The hold of a key after which the first hand stands; null: never. */
  handAt?: number | null;
  /** The ride's tick never grows. */
  frozen?: boolean;
  /** How many stills of the hand are each another picture (the hand is dealt) before it rests; Infinity: it never rests. */
  moves?: number;
  /** The stills the page gives, of its Title and of its hand. */
  stills?: { title: Uint8Array; hand: Uint8Array };
  /** A fault the page says, and an address it asks that leaves this machine. */
  fault?: string;
};

/**
 * A page of words that answers as the game's page does: `window.game` (screen, controls, pressControl, state)
 * and `window.showcase` (ready, layout). Its ride goes by the holds of a key: one tick a hold.
 */
function pageOfWords(words: { RIDE: string; RESUME: string; HAND: string; PAUSE: string }, context: Context, plan: Plan = {}) {
  const kept = { pressed: [] as string[], keys: [] as string[], gone: [] as string[], shots: [] as string[], holds: 0, hands: 0 };
  const ride = { at: 'title', tick: 0 };
  const stills = plan.stills ?? { title: picture(), hand: picture() };
  const lays = plan.lays === undefined ? { family: 'a family of words', scale: 1 } : plan.lays;
  const game = {
    screen: () => ({ id: ride.at }),
    controls: () => (ride.at === 'title' ? [{ id: words.RIDE, enabled: plan.title !== false }] : ride.at === words.PAUSE ? [{ id: words.RESUME, enabled: true }] : []),
    pressControl: (id: string) => {
      kept.pressed.push(id);
      if (id === words.RIDE && ride.at === 'title') { ride.at = 'run'; ride.tick = 1; }
      if (id === words.RESUME && ride.at === words.PAUSE) ride.at = 'run';
      return true;
    },
    state: () => (ride.at === 'title' ? null : { clock: { tick: ride.tick }, run: { overlay: null } }),
  };
  const stand = () => {
    (globalThis as { window?: unknown }).window = {
      game, devicePixelRatio: context.deviceScaleFactor, innerWidth: context.viewport.width, innerHeight: context.viewport.height,
      navigator: { maxTouchPoints: context.hasTouch ? 1 : 0 },
      showcase: { ready: plan.ready ?? Promise.resolve(), layout: () => (lays === null ? null : { ...lays, widthPx: context.viewport.width * context.deviceScaleFactor, heightPx: context.viewport.height * context.deviceScaleFactor }) },
    };
  };
  const heard: Record<string, ((given: unknown) => void)[]> = {};
  const page = {
    on: (what: string, hears: (given: unknown) => void) => { (heard[what] ??= []).push(hears); },
    goto: async (url: string) => {
      kept.gone.push(url);
      stand();
      if (plan.fault !== undefined) for (const hears of heard.pageerror ?? []) hears({ message: plan.fault });
    },
    evaluate: async (fn: (given: unknown) => unknown, given?: unknown) => fn(given),
    waitForFunction: async (fn: (given: unknown) => unknown, given?: unknown) => { if (!fn(given)) throw new Error('the page of words: not so'); },
    waitForTimeout: async () => {
      if (ride.at !== 'run') return;
      kept.holds += 1;
      if (plan.frozen !== true) ride.tick += 1;
      if ((plan.pausesAt ?? []).includes(kept.holds)) ride.at = words.PAUSE;
      else if (plan.handAt !== null && plan.handAt !== undefined && kept.holds >= plan.handAt) ride.at = words.HAND;
    },
    keyboard: { down: async (key: string) => { kept.keys.push(key); }, up: async () => undefined },
    screenshot: async () => {
      kept.shots.push(ride.at);
      if (ride.at !== words.HAND) return stills.title;
      kept.hands += 1;
      // A hand that is dealt: each still another picture than the one before it, and none the hand at rest.
      return kept.hands <= (plan.moves ?? 0) ? picture([[kept.hands % SIDE.width, 0]], (kept.hands % STEPS_ROUND) + 1) : stills.hand;
    },
  };
  stand();
  return { page, kept, stand };
}

/**
 * A browser of words for the two openings. `plans`: for a window and a way (`<name> points`, `<name> pixels`)
 * what its page does; a way is told by the context itself (the data's points and scale: points; the window's
 * pixels at one px a point: pixels). It keeps what was asked of it.
 */
function browserOfWords(words: { RIDE: string; RESUME: string; HAND: string; PAUSE: string }, plans: Record<string, Plan> = {}) {
  const asked = { opened: [] as string[], contexts: [] as Record<string, unknown>[], closed: [] as string[], gone: [] as string[], routes: 0, pages: {} as Record<string, ReturnType<typeof pageOfWords>> };
  const told = (options: Context): string => {
    for (const window of TOUCH) {
      const device = own(window.name).context;
      if (device.viewport.width === options.viewport.width && device.viewport.height === options.viewport.height && device.deviceScaleFactor === options.deviceScaleFactor) return `${window.name} points`;
      if (window.width === options.viewport.width && window.height === options.viewport.height) return `${window.name} pixels`;
    }
    throw new Error(`the browser of words was asked for a context that is no touch window's: ${JSON.stringify(options)}`);
  };
  const browser = {
    newContext: async (options: Context & Record<string, unknown>) => {
      const name = told(options);
      if (asked.opened.length !== asked.closed.length) throw new Error(`${name} was opened while ${asked.opened[asked.opened.length - 1]} was still open`);
      asked.opened.push(name);
      asked.contexts.push(options);
      const made = pageOfWords(words, options, plans[name]);
      asked.pages[name] = made;
      return {
        route: async () => { asked.routes += 1; },
        addInitScript: async () => undefined,
        newPage: async () => ({ ...made.page, goto: async (url: string) => { asked.gone.push(url); await made.page.goto(url); } }),
        close: async () => { asked.closed.push(name); },
      };
    },
    close: async () => { asked.closed.push('the browser'); },
  };
  return { browser, asked };
}

/** The test's own folder under the ignored out/work/, taken out when the file ends. */
mkdirSync(at('out/work'), { recursive: true });
const SCRATCH = mkdtempSync(join(at('out/work'), 'live-pairs-test-'));
afterAll(() => { rmSync(SCRATCH, { recursive: true, force: true }); });

describe('row O3482, the live half: by pixels against by points on the live address', () => {
  afterEach(() => { delete (globalThis as { window?: unknown }).window; });

  it('the config names windows a finger touches, and one it does not', () => {
    expect(TOUCH.length).toBeGreaterThan(0);
    expect(UNTOUCHED.length).toBeGreaterThan(0);
  });

  it('by the page\'s own rule: by points every touch window is laid as its own family; by pixels not every one is laid the same on the glass', async () => {
    const { pixelsContext } = await tool();
    const same: string[] = [];
    for (const window of TOUCH) {
      const device = own(window.name);
      const points = layoutWindow(specOf(device.context));
      expect(points.family, `${window.name} by points`).toBe(device.family);
      const shape = pixelsContext(window);
      expect([shape.viewport.width * shape.deviceScaleFactor, shape.viewport.height * shape.deviceScaleFactor], `${window.name}: both openings are the window's pixels`).toEqual([points.widthPx, points.heightPx]);
      const pixels = layoutWindow(specOf(shape));
      if (JSON.stringify(glass(pixels)) === JSON.stringify(glass(points))) same.push(window.name);
    }
    expect(same.length, `laid the same on the glass by both openings: ${same.join(', ') || 'none'}`).toBeLessThan(TOUCH.length);
  });

  it('pixelsContext is the context the opener of the driven page opens, for every window', async () => {
    const { pixelsContext } = await tool();
    for (const window of WINDOWS) {
      const seen: Record<string, unknown>[] = [];
      const browser = { newContext: async (options: Record<string, unknown>) => { seen.push(options); throw new Error('the browser of words opens nothing'); } };
      await expect((openGamePage as (browser: unknown, baseUrl: string, window: Asked) => Promise<unknown>)(browser, BASE, window)).rejects.toThrow(/opens nothing/);
      expect(seen.length, window.name).toBe(1);
      const { viewport, deviceScaleFactor, hasTouch } = seen[0] as Context;
      expect({ viewport, deviceScaleFactor, hasTouch }, window.name).toEqual(pixelsContext(window));
    }
  });

  it('differ: none for the same picture; the pixels of any step and of a step past EDGE, the greatest, the box; two sizes', async () => {
    const { differ, told, EDGE } = await tool();
    const none = differ(picture(), picture());
    expect(none).toMatchObject({ sameSize: true, pixels: SIDE.width * SIDE.height, any: 0, pastEdge: 0, greatest: 0, box: null });
    // Three pixels by a small step: counted, none past EDGE, no box.
    const small: [number, number][] = [[0, 0], [3, 2], [SIDE.width - 1, SIDE.height - 1]];
    const faint = differ(picture(), picture(small, 1));
    expect(faint).toMatchObject({ any: small.length, pastEdge: 0, greatest: 1, box: null });
    // A step of EDGE itself is not past it; one more is.
    expect(differ(picture(), picture(small, EDGE))).toMatchObject({ any: small.length, pastEdge: 0, greatest: EDGE });
    const far: [number, number][] = [[2, 1], [5, 4], [4, 6]];
    const heavy = differ(picture(small, 1), picture(far, EDGE + 1));
    expect(heavy).toMatchObject({ any: small.length + far.length, pastEdge: far.length, greatest: EDGE + 1 });
    const xs = far.map(([x]) => x);
    const ys = far.map(([, y]) => y);
    expect(heavy.box).toEqual([Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs) + 1, Math.max(...ys) - Math.min(...ys) + 1]);
    expect(told(heavy)).toContain(`${small.length + far.length} of ${SIDE.width * SIDE.height} px differ, ${far.length} past ${EDGE} of 255`);
    // Two sizes: said as such, every pixel of the greater counted, no count of a step.
    const wider = { width: SIDE.width + 1, height: SIDE.height };
    const two = differ(picture(), picture([], 0, wider));
    expect(two).toMatchObject({ sameSize: false, pixels: wider.width * wider.height, any: null, pastEdge: null });
    expect(told(two)).toContain('TWO SIZES');
  });

  it('worstOf and sheetOf: a pair not measured is never the worst; no sheet of two equal stills, a sheet of two that differ with its proof', async () => {
    const { differ, worstOf, sheetOf, EDGE } = await tool();
    const equal = { name: 'equal', measured: true, differ: differ(picture(), picture()) };
    const faint = { name: 'faint', measured: true, differ: differ(picture(), picture([[0, 0], [1, 1], [2, 2]], 1)) };
    const heavy = { name: 'heavy', measured: true, differ: differ(picture(), picture([[4, 4]], EDGE + 1)) };
    const sizes = { name: 'sizes', measured: true, differ: differ(picture(), picture([], 0, { width: SIDE.width + 1, height: SIDE.height })) };
    const not = { name: 'not', measured: false, differ: null };
    expect(worstOf([])).toBeNull();
    expect(worstOf([not])).toBeNull();
    expect(worstOf([not, equal])?.name).toBe('equal');
    expect(worstOf([equal, faint, not])?.name).toBe('faint');
    // One pixel past EDGE weighs more than three of a faint step; two sizes weigh every pixel.
    expect(worstOf([faint, heavy, equal])?.name).toBe('heavy');
    expect(worstOf([heavy, sizes, faint])?.name).toBe('sizes');
    // A pair whose screen moved in an opening differs from itself: not the worst while a pair at rest is measured.
    const moved = { ...sizes, name: 'moved', rest: { points: true, pixels: false } };
    const rests = { ...faint, name: 'rests', rest: { points: true, pixels: true } };
    expect(worstOf([moved, rests, equal])?.name).toBe('rests');
    expect(worstOf([moved, not])?.name).toBe('moved');
    expect(sheetOf(picture(), picture())).toBeNull();
    const left = picture();
    const right = picture([[4, 4]], EDGE + 1);
    const sheet = sheetOf(left, right);
    expect(sheet).not.toBeNull();
    const made = decodePng(sheet!.bytes) as { width: number; height: number };
    expect([made.width, made.height]).toEqual(sheet!.size);
    expect(made.width).toBeGreaterThan(SIDE.width * 2);
    expect(sheet!.proved).toContain('1 of ');
    expect(sheet!.proved).toContain(sha256(left).slice(0, 12));
    expect(sheet!.proved).toContain(sha256(right).slice(0, 12));
  });

  it('openLiveByPixels: the context by pixels, the plain address, one line with what the page laid; another family does not stop it', async () => {
    const t = await tool();
    for (const window of TOUCH) {
      const device = own(window.name);
      const other = TOUCH.map((w) => own(w.name).family).find((family) => family !== device.family) ?? own(UNTOUCHED[0]!.name).family;
      for (const family of [device.family, other]) {
        const { browser, asked } = browserOfWords(t, { [`${window.name} pixels`]: { lays: { family, scale: 1 } } });
        const lines: string[] = [];
        const opened = await t.openLiveByPixels(browser, BASE, window, { say: (line) => lines.push(line) });
        expect(asked.opened, window.name).toEqual([`${window.name} pixels`]);
        expect(asked.contexts[0], window.name).toMatchObject(t.pixelsContext(window));
        expect(asked.gone, `${window.name}: the plain address`).toEqual([BASE]);
        expect(asked.routes, `${window.name}: every request is watched`).toBe(1);
        expect(lines, window.name).toEqual([opened.line]);
        expect(opened.line, window.name).toContain(`${window.name}: opened BY PIXELS`);
        expect(opened.line, window.name).toContain(`the page laid the family ${family} at scale 1`);
        expect(opened.line, window.name).toContain(`the window's own family is ${device.family}`);
        expect(opened.line.includes('ANOTHER FAMILY, measured as it is'), `${window.name} laid ${family}`).toBe(family !== device.family);
        expect(opened.laid.family).toBe(family);
        expect(asked.closed).toEqual([]);
        await opened.close();
        expect(asked.closed).toEqual([`${window.name} pixels`]);
      }
    }
    // A page that never says ready: given up after the caller's patience, and what was opened is closed.
    const window = TOUCH[0]!;
    const { browser, asked } = browserOfWords(t, { [`${window.name} pixels`]: { ready: new Promise<void>(() => undefined) } });
    await expect(t.openLiveByPixels(browser, BASE, window, { say: () => undefined, patienceMs: QUICK.title })).rejects.toThrow(/did not say ready/);
    expect(asked.closed).toEqual([`${window.name} pixels`]);
  });

  it('twoScreens: the Title twice, RIDE, keys held, the page\'s Pause resumed, the hand twice; what is not reached is said and no still of it handed', async () => {
    const t = await tool();
    const context = own(TOUCH[0]!.name).context;
    const stills = { title: picture(), hand: picture([[1, 1]], 1) };
    // The whole way, with two pauses of the page's own on it.
    const whole = pageOfWords(t, context, { pausesAt: [2, 4], handAt: 6, stills });
    const lines: string[] = [];
    const got = await t.twoScreens(whole.page, (line) => lines.push(line), QUICK);
    expect(got.title.stills).toEqual([stills.title, stills.title]);
    expect(got.hand.stills).toEqual([stills.hand, stills.hand]);
    expect(got.hand.at?.screen).toBe(t.HAND);
    expect([got.title.rest, got.title.taken, got.hand.rest, got.hand.taken]).toEqual([true, 2, true, 2]);
    expect(whole.kept.shots).toEqual(['title', 'title', t.HAND, t.HAND]);
    expect(whole.kept.pressed).toEqual([t.RIDE, t.RESUME, t.RESUME]);
    expect(whole.kept.keys.length).toBeGreaterThanOrEqual(whole.kept.holds);
    expect(new Set(whole.kept.keys).size, 'more than one key is held').toBeGreaterThan(1);
    expect(lines.join('\n')).toContain('resumed 2 time(s)');
    // A hand that is dealt: still after still until two in a row are the same; those two are kept.
    const DEALT = 3;
    const dealt = pageOfWords(t, context, { handAt: 1, moves: DEALT, stills });
    const waited = await t.twoScreens(dealt.page, () => undefined, QUICK);
    expect(waited.hand.stills).toEqual([stills.hand, stills.hand]);
    expect([waited.hand.rest, waited.hand.taken]).toEqual([true, DEALT + 2]);
    // A hand that never rests: handed as it moves, said so, after the tool's patience and no longer.
    const restless = pageOfWords(t, context, { handAt: 1, moves: Infinity, stills });
    const moving = await t.twoScreens(restless.page, () => undefined, QUICK);
    expect([moving.hand.rest, moving.hand.taken]).toEqual([false, t.REST_STILLS + 1]);
    expect(restless.kept.hands).toBe(t.REST_STILLS + 1);
    expect(moving.hand.stills).toHaveLength(2);
    expect(sha256(moving.hand.stills![0]!)).not.toBe(sha256(moving.hand.stills![1]!));
    // The Title never stands with RIDE: nothing is pressed, no still.
    const shut = pageOfWords(t, context, { title: false });
    const none = await t.twoScreens(shut.page, () => undefined, QUICK);
    expect(none.title.stills).toBeNull();
    expect(none.hand.stills).toBeNull();
    expect(none.title.why).toContain('the Title did not stand with RIDE');
    expect(shut.kept.pressed).toEqual([]);
    expect(shut.kept.shots).toEqual([]);
    // The hand never comes: the Title is taken, the hand is said with its reason, after the patience and no longer.
    const never = pageOfWords(t, context, { handAt: null, stills });
    const late = await t.twoScreens(never.page, () => undefined, QUICK);
    expect(late.title.stills).toEqual([stills.title, stills.title]);
    expect(late.hand.stills).toBeNull();
    expect(late.hand.why).toContain('no hand stood');
    expect(never.kept.holds).toBe(QUICK.hand / QUICK.steer);
    expect(never.kept.shots).toEqual(['title', 'title']);
    // A ride whose tick stands still, the page not under its Pause: given up after STILL_HOLDS holds.
    const frozen = pageOfWords(t, context, { handAt: null, frozen: true, stills });
    const still = await t.twoScreens(frozen.page, () => undefined, { ...QUICK, hand: (t.STILL_HOLDS + QUICK.hand) * QUICK.steer });
    expect(still.hand.stills).toBeNull();
    expect(still.hand.why).toContain('stood still');
    expect(frozen.kept.holds).toBe(t.STILL_HOLDS);
  });

  it('measurePairs: by points then by pixels, the figure and its floor; what one opening did not reach or refused is NOT MEASURED, and the others are measured', async () => {
    const t = await tool();
    expect(t.WAYS).toEqual(['points', 'pixels']);
    const stepped: [number, number][] = [[1, 1], [2, 5], [7, 3]];
    const plans: Record<string, Plan> = {};
    for (const window of TOUCH) {
      plans[`${window.name} points`] = { handAt: 2, stills: { title: picture(), hand: picture() } };
      plans[`${window.name} pixels`] = { handAt: 3, pausesAt: [1], stills: { title: picture(), hand: picture(stepped, t.EDGE + 1) } };
    }
    const ways = (browser: unknown, lines: string[]) => async (way: string, window: Asked): Promise<OpenedPage> => {
      const context = way === 'points' ? own(window.name).context : t.pixelsContext(window);
      const made = await (browser as { newContext: (options: Context) => Promise<{ newPage: () => Promise<unknown>; close: () => Promise<void> }> }).newContext(context);
      lines.push(`opened ${window.name} by ${way}`);
      return { page: await made.newPage(), laid: { family: way, scale: 1 }, faults: way === 'pixels' ? ['a fault of the page of words'] : [], outside: [], close: made.close };
    };
    // Every pair measured.
    const good = browserOfWords(t, plans);
    const lines: string[] = [];
    const out = join(SCRATCH, 'pairs');
    mkdirSync(out, { recursive: true });
    const all = await t.measurePairs({ windows: TOUCH, open: ways(good.browser, lines), say: (line) => lines.push(line), out, spans: QUICK });
    expect(all.ok).toBe(true);
    expect(good.asked.opened).toEqual(TOUCH.flatMap((window) => [`${window.name} points`, `${window.name} pixels`]));
    expect(good.asked.closed).toEqual(good.asked.opened);
    expect(all.rows.map((row) => `${row.window} ${row.screen}`)).toEqual(TOUCH.flatMap((window) => t.SCREENS.map((screen) => `${window.name} ${screen}`)));
    for (const row of all.rows) {
      expect(row.measured, `${row.window} ${row.screen}`).toBe(true);
      expect(row.differ?.any, `${row.window} ${row.screen}`).toBe(row.screen === 'hand' ? stepped.length : 0);
      expect(row.differ?.pastEdge, `${row.window} ${row.screen}`).toBe(row.screen === 'hand' ? stepped.length : 0);
      expect(row.floor?.points.any).toBe(0);
      expect(row.floor?.pixels.any).toBe(0);
      expect(row.rest, `${row.window} ${row.screen}`).toEqual({ points: true, pixels: true });
      const [pixels, points] = row.files!.map((file) => new Uint8Array(readFileSync(join(out, file))));
      expect([sha256(pixels!), sha256(points!)], `${row.window} ${row.screen}: the stills kept are the stills measured`).toEqual(row.sha256);
      expect(t.differ(pixels!, points!)).toEqual(row.differ);
      expect(all.stills[`${row.window}-${row.screen}`]?.map((bytes) => sha256(bytes))).toEqual(row.sha256);
    }
    expect(all.openings.map((opening) => `${opening.window} ${opening.way} ${opening.opened} ${opening.laid?.family} ${opening.faults.length}`)).toEqual(TOUCH.flatMap((window) => [`${window.name} points true points 0`, `${window.name} pixels true pixels 1`]));
    expect(lines.filter((line) => line.includes('a fault of the page of words')).length, 'the faults the page said are in the log').toBe(TOUCH.length);
    // One window's hand never comes by pixels, and another window is refused by points: neither is measured, neither counted as a pair that agrees.
    const [first, second, ...rest] = TOUCH;
    const lame = { ...plans, [`${first!.name} pixels`]: { handAt: null, stills: { title: picture(), hand: picture() } } };
    const bad = browserOfWords(t, lame);
    const said: string[] = [];
    const open = ways(bad.browser, said);
    const part = await t.measurePairs({ windows: TOUCH, open: async (way, window) => { if (second !== undefined && window.name === second.name && way === 'points') throw new Error('the opener of words refuses this window'); return open(way, window); }, say: (line) => said.push(line), out: null, spans: QUICK });
    expect(part.ok).toBe(false);
    const by = (name: string, screen: string) => part.rows.find((row) => row.window === name && row.screen === screen)!;
    expect(by(first!.name, 'title').measured).toBe(true);
    expect(by(first!.name, 'hand')).toMatchObject({ measured: false, differ: null, files: null });
    expect(by(first!.name, 'hand').why).toContain('by pixels: no hand stood');
    if (second !== undefined) {
      for (const screen of t.SCREENS) {
        expect(by(second.name, screen)).toMatchObject({ measured: false, differ: null });
        expect(by(second.name, screen).why).toContain('by points: the window was not opened or not ridden');
      }
      expect(part.openings.find((opening) => opening.window === second.name && opening.way === 'points')).toMatchObject({ opened: false, why: 'the opener of words refuses this window' });
    }
    for (const window of rest) for (const screen of t.SCREENS) expect(by(window.name, screen).measured, `${window.name} ${screen}`).toBe(true);
    expect(said.filter((line) => line.includes(t.NOT_MEASURED)).length).toBe(part.rows.filter((row) => !row.measured).length);
    expect(t.worstOf(part.rows)?.measured).toBe(true);
    expect(bad.asked.closed).toEqual(bad.asked.opened);
    // A hand that never rests by pixels: measured as it moves, with its floor, and said NOT AT REST.
    const one = TOUCH[0]!;
    const shaky = browserOfWords(t, { ...plans, [`${one.name} pixels`]: { handAt: 1, moves: Infinity, stills: { title: picture(), hand: picture() } } });
    const heard: string[] = [];
    const moved = await t.measurePairs({ windows: [one], open: ways(shaky.browser, heard), say: (line) => heard.push(line), out: null, spans: QUICK });
    expect(moved.ok).toBe(true);
    const hand = moved.rows.find((row) => row.screen === 'hand')!;
    expect(hand).toMatchObject({ measured: true, rest: { points: true, pixels: false }, taken: { points: 2, pixels: t.REST_STILLS + 1 } });
    expect(hand.floor!.pixels.any).toBeGreaterThan(0);
    expect(hand.floor!.points.any).toBe(0);
    expect(moved.rows.find((row) => row.screen === 'title')!.rest).toEqual({ points: true, pixels: true });
    expect(heard.filter((line) => line.includes(t.NOT_AT_REST)).length).toBe(1);
    // The still kept of a screen that moves is the later of its two: the last one taken.
    const lastTaken = t.REST_STILLS + 1;
    expect(sha256(moved.stills[`${one.name}-hand`]![0]!)).toBe(sha256(picture([[lastTaken % SIDE.width, 0]], (lastTaken % STEPS_ROUND) + 1)));
  });

  it('the command refuses, before a browser or a server is started: an unknown word, a bare word, a window of no name, no touch window, no built page', async () => {
    const { main, WORDS } = await tool();
    const started: string[] = [];
    const doors: Doors = {
      launch: async () => { started.push('launch'); throw new Error('a browser was started'); },
      serveDist: async () => { started.push('serveDist'); throw new Error('a server was started'); },
    };
    expect(Object.keys(WORDS).sort()).toEqual(['dist', 'out', 'window']);
    await expect(main({ _: [], help: true }, doors)).rejects.toThrow(/no word --help/);
    await expect(main({ _: ['ipad'] }, doors)).rejects.toThrow(/without -- before it/);
    await expect(main({ _: [], window: 'no such window' }, doors)).rejects.toThrow(/no such window/);
    await expect(main({ _: [], window: UNTOUCHED.map((window) => window.name).join(',') }, doors)).rejects.toThrow(/No touch window is asked/);
    const empty = join(SCRATCH, 'no-page');
    mkdirSync(empty, { recursive: true });
    await expect(main({ _: [], dist: empty, out: join(SCRATCH, 'never') }, doors)).rejects.toThrow(/no built page/);
    expect(started).toEqual([]);
    expect(existsSync(join(SCRATCH, 'never'))).toBe(false);
  });

  it('the command opens every touch window as its device and then by pixels, on the plain address; writes the record, the stills and the sheet of the worst pair; 0 where all is measured, 1 where not', async () => {
    const t = await tool();
    const dist = join(SCRATCH, 'dist');
    mkdirSync(dist, { recursive: true });
    writeFileSync(join(dist, 'index.html'), '<!doctype html><title>a page of words</title>');
    const ride = async (plans: Record<string, Plan>, out: string) => {
      const { browser, asked } = browserOfWords(t, plans);
      const closed: string[] = [];
      const doors: Doors = {
        launch: async () => ({ browser, version: 'a browser of words', drawing: 'no drawing' }),
        serveDist: async (dir) => { expect(dir).toBe(dist); return { url: BASE, close: async () => { closed.push('the server'); } }; },
      };
      const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
      let code: number;
      let lines: string[];
      try {
        code = await t.main({ _: [], dist, out }, doors);
        lines = log.mock.calls.map((call) => String(call[0]));
      } finally {
        log.mockRestore();
      }
      return { code, lines, asked, closed, record: JSON.parse(readFileSync(join(out, 'measure.json'), 'utf8')) as { ok: boolean; rows: PairRow[]; openings: Opening[]; worst: { window: string; screen: string } | null; sheet: { file: string; left: string; right: string; proved: string } | null; distIsThisTrees: boolean } };
    };
    // Every page lays its window's own family by points; by pixels the last touch window's hand is another picture.
    const last = TOUCH[TOUCH.length - 1]!;
    const plans: Record<string, Plan> = {};
    for (const window of TOUCH) {
      plans[`${window.name} points`] = { lays: { family: own(window.name).family, scale: 1 }, handAt: 2 };
      plans[`${window.name} pixels`] = { lays: { family: own(window.name).family, scale: 1 }, handAt: 2, stills: { title: picture(), hand: window === last ? picture([[3, 3], [4, 4]], t.EDGE + 1) : picture() } };
    }
    const out = join(SCRATCH, 'whole');
    const whole = await ride(plans, out);
    expect(whole.code).toBe(0);
    expect(whole.asked.opened).toEqual(TOUCH.flatMap((window) => [`${window.name} points`, `${window.name} pixels`]));
    TOUCH.forEach((window, i) => {
      expect(whole.asked.contexts[i * 2], `${window.name}: first as its device`).toMatchObject(own(window.name).context);
      expect(whole.asked.contexts[i * 2 + 1], `${window.name}: then by pixels`).toMatchObject(t.pixelsContext(window));
    });
    expect(whole.asked.gone, 'every opening on the plain address').toEqual(whole.asked.opened.map(() => BASE));
    expect(whole.asked.closed).toEqual([...whole.asked.opened, 'the browser']);
    expect(whole.closed).toEqual(['the server']);
    expect(whole.record.ok).toBe(true);
    expect(whole.record.distIsThisTrees).toBe(false);
    expect(whole.record.rows.every((row) => row.measured)).toBe(true);
    expect(whole.record.worst).toEqual({ window: last.name, screen: 'hand' });
    expect(whole.record.sheet).toMatchObject({ file: 'sheet.png', left: `${last.name}-hand-pixels.png`, right: `${last.name}-hand-points.png` });
    expect(whole.record.sheet!.proved).toContain('2 of ');
    expect(existsSync(join(out, 'sheet.png'))).toBe(true);
    for (const row of whole.record.rows) for (const file of row.files!) expect(existsSync(join(out, file)), file).toBe(true);
    // Each window's line of what the page laid, by points (the opener's) and by pixels, stands in the log.
    for (const window of TOUCH) {
      expect(whole.lines.filter((line) => line.includes(`${window.name}: opened as its device`)).length, window.name).toBe(1);
      expect(whole.lines.filter((line) => line.includes(`${window.name}: opened BY PIXELS`)).length, window.name).toBe(1);
    }
    expect(whole.lines[whole.lines.length - 1]).toContain('live-pairs: MEASURED');
    expect(whole.lines.some((line) => line.includes('every screen measured was at rest in both openings'))).toBe(true);
    expect(whole.lines.some((line) => line.includes(t.NOT_AT_REST))).toBe(false);
    // No pair differs: no sheet is made, and it is said.
    const equal: Record<string, Plan> = {};
    for (const [name, plan] of Object.entries(plans)) equal[name] = { ...plan, stills: { title: picture(), hand: picture() } };
    const flat = await ride(equal, join(SCRATCH, 'flat'));
    expect(flat.code).toBe(0);
    expect(flat.record.sheet).toBeNull();
    expect(existsSync(join(SCRATCH, 'flat', 'sheet.png'))).toBe(false);
    expect(flat.lines.some((line) => line.includes('NO SHEET'))).toBe(true);
    // By points the page lays another family in one window: that window is not measured, the command gives 1, the others are measured.
    const first = TOUCH[0]!;
    const other = TOUCH.map((w) => own(w.name).family).find((family) => family !== own(first.name).family) ?? own(UNTOUCHED[0]!.name).family;
    const wrong = await ride({ ...plans, [`${first.name} points`]: { lays: { family: other, scale: 1 }, handAt: 2 } }, join(SCRATCH, 'wrong'));
    expect(wrong.code).toBe(1);
    expect(wrong.record.ok).toBe(false);
    expect(wrong.record.rows.filter((row) => !row.measured).map((row) => row.window)).toEqual(t.SCREENS.map(() => first.name));
    expect(wrong.record.openings.find((opening) => opening.window === first.name && opening.way === 'points')?.why).toContain('NOT THE WINDOW\'S OWN FAMILY');
    expect(wrong.asked.pages[`${first.name} points`]!.kept.pressed, 'a window that is not its own family is not ridden').toEqual([]);
    expect(wrong.lines[wrong.lines.length - 1]).toContain(`live-pairs: NOT ALL MEASURED: ${t.NOT_MEASURED} ${t.SCREENS.map((screen) => `${first.name} ${screen}`).join(', ')}`);
  });
});
