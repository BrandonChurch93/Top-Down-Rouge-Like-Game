// Rules of src/world/sheets/load.ts that no test held (the lead's sh38 of Dec 10, 2026, 10:08 PM MT: a sweep of
// my own folder's rules, one rule line changed at a time in a scratch copy; "write tests for the changes that
// stood"). Each clause below is red with one of those lines changed. The engine's loader, the net and the
// browser's bitmaps are stood in for, as in keep.test.ts and unpacked.test.ts; every pack, every address and
// every count of bytes here is a made one, no number of the game.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cameAhead, countBytes, fetchAhead, holdSide, loadPack, warmPack, type Tally } from '../../../src/world/sheets/load';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of
 * Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). A limit of the machine's
 * time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** A bitmap as the browser makes one: it tells how often it was closed. */
interface Bitmap { of: string; closed: number; close(): void }
const bitmap = (of: string): Bitmap => ({ of, closed: 0, close() { this.closed += 1; } });
interface Source { of: string; resource: Bitmap | { of: string } | null; autoGarbageCollect: boolean; updated: number; update(): void }
const made: Source[] = [];
const unloaded: string[] = [];
/** The sheets whose load waits for the test (by the address), the loads that wait, and the sheets that do not load. */
const hold = new Set<string>();
const loads: { url: string; go(): void }[] = [];
const failing = new Set<string>();
vi.mock('pixi.js', () => ({
  Assets: {
    load: (ask: { alias: string; src: string }) => new Promise((ok, no) => {
      const go = (): void => {
        if (failing.has(ask.src)) { no(new Error(`${ask.src} did not load`)); return; }
        const source: Source = { of: ask.src, resource: bitmap(ask.src), autoGarbageCollect: true, updated: 0, update() { this.updated += 1; } };
        made.push(source);
        ok({ source });
      };
      if (hold.has(ask.src)) loads.push({ url: ask.src, go }); else go();
    }),
    unload: (name: string) => { unloaded.push(name); return Promise.resolve(); },
  },
  Rectangle: class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} },
  Texture: class { constructor(readonly made: { source: Source }) {} destroy(): void {} },
}));

const settled = async (): Promise<void> => { for (let i = 0; i < 8; i += 1) await new Promise<void>((done) => { setTimeout(done, 0); }); };
afterEach(async () => {
  hold.clear(); failing.clear();
  for (const a of loads.splice(0)) a.go();
  await settled();
  holdSide(null); vi.unstubAllGlobals(); made.length = 0; unloaded.length = 0; pieces.length = 0; waiting = null;
});

