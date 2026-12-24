// THE DOOR SAYS HOW MANY BYTES OF A LEVEL'S FILES HAVE COME (the lead's order of Dec 6, 2026, 7:54 AM MT, for the
// bar under the pressed RIDE: "the bar is fed by BYTES: your manifest of a land's packs names each file's bytes
// ..., the loader reports bytes received, and the bar may not read full before the last byte"; the apps builder's
// ask of 7:42 AM: bytes that have come when the ANSWER is whole and not when the picture is decoded, a count
// that holds from `warm` on, and null before the list answered or from a made list; the lead's word of 8:28 AM:
// "the bar under RIDE must not read full early, and the land should begin to load the moment the Title stands").
// `coming(level)` keeps `asked` and `come` (files) and says beside them `askedBytes` and `comeBytes`:
// the bytes the pack's own list names of every sheet the level asks for, and how many of them have come.
// A sheet's bytes come as the net brings them where the door asked for the file ahead of its load (`warm`,
// `ahead`: the door reads that answer piece by piece and keeps nothing), and whole when the sheet has answered
// its load. Null where a list has yet to answer, and where a list names no bytes of a sheet.
// The net here is a double the test feeds piece by piece (as tests/world/sheets/coming.test.ts holds the files).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SHARED, install, leave } from '../../../src/world/index';
import { needsOf } from '../../../src/world/sheets/levels';
import { holdSide, loadPack, type Tally } from '../../../src/world/sheets/load';

type Piece = { done: boolean; value?: Uint8Array } | Error;
/** An answer the test feeds: so many bytes, its end, or the fall of the line. */
interface Pipe { push(n: number): void; end(): void; fall(): void; read(): Promise<{ done: boolean; value?: Uint8Array }> }
function pipe(): Pipe {
  const ready: Piece[] = [];
  let wake: (() => void) | null = null;
  const put = (x: Piece): void => { ready.push(x); wake?.(); wake = null; };
  return {
    push: (n) => put({ done: false, value: new Uint8Array(n) }),
    end: () => put({ done: true }),
    fall: () => put(new Error('the line fell')),
    read: async () => {
      while (ready.length === 0) await new Promise<void>((go) => { wake = go; });
      const x = ready.shift()!;
      if (x instanceof Error) throw x;
      return x;
    },
  };
}
/** The answers of sheets asked for by `fetch` (ahead of their load), by the address; the newest asking of an address. */
const pipes = new Map<string, Pipe>();
/** While true a list waits for `list()`, and a sheet's load for `decoded()`. */
let holdLists = false;
let holdLoads = false;
const lists: { url: string; go(): void }[] = [];
const loads: { url: string; go(): void }[] = [];
const fetched: string[] = [];
/** Where true the land's list names no bytes of its sheets (a list made by another hand). */
let bare = false;
/** A sheet of the land whose bytes the list does not name, the others named (a list written half). */
let bareOf: string | null = null;
/** A sheet of the land whose bytes the list names so (a number that is no count of bytes, or no number). */
let odd: { file: string; bytes: unknown } | null = null;

vi.mock('pixi.js', () => ({
  Assets: {
    load: (ask: { alias: string; src: string }) => new Promise((ok) => {
      const go = (): void => ok({ source: { of: ask.src, autoGarbageCollect: true } });
      if (holdLoads) loads.push({ url: ask.src, go }); else go();
    }),
    unload: () => Promise.resolve(),
  },
  Rectangle: class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} },
  Texture: class { constructor(readonly of: unknown) {} destroy(): void {} },
}));

const settle = async (): Promise<void> => { for (let i = 0; i < 8; i++) await new Promise<void>((done) => { setTimeout(done, 0); }); };
afterEach(async () => {
  holdLists = false; holdLoads = false;
  for (const a of lists.splice(0)) a.go();
  for (const a of loads.splice(0)) a.go();
  for (const p of pipes.values()) p.end();
  await settle();
  leave('la1'); leave(SHARED); holdSide(null); vi.unstubAllGlobals();
  pipes.clear(); fetched.length = 0; bare = false; bareOf = null; odd = null;
});

