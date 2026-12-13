// THE LAND'S OWN SHEETS ARE READ AT EVERY TEXTURE MADE THROUGH A CHANGE OF LEVEL (the trial of T64, Dec 10, 2026:
// the lord's Victory makes its own lettering before it gives back the ride's inside ONE picture, so the page's
// whole peak stood over every picture and the played check's inference from it named a list held twice that
// was never held; the lead's ruling of Dec 5, 2026, 9:17 AM MT asks the thing itself: "if the game holds two
// levels lists for even one step, the row must count that"). The ride of the change
// (tests/doorways/level-change.mjs, `changeRide`, a function handed to the page) is given `watch`, the sizes
// that are the land's own sheets' and the bytes of each (tests/doorways/land-held.mjs, `toldSizes`: what
// `heldOfFiles` counts), and reads the page's own count of the sizes held (window.__pictureMemory.held) at
// every change of it: the most and the least the land's sheets weighed, and after which picture or press.
// This file holds that reading on a MADE page (a made count and a made game, no browser): a loader that holds
// the list twice inside one picture is seen, where every picture shows one list; the game's loader is not.
// No name and no number of the game is typed here.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { heldOfFiles, toldSizes } from './land-held.mjs';
import { CHANGE, changeRide } from './level-change.mjs';
import { changeFaults } from './level-held.mjs';

// The file's own patience (the lead's rule of T37: none stands on the runner's own).
const OWN_MS = 60_000;

// Made rows of a ledger: a land of two sheets of one size and one that shares its size with a picture of the
// base (not told, so not counted, as `heldOfFiles` leaves it out); the base's own picture; a pixel is four bytes.
const land = [{ file: 'la/a.webp', size: '40x40', bytes: 6400 }, { file: 'la/b.webp', size: '40x40', bytes: 6400 }, { file: 'la/c.webp', size: '8x8', bytes: 256 }];
const rows = [{ file: 'ui/x.webp', size: '10x10', bytes: 400 }, { file: 'ui/y.webp', size: '8x8', bytes: 256 }, ...land];
const BYTES: Record<string, number> = { '40x40': 6400, '10x10': 400, '8x8': 256 };
const LIST = 2 * 6400;

type Hold = (size: string, by: number) => void;
/**
 * A made page: the count as the page's own count keeps it (the sizes held under `held`, looked up at every
 * use; `liveBytes`, `peakBytes`), and a game whose every picture runs the next step of `pictures` (what the
 * loader makes and gives back inside that picture, in its order).
 */
function madePage(pictures: ((hold: Hold) => void)[]) {
  const m = { liveBytes: 0, peakBytes: 0, held: {} as Record<string, number> };
  const hold: Hold = (size, by) => {
    for (let i = 0; i < Math.abs(by); i++) {
      if (by > 0) { m.held[size] = (m.held[size] ?? 0) + 1; m.liveBytes += BYTES[size]!; if (m.liveBytes > m.peakBytes) m.peakBytes = m.liveBytes; }
      else { m.held[size] = (m.held[size] ?? 0) - 1; if (m.held[size]! <= 0) delete m.held[size]; m.liveBytes -= BYTES[size]!; }
    }
  };
  let drawn = 0;
  let screen = 'ride';
  const game = {
    draw: async () => { pictures[drawn]?.(hold); drawn += 1; },
    screen: () => ({ id: screen }),
    replay: () => ({ start: { level: 'a level' } }),
    controls: () => [{ id: CHANGE.retry }, { id: CHANGE.continue }],
    core: { setPlayback: () => undefined },
    pressControl: (id: string) => { screen = id === CHANGE.rideOut ? 'ride' : 'after'; return true; },
    advance: () => undefined,
    state: () => ({}),
  };
  const showcase = { ready: Promise.resolve(), loadReplay: async () => undefined, toTick: () => { screen = 'result'; } };
  return { m, window: { game, showcase, __pictureMemory: m } };
}
const ask = { file: { steps: 10 }, back: 4, press: CHANGE.retry, rideOut: CHANGE.rideOut, steps: 1, seconds: 2, draws: 2, watch: Object.fromEntries(toldSizes(land, rows)) };
// The pictures of a ride: two of the ride left (the first loads the list and 3 beside it), two of the result,
// two after the press, one a second of the ride begun.
const rideLeft = [(hold: Hold) => { hold('40x40', 2); hold('8x8', 1); hold('10x10', 3); }, () => undefined];