/** The side of a sheet here, the bytes the lists name, the blank's word, an answer that is none: the test's own. */
const SIDE = 8;
const [ONE, SOME, MORE] = [1, 7, 11];
const [NONE, HALF, WORD] = [0, 1.5, 'many'];
const BLANK = 'blank';
const NOT_FOUND = 404;
/** The list is a file asked for and come, beside the sheets. */
const LIST = 1;
const frame = (sheet: number) => ({ sheet, x: 0, y: 0, w: SIDE, h: SIDE, wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const sheet = (file: string, bytes: unknown, group?: string) => ({ file, width: SIDE, height: SIDE, ...(bytes === undefined ? {} : { bytes }), sha256: '', ...(group === undefined ? {} : { group }) });
const listOf = (sheets: ReturnType<typeof sheet>[]) => ({ packer: 1, pack: 'land', sheets, frames: Object.fromEntries(sheets.map((_, i) => [`part/${i}`, frame(i)])), looks: [] });
/** A base of one sheet and a group, `late`, of one. */
const TWO = listOf([sheet('land-0.webp', SOME), sheet('land-1.webp', MORE, 'late')]);
const LATE = 'late';
const lateOf = (base: string): string => `${base}land/land-1.webp`;

/** The pieces of a file read ahead of its load, fed by the test: bytes, or the end. */
const pieces: ({ done: boolean; value?: Uint8Array })[] = [];
let waiting: (() => void) | null = null;
const feed = (n: number | null): void => { pieces.push(n === null ? { done: true } : { done: false, value: new Uint8Array(n) }); waiting?.(); waiting = null; };
const read = async (): Promise<{ done: boolean; value?: Uint8Array }> => {
  while (pieces.length === 0) await new Promise<void>((go) => { waiting = go; });
  return pieces.shift()!;
};
/** A page: the list comes, a sheet's file comes (as its packed bytes; read piece by piece where `ahead`), the browser makes bitmaps. */
function page(json: object | null, ahead = false): void {
  vi.stubGlobal('document', {});
  vi.stubGlobal('ImageData', class { constructor(readonly width: number, readonly height: number) {} });
  vi.stubGlobal('createImageBitmap', (from: { of?: string }) => Promise.resolve(bitmap(from.of ?? BLANK)));
  vi.stubGlobal('fetch', (url: string) => {
    if (url.endsWith('.json')) return Promise.resolve(json === null ? { ok: false, status: NOT_FOUND } : { ok: true, status: 200, json: () => Promise.resolve(json) });
    if (ahead) return Promise.resolve({ ok: true, status: 200, body: { getReader: () => ({ read }) } });
    return Promise.resolve({ ok: true, status: 200, blob: () => Promise.resolve({ of: url }) });
  });
  holdSide(SIDE);
}
const sourceOf = (t: unknown): Source => (t as { source: Source }).source;
const isBlank = (s: Source): boolean => s.resource !== null && s.resource.of === BLANK;

it('lets Try Again load after an interrupted sheet and a failed offline retry, even if the old sheet arrives late', async () => {
  const base = '/reconnect/';
  const url = base + 'land/land-0.webp';
  page(listOf([sheet('land-0.webp', SOME)]));
  const browser = new EventTarget();
  vi.stubGlobal('addEventListener', browser.addEventListener.bind(browser));
  vi.stubGlobal('removeEventListener', browser.removeEventListener.bind(browser));
  hold.add(url); // Pixi keeps this URL pending across requests.
  const first = loadPack('land', base);
  await settled();
  expect(loads).toHaveLength(1);
  browser.dispatchEvent(new Event('offline'));
  await expect(first).rejects.toThrow();
  page(null);
  await expect(loadPack('land', base)).rejects.toThrow();
  page(listOf([sheet('land-0.webp', SOME)]));
  const retry = await loadPack('land', base);
  const live = sourceOf(retry.sheets[0]);
  loads.shift()!.go();
  await settled();
  expect(unloaded).toEqual([url]);
  expect(live.resource).toMatchObject({ closed: 0 });
  retry.release();
  expect(unloaded).toEqual([url, live.of]);
});

describe('the bytes a count is told of', () => {
  it('are the bytes the list names in whole numbers over none: a sheet whose list names none, a half or a word is counted blind', async () => {
    page(listOf([sheet('land-0.webp', ONE), sheet('land-1.webp', SOME), sheet('land-2.webp', NONE, 'odd'), sheet('land-3.webp', HALF, 'odd'), sheet('land-4.webp', WORD, 'odd')]));
    const tally = countBytes();
    await loadPack('land', '/bytes/', false, null, tally);
    expect([tally.asked, tally.come]).toEqual([5 + LIST, 5 + LIST]);
    // the list itself is blind until it answers and no more after: what is left blind are the three sheets
    expect(tally.bytes).toEqual({ asked: ONE + SOME, come: ONE + SOME, blind: 3 });
  });

  it('hold the bytes of a file that is kept packed and not loaded: asked for at the keeping, come whole at its answer', async () => {
    page(listOf([sheet('land-0.webp', SOME), sheet('land-1.webp', MORE, LATE), sheet('land-2.webp', undefined, 'bare')]));
    const tally = countBytes();
    const pack = await loadPack('land', '/kept/', false, () => [], tally, () => [LATE, 'bare']);
    await settled();
    expect([pack.has(LATE), pack.keeps(LATE), pack.keeps('bare')]).toEqual([false, true, true]);
    expect([tally.asked, tally.come]).toEqual([3 + LIST, 3 + LIST]);
    expect(tally.bytes).toEqual({ asked: SOME + MORE, come: SOME + MORE, blind: 1 });
  });

  it('are not asked of a count that counts files alone: its kept files are counted, and nothing is thrown', async () => {
    page(TWO);
    const files: Tally = { asked: 0, come: 0 };
    const pack = await loadPack('land', '/kept-files/', false, () => [], files, () => [LATE]);
    // a throw in the count's own telling would be no one's to catch: the run's fault, and this clause's red
    await settled();
    expect(pack.keeps(LATE)).toBe(true);
    expect(files).toEqual({ asked: 2 + LIST, come: 2 + LIST });
  });
});

describe('a group kept packed', () => {
  it('is kept once: asked again it answers yes; a group the pack does not hold is never kept', async () => {
    page(TWO);
    const pack = await loadPack('land', '/keep-twice/', false, () => []);
    expect(pack.keeps(LATE)).toBe(false);
    await expect(pack.keep(LATE)).resolves.toBe(true);
    await expect(pack.keep(LATE)).resolves.toBe(true);
    expect(pack.keeps(LATE)).toBe(true);
    expect(pack.keeps('no group of this pack')).toBe(false);
    await expect(pack.keep('no group of this pack')).resolves.toBe(false);
  });

  it('is kept no more, and stands no more, once the pack is released', async () => {
    page(TWO);
    const pack = await loadPack('land', '/keep-released/');
    await expect(pack.keep(LATE)).resolves.toBe(true);
    expect([pack.has(LATE), pack.keeps(LATE)]).toEqual([true, true]);
    pack.release();
    expect([pack.has(LATE), pack.keeps(LATE)]).toEqual([false, false]);
  });
});

describe('a group dropped while it came', () => {
  it('does not stand when its sheets answer; asked for anew meanwhile, it is one load, and its sheet is let go once when that one is dropped', async () => {
    page(TWO);
    const base = '/dropped/';
    const pack = await loadPack('land', base, false, () => []);
    hold.add(lateOf(base));
    const first = pack.add(LATE);
    pack.drop(LATE);
    const second = pack.add(LATE);
    expect(loads.map((l) => l.url)).toEqual([lateOf(base), lateOf(base)]);
    loads[0]!.go();
    await expect(first).resolves.toBe(false);
    expect(pack.has(LATE)).toBe(false);
    // the asking that is still on its way is the group's one load: a third asking joins it
    expect(pack.add(LATE)).toBe(second);
    loads[1]!.go();
    await expect(second).resolves.toBe(true);
    await settled();
    expect(pack.has(LATE)).toBe(true);
    // the first asking let its hold of the sheet go; the load that stands still held it
    expect(unloaded).toEqual([]);
    pack.drop(LATE);
    await settled();
    expect(unloaded).toEqual([lateOf(base)]);
  });
});

describe('a pack whose base does not load', () => {
  it('holds nothing of a group that answers after: that sheet is let go', async () => {
    page(TWO);
    const base = '/fallen/';
    failing.add(`${base}land/land-0.webp`);
    hold.add(lateOf(base));
    await expect(loadPack('land', base)).rejects.toThrow('did not load');
    expect(loads.map((l) => l.url)).toEqual([lateOf(base)]);
    loads[0]!.go();
    await settled();
    expect(unloaded).toEqual([lateOf(base)]);
  });
});

describe('the unpacked picture of a sheet', () => {
  it('is left alone where it cannot be closed (an image element): no blank is laid in its place', async () => {
    page(TWO);
    const pack = await loadPack('land', '/element/');
    const first = pack.sheets[0]!;
    const element = { of: 'an image element' };
    sourceOf(first).resource = element;
    pack.carded(first);
    expect(sourceOf(first).resource).toBe(element);
  });

  it('comes again after EACH loss of the card: let go, loaded again, let go and loaded again', async () => {
    page(TWO);
    const pack = await loadPack('land', '/twice/');
    const first = pack.sheets[0]!;
    pack.carded(first);
    expect(isBlank(sourceOf(first))).toBe(true);
    await pack.again();
    const once = sourceOf(first).resource as Bitmap;
    expect([isBlank(sourceOf(first)), sourceOf(first).updated]).toEqual([false, 1]);
    pack.carded(first);
    expect([once.closed, isBlank(sourceOf(first))]).toEqual([1, true]);
    await pack.again();
    expect([isBlank(sourceOf(first)), sourceOf(first).updated]).toEqual([false, 2]);
    expect(sourceOf(first).resource).not.toBe(once);
  });

  it('of a group dropped and asked for anew is let go on the card as the first was, and comes again though the first was on its way', async () => {
    page(TWO);
    const pack = await loadPack('land', '/anew/');
    const first = pack.of(LATE)[0]!;
    const picture = sourceOf(first).resource as Bitmap;
    pack.carded(first);
    expect(picture.closed).toBe(1);
    // the first sheet's picture is on its way again when its group is dropped
    const coming = pack.again();
    pack.drop(LATE);
    await expect(pack.add(LATE)).resolves.toBe(true);
    await coming;
    const second = pack.of(LATE)[0]!;
    expect(second).not.toBe(first);
    const anew = sourceOf(second).resource as Bitmap;
    pack.carded(second);
    expect([anew.closed, isBlank(sourceOf(second))]).toEqual([1, true]);
    await pack.again();
    expect([isBlank(sourceOf(second)), sourceOf(second).updated]).toEqual([false, 1]);
  });
});

describe('a file asked for ahead of its load', () => {
  it('counts every byte that comes, a piece of one byte too', async () => {
    page(TWO, true);
    const base = '/ahead/';
    fetchAhead('land', TWO as unknown as Parameters<typeof fetchAhead>[1], [LATE], base);
    feed(ONE);
    await settled();
    expect(cameAhead(lateOf(base))).toBe(ONE);
    feed(SOME);
    await settled();
    expect(cameAhead(lateOf(base))).toBe(ONE + SOME);
    feed(null);
  });

  it('is read on while a count of files alone waits for its sheet: that count is told no bytes and breaks nothing', async () => {
    page(TWO, true);
    const base = '/ahead-files/';
    const pack = await loadPack('land', base, false, () => []);
    fetchAhead('land', TWO as unknown as Parameters<typeof fetchAhead>[1], [LATE], base);
    hold.add(lateOf(base));
    const files: Tally = { asked: 0, come: 0 };
    const run = pack.add(LATE, files);
    feed(ONE);
    await settled();
    feed(SOME);
    await settled();
    expect(cameAhead(lateOf(base))).toBe(ONE + SOME);
    feed(null);
    loads[0]!.go();
    await expect(run).resolves.toBe(true);
    expect(files).toEqual({ asked: 1, come: 1 });
  });
});

describe('the warming of a pack whose list does not come', () => {
  it('asks no one which groups to bring; where the list comes, it asks once (control)', async () => {
    const pick = vi.fn(() => []);
    page(null);
    holdSide(null);
    warmPack('land', pick, '/warm-none/', new Set(), new Map());
    await settled();
    expect(pick).not.toHaveBeenCalled();
    page(TWO);
    holdSide(null);
    warmPack('land', pick, '/warm/', new Set(), new Map());
    await settled();
    expect(pick).toHaveBeenCalledTimes(1);
  });
});

describe('the blank that stands in for a picture let go', () => {
  /** The least a picture can be. */
  const LEAST = 1;
  it('is made once for the page, of one pixel', async () => {
    vi.resetModules();
    page(TWO);
    const sizes: number[][] = [];
    vi.stubGlobal('ImageData', class { constructor(width: number, height: number) { sizes.push([width, height]); } });
    const fresh = await import('../../../src/world/sheets/load');
    fresh.holdSide(SIDE);
    await fresh.loadPack('land', '/blank-a/');
    await fresh.loadPack('land', '/blank-b/');
    fresh.holdSide(null);
    expect(sizes).toEqual([[LEAST, LEAST]]);
  });

  it('is not made where the browser makes bitmaps and knows no ImageData: the pack loads, and nothing is let go early there', async () => {
    vi.resetModules();
    page(TWO);
    vi.stubGlobal('ImageData', undefined);
    const fresh = await import('../../../src/world/sheets/load');
    fresh.holdSide(SIDE);
    const pack = await fresh.loadPack('land', '/blank-none/');
    fresh.holdSide(null);
    const first = pack.sheets[0]!;
    const picture = sourceOf(first).resource as Bitmap;
    pack.carded(first);
    expect(sourceOf(first).resource).toBe(picture);
    expect(picture.closed).toBe(0);
  });
});