const LAND = 'LA1';
const roster = (name: string): string => {
  const need = needsOf(`${LAND}.10`)!.find((n) => n.look.endsWith(name));
  if (!need) throw new Error(`The data holds no body ${name} of ${LAND}`);
  return need.look;
};
const FIRST = roster('boar_raider');
const LATER = roster('ogre_knight');
const FIRST_LEVEL = `${LAND}.1`;
const LATER_LEVEL = `${LAND}.2`;
/** The bytes the made lists name: the land's base, its first level's group, its later group, the shared pack's sheet. */
const BASE = 100;
const GROUP = 40;
const LATE = 60;
const KIT = 10;

const frame = (sheet: number) => ({ sheet, x: 0, y: 0, w: 8, h: 8, wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const sheet = (file: string, bytes: number, more: object = {}) => ({ file, width: 8, height: 8, ...(bare || file === bareOf ? {} : { bytes: file === odd?.file ? odd.bytes : bytes }), sha256: '', ...more });
const look = (id: string, part: string) => ({ kind: 'enemy', look: id, form: 'regular', part, sets: { walk: [`${part}/one`] } });
const MEMORY = 8 * 8 * 4;
const land = () => ({
  packer: 1, pack: 'la1', sheets: [sheet('land-0.webp', BASE), sheet('land-1.webp', GROUP, { group: 'first' }), sheet('land-2.webp', LATE, { group: 'later' })],
  frames: { 'floor/base': frame(0), 'first/one': frame(1), 'later/one': frame(2) },
  parts: {}, looks: [look(FIRST, 'first'), look(LATER, 'later')],
  groups: { first: { parts: ['first'], sheets: [1], memoryBytes: MEMORY }, later: { parts: ['later'], sheets: [2], memoryBytes: MEMORY } },
  memoryBytes: 3 * MEMORY,
});
const shared = () => ({ packer: 1, pack: SHARED, sheets: [{ file: 'common-0.webp', width: 8, height: 8, bytes: KIT, sha256: '' }], frames: { 'kit/one': frame(0) }, parts: {}, looks: [], memoryBytes: MEMORY });

/** A page: a document, and a net that answers the two lists (at once, or when the test says) and every sheet by a pipe the test feeds. */
function page(): void {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', (url: string) => {
    fetched.push(url);
    if (url.endsWith('pack.json')) {
      const json = url.includes(`/${SHARED}/`) ? shared() : land();
      return new Promise((ok) => {
        const go = (): void => ok({ ok: true, status: 200, json: () => Promise.resolve(json) });
        if (holdLists) lists.push({ url, go }); else go();
      });
    }
    const p = pipe();
    pipes.set(url, p);
    return Promise.resolve({ ok: true, status: 200, body: { getReader: () => ({ read: p.read }) }, arrayBuffer: () => Promise.reject(new Error('the answer is read piece by piece')) });
  });
  holdSide(8);
}
function take<T extends { url: string; go(): void }>(from: T[], what: string, file: string): T {
  const at = from.findIndex((a) => a.url.endsWith(file));
  if (at < 0) throw new Error(`No ${what} of ${file} waits; waiting: ${from.map((a) => a.url).join(', ') || 'none'}`);
  return from.splice(at, 1)[0]!;
}
/** The list of a pack answers. */
const list = async (pack: string): Promise<void> => { take(lists, 'list', `${pack}/pack.json`).go(); await settle(); };
/** A sheet answers its load: it is decoded and stands. */
const decoded = async (file: string): Promise<void> => { take(loads, 'load', file).go(); await settle(); };
const pipeOf = (file: string): Pipe => {
  const hit = [...pipes.entries()].find(([url]) => url.endsWith(file));
  if (!hit) throw new Error(`No sheet ${file} was asked for ahead; asked: ${[...pipes.keys()].join(', ') || 'none'}`);
  return hit[1];
};
/** So many bytes of a sheet asked for ahead come over the line. */
const push = async (file: string, n: number): Promise<void> => { pipeOf(file).push(n); await settle(); };
const end = async (file: string): Promise<void> => { pipeOf(file).end(); await settle(); };
const fall = async (file: string): Promise<void> => { pipeOf(file).fall(); await settle(); };
const UNKNOWN = { asked: 0, come: 0, askedBytes: null, comeBytes: null };

