// THE DOOR SAYS HOW FAR A LEVEL'S FILES HAVE COME, AND WARMS A LEVEL BEFORE IT IS ENTERED
// (the apps builder's word of Dec 5, 2026, 9:08 PM MT; the lead's YES to both of 9:10 PM).
// `coming(level)`: the files the level's `enter` asks of the net and how many have answered: whole numbers,
// come never above asked, neither ever smaller than it was within one enter, {0, 0} under Node and where
// nothing is asked. `warm(level)`: pack.json and the level's own sheets are asked of the net and left to the
// browser: no texture is made and no file is asked for twice.
// The net here is a double whose answers the test holds back and lets through one by one: what a browser's
// own store does with a file asked for a second time is not this file's to say (the browser check's).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SHARED, frameInfo, install, leave } from '../../../src/world/index';
import { needsOf } from '../../../src/world/sheets/levels';
import { holdSide, loadPack, type Tally } from '../../../src/world/sheets/load';

/** One asking of the net that waits: a pack.json of `fetch`, or a sheet of the engine's loader. */
interface Asking { url: string; by: 'fetch' | 'load'; answer(): void }
/** While true every asking waits in `waiting` for the test to answer it; else it is answered at once. */
let held = false;
const waiting: Asking[] = [];
/** Every address asked of the net, in order: by `fetch`, and by the engine's loader. */
const fetched: string[] = [];
const loaded: string[] = [];
/** The addresses that do not come, by a part of them. */
const broken = new Set<string>();
/** How many textures were made. */
let made = 0;
const isBroken = (url: string): boolean => [...broken].some((b) => url.includes(b));
/** An answer that waits for the test where the net is held. */
function gate<T>(url: string, by: Asking['by'], give: () => T): Promise<T> {
  return new Promise<T>((ok, no) => {
    const answer = (): void => { try { ok(give()); } catch (e) { no(e instanceof Error ? e : new Error(String(e))); } };
    if (held) waiting.push({ url, by, answer }); else answer();
  });
}
vi.mock('pixi.js', () => ({
  Assets: {
    load: (ask: { alias: string; src: string }) => {
      loaded.push(ask.src);
      return gate(ask.src, 'load', () => {
        if (isBroken(ask.src)) throw new Error(`${ask.src} did not come`);
        return { source: { of: ask.src, autoGarbageCollect: true } };
      });
    },
    unload: () => Promise.resolve(),
  },
  Rectangle: class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} },
  Texture: class { constructor(readonly of: unknown) { made += 1; } destroy(): void {} },
}));

afterEach(async () => {
  // what a test left waiting is answered and runs to its end before the packs are left
  held = false;
  for (const a of waiting.splice(0)) a.answer();
  for (let i = 0; i < 8; i++) await new Promise<void>((done) => { setTimeout(done, 0); });
  leave('la1'); leave(SHARED); holdSide(null); vi.unstubAllGlobals();
  fetched.length = 0; loaded.length = 0; broken.clear(); made = 0;
});

// The bodies of the made data the doubles are named for: a regular of the land's first level and one first met later.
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