/** What the ride of a change hands back where it ends without a fault (the function is plain script, handed to a page). */
type Read = { level?: string | null; liveBytes: number; held: Record<string, number> };
type Ridden = { fault?: string; from: Read; to: Read; samples: (Read & { at: string })[]; peakBytes: number; landPeakBytes: number | null; landLeastBytes: number | null; landPeakAt: string | null };
const ride = changeRide as unknown as (ask: Record<string, unknown>) => Promise<Ridden>;
/** The ride judged as the played check judges it: each side and each picture weighed by `heldOfFiles`, the reading handed on. */
function judged(c: Ridden) {
  const side = (x: Read) => ({ level: x.level ?? 'no level', heldBytes: x.liveBytes, landBytes: heldOfFiles(x, land, rows).bytes });
  return changeFaults({ from: side(c.from), to: side(c.to), samples: c.samples.map((x) => ({ at: x.at, heldBytes: x.liveBytes, landBytes: heldOfFiles(x, land, rows).bytes })), peakBytes: c.peakBytes, grainBytes: 0, landPeakBytes: c.landPeakBytes, landLeastBytes: c.landLeastBytes, landPeakAt: c.landPeakAt });
}

afterEach(() => { vi.unstubAllGlobals(); });

describe('the land\'s own sheets through a change of level, read at every texture made', () => {
  it('what is watched is what the pictures\' own count counts: the sizes no other picture has, each at its file\'s bytes', () => {
    expect(ask.watch).toEqual({ '40x40': 6400 });
    expect(heldOfFiles({ held: { '40x40': 2, '8x8': 1, '10x10': 3 } }, land, rows).bytes).toBe(LIST);
  }, OWN_MS);

  it('the game\'s loader (the list let go after the press, loaded again at the ride): the most is one list, the least none', async () => {
    const page = madePage([...rideLeft,
      // The result: Victory makes 2 of its own BEFORE it gives back 3 of the ride's, in one picture.
      (hold) => { hold('10x10', 2); hold('10x10', -3); }, () => undefined,
      (hold) => { hold('40x40', -2); }, () => undefined,
      (hold) => { hold('40x40', 2); }, () => undefined]);
    vi.stubGlobal('window', page.window);
    const plain = page.m.held;
    const c = await ride(ask);
    expect(c.fault).toBeUndefined();
    expect(c.landPeakBytes).toBe(LIST);
    expect(c.landLeastBytes).toBe(0);
    expect(c.landPeakAt).toBe('the ride left');
    // The whole peak stands over every picture by the Victory's own two, and no picture shows it.
    expect(c.peakBytes).toBe(LIST + 256 + 5 * 400);
    expect(Math.max(...c.samples.map((x) => x.liveBytes))).toBe(LIST + 256 + 2 * 400);
    // The page's count is left as it was found: its sizes are the very record they were.
    expect(page.m.held).toBe(plain);
    expect(page.m.held).toEqual({ '40x40': 2, '8x8': 1, '10x10': 2 });
    // Judged as the played check judges it: no fault, though the whole peak stands over the pictures.
    expect(judged(c)).toEqual([]);
  }, OWN_MS);

  it('a made-up loader that loads the list again before it lets the first go, inside ONE picture: every picture shows one list, the reading shows two and says after which', async () => {
    const page = madePage([...rideLeft,
      (hold) => { hold('10x10', -3); }, () => undefined,
      // After the press: the second list made, then the first given back.
      (hold) => { hold('40x40', 2); hold('40x40', -2); }, () => undefined,
      () => undefined, () => undefined]);
    vi.stubGlobal('window', page.window);
    const c = await ride(ask);
    expect(c.fault).toBeUndefined();
    expect(c.samples.every((x) => (x.held['40x40'] ?? 0) <= 2)).toBe(true);
    expect(c.landPeakBytes).toBe(2 * LIST);
    expect(c.landPeakAt).toBe(`${CHANGE.retry} pressed`);
    expect(c.landLeastBytes).toBe(LIST);
    // Judged as the played check judges it: the fault, by name. (The must-fail of the ruling of Dec 5, 2026: a
    // true holding of two lists.)
    const faults = judged(c);
    expect(faults).toHaveLength(1);
    expect(faults[0]).toMatch(new RegExp(`between two pictures \\(after ${CHANGE.retry.replace(/\./g, '\\.')} pressed\\) the land's own sheets held ${2 * LIST} bytes, more than the heavier of the two levels' \\(${LIST}\\): the lists of both levels were held at once`));
  }, OWN_MS);

  it('a ride that is given nothing to watch reads nothing, and says so by handing in no reading (the judging then stands on the whole peak)', async () => {
    const page = madePage([...rideLeft, () => undefined, () => undefined, () => undefined, () => undefined, () => undefined, () => undefined]);
    vi.stubGlobal('window', page.window);
    const { watch: _none, ...bare } = ask;
    const c = await ride(bare);
    expect(c.landPeakBytes).toBeNull();
    expect(c.landLeastBytes).toBeNull();
  }, OWN_MS);
});
