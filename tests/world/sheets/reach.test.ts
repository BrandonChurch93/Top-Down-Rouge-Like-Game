// THE LOADER'S LINES NO TEST REACHED (a counted pass of the sheets' builder over his own files, Dec 10, 2026:
// work/reports/sheets_builder.md, "A COUNTED PASS"). Each clause below reaches a line of
// src/world/sheets/load.ts that the engine's own count showed reached by no test of tests/world/sheets and
// tests/page/boot-mark*.test.ts; the line is named in the clause's own words. They are the loader's answers to
// what goes wrong: a list that names a sheet it does not hold, a sheet the card refuses, a file that does not
// come, a pack let go while its files come, a device that will not say its largest picture.
//
// No number of the game is typed here: the packs are this file's own, of made-up sheets of its own sizes.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cameAhead, countBytes, deviceSide, fetchAhead, holdSide, loadPack as loadOne, warmPack } from '../../../src/world/sheets/load';
import type { LoadedPack } from '../../../src/world/sheets/load';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STAGED, levelOf, needsOf, slotBodies, stagesOf } from '../../../src/world/sheets/levels';
import { drop, groupOfPart, heldBy, hold, lookPainter } from '../../../src/world/sheets/pack';
import type { PackJson, PackLook } from '../../../src/world/sheets/pack';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of
 * Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). A limit of the machine's
 * time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

interface Picture { of: string; close(): void }
interface Source { of?: string; resource?: Picture; autoGarbageCollect: boolean; label?: string }
/** What the engine's loader answers for a sheet's address: nothing named, it loads; a thing named, it rejects with it. */
const refuse = new Map<string, unknown>();
/** The addresses whose load waits for the test's word, and the loads that wait: each goes on when it is called. */
const slow = new Set<string>();
const waiting: (() => void)[] = [];
const loaded: string[] = [];
const unloaded: string[] = [];
vi.mock('pixi.js', () => ({
  Assets: {
    load: (ask: { alias: string; src: string }) => {
      if (refuse.has(ask.src)) return Promise.reject(refuse.get(ask.src));
      loaded.push(ask.src);
      const sheet = { source: { of: ask.src, autoGarbageCollect: true } satisfies Source };
      if (slow.has(ask.src)) return new Promise((done) => { waiting.push(() => done(sheet)); });
      return Promise.resolve(sheet);
    },
    unload: (name: string) => { unloaded.push(name); return Promise.resolve(); },
  },
  Rectangle: class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} },
  Texture: class {
    readonly source: Source;
    constructor(made: { source: Source }) { this.source = made.source; }
    destroy(): void {}
  },
  // a sheet decoded from kept bytes, as the loader makes one (load.ts, `decode`)
  ImageSource: class {
    resource: Picture;
    autoGarbageCollect = true;
    label = '';
    constructor(made: { resource: Picture }) { this.resource = made.resource; }
    update(): void {}
  },
}));

/**
 * Every pack a clause loads is let go at its end: the loader counts who holds a sheet by its address
 * (src/world/sheets/load.ts, `holders`), and a pack never let go would hold its sheets into the next clause.
 */
const stood: LoadedPack[] = [];
const loadPack: typeof loadOne = (...asked) => loadOne(...asked).then((pack) => { stood.push(pack); return pack; });
afterEach(() => { for (const pack of stood.splice(0)) pack.release(); holdSide(null); vi.unstubAllGlobals(); refuse.clear(); slow.clear(); waiting.length = 0; loaded.length = 0; unloaded.length = 0; });

/** This file's own sizes: a sheet's side, and a side no device is held to here. */
const SIDE = 8;
const OVER = SIDE * SIDE;
const BASE = '/reach/';
const DIR = `${BASE}land/`;
const frame = (sheet: number) => ({ sheet, x: 0, y: 0, w: SIDE, h: SIDE, wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const sheet = (file: string, more: object = {}) => ({ file, width: SIDE, height: SIDE, bytes: 1, sha256: '', ...more });
/** A pack of this file: two sheets of the pack's base and one of the group `g`, whose list names no bytes. */
const listOf = (more: object = {}): PackJson => ({
  packer: 1, pack: 'land', sheets: [sheet('land-0.webp'), sheet('land-1.webp'), sheet('g-0.webp', { group: 'g', bytes: undefined })],
  frames: { 'a/one': frame(0), 'b/two': frame(1), 'g/three': frame(2) }, looks: [], ...more,
} as unknown as PackJson);

type Answer = { ok: boolean; status: number; json?: () => Promise<unknown>; blob?: () => Promise<unknown> };
/** The page of a test: a document, and a net that answers the list and, by its address, each file asked for. */
function page(list: PackJson, files: (url: string) => Promise<Answer> | Answer = () => ({ ok: true, status: 200, blob: () => Promise.resolve({ kept: true }) }), hold: (px: number | null) => void = holdSide): string[] {
  const asked: string[] = [];
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', (url: string) => {
    asked.push(url);
    if (url === `${DIR}pack.json`) return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(list) });
    return Promise.resolve(files(url));
  });
  hold(SIDE);
  return asked;
}
const none = (): readonly string[] => [];