const frame = (sheet: number) => ({ sheet, x: 0, y: 0, w: 8, h: 8, wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const sheet = (file: string, more: object = {}) => ({ file, width: 8, height: 8, bytes: 1, sha256: '', ...more });
const look = (id: string, part: string) => ({ kind: 'enemy', look: id, form: 'regular', part, sets: { walk: [`${part}/one`] } });
const BYTES = 8 * 8 * 4;
/** A land of a base and two groups: a body of the first level and a body first met later, each on a sheet of its own. */
const land = {
  packer: 1, pack: 'la1', sheets: [sheet('land-0.webp'), sheet('land-1.webp', { group: 'first' }), sheet('land-2.webp', { group: 'later' })],
  frames: { 'floor/base': frame(0), 'first/one': frame(1), 'later/one': frame(2) },
  parts: {}, looks: [look(FIRST, 'first'), look(LATER, 'later')],
  groups: { first: { parts: ['first'], sheets: [1], memoryBytes: BYTES }, later: { parts: ['later'], sheets: [2], memoryBytes: BYTES } },
  memoryBytes: 3 * BYTES,
};
const shared = { packer: 1, pack: SHARED, sheets: [sheet('common-0.webp')], frames: { 'kit/one': frame(0) }, parts: {}, looks: [], memoryBytes: BYTES };
/** A page: a document and a net that answers the two packs' lists and every other file with nothing in it. */
function page(): void {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', (url: string) => {
    fetched.push(url);
    return gate(url, 'fetch', () => {
      const ok = !isBroken(url);
      const json = url.endsWith('pack.json') ? (url.includes(`/${SHARED}/`) ? shared : land) : null;
      return { ok, status: ok ? 200 : 404, json: () => Promise.resolve(json), arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)) };
    });
  });
  holdSide(8);
}
/** Every promise that is already answered runs to its end (a test's wait, not the game's). */
const settle = async (): Promise<void> => { for (let i = 0; i < 8; i++) await new Promise<void>((done) => { setTimeout(done, 0); }); };
/** Answer the asking of a file that waits; the file's name is the end of its address. Throws where no such asking waits. */
async function answer(file: string): Promise<void> {
  const at = waiting.findIndex((a) => a.url.endsWith(file));
  if (at < 0) throw new Error(`No asking of ${file} waits; waiting: ${waiting.map((a) => a.url).join(', ') || 'none'}`);
  waiting.splice(at, 1)[0]!.answer();
  await settle();
}
const NOTHING = { asked: 0, come: 0 };
/** The files of a count alone: the lines written before the door counted bytes read these. */
const files = (c: { asked: number; come: number }): { asked: number; come: number } => ({ asked: c.asked, come: c.come });