describe('the door says the bytes of a level\'s enter beside its files', () => {
  it('null until the land\'s list answers; then the bytes the list names of the sheets asked for, a sheet\'s bytes come when it has answered', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready;
    // nothing is entered and nothing was warmed
    expect(door.coming!(FIRST_LEVEL)).toEqual(UNKNOWN);
    holdLists = true; holdLoads = true;
    const run = door.enter(FIRST_LEVEL);
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 1, come: 0, askedBytes: null, comeBytes: null });
    await settle();
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 1, come: 0, askedBytes: null, comeBytes: null });
    await list('la1');
    // the base and the first level's group; the later group's sheet is not this enter's, and the list's own bytes are in no count
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 1, askedBytes: BASE + GROUP, comeBytes: 0 });
    await decoded('land-1.webp');
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 2, askedBytes: BASE + GROUP, comeBytes: GROUP });
    await decoded('land-0.webp');
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 3, askedBytes: BASE + GROUP, comeBytes: BASE + GROUP });
    await expect(run).resolves.toBe(true);
    // no sheet was asked of the net by the door itself: the engine's loader alone asked (what is asked of the net is as before)
    expect(fetched).toEqual(['/d/common/pack.json', '/d/la1/pack.json']);
  });

  it('says 0 of 0 where the enter asked for nothing, and null for a level that is not entered and after the leave', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready;
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 0, come: 0, askedBytes: 0, comeBytes: 0 });
    expect(door.coming!(LATER_LEVEL)).toEqual(UNKNOWN);
    // the next level of a land that stands: the group it adds, and no list
    holdLoads = true;
    const run = door.enter(LATER_LEVEL);
    expect(door.coming!(LATER_LEVEL)).toEqual({ asked: 1, come: 0, askedBytes: LATE, comeBytes: 0 });
    await decoded('land-2.webp');
    expect(door.coming!(LATER_LEVEL)).toEqual({ asked: 1, come: 1, askedBytes: LATE, comeBytes: LATE });
    await run;
    door.leave(LATER_LEVEL);
    expect(door.coming!(LATER_LEVEL)).toEqual(UNKNOWN);
  });

  it('a list that names no bytes of a sheet (a made list) says null to the end, and its files count as before', async () => {
    bare = true;
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready;
    holdLoads = true;
    const run = door.enter(FIRST_LEVEL);
    await settle();
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 1, askedBytes: null, comeBytes: null });
    await decoded('land-0.webp');
    await decoded('land-1.webp');
    await run;
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 3, askedBytes: null, comeBytes: null });
  });

  it('counts the shared pack\'s sheets too where it is still coming, and says null while either list has yet to answer', async () => {
    page();
    holdLists = true; holdLoads = true;
    const door = install('/d/', [SHARED, 'la1']);
    const run = door.enter(FIRST_LEVEL);
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 2, come: 0, askedBytes: null, comeBytes: null });
    await list(SHARED);
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 1, askedBytes: null, comeBytes: null });
    await list('la1');
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 5, come: 2, askedBytes: KIT + BASE + GROUP, comeBytes: 0 });
    await decoded('common-0.webp');
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 5, come: 3, askedBytes: KIT + BASE + GROUP, comeBytes: KIT });
    await decoded('land-0.webp');
    await decoded('land-1.webp');
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 5, come: 5, askedBytes: KIT + BASE + GROUP, comeBytes: KIT + BASE + GROUP });
    await expect(run).resolves.toBe(true);
  });

  it('an enter that joins a load on its way counts the bytes of it that had not come', async () => {
    page();
    holdLoads = true;
    const door = install('/d/', [SHARED, 'la1']);
    void door.common!();
    await settle();
    // the shared pack's list has answered and its sheet is on its way when the level is entered
    const run = door.enter(FIRST_LEVEL);
    await settle();
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 4, come: 1, askedBytes: KIT + BASE + GROUP, comeBytes: 0 });
    await decoded('common-0.webp');
    await decoded('land-0.webp');
    await decoded('land-1.webp');
    await run;
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 4, come: 4, askedBytes: KIT + BASE + GROUP, comeBytes: KIT + BASE + GROUP });
  });

  it('under Node says 0 of 0 for the level entered and asks for nothing', async () => {
    const door = install('/d/', [SHARED, 'la1']);
    expect(door.coming!(FIRST_LEVEL)).toEqual(UNKNOWN);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(false);
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 0, come: 0, askedBytes: 0, comeBytes: 0 });
    expect(fetched).toEqual([]);
  });

  it('the loader leaves a count that asks for no bytes as it was', async () => {
    page();
    const plain: Tally = { asked: 0, come: 0 };
    const pack = await loadPack('la1', '/d/', false, () => [], plain);
    expect(plain).toEqual({ asked: 2, come: 2 });
    pack.release();
  });
});

