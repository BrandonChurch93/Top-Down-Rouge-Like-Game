// THE UNPACKED PICTURE OF A SHEET IS LET GO ONCE THE SHEET IS ON THE CARD, AND WHEN THE SHEET IS PARTED WITH
// (the lead's ruling of Dec 6, 2026, 9:00 PM MT, on the prober's finding: "each sheet closed once it is on the
// card and at part, and the forced-loss test must still pass with the pictures loaded again from their files").
// What is held here, with the engine's loader stood in for: `carded` closes the sheet's bitmap once and leaves
// the blank in its place; a sheet parted with is closed after the loader let it go; the blank is never closed;
// `again` loads each told sheet from its own file, gives it to the source and says the engine's word for a
// changed picture; a file that does not come leaves its sheet as it was and is named; a sheet parted with
// while it came is no one's. The count in a real browser is tests/world/sheets/bitmaps-check.mjs.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WorldBoot } from '../../../src/app/world';
import { SHARED, install, leave } from '../../../src/world/index';
import { holdSide, loadPack } from '../../../src/world/sheets/load';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of
 * Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). A limit of the machine's
 * time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** A bitmap as the browser makes one: it is closed once, and is of no size after. */
interface Bitmap { of: string; width: number; closed: number; close(): void }
const bitmaps: Bitmap[] = [];
const bitmap = (of: string, width: number): Bitmap => {
  const made: Bitmap = { of, width, closed: 0, close() { this.closed += 1; this.width = 0; } };
  bitmaps.push(made);
  return made;
};
interface Source { of: string; resource: Bitmap | null; autoGarbageCollect: boolean; updated: number; update(): void }
const made: Source[] = [];
const unloaded: string[] = [];
/** The side of a sheet of this file's packs: the test's own, no number of the game. */
const SIDE = 8;
vi.mock('pixi.js', () => ({
  Assets: {
    load: (ask: { alias: string; src: string }) => {
      const source: Source = { of: ask.src, resource: bitmap(ask.src, SIDE), autoGarbageCollect: true, updated: 0, update() { this.updated += 1; } };
      made.push(source);
      return Promise.resolve({ source });
    },
    // As the engine's: the picture is destroyed, its source holds no bitmap after, and none is closed.
    unload: (name: string) => { unloaded.push(name); return Promise.resolve().then(() => { for (const s of made) if (s.of === name) s.resource = null; }); },
  },
  Rectangle: class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} },
  Texture: class { constructor(readonly made: { source: Source }) {} destroy(): void {} },
}));

afterEach(() => { leave('la1'); leave(SHARED); holdSide(null); vi.unstubAllGlobals(); made.length = 0; unloaded.length = 0; bitmaps.length = 0; asked.length = 0; lost.clear(); });

const frame = (sheet: number) => ({ sheet, x: 0, y: 0, w: SIDE, h: SIDE, wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const sheet = (file: string, more: object = {}) => ({ file, width: SIDE, height: SIDE, bytes: 1, sha256: '', ...more });
const json = {
  packer: 1, pack: 'land', sheets: [sheet('land-0.webp'), sheet('land-1.webp'), sheet('land-2.webp', { group: 'late' })],
  frames: { 'a/one': frame(0), 'b/two': frame(1), 'c/three': frame(2) }, looks: [],
};
/** The blank is made once for the page (the loader's own, kept by it across this file's tests): every one ever made is kept here. */
const BLANK = 'blank';
const blanksMade: Bitmap[] = [];
/** Every address asked of the net, in order; the sheet files that do not come. */
const asked: string[] = [];
const lost = new Set<string>();
const NOT_FOUND = 404;
/** A page: the list comes, a sheet's file comes as its packed bytes unless it is lost, and the browser makes bitmaps. */
function page(): void {
  vi.stubGlobal('document', {});
  vi.stubGlobal('ImageData', class { constructor(readonly width: number, readonly height: number) {} });
  vi.stubGlobal('createImageBitmap', (from: { width?: number; of?: string }) => {
    const picture = bitmap(from.of ?? BLANK, from.width ?? SIDE);
    if (picture.of === BLANK) blanksMade.push(picture);
    return Promise.resolve(picture);
  });
  vi.stubGlobal('fetch', (url: string) => {
    asked.push(url);
    if (url.endsWith('.json')) return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(json) });
    if (lost.has(url)) return Promise.resolve({ ok: false, status: NOT_FOUND });
    return Promise.resolve({ ok: true, status: 200, blob: () => Promise.resolve({ of: url }) });
  });
  holdSide(SIDE);
}
/** The engine's loader lets go after a turn of the page; the bitmap is closed after that. */
const settled = async (): Promise<void> => { for (let i = 0; i < 8; i += 1) await Promise.resolve(); };
const sourceOf = (t: unknown): Source => (t as { source: Source }).source;
const blanks = (): Bitmap[] => blanksMade;
const again = (url: string): string[] => asked.filter((a) => a === url);