describe('the door says how far the files of a level\'s enter have come', () => {
  it('counts the land\'s list and then its sheets, each as it answers; the list has come in the step its sheets are asked for', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready;
    expect(door.coming).toBeTypeOf('function');
    // nothing is entered yet
    expect(files(door.coming!(FIRST_LEVEL))).toEqual(NOTHING);
    held = true;
    let stood: boolean | null = null;
    const run = door.enter(FIRST_LEVEL).then((s) => { stood = s; return s; });
    // the list is asked for in the same step as the enter
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 1, come: 0 });
    await settle();
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 1, come: 0 });
    await answer('la1/pack.json');
    // the base and the first level's group; the later level's sheet is not this enter's
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 3, come: 1 });
    expect(waiting.map((a) => a.url)).toEqual(['/d/la1/land-0.webp', '/d/la1/land-1.webp']);
    await answer('land-1.webp');
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 3, come: 2 });
    expect(stood).toBeNull();
    await answer('land-0.webp');
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 3, come: 3 });
    await expect(run).resolves.toBe(true);
    // it stays as it ended while the level is played
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 3, come: 3 });
    // the shared pack stood before the enter: none of its files is this enter's
    expect(fetched).toEqual(['/d/common/pack.json', '/d/la1/pack.json']);
  });

  it('says {0, 0} for the same level again, for a level that was not entered, and after the leave', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready; // the shared pack stands: its files are not this enter's (the case of the shared pack still coming is below)
    await door.enter(FIRST_LEVEL);
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 3, come: 3 });
    expect(files(door.coming!(LATER_LEVEL))).toEqual(NOTHING);
    expect(files(door.coming!('LA2.1'))).toEqual(NOTHING);
    const before = [fetched.length, loaded.length];
    await door.enter(FIRST_LEVEL);
    expect([fetched.length, loaded.length]).toEqual(before);
    expect(files(door.coming!(FIRST_LEVEL))).toEqual(NOTHING);
    await door.enter(LATER_LEVEL);
    door.leave(LATER_LEVEL);
    expect(files(door.coming!(LATER_LEVEL))).toEqual(NOTHING);
  });

  it('counts for the next level of a land that stands the sheets of the groups it adds, and no list', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.enter(FIRST_LEVEL);
    held = true;
    const run = door.enter(LATER_LEVEL);
    expect(files(door.coming!(LATER_LEVEL))).toEqual({ asked: 1, come: 0 });
    expect(files(door.coming!(FIRST_LEVEL))).toEqual(NOTHING);
    await answer('land-2.webp');
    expect(files(door.coming!(LATER_LEVEL))).toEqual({ asked: 1, come: 1 });
    await expect(run).resolves.toBe(true);
  });

  it('counts a file that did not come as answered: the bar ends, the fault is the door\'s to name', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.enter(FIRST_LEVEL);
    broken.add('land-2.webp');
    await expect(door.enter(LATER_LEVEL)).resolves.toBe(true);
    expect(files(door.coming!(LATER_LEVEL))).toEqual({ asked: 1, come: 1 });
    expect(door.faults().some((line) => line.startsWith('la1/later: '))).toBe(true);
    // a land whose list does not come: one file asked, one answered, and the enter says false
    door.leave(LATER_LEVEL);
    broken.add('la1/pack.json');
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(false);
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 1, come: 1 });
  });

  it('counts the shared pack\'s files too where it is still coming, and of a load on its way only what has not answered', async () => {
    page();
    held = true;
    const door = install('/d/', [SHARED, 'la1']);
    // the boot's load of the shared pack is on its way: its list has not answered
    void door.common!();
    const run = door.enter(FIRST_LEVEL);
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 2, come: 0 });
    await answer('common/pack.json');
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 3, come: 1 });
    await answer('la1/pack.json');
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 5, come: 2 });
    await answer('common-0.webp');
    await answer('land-0.webp');
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 5, come: 4 });
    await answer('land-1.webp');
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 5, come: 5 });
    await expect(run).resolves.toBe(true);
    door.leave(FIRST_LEVEL);
    leave(SHARED);
    // again, and now the shared pack's list answered before the enter began: its sheet alone is still to come
    const again = install('/d/', [SHARED, 'la1']);
    void again.common!();
    await settle();
    await answer('common/pack.json');
    const second = again.enter(FIRST_LEVEL);
    expect(files(again.coming!(FIRST_LEVEL))).toEqual({ asked: 2, come: 0 });
    await answer('common-0.webp');
    expect(files(again.coming!(FIRST_LEVEL))).toEqual({ asked: 2, come: 1 });
    await answer('la1/pack.json');
    await answer('land-0.webp');
    await answer('land-1.webp');
    expect(files(again.coming!(FIRST_LEVEL))).toEqual({ asked: 4, come: 4 });
    await expect(second).resolves.toBe(true);
  });

  it('an enter that joins a load on its way counts what of it has not answered, then the groups it adds', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready;
    held = true;
    const first = door.enter(FIRST_LEVEL);
    await answer('la1/pack.json');
    await answer('land-0.webp');
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 3, come: 2 });
    // the same level, with a body more that its caller says it can show
    const second = door.enter(FIRST_LEVEL, [{ look: LATER, form: 'event' }]);
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 1, come: 0 });
    await answer('land-1.webp');
    // the first load stands; the group the second asking adds is asked for
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 2, come: 1 });
    await answer('land-2.webp');
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 2, come: 2 });
    await expect(first).resolves.toBe(true);
    await expect(second).resolves.toBe(true);
    // no file was asked of the net twice
    expect(loaded.filter((src) => src.includes('/la1/'))).toEqual(['/d/la1/land-0.webp', '/d/la1/land-1.webp', '/d/la1/land-2.webp']);
    expect(frameInfo('later/one')).not.toBeNull();
  });

  it('never says a number smaller than it said, never more come than asked, and whole only at the enter\'s end', async () => {
    page();
    held = true;
    const door = install('/d/', [SHARED, 'la1']);
    const said: { asked: number; come: number }[] = [];
    const read = (): void => { said.push(files(door.coming!(FIRST_LEVEL))); };
    let over = false;
    const run = door.enter(FIRST_LEVEL, [{ look: LATER, form: 'event' }]).then(() => { over = true; });
    read();
    let wholeBeforeTheEnd = 0;
    for (let guard = 0; guard < 32 && !over; guard++) {
      await settle();
      read();
      const now = said[said.length - 1]!;
      if (!over && waiting.length > 0 && now.asked > 0 && now.come === now.asked) wholeBeforeTheEnd += 1;
      const next = waiting.shift();
      if (next) { next.answer(); await settle(); read(); }
    }
    await run;
    read();
    expect(wholeBeforeTheEnd).toBe(0);
    for (const [i, now] of said.entries()) {
      expect(Number.isInteger(now.asked) && Number.isInteger(now.come), `reading ${i}`).toBe(true);
      expect(now.come, `reading ${i}`).toBeLessThanOrEqual(now.asked);
      if (i > 0) {
        expect(now.asked, `reading ${i}`).toBeGreaterThanOrEqual(said[i - 1]!.asked);
        expect(now.come, `reading ${i}`).toBeGreaterThanOrEqual(said[i - 1]!.come);
      }
    }
    // two lists, the shared sheet, the base and the two groups
    expect(said[said.length - 1]).toEqual({ asked: 6, come: 6 });
  });

  it('under Node says {0, 0} and asks for nothing', async () => {
    const door = install('/d/', [SHARED, 'la1']);
    expect(files(door.coming!(FIRST_LEVEL))).toEqual(NOTHING);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(false);
    expect(files(door.coming!(FIRST_LEVEL))).toEqual(NOTHING);
    expect(() => door.warm!(FIRST_LEVEL)).not.toThrow();
    expect(fetched).toEqual([]);
  });

  it('the loader counts a group for every asking that waits for it, and nothing for a group that stands', async () => {
    page();
    held = true;
    const whole: Tally = { asked: 0, come: 0 };
    const run = loadPack('la1', '/d/', false, () => [], whole);
    await answer('la1/pack.json');
    await answer('land-0.webp');
    const pack = await run;
    expect(whole).toEqual({ asked: 2, come: 2 });
    const one: Tally = { asked: 0, come: 0 };
    const two: Tally = { asked: 0, come: 0 };
    const a = pack.add('first', one);
    const b = pack.add('first', two);
    // the same count asked twice waits once
    void pack.add('first', two);
    expect([one, two]).toEqual([{ asked: 1, come: 0 }, { asked: 1, come: 0 }]);
    expect(loaded.filter((src) => src.endsWith('land-1.webp'))).toHaveLength(1);
    await answer('land-1.webp');
    await expect(Promise.all([a, b])).resolves.toEqual([true, true]);
    expect([one, two]).toEqual([{ asked: 1, come: 1 }, { asked: 1, come: 1 }]);
    const late: Tally = { asked: 0, come: 0 };
    await expect(pack.add('first', late)).resolves.toBe(true);
    expect(late).toEqual(NOTHING);
    // the load's own count is not moved by a later asking
    expect(whole).toEqual({ asked: 2, come: 2 });
    pack.release();
  });
});