describe('a list that is wrong, and a sheet the card refuses', () => {
  it('a frame that names a sheet the pack does not hold stops the load, and says which (load.ts l.372)', async () => {
    const list = listOf({ frames: { 'a/one': frame(0), 'b/lost': frame(5) } });
    page(list);
    await expect(loadPack('land', BASE)).rejects.toThrow(`The pack land names sheet 5 for the frame b/lost and holds ${list.sheets.length}.`);
  });

  it('a sheet refused with a word that is no Error stops the load with that word as an Error, and nothing of the pack is kept (l.338)', async () => {
    page(listOf());
    refuse.set(`${DIR}land-1.webp`, 'card full');
    const run = loadPack('land', BASE);
    await expect(run).rejects.toBeInstanceOf(Error);
    await expect(run).rejects.toThrow('card full');
    // the sheet beside it that did load is let go again: none of the pack stands
    expect(loaded).toContain(`${DIR}land-0.webp`);
    expect(unloaded).toContain(`${DIR}land-0.webp`);
  });
});

describe('a device that will not say its largest picture', () => {
  it('answers null where the page\'s canvas throws, and then no pack is refused for its size (l.166 to l.168, l.235)', async () => {
    page(listOf({ sheets: [sheet('land-0.webp', { width: OVER, height: OVER }), sheet('land-1.webp'), sheet('g-0.webp', { group: 'g' })] }));
    let asked = 0;
    vi.stubGlobal('document', { createElement: () => { asked += 1; return { getContext: () => { throw new Error('no card'); } }; } });
    holdSide(null);
    expect(deviceSide()).toBeNull();
    // asked once: the answer is kept
    expect(deviceSide()).toBeNull();
    expect(asked).toBe(1);
    const pack = await loadPack('land', BASE);
    expect(pack.sheets.length).toBe(3);
  });

  it('control: held to a side, the same pack is refused, and the words name the sheet and the side', async () => {
    page(listOf({ sheets: [sheet('land-0.webp', { width: OVER, height: OVER }), sheet('land-1.webp'), sheet('g-0.webp', { group: 'g' })] }));
    await expect(loadPack('land', BASE)).rejects.toThrow(`its sheet land-0.webp is ${OVER} by ${OVER} px, and this device draws no picture over ${SIDE} px a side`);
  });
});

describe('a group\'s files kept as bytes', () => {
  it('a file that does not come is said with its answer; it has answered for the count, and its bytes, named by no list, are counted blind (l.385, l.388, l.407)', async () => {
    let ok = false;
    page(listOf(), () => ({ ok, status: ok ? 200 : 404, blob: () => Promise.resolve({ kept: true }) }));
    const pack = await loadPack('land', BASE, false, none);
    const count = countBytes();
    await expect(pack.keep('g', count)).rejects.toThrow(`The sheet ${DIR}g-0.webp did not come to be kept (404).`);
    expect(count).toEqual({ asked: 1, come: 1, bytes: { asked: 0, come: 0, blind: 1 } });
    expect(pack.keeps('g')).toBe(false);
    // the keeping that failed is forgotten: asked again, the file is asked for again and kept
    ok = true;
    await expect(pack.keep('g')).resolves.toBe(true);
    expect(pack.keeps('g')).toBe(true);
  });

  it('bytes that come after the group was forgotten, or after the pack was let go, are no one\'s (l.404)', async () => {
    let come: (a: Answer) => void = () => undefined;
    const later = (): Promise<Answer> => new Promise((res) => { come = res; });
    page(listOf(), later);
    const pack = await loadPack('land', BASE, false, none);
    const forgotten = pack.keep('g');
    pack.forget('g');
    come({ ok: true, status: 200, blob: () => Promise.resolve({ kept: true }) });
    await expect(forgotten).resolves.toBe(false);
    expect(pack.keeps('g')).toBe(false);
    const letGo = pack.keep('g');
    pack.release();
    come({ ok: true, status: 200, blob: () => Promise.resolve({ kept: true }) });
    await expect(letGo).resolves.toBe(false);
    expect(pack.keeps('g')).toBe(false);
  });

  it('a group kept at the load whose file fails with a word that is no Error is named in `failed` by that word, and the pack stands (l.437)', async () => {
    page(listOf(), () => Promise.reject('net down') as never);
    const pack = await loadPack('land', BASE, false, none, null, () => ['g']);
    expect(pack.failed).toEqual(['g: net down']);
    expect(pack.sheets.length).toBe(2);
  });
});