describe('a sheet that is on the card', () => {
  it('lets its unpacked picture go once, and the one blank stands in its place', async () => {
    page();
    const pack = await loadPack('land', '/un/');
    const [first, second] = pack.sheets;
    const picture = sourceOf(first).resource!;
    expect(picture.closed).toBe(0);
    pack.carded(first!);
    expect(picture.closed).toBe(1);
    expect(sourceOf(first).resource).toBe(blanks()[0]);
    // told twice is told once, and the blank is not closed for it
    pack.carded(first!);
    expect(picture.closed).toBe(1);
    expect(blanks()).toHaveLength(1);
    expect(blanks()[0]!.closed).toBe(0);
    // a sheet that was not told is whole
    expect(sourceOf(second).resource!.closed).toBe(0);
    expect(sourceOf(second).resource!.of).toBe('/un/land/land-1.webp');
    pack.release();
  });

  it('is nothing to a pack that does not hold the sheet', async () => {
    page();
    const pack = await loadPack('land', '/un/');
    const other = await loadPack('land', '/other/');
    other.carded(pack.sheets[0]!);
    expect(sourceOf(pack.sheets[0]).resource!.closed).toBe(0);
    pack.release();
    other.release();
  });

  it('stays whole where the browser makes no bitmap of its own: nothing is closed with no blank to stand in', async () => {
    vi.resetModules();
    const fresh = await import('../../../src/world/sheets/load');
    vi.stubGlobal('document', {});
    vi.stubGlobal('fetch', () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(json) }));
    fresh.holdSide(SIDE);
    const pack = await fresh.loadPack('land', '/un/');
    const picture = sourceOf(pack.sheets[0]).resource!;
    pack.carded(pack.sheets[0]!);
    expect(picture.closed).toBe(0);
    expect(sourceOf(pack.sheets[0]).resource).toBe(picture);
    pack.release();
    fresh.holdSide(null);
  });
});

describe('a sheet that is parted with', () => {
  it('is closed after the loader let it go, once: the told ones are closed already, the blank never', async () => {
    page();
    const pack = await loadPack('land', '/un/');
    const pictures = pack.sheets.map((t) => sourceOf(t).resource!);
    pack.carded(pack.sheets[0]!);
    pack.release();
    // not before the loader's own letting go: it destroys the picture first
    expect(pictures.map((b) => b.closed)).toEqual([1, 0, 0]);
    await settled();
    expect(unloaded).toEqual(['/un/land/land-0.webp', '/un/land/land-1.webp', '/un/land/land-2.webp']);
    expect(pictures.map((b) => b.closed)).toEqual([1, 1, 1]);
    expect(blanks()[0]!.closed).toBe(0);
  });

  it('is closed where one group alone is let go, and the others stay whole', async () => {
    page();
    const pack = await loadPack('land', '/un/');
    const pictures = pack.sheets.map((t) => sourceOf(t).resource!);
    pack.drop('late');
    await settled();
    expect(pictures.map((b) => b.closed)).toEqual([0, 0, 1]);
    pack.release();
  });
});

describe('the card lost and back', () => {
  it('loads each told sheet again from its own file, gives it to the source and says the engine\'s word for it; a sheet not told is not asked for', async () => {
    page();
    const pack = await loadPack('land', '/un/');
    pack.carded(pack.sheets[0]!);
    pack.carded(pack.sheets[2]!);
    asked.length = 0;
    await pack.again();
    expect(asked).toEqual(['/un/land/land-0.webp', '/un/land/land-2.webp']);
    for (const i of [0, 2]) {
      const source = sourceOf(pack.sheets[i]);
      expect(source.resource!.of, String(i)).toBe(source.of);
      expect(source.resource!.closed, String(i)).toBe(0);
      expect(source.updated, String(i)).toBe(1);
    }
    expect(sourceOf(pack.sheets[1]).updated).toBe(0);
    // whole again: nothing more to load, and the sheet can be told anew
    asked.length = 0;
    await pack.again();
    expect(asked).toEqual([]);
    const back = sourceOf(pack.sheets[0]).resource!;
    pack.carded(pack.sheets[0]!);
    expect(back.closed).toBe(1);
    expect(sourceOf(pack.sheets[0]).resource).toBe(blanks()[0]);
    pack.release();
  });

  it('asked twice at once is one load', async () => {
    page();
    const pack = await loadPack('land', '/un/');
    pack.carded(pack.sheets[0]!);
    await Promise.all([pack.again(), pack.again()]);
    expect(again('/un/land/land-0.webp')).toHaveLength(1);
    expect(sourceOf(pack.sheets[0]).updated).toBe(1);
    pack.release();
  });

  it('names a file that did not come, leaves its sheet with the blank, and loads it at the next asking', async () => {
    page();
    const pack = await loadPack('land', '/un/');
    pack.carded(pack.sheets[0]!);
    pack.carded(pack.sheets[1]!);
    lost.add('/un/land/land-1.webp');
    await expect(pack.again()).rejects.toThrow(`The sheet /un/land/land-1.webp did not load again (${NOT_FOUND}).`);
    await settled();
    expect(sourceOf(pack.sheets[0]).resource!.of).toBe('/un/land/land-0.webp');
    expect(sourceOf(pack.sheets[1]).resource).toBe(blanks()[0]);
    expect(sourceOf(pack.sheets[1]).updated).toBe(0);
    lost.clear();
    asked.length = 0;
    await pack.again();
    expect(asked).toEqual(['/un/land/land-1.webp']);
    expect(sourceOf(pack.sheets[1]).resource!.of).toBe('/un/land/land-1.webp');
    pack.release();
  });

  it('a sheet parted with while its picture came is no one\'s: the picture is closed and written nowhere', async () => {
    page();
    const pack = await loadPack('land', '/un/');
    const source = sourceOf(pack.sheets[0]);
    pack.carded(pack.sheets[0]!);
    const before = bitmaps.length;
    const run = pack.again();
    pack.release();
    await run;
    await settled();
    const came = bitmaps.slice(before);
    expect(came.map((b) => b.of)).toEqual(['/un/land/land-0.webp']);
    expect(came[0]!.closed).toBe(1);
    expect(source.updated).toBe(0);
    expect(blanks()[0]!.closed).toBe(0);
  });
});