describe('the bytes come as the net brings them where the level was warmed', () => {
  it('from the warming on: null until the warming\'s list answers, then the level\'s bytes and what of them has come, before any enter', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready;
    holdLists = true;
    door.warm!(FIRST_LEVEL);
    expect(door.coming!(FIRST_LEVEL)).toEqual(UNKNOWN);
    await list('la1');
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 0, come: 0, askedBytes: BASE + GROUP, comeBytes: 0 });
    await push('land-0.webp', 60);
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 0, come: 0, askedBytes: BASE + GROUP, comeBytes: 60 });
    await push('land-1.webp', GROUP);
    await end('land-1.webp');
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 0, come: 0, askedBytes: BASE + GROUP, comeBytes: 60 + GROUP });
    // another level is not this warming's
    expect(door.coming!(LATER_LEVEL)).toEqual(UNKNOWN);
  });

  it('the enter after it counts from its first step what came ahead, and the rest piece by piece; every byte may have come while a file has yet to answer', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready;
    door.warm!(FIRST_LEVEL);
    await settle();
    await push('land-0.webp', 60);
    await push('land-1.webp', GROUP);
    await end('land-1.webp');
    holdLists = true; holdLoads = true;
    const run = door.enter(FIRST_LEVEL);
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 1, come: 0, askedBytes: null, comeBytes: null });
    await list('la1');
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 1, askedBytes: BASE + GROUP, comeBytes: 60 + GROUP });
    await push('land-0.webp', 25);
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 1, askedBytes: BASE + GROUP, comeBytes: 85 + GROUP });
    await push('land-0.webp', 15);
    await end('land-0.webp');
    // the last byte is over the line; the files say that two have yet to answer (to be decoded): the load is whole when come is asked
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 1, askedBytes: BASE + GROUP, comeBytes: BASE + GROUP });
    await decoded('land-0.webp');
    await decoded('land-1.webp');
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 3, askedBytes: BASE + GROUP, comeBytes: BASE + GROUP });
    await expect(run).resolves.toBe(true);
  });

  it('counts no byte over the list\'s of a sheet', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready;
    door.warm!(FIRST_LEVEL);
    await settle();
    await push('land-0.webp', BASE + 50);
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 0, come: 0, askedBytes: BASE + GROUP, comeBytes: BASE });
    holdLoads = true;
    const run = door.enter(FIRST_LEVEL);
    await settle();
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 1, askedBytes: BASE + GROUP, comeBytes: BASE });
    await decoded('land-0.webp');
    await decoded('land-1.webp');
    await run;
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 3, askedBytes: BASE + GROUP, comeBytes: BASE + GROUP });
  });

  it('a file whose line fell ahead of the load: nothing said before the enter is taken back, the enter counts it anew, and it is whole when it has answered', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready;
    door.warm!(FIRST_LEVEL);
    await settle();
    await push('land-1.webp', 30);
    expect(door.coming!(FIRST_LEVEL).comeBytes).toBe(30);
    await fall('land-1.webp');
    expect(door.coming!(FIRST_LEVEL).comeBytes).toBe(30);
    holdLoads = true;
    const run = door.enter(FIRST_LEVEL);
    await settle();
    // the 30 bytes are in no store: the enter's own count holds what stands
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 1, askedBytes: BASE + GROUP, comeBytes: 0 });
    await decoded('land-1.webp');
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 2, askedBytes: BASE + GROUP, comeBytes: GROUP });
    await decoded('land-0.webp');
    await run;
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 3, askedBytes: BASE + GROUP, comeBytes: BASE + GROUP });
  });

  it('within an enter the bytes are whole numbers, never smaller than said, never more come than asked, and all have come at its end', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    door.warm!(FIRST_LEVEL, [{ look: LATER, form: 'event' }]);
    await settle();
    holdLists = true; holdLoads = true;
    const said: { askedBytes: number | null; comeBytes: number | null; asked: number; come: number }[] = [];
    const read = (): void => { said.push(door.coming!(FIRST_LEVEL)); };
    let over = false;
    const run = door.enter(FIRST_LEVEL, [{ look: LATER, form: 'event' }]).then(() => { over = true; });
    read();
    // the net and the decoder answer in turn, a piece at a time
    const steps: (() => Promise<void>)[] = [
      () => list(SHARED), () => push('land-0.webp', 30), () => list('la1'), () => push('land-2.webp', LATE), () => push('land-0.webp', 30),
      () => decoded('common-0.webp'), () => end('land-2.webp'), () => push('land-1.webp', GROUP), () => decoded('land-2.webp'),
      () => push('land-0.webp', 40), () => end('land-0.webp'), () => end('land-1.webp'), () => decoded('land-1.webp'), () => decoded('land-0.webp'),
    ];
    let wholeEarly = 0;
    for (const step of steps) {
      await step();
      read();
      const now = said[said.length - 1]!;
      // the bytes may all have come before the end; the files may not
      if (!over && now.asked > 0 && now.come === now.asked) wholeEarly += 1;
    }
    await run;
    read();
    expect(wholeEarly).toBe(0);
    const known = said.filter((s) => s.askedBytes !== null);
    expect(known.length).toBeGreaterThan(8);
    for (const [i, now] of known.entries()) {
      expect(now.comeBytes, `reading ${i}`).not.toBeNull();
      expect(Number.isInteger(now.askedBytes) && Number.isInteger(now.comeBytes), `reading ${i}`).toBe(true);
      expect(now.comeBytes!, `reading ${i}`).toBeLessThanOrEqual(now.askedBytes!);
      if (i > 0) {
        expect(now.askedBytes!, `reading ${i}`).toBeGreaterThanOrEqual(known[i - 1]!.askedBytes!);
        expect(now.comeBytes!, `reading ${i}`).toBeGreaterThanOrEqual(known[i - 1]!.comeBytes!);
      }
    }
    expect(said[said.length - 1]).toEqual({ asked: 6, come: 6, askedBytes: KIT + BASE + GROUP + LATE, comeBytes: KIT + BASE + GROUP + LATE });
  });
});