describe('a group the pack does not name, and a pack let go', () => {
  it('a group the pack does not name is neither added nor kept, and asks nothing (l.395, l.413)', async () => {
    const asked = page(listOf());
    const pack = await loadPack('land', BASE, false, none);
    const before = asked.length;
    await expect(pack.add('nowhere')).resolves.toBe(false);
    await expect(pack.keep('nowhere')).resolves.toBe(false);
    expect(asked.length).toBe(before);
  });

  it('a group that does not stand has no sheets to name (l.472)', async () => {
    page(listOf());
    const pack = await loadPack('land', BASE, false, none);
    expect(pack.has('g')).toBe(false);
    expect(pack.of('g')).toEqual([]);
    await pack.add('g');
    expect(pack.of('g').length).toBe(1);
  });

  it('let go twice is let go once, and after it a group is neither added nor kept (l.474, l.395, l.413)', async () => {
    const asked = page(listOf());
    const pack = await loadPack('land', BASE, false, none);
    pack.release();
    const once = [...unloaded];
    expect(once).toEqual([`${DIR}land-0.webp`, `${DIR}land-1.webp`]);
    pack.release();
    expect(unloaded).toEqual(once);
    const before = asked.length;
    await expect(pack.add('g')).resolves.toBe(false);
    await expect(pack.keep('g')).resolves.toBe(false);
    expect(asked.length).toBe(before);
  });
});

describe('the counts that wait for a sheet on its way', () => {
  /** Every promise that is already answered runs to its end (a test's wait, not the game's). */
  const TURNS = 12;
  const settle = async (): Promise<void> => { for (let i = 0; i < TURNS; i += 1) await Promise.resolve(); };

  it('a sheet asked for twice while it comes tells each count once that it has answered (l.309)', async () => {
    page(listOf());
    const pack = await loadPack('land', BASE, false, none);
    slow.add(`${DIR}g-0.webp`);
    const first = countBytes();
    const second = countBytes();
    const one = pack.add('g', first);
    pack.drop('g');
    const two = pack.add('g', second);
    expect(waiting.length).toBe(2);
    for (const go of waiting) go();
    await Promise.all([one, two]);
    await settle();
    expect([first.asked, first.come]).toEqual([1, 1]);
    expect([second.asked, second.come]).toEqual([1, 1]);
    expect(pack.has('g')).toBe(true);
  });

  it('the bytes of a file that comes ahead, of a sheet whose bytes the list does not name, are told to no count: it stays blind (l.291)', async () => {
    let piece: (p: { done: boolean; value?: { byteLength: number } }) => void = () => undefined;
    const body = { getReader: () => ({ read: () => new Promise((res) => { piece = res; }) }) };
    page(listOf(), () => ({ ok: true, status: 200, body } as Answer));
    const list = listOf();
    const pack = await loadPack('land', BASE, false, none);
    fetchAhead('land', list, ['g'], BASE, new Set());
    await settle();
    slow.add(`${DIR}g-0.webp`);
    const count = countBytes();
    const run = pack.add('g', count);
    expect(count).toEqual({ asked: 1, come: 0, bytes: { asked: 0, come: 0, blind: 1 } });
    piece({ done: false, value: { byteLength: SIDE } });
    await settle();
    expect(cameAhead(`${DIR}g-0.webp`)).toBe(SIDE);
    expect(count).toEqual({ asked: 1, come: 0, bytes: { asked: 0, come: 0, blind: 1 } });
    for (const go of waiting) go();
    await run;
    await settle();
    expect(count).toEqual({ asked: 1, come: 1, bytes: { asked: 0, come: 0, blind: 1 } });
    piece({ done: true });
  });
});