describe('the door\'s words for the one who holds the renderer', () => {
  const LEVEL = 'LA1.1';

  it('`carded` lets a sheet of any pack that stands go, and `again` answers true once each holds its picture', async () => {
    page();
    const door = install('/door/', [SHARED, 'la1']);
    await door.ready;
    await door.enter(LEVEL);
    const sheets = door.sheets(LEVEL);
    const pictures = sheets.map((t) => sourceOf(t).resource!);
    for (const t of sheets) door.carded(t);
    expect(pictures.map((b) => b.closed)).toEqual(sheets.map(() => 1));
    for (const t of sheets) expect(sourceOf(t).resource).toBe(blanks()[0]);
    asked.length = 0;
    await expect(door.again()).resolves.toBe(true);
    expect([...asked].sort()).toEqual(sheets.map((t) => sourceOf(t).of).sort());
    for (const t of sheets) expect(sourceOf(t).resource!.of).toBe(sourceOf(t).of);
    expect(door.faults()).toEqual([]);
    door.leave(LEVEL);
  });

  it('`again` answers false and writes one line where a file did not come, and never rejects', async () => {
    page();
    const door = install('/door/', [SHARED, 'la1']);
    await door.ready;
    await door.enter(LEVEL);
    for (const t of door.sheets(LEVEL)) door.carded(t);
    lost.add('/door/la1/land-1.webp');
    await expect(door.again()).resolves.toBe(false);
    await expect(door.again()).resolves.toBe(false);
    expect(door.faults()).toEqual([`The sheet /door/la1/land-1.webp did not load again (${NOT_FOUND}).`]);
    lost.clear();
    await expect(door.again()).resolves.toBe(true);
    door.leave(LEVEL);
  });

  it('under Node tells nothing and answers true: no sheet stands', async () => {
    const door = install('/door/', [SHARED, 'la1']);
    await expect(door.ready).resolves.toBe(false);
    await expect(door.again()).resolves.toBe(true);
    expect(door.faults()).toEqual([]);
  });

  it('retries only missing sheets on reconnect or Resume without holding the ride', async () => {
    page();
    const door = install('/door/', [SHARED, 'la1']);
    const boot = new WorldBoot(() => door);
    const sent: string[] = [];
    boot.card(t => { sent.push(sourceOf(t).resource!.of); }, true);
    await boot.begin(LEVEL);
    const file = '/door/la1/land-1.webp';
    const other = '/door/common/land-0.webp';
    const sheet = door.sheets(LEVEL).find(t => sourceOf(t).of === file)!;
    lost.add(file);
    lost.add(other);
    boot.lost();
    expect(await boot.back()).toBe(true);
    expect(again(file)).toHaveLength(2);
    expect(again(other)).toHaveLength(2);
    asked.length = sent.length = 0;
    lost.delete(file);
    const retry = boot.retryMissingSheets();
    expect(boot.returning()).toBe(false);
    await Promise.all([retry, boot.retryMissingSheets()]);
    expect(asked.sort()).toEqual([other, file]);
    expect(sent).toEqual([file]);
    expect(sourceOf(sheet).updated).toBe(1);
    expect(sourceOf(sheet).resource).toBe(blanks()[0]);
    lost.clear();
    asked.length = sent.length = 0;
    await boot.retryMissingSheets();
    await boot.retryMissingSheets();
    expect(asked).toEqual([other]);
    expect(sent).toEqual([other]);
  });
});