/**
 * THE SWEEP OF THE DOOR (sh38, Dec 11, 2026): rules of the count that no clause held. Each clause below was written
 * for changes of src/world/index.ts that stood against every test of the door, one line changed at a time.
 */
describe('the sweep of the door: whose count a level reads', () => {
  /** The folder of these clauses: what the clauses above asked for ahead is no file of it (the loader keeps what came ahead by the address). */
  const OWN = '/sweep/';
  const listsAsked = (): number => fetched.filter((url) => url.endsWith('la1/pack.json')).length;

  it('an enter that joins a land\'s load after a sheet of it came counts what had not come, from nothing', async () => {
    page();
    const door = install(OWN, [SHARED, 'la1']);
    await door.ready;
    holdLoads = true;
    const run = door.enter(FIRST_LEVEL);
    await settle();
    await decoded('land-0.webp');
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 2, askedBytes: BASE + GROUP, comeBytes: BASE });
    // the level is entered again while its group's sheet is on its way: the bar begins anew, at what is still to come
    const again = door.enter(FIRST_LEVEL);
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 1, come: 0, askedBytes: GROUP, comeBytes: 0 });
    await decoded('land-1.webp');
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 1, come: 1, askedBytes: GROUP, comeBytes: GROUP });
    await expect(Promise.all([run, again])).resolves.toEqual([true, true]);
  });

  it('a warming is of the level warmed last and not entered since: the enter of another level ends its count', async () => {
    page();
    const door = install(OWN, [SHARED, 'la1']);
    await door.ready;
    door.warm!(LATER_LEVEL);
    await settle();
    expect(door.coming!(LATER_LEVEL)).toEqual({ asked: 0, come: 0, askedBytes: BASE + GROUP + LATE, comeBytes: 0 });
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    expect(door.coming!(LATER_LEVEL)).toEqual(UNKNOWN);
  });

  it('the leave of the warmed level\'s land ends the warming\'s count, and the leave of another land does not', async () => {
    page();
    const door = install(OWN, [SHARED, 'la1']);
    await door.ready;
    door.warm!(FIRST_LEVEL);
    await settle();
    const said = { asked: 0, come: 0, askedBytes: BASE + GROUP, comeBytes: 0 };
    expect(door.coming!(FIRST_LEVEL)).toEqual(said);
    door.leave('LA2.1');
    expect(door.coming!(FIRST_LEVEL)).toEqual(said);
    door.leave(LATER_LEVEL);
    expect(door.coming!(FIRST_LEVEL)).toEqual(UNKNOWN);
  });

  it('the warming\'s list is let go at the enter: a warming after the leave asks for the land\'s list anew', async () => {
    page();
    const door = install(OWN, [SHARED, 'la1']);
    await door.ready;
    door.warm!(FIRST_LEVEL);
    await settle();
    door.warm!(LATER_LEVEL);
    await settle();
    // two warmings of one land: one list
    expect(listsAsked()).toBe(1);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    const entered = listsAsked();
    door.leave(FIRST_LEVEL);
    door.warm!(FIRST_LEVEL);
    await settle();
    expect(listsAsked()).toBe(entered + 1);
  });

  it('a warm list answered after enter cannot ask for the sheets the enter loaded', async () => {
    page();
    const door = install('/late-list/', [SHARED, 'la1']);
    await door.ready;
    const before = fetched.length;
    holdLists = true;
    door.warm!(FIRST_LEVEL);
    holdLists = false;
    holdLoads = true;
    const run = door.enter(FIRST_LEVEL);
    await settle();
    const asked = loads.map((a) => a.url).sort();
    await decoded('land-0.webp');
    await decoded('land-1.webp');
    const stood = await run;
    await list('la1');
    const dir = '/late-list/la1/';
    expect(stood).toBe(true);
    expect(asked).toEqual([dir + 'land-0.webp', dir + 'land-1.webp']);
    expect(fetched.slice(before)).toEqual([dir + 'pack.json', dir + 'pack.json']);
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 3, come: 3, askedBytes: BASE + GROUP, comeBytes: BASE + GROUP });
    expect(door.faults()).toEqual([]);
  });

  it('a discarded list cannot warm even when its folder holds a new list', async () => {
    page();
    const door = install('/new-list/', [SHARED, 'la1']);
    await door.ready;
    holdLists = true;
    door.warm!(LATER_LEVEL);
    holdLists = false;
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    door.leave(FIRST_LEVEL);
    holdLists = true;
    door.warm!(FIRST_LEVEL);
    const before = fetched.length;
    await list('la1'); // oldest first: the discarded list
    const stale = fetched.slice(before);
    const waiting = door.coming!(FIRST_LEVEL);
    await list('la1'); // replacement
    expect(stale).toEqual([]);
    expect(waiting).toEqual(UNKNOWN);
    expect(listsAsked()).toBe(3);
    expect(fetched.slice(before)).toEqual(['/new-list/la1/land-0.webp', '/new-list/la1/land-1.webp']);
    await push('land-1.webp', GROUP);
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 0, come: 0, askedBytes: BASE + GROUP, comeBytes: GROUP });
  });

  for (const lost of [true, false]) {
    it(`a full chunk followed by ${lost ? 'failure is asked for again' : 'EOF is not asked for again'}`, async () => {
      page();
      const base = lost ? '/full-loss/' : '/full-end/';
      const door = install(base, [SHARED, 'la1']);
      await door.ready;
      door.warm!(FIRST_LEVEL);
      await settle();
      const file = 'land-1.webp';
      await push(file, GROUP);
      expect(door.coming!(FIRST_LEVEL).comeBytes).toBe(GROUP);
      if (lost) await fall(file); else await end(file);
      expect(door.coming!(FIRST_LEVEL).comeBytes).toBe(GROUP);
      const before = fetched.length;
      door.warm!(FIRST_LEVEL);
      await settle();
      expect(fetched.slice(before)).toEqual(lost ? [base + 'la1/' + file] : []);
      expect(door.coming!(FIRST_LEVEL).comeBytes).toBe(lost ? 0 : GROUP);
      if (lost) { await push(file, GROUP); await end(file); }
      expect(door.coming!(FIRST_LEVEL).comeBytes).toBe(GROUP);
      expect(door.faults()).toEqual([]);
    });
  }

  it('a list that names the bytes of one sheet and not of another says null of the warming, never a part', async () => {
    page();
    bareOf = 'land-2.webp';
    const door = install(OWN, [SHARED, 'la1']);
    await door.ready;
    door.warm!(LATER_LEVEL);
    await settle();
    expect(door.coming!(LATER_LEVEL)).toEqual(UNKNOWN);
    // the level whose sheets are all named is said whole
    door.warm!(FIRST_LEVEL);
    await settle();
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 0, come: 0, askedBytes: BASE + GROUP, comeBytes: 0 });
  });

  it('the bytes of a sheet are a whole number over nothing: any other word of the list is no bytes, and the warming says null', async () => {
    for (const bytes of [0, -GROUP, GROUP + 0.5, String(GROUP), null]) {
      page();
      odd = { file: 'land-1.webp', bytes };
      const door = install(OWN, [SHARED, 'la1']);
      await door.ready;
      door.warm!(FIRST_LEVEL);
      await settle();
      expect(door.coming!(FIRST_LEVEL), String(bytes)).toEqual(UNKNOWN);
      door.leave(FIRST_LEVEL);
    }
    // the smallest count of bytes is said
    page();
    odd = { file: 'land-1.webp', bytes: 1 };
    const door = install(OWN, [SHARED, 'la1']);
    await door.ready;
    door.warm!(FIRST_LEVEL);
    await settle();
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 0, come: 0, askedBytes: BASE + 1, comeBytes: 0 });
  });

  it('a warming of the next level of a land that stands counts the sheets that level lacks, and no sheet that stands', async () => {
    page();
    const door = install(OWN, [SHARED, 'la1']);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    const before = fetched.length;
    door.warm!(LATER_LEVEL);
    expect(door.coming!(LATER_LEVEL)).toEqual({ asked: 0, come: 0, askedBytes: LATE, comeBytes: 0 });
    expect(fetched.slice(before)).toEqual([`${OWN}la1/land-2.webp`]);
    await push('land-2.webp', 25);
    expect(door.coming!(LATER_LEVEL)).toEqual({ asked: 0, come: 0, askedBytes: LATE, comeBytes: 25 });
    // the level entered keeps its own count
    expect(door.coming!(FIRST_LEVEL)).toEqual({ asked: 5, come: 5, askedBytes: KIT + BASE + GROUP, comeBytes: KIT + BASE + GROUP });
  });

  it('a warming of a level the data does not hold, of a land that stands, asks for nothing and says nothing', async () => {
    page();
    const door = install(OWN, [SHARED, 'la1']);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    const before = fetched.length;
    expect(() => door.warm!(`${LAND}.99`)).not.toThrow();
    expect(fetched.length).toBe(before);
    expect(door.coming!(`${LAND}.99`)).toEqual(UNKNOWN);
  });
});