describe('a sheet whose unpacked picture was let go, of a group kept as bytes', () => {
  /** The file of a sheet as the net answers it here: a thing that names its address, as a picture made of it does. */
  const files = (url: string): Answer => ({ ok: true, status: 200, blob: () => Promise.resolve({ of: url }) });
  class Blank { constructor(readonly width: number, readonly height: number) {} }
  /** The loader anew, as a page that has just come: what it asked of the browser once is asked again. */
  const anew = async (): Promise<typeof import('../../../src/world/sheets/load')> => { vi.resetModules(); return import('../../../src/world/sheets/load'); };
  const sourceOf = (sheet: unknown): Source => (sheet as { source: Source }).source;

  it('comes again from the kept bytes: no file is asked of the net (l.498)', async () => {
    const load = await anew();
    const asked = page(listOf(), files, load.holdSide);
    vi.stubGlobal('ImageData', Blank);
    vi.stubGlobal('createImageBitmap', (from: { of?: string }) => Promise.resolve({ of: from.of ?? 'blank', close: () => undefined }));
    const pack = await load.loadPack('land', BASE, false, none, null, () => ['g']);
    expect(pack.keeps('g')).toBe(true);
    await pack.add('g');
    const [sheet] = pack.of('g');
    expect(sourceOf(sheet).resource?.of).toBe(`${DIR}g-0.webp`);
    pack.carded(sheet!);
    expect(sourceOf(sheet).resource?.of).toBe('blank');
    const before = asked.length;
    await pack.again();
    expect(sourceOf(sheet).resource?.of).toBe(`${DIR}g-0.webp`);
    expect(asked.length).toBe(before);
    load.holdSide(null);
  });

  it('is not let go at all where the browser will not make the picture that stands in for it (l.64)', async () => {
    const load = await anew();
    page(listOf(), files, load.holdSide);
    vi.stubGlobal('ImageData', Blank);
    vi.stubGlobal('createImageBitmap', (from: { of?: string }) => (from instanceof Blank ? Promise.reject(new Error('no bitmap')) : Promise.resolve({ of: from.of ?? '', close: () => undefined })));
    const pack = await load.loadPack('land', BASE, false, none, null, () => ['g']);
    await pack.add('g');
    const [sheet] = pack.of('g');
    pack.carded(sheet!);
    expect(sourceOf(sheet).resource?.of).toBe(`${DIR}g-0.webp`);
    load.holdSide(null);
  });
});

describe('the files asked for ahead of a load', () => {
  const lists = (): Map<string, Promise<PackJson | null>> => new Map();

  it('under Node, with no page, nothing is asked ahead (l.554, l.572)', () => {
    let asked = 0;
    vi.stubGlobal('fetch', () => { asked += 1; return Promise.resolve({ ok: true, status: 200 }); });
    const held = lists();
    fetchAhead('land', listOf(), ['g'], BASE);
    warmPack('land', none, BASE, new Set(), held);
    expect(asked).toBe(0);
    expect(held.size).toBe(0);
  });

  it('a net that throws at the asking leaves the file free to be asked again (l.544)', () => {
    vi.stubGlobal('document', {});
    vi.stubGlobal('fetch', () => { throw new Error('no net'); });
    const once = new Set<string>();
    expect(() => fetchAhead('land', listOf(), ['g'], BASE, once)).not.toThrow();
    expect(once.has(`${DIR}g-0.webp`)).toBe(false);
    expect(cameAhead(`${DIR}g-0.webp`)).toBe(0);
  });

  it('a list that does not come is not held: neither where the net throws at the asking nor where it fails after (l.580, l.581)', async () => {
    vi.stubGlobal('document', {});
    const held = lists();
    vi.stubGlobal('fetch', () => { throw new Error('no net'); });
    expect(() => warmPack('land', none, BASE, new Set(), held)).not.toThrow();
    expect(held.size).toBe(0);
    vi.stubGlobal('fetch', () => Promise.reject(new Error('net down')));
    warmPack('land', none, BASE, new Set(), held);
    const asked = held.get(DIR);
    expect(asked).toBeDefined();
    await expect(asked).resolves.toBeNull();
    // forgotten in the step after its answer, so the next asking asks the net again
    await Promise.resolve();
    expect(held.size).toBe(0);
  });

  it('a pick that throws stops the warming and nothing else: no file is asked for and no fault leaves it (l.595)', async () => {
    const asked = page(listOf());
    const held = lists();
    warmPack('land', () => { throw new Error('a pick that throws'); }, BASE, new Set(), held);
    await held.get(DIR);
    for (const _ of asked.concat(asked)) await Promise.resolve();
    expect(asked).toEqual([`${DIR}pack.json`]);
  });
});