describe('the door warms a level before it is entered', () => {
  it('asks the net for the land\'s list and the level\'s own sheets and makes no texture', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready;
    const [texturesBefore, loadsBefore] = [made, loaded.length];
    fetched.length = 0;
    expect(door.warm).toBeTypeOf('function');
    expect(door.warm!(FIRST_LEVEL)).toBeUndefined();
    await settle();
    // the base and the first level's group; not the later level's sheet, and nothing of the shared pack
    expect(fetched).toEqual(['/d/la1/pack.json', '/d/la1/land-0.webp', '/d/la1/land-1.webp']);
    // nothing went to the engine's loader, no texture was made, and the door answers as before the warming
    expect(loaded.length).toBe(loadsBefore);
    expect(made).toBe(texturesBefore);
    expect(frameInfo('first/one')).toBeNull();
    expect(door.missing(FIRST_LEVEL)).toEqual(['la1']);
    expect(door.sheets(FIRST_LEVEL)).toHaveLength(1);
    expect(files(door.coming!(FIRST_LEVEL))).toEqual(NOTHING);
    expect(door.faults()).toEqual([]);
  });

  it('asks for no file twice: not for the same level again, not for another level of the land, not by `ahead`', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready;
    fetched.length = 0;
    door.warm!(FIRST_LEVEL);
    // again before a file answered, and after
    door.warm!(FIRST_LEVEL);
    await settle();
    door.warm!(FIRST_LEVEL);
    await settle();
    expect(fetched).toEqual(['/d/la1/pack.json', '/d/la1/land-0.webp', '/d/la1/land-1.webp']);
    // another level of the same land: its own sheet alone, the list is not asked for again
    door.warm!(LATER_LEVEL);
    await settle();
    expect(fetched).toEqual(['/d/la1/pack.json', '/d/la1/land-0.webp', '/d/la1/land-1.webp', '/d/la1/land-2.webp']);
    // a body its caller says the level can show is of a group that was asked for already
    door.warm!(FIRST_LEVEL, [{ look: LATER, form: 'event' }]);
    await settle();
    expect(new Set(fetched).size).toBe(fetched.length);
    expect(fetched).toHaveLength(4);
    // the level is entered: the load asks for its own files (the browser's store answers them), and the level
    // that follows was warmed: `ahead` asks for nothing
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    const after = fetched.length;
    door.ahead!(FIRST_LEVEL);
    await settle();
    expect(fetched.slice(after)).toEqual([]);
  });

  it('the enter after a warming loads and counts as without it', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready;
    door.warm!(FIRST_LEVEL);
    await settle();
    fetched.length = 0; loaded.length = 0;
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    expect(fetched).toEqual(['/d/la1/pack.json']);
    expect(loaded).toEqual(['/d/la1/land-0.webp', '/d/la1/land-1.webp']);
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 3, come: 3 });
    expect(frameInfo('first/one')).not.toBeNull();
    expect(door.missing(FIRST_LEVEL)).toEqual([]);
  });

  it('asks again for a file that did not come, and for that one alone', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready;
    fetched.length = 0;
    broken.add('land-1.webp');
    door.warm!(FIRST_LEVEL);
    await settle();
    expect(fetched).toEqual(['/d/la1/pack.json', '/d/la1/land-0.webp', '/d/la1/land-1.webp']);
    broken.clear();
    door.warm!(FIRST_LEVEL);
    await settle();
    expect(fetched.slice(3)).toEqual(['/d/la1/land-1.webp']);
    expect(door.faults()).toEqual([]);
    // a list that did not come is asked for again; no sheet is asked for without it
    const other = install('/e/', [SHARED, 'la1']);
    await other.ready;
    fetched.length = 0;
    broken.add('la1/pack.json');
    other.warm!(FIRST_LEVEL);
    await settle();
    expect(fetched).toEqual(['/e/la1/pack.json']);
    broken.clear();
    other.warm!(FIRST_LEVEL);
    await settle();
    expect(fetched).toEqual(['/e/la1/pack.json', '/e/la1/pack.json', '/e/la1/land-0.webp', '/e/la1/land-1.webp']);
  });

  it('where the land stands asks for the sheets of the level\'s groups that do not stand, and for no list', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.enter(FIRST_LEVEL);
    fetched.length = 0; loaded.length = 0;
    const textures = made;
    // the level that stands: nothing
    door.warm!(FIRST_LEVEL);
    await settle();
    expect(fetched).toEqual([]);
    door.warm!(LATER_LEVEL);
    await settle();
    expect(fetched).toEqual(['/d/la1/land-2.webp']);
    expect(loaded).toEqual([]);
    expect(made).toBe(textures);
    expect(frameInfo('later/one')).toBeNull();
  });

  it('leaves alone a land whose load is on its way, a land with no pack and the shared pack', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready;
    fetched.length = 0;
    door.warm!('LA2.1');
    door.warm!(SHARED);
    await settle();
    expect(fetched).toEqual([]);
    held = true;
    const run = door.enter(FIRST_LEVEL);
    door.warm!(FIRST_LEVEL);
    await settle();
    expect(fetched).toEqual(['/d/la1/pack.json']);
    await answer('la1/pack.json');
    await answer('land-0.webp');
    await answer('land-1.webp');
    await expect(run).resolves.toBe(true);
  });

  it('warms no pack this device would refuse', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.ready;
    fetched.length = 0;
    // the device draws no picture as large as the land's sheets
    holdSide(4);
    door.warm!(FIRST_LEVEL);
    await settle();
    expect(fetched).toEqual(['/d/la1/pack.json']);
  });
});