describe('the pack\'s own words, where a list says less than a packed one does (src/world/sheets/pack.ts)', () => {
  it('a part of a pack that names no groups lies in none (l.121)', () => {
    expect(groupOfPart({}, 'any-part')).toBeNull();
  });

  it('a line held for one form is not held for another, and is held for the one who asks of every form (l.168)', () => {
    const list = { held: [{ kind: 'enemy', look: 'one', form: 'first', part: 'p', why: 'a test' }] } as unknown as PackJson;
    expect(heldBy(list, 'enemy', 'one', 'first')).toBe(true);
    expect(heldBy(list, 'enemy', 'one', 'second')).toBe(false);
    expect(heldBy(list, 'enemy', 'one', '*')).toBe(true);
    expect(heldBy(list, 'enemy', 'two', '*')).toBe(false);
  });

  /** A sink that writes down the frames it is handed; with `now` or without. */
  const sinkOf = (drawn: string[], now?: number): WorldSink => ({ now, picture: (name: string) => { drawn.push(name); } } as unknown as WorldSink);
  const thing = (id: number): WorldItem => ({ id, x: 0, y: 0, size: 0, facing: 1 } as unknown as WorldItem);
  const lookOf = (more: object): PackLook => ({ kind: 'enemy', look: 'one', form: 'first', part: 'p', sets: {}, ...more } as unknown as PackLook);

  it('a look that names no set paints nothing (l.238, l.242)', () => {
    const drawn: string[] = [];
    lookPainter(lookOf({}), undefined)(thing(0), sinkOf(drawn, 0));
    expect(drawn).toEqual([]);
  });

  it('a look that names no time a frame paints its first frame for every thing; one that does, on a sink that tells no time, the frame of the thing\'s own step (l.243)', () => {
    const list = { ...listOf(), frames: { 'p/a': frame(0), 'p/b': frame(0) } } as PackJson;
    hold(list);
    try {
      const drawn: string[] = [];
      const still = lookPainter(lookOf({ sets: { walk: ['p/a', 'p/b'] } }), undefined);
      still(thing(0), sinkOf(drawn, 0));
      still(thing(1), sinkOf(drawn, 0));
      expect(drawn).toEqual(['p/a', 'p/a']);
      drawn.length = 0;
      const stepped = lookPainter(lookOf({ sets: { walk: ['p/a', 'p/b'] }, ticksPerFrame: 1 }), undefined);
      stepped(thing(0), sinkOf(drawn));
      stepped(thing(1), sinkOf(drawn));
      expect(drawn).toEqual(['p/a', 'p/b']);
    } finally { drop(list); }
  });
});

describe('a level\'s name that is none, and a land the plan does not list (src/world/sheets/levels.ts)', () => {
  it('a name whose level is no whole number over nothing is no level (l.47)', () => {
    expect(levelOf('LA1')).toBeNull();
    expect(levelOf('LA1.x')).toBeNull();
    expect(levelOf('LA1.0')).toBeNull();
    expect(levelOf('LA1.1.5')).toBeNull();
    expect(levelOf('la1.1')?.code).toBe('LA1');
  });

  it('a staged level of a pack whose groups hold none of its bodies loads in no stages (l.253)', () => {
    expect(stagesOf({ groups: {}, looks: [] }, STAGED[0]!)).toBeNull();
  });

  it('a body shown of a fight\'s own look is the fight\'s own: the stages stand as they stand with none shown (l.247)', () => {
    const level = STAGED[0]!;
    const pack = level.slice(0, level.indexOf('.')).toLowerCase();
    const packed = JSON.parse(readFileSync(fileURLToPath(new URL(`../../../public/assets/${pack}/pack.json`, import.meta.url)), 'utf8')) as PackJson;
    const plain = stagesOf(packed, level);
    expect(plain).not.toBeNull();
    const fights = new Set(needsOf(level)!.filter((n) => n.form === null).map((n) => n.look));
    const shown = packed.looks.filter((l) => l.kind === 'enemy' && fights.has(l.look)).map((l) => ({ look: l.look, form: l.form }));
    expect(shown.length).toBeGreaterThan(0);
    expect(stagesOf(packed, level, shown)).toEqual(plain);
  });

  it('a land the plan does not list has no bodies in its slots (l.82)', () => {
    expect(slotBodies('NO-SUCH-LAND', 1)).toEqual([]);
    expect(slotBodies('LA1', 1).length).toBeGreaterThan(0);
  });
});