// THE DOOR'S WORD FOR THE SHARED PACK (the lead's ruling of Dec 6, 2026, 12:49 AM MT: "door.common(), called
// by the boot line of the apps builder when the Title stands"; the word agreed with the apps builder by mail,
// 12:48 to 12:52 AM). MEASURED before it: the shared pack's 3.8 MB were asked for at `install`, among the 381
// files the page waits for before the Title, though the Title draws nothing of them (work/reports/sheets_builder.md,
// "BEFORE THE TITLE"). Now `install` asks nothing of the net. The shared pack is asked for at the first of:
// `common()`, a read of `ready` (so the one who awaits `ready` after `install`, as every page did, waits as
// before), and a level's `enter`, which asks where no one has, waits for it and counts its files.
describe('the door asks for the shared pack when it is told to, not at its install', () => {
  it('install alone asks nothing of the net and makes no texture', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await settle();
    expect(door.common).toBeTypeOf('function');
    expect([fetched, loaded, made]).toEqual([[], [], 0]);
    expect(frameInfo('kit/one')).toBeNull();
  });

  it('common() asks for it once, answers true when it stands, and is one asking however often it is called', async () => {
    page();
    held = true;
    const door = install('/d/', [SHARED, 'la1']);
    const first = door.common!();
    const second = door.common!();
    await settle();
    expect(fetched).toEqual(['/d/common/pack.json']);
    await answer('common/pack.json');
    void door.common!();
    await answer('common-0.webp');
    await expect(first).resolves.toBe(true);
    await expect(second).resolves.toBe(true);
    expect(frameInfo('kit/one')).not.toBeNull();
    // it stands: true at once, and the one who reads `ready` after it is told the same; nothing is asked for again
    held = false;
    await expect(door.common!()).resolves.toBe(true);
    await expect(door.ready).resolves.toBe(true);
    expect([fetched, loaded]).toEqual([['/d/common/pack.json'], ['/d/common/common-0.webp']]);
    expect(door.faults()).toEqual([]);
  });

  it('a read of `ready` asks, as the install did before the word, and is one promise', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    const ready = door.ready;
    expect(door.ready).toBe(ready);
    await expect(ready).resolves.toBe(true);
    expect([fetched, loaded]).toEqual([['/d/common/pack.json'], ['/d/common/common-0.webp']]);
    await expect(door.common!()).resolves.toBe(true);
    expect(fetched.length).toBe(1);
  });

  it('an enter asks for it where no one has, waits for it and counts its files', async () => {
    page();
    held = true;
    const door = install('/d/', [SHARED, 'la1']);
    let stood: boolean | null = null;
    const run = door.enter(FIRST_LEVEL).then((s) => { stood = s; return s; });
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 2, come: 0 });
    await settle();
    expect([...fetched].sort()).toEqual(['/d/common/pack.json', '/d/la1/pack.json']);
    await answer('la1/pack.json');
    await answer('land-0.webp');
    await answer('land-1.webp');
    // the land has come whole; the enter still waits for the shared pack
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 4, come: 3 });
    expect(stood).toBeNull();
    await answer('common/pack.json');
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 5, come: 4 });
    expect(stood).toBeNull();
    await answer('common-0.webp');
    await expect(run).resolves.toBe(true);
    expect(files(door.coming!(FIRST_LEVEL))).toEqual({ asked: 5, come: 5 });
    held = false;
    await expect(door.common!()).resolves.toBe(true);
    await expect(door.ready).resolves.toBe(true);
    expect(fetched.length).toBe(2);
  });

  it('never throws: a shared pack that does not come answers false, is named once, and is asked for anew by the next call', async () => {
    page();
    broken.add('common/pack.json');
    const door = install('/d/', [SHARED, 'la1']);
    await expect(door.common!()).resolves.toBe(false);
    await expect(door.common!()).resolves.toBe(false);
    expect(door.faults().length).toBe(1);
    expect(door.faults()[0]).toMatch(new RegExp(`^${SHARED}: `));
    broken.clear();
    await expect(door.common!()).resolves.toBe(true);
    expect(frameInfo('kit/one')).not.toBeNull();
    expect(door.faults().length).toBe(1);
  });

  it('answers false and asks for nothing under Node, and for a door whose list holds no shared pack', async () => {
    const node = install('/d/', [SHARED, 'la1']);
    await expect(node.common!()).resolves.toBe(false);
    await expect(node.ready).resolves.toBe(false);
    page();
    const none = install('/d/', ['la1']);
    await expect(none.common!()).resolves.toBe(false);
    await expect(none.ready).resolves.toBe(false);
    expect(fetched).toEqual([]);
    expect(none.faults()).toEqual([]);
  });
});
