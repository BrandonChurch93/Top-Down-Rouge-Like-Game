// THE SWEEP OF THE DOOR (the lead's sh38 of Dec 10, 2026, 10:08 PM MT: "in a scratch copy change one rule line at
// a time, see whether a test goes red, and write tests for the changes that stood"). src/world/index.ts, the
// register and the door: each clause below holds a rule one of whose lines could be changed with every test of
// the door still passing. The stages' rules of the same sweep are in staged.test.ts, the count's in
// coming-bytes.test.ts. The doubles are those of groups.test.ts: a made land of a base and two groups.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldPainter } from '../../../src/contracts/world';
import { ASK_AGAIN_AFTER, SHARED, askedLate, frame, install, leave, lookFor, paint, register, unregister } from '../../../src/world/index';
import { DIGIT_FRAMES, HEALTH_FRAMES } from '../../../src/world/marks/field';
import { needsOf } from '../../../src/world/sheets/levels';
import { holdSide } from '../../../src/world/sheets/load';

/** The time limit of every test of this file (the lead's rule of Dec 4, 1:22 AM MT): the machine's time, no expect of the game. */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

interface Source { of: string; autoGarbageCollect: boolean }
const loaded: string[] = [];
/** The sheets that do not come, by a part of their address. */
const broken = new Set<string>();
vi.mock('pixi.js', () => ({
  Assets: {
    load: (ask: { alias: string; src: string }) => {
      loaded.push(ask.src);
      if ([...broken].some((b) => ask.src.includes(b))) return Promise.reject(new Error(`${ask.src} did not come`));
      const source: Source = { of: ask.src, autoGarbageCollect: true };
      return Promise.resolve({ source });
    },
    unload: () => Promise.resolve(),
  },
  Rectangle: class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} },
  Texture: class { constructor(readonly made: { source: Source }) {} destroy(): void {} },
}));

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
/** The land's lord, a body of one form, and the level that shows him. */
const LORD = roster('castellan_vane');
const LORD_LEVEL = `${LAND}.10`;
/** A look of the made land's list that no code names a painter for. */
const PLAIN = 'made_for_the_sweep';
/** A body of the made land that no level's list names and no code paints: the one line of a group of its own. */
const ALONE = 'made_body_of_the_sweep';

const cell = (sheet: number) => ({ sheet, x: 0, y: 0, w: 8, h: 8, wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const sheet = (file: string, more: object = {}) => ({ file, width: 8, height: 8, bytes: 1, sha256: '', ...more });
const look = (id: string, part: string) => ({ kind: 'enemy', look: id, form: 'regular', part, sets: { walk: [`${part}/one`] } });
const BYTES = 8 * 8 * 4;
/** A land of a base and four groups: a body of Level 1, a body first met later, a body no level names and the land's lord, each on a sheet of its own. */
const land = {
  packer: 1, pack: 'la1', sheets: [sheet('land-0.webp'), sheet('land-1.webp', { group: 'first' }), sheet('land-2.webp', { group: 'later' }), sheet('land-3.webp', { group: 'alone' }), sheet('land-4.webp', { group: 'lord' })],
  frames: { 'floor/base': cell(0), 'first/one': cell(1), 'later/one': cell(2), 'alone/one': cell(3), 'lord/one': cell(4) },
  parts: {}, looks: [look(FIRST, 'first'), look(LATER, 'later'), look(ALONE, 'alone'), { ...look(LORD, 'lord'), form: 'boss' }, { kind: 'prop', look: PLAIN, form: 'regular', part: 'floor', sets: { walk: ['floor/base'] } }],
  groups: { first: { parts: ['first'], sheets: [1], memoryBytes: BYTES }, later: { parts: ['later'], sheets: [2], memoryBytes: BYTES }, alone: { parts: ['alone'], sheets: [3], memoryBytes: BYTES }, lord: { parts: ['lord'], sheets: [4], memoryBytes: BYTES } },
  memoryBytes: 5 * BYTES,
};
const shared = { packer: 1, pack: SHARED, sheets: [sheet('common-0.webp')], frames: { 'kit/one': cell(0) }, parts: {}, looks: [], memoryBytes: BYTES };
/** The shared pack with the field's pictures: the kit's ten digits and the health mark's three. */
const sharedOfField = { ...shared, frames: { 'kit/one': cell(0), ...Object.fromEntries([...DIGIT_FRAMES, ...Object.values(HEALTH_FRAMES)].map((name) => [name, cell(0)])) } };
let sharedNow: object = shared;
/** While true the shared pack's list does not come. */
let noShared = false;
const SIDE = 8;
function page(): void {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', (url: string) => {
    const ofShared = url.includes(`/${SHARED}/`);
    if (ofShared && noShared) return Promise.reject(new Error(`${url} did not come`));
    const json = url.endsWith('pack.json') ? (ofShared ? sharedNow : land) : null;
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(json), arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)) });
  });
  holdSide(SIDE);
}
afterEach(() => { leave('la1'); leave(SHARED); holdSide(null); vi.unstubAllGlobals(); loaded.length = 0; broken.clear(); sharedNow = shared; noShared = false; });

/** Every promise that is already answered runs to its end (a test's wait, not the game's). */
const settle = async (): Promise<void> => { for (let i = 0; i < 4; i += 1) await new Promise((done) => { setTimeout(done, 0); }); };
/** A painter of the test's own, known by itself. */
const painter = (): WorldPainter => () => undefined;
const later = (): WorldPainter | null => lookFor('enemy', LATER, 'regular');
/** How often the later group's sheet was asked of the engine's loader. */
const asks = (): number => loaded.filter((src) => src.endsWith('land-2.webp')).length;
/** So many pictures' sights of the later body. */
const sights = (n: number): void => { for (let i = 0; i < n; i += 1) later(); };

/**
 * The door's module as a page loads it: new, nothing parked, nothing named, no word said before. The module
 * keeps its counts for the page's life, so a rule of its first use is read from a module of its own.
 */
async function fresh(): Promise<{ world: typeof import('../../../src/world/index'); done(): void }> {
  vi.resetModules();
  const world = await import('../../../src/world/index');
  const load = await import('../../../src/world/sheets/load');
  page();
  load.holdSide(SIDE);
  return { world, done: () => { world.leave('la1'); world.leave(world.SHARED); load.holdSide(null); } };
}

describe('the first sight of a body the level\'s list did not name', () => {
  it('asks for its group at the first sight of all, in a page that has parked no group before', async () => {
    const { world, done } = await fresh();
    try {
      const door = world.install('/d/', [world.SHARED, 'la1']);
      await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
      expect(asks()).toBe(0);
      expect(world.lookFor('enemy', LATER, 'regular')).toBeNull();
      await settle();
      expect(asks()).toBe(1);
      expect(world.askedLate()).toEqual(['la1/later']);
      expect(world.lookFor('enemy', LATER, 'regular')).not.toBeNull();
    } finally { done(); }
  });

  it('a body that has a painter is no sight: nothing is asked for while a painter answers, and its group is asked for when none does', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    const mine = painter();
    register('enemy', LATER, 'regular', mine);
    const late = askedLate().length;
    expect(later()).toBe(mine);
    expect(later()).toBe(mine);
    await settle();
    expect(asks()).toBe(0);
    expect(askedLate().length).toBe(late);
    unregister('enemy', LATER, 'regular');
    expect(later()).toBeNull();
    await settle();
    expect(asks()).toBe(1);
    expect(askedLate().length).toBe(late + 1);
    expect(later()).not.toBeNull();
  });

  it('the frames of a group that came at a sight are held by their names, and let go when a level that does not show it is entered', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    expect(frame('first/one')).not.toBeNull();
    expect(frame('later/one')).toBeNull();
    later();
    await settle();
    const got = frame('later/one') as unknown as { made: { source: Source } } | null;
    expect(got?.made.source.of.endsWith('land-2.webp')).toBe(true);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    expect(frame('later/one')).toBeNull();
    expect(frame('first/one')).not.toBeNull();
  });
});

describe('THE SLOWING CLOCK of a group that did not come', () => {
  it('a group asked for at a first sight that does not come is asked again after ASK_AGAIN_AFTER sights, then after twice as many; a bring that fails between leaves the wait as it was', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    broken.add('land-2');
    sights(1);
    await settle();
    expect(asks()).toBe(1);
    sights(ASK_AGAIN_AFTER);
    await settle();
    expect(asks()).toBe(1);
    sights(1);
    await settle();
    expect(asks()).toBe(2);
    // failed a second time: twice as many
    sights(ASK_AGAIN_AFTER);
    await settle();
    expect(asks()).toBe(2);
    // the level that names it is entered and it fails again: the wait is not made shorter
    await expect(door.enter(LATER_LEVEL)).resolves.toBe(true);
    expect(asks()).toBe(3);
    sights(ASK_AGAIN_AFTER);
    await settle();
    expect(asks()).toBe(3);
    sights(1);
    await settle();
    expect(asks()).toBe(4);
    expect(later()).toBeNull();
  });

  it('a group the level\'s list named that did not come at the bring waits ASK_AGAIN_AFTER sights, its fault named, and stands when it comes', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    broken.add('land-2');
    const late = askedLate().length;
    await expect(door.enter(LATER_LEVEL)).resolves.toBe(true);
    expect(door.faults().some((line) => line.startsWith('la1/later'))).toBe(true);
    expect(asks()).toBe(1);
    sights(ASK_AGAIN_AFTER);
    await settle();
    expect(asks()).toBe(1);
    broken.clear();
    sights(1);
    await settle();
    expect(asks()).toBe(2);
    // named by the list: no late asking
    expect(askedLate().length).toBe(late);
    expect(later()).not.toBeNull();
  });

  it('a group that failed keeps its wait where a level that does not show it is entered: the next sight asks for nothing', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    broken.add('land-2');
    await expect(door.enter(LATER_LEVEL)).resolves.toBe(true);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    const late = askedLate().length;
    sights(1);
    await settle();
    expect(asks()).toBe(1);
    expect(askedLate().length).toBe(late);
  });

  it('a painter named anew for a look of a group that failed waits on the group\'s wait, and is the one that stands when the group comes', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    broken.add('land-2');
    await expect(door.enter(LATER_LEVEL)).resolves.toBe(true);
    const mine = painter();
    paint('la1', 'enemy', LATER, 'regular', mine);
    expect(later()).toBeNull();
    await settle();
    expect(asks()).toBe(1);
    broken.clear();
    sights(ASK_AGAIN_AFTER);
    await settle();
    expect(asks()).toBe(2);
    expect(later()).toBe(mine);
  });
});

describe('THE SLOWING CLOCK of a group of one line', () => {
  const alone = (): WorldPainter | null => lookFor('enemy', ALONE, 'regular');
  const asksAlone = (): number => loaded.filter((src) => src.endsWith('land-3.webp')).length;

  it('a painter named anew for the ONE look of a group that failed keeps the group\'s wait: the next sight asks for nothing', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    broken.add('land-3');
    alone();
    await settle();
    expect(asksAlone()).toBe(1);
    const mine = painter();
    paint('la1', 'enemy', ALONE, 'regular', mine);
    broken.clear();
    alone();
    await settle();
    expect(asksAlone()).toBe(1);
    for (let i = 1; i < ASK_AGAIN_AFTER; i += 1) alone();
    await settle();
    expect(asksAlone()).toBe(1);
    alone();
    await settle();
    expect(asksAlone()).toBe(2);
    expect(alone()).toBe(mine);
  });
});

describe('THE SLOWING CLOCK of a group whose body has one form (the land\'s lord)', () => {
  const lord = (): WorldPainter | null => lookFor('enemy', LORD, 'boss');
  const asksLord = (): number => loaded.filter((src) => src.endsWith('land-4.webp')).length;

  it('named by his level\'s list and not come at the bring: he waits ASK_AGAIN_AFTER sights, never asked every picture, and stands when he comes', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    expect(asksLord()).toBe(0);
    broken.add('land-4');
    const late = askedLate().length;
    await expect(door.enter(LORD_LEVEL)).resolves.toBe(true);
    expect(asksLord()).toBe(1);
    for (let i = 0; i < ASK_AGAIN_AFTER; i += 1) lord();
    await settle();
    expect(asksLord()).toBe(1);
    broken.clear();
    lord();
    await settle();
    expect(asksLord()).toBe(2);
    expect(askedLate().length).toBe(late);
    expect(lord()).not.toBeNull();
  });
});

describe('the painters named by code and the painters of a pack\'s own list', () => {
  it('a look of the list that no code names gets the plain painter while the pack stands; a look code named keeps the code\'s', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    const mine = painter();
    paint('la1', 'enemy', FIRST, 'regular', mine);
    expect(lookFor('prop', PLAIN, 'regular')).toBeNull();
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    expect(lookFor('prop', PLAIN, 'regular')).not.toBeNull();
    expect(lookFor('enemy', FIRST, 'regular')).toBe(mine);
    door.leave(FIRST_LEVEL);
    expect(lookFor('prop', PLAIN, 'regular')).toBeNull();
    expect(lookFor('enemy', FIRST, 'regular')).toBeNull();
  });

  it('named again before the pack stands, the newer painter stands for that kind, look and form, and for no other line', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    const [a, b, elite, prop, anew] = [painter(), painter(), painter(), painter(), painter()];
    paint('la1', 'enemy', 'sweep_a', 'regular', a);
    paint('la1', 'enemy', 'sweep_b', 'regular', b);
    paint('la1', 'enemy', 'sweep_a', 'elite', elite);
    paint('la1', 'prop', 'sweep_a', 'regular', prop);
    paint('la1', 'enemy', 'sweep_a', 'regular', anew);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    expect(lookFor('enemy', 'sweep_a', 'regular')).toBe(anew);
    expect(lookFor('enemy', 'sweep_b', 'regular')).toBe(b);
    expect(lookFor('enemy', 'sweep_a', 'elite')).toBe(elite);
    expect(lookFor('prop', 'sweep_a', 'regular')).toBe(prop);
  });

  it('named while the pack stands, each line is its own: all leave the register with the pack', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    const [c, prop, d] = [painter(), painter(), painter()];
    paint('la1', 'enemy', 'sweep_c', 'regular', c);
    paint('la1', 'prop', 'sweep_c', 'regular', prop);
    paint('la1', 'enemy', 'sweep_d', 'regular', d);
    expect(lookFor('enemy', 'sweep_c', 'regular')).toBe(c);
    expect(lookFor('prop', 'sweep_c', 'regular')).toBe(prop);
    expect(lookFor('enemy', 'sweep_d', 'regular')).toBe(d);
    door.leave(FIRST_LEVEL);
    expect(lookFor('enemy', 'sweep_c', 'regular')).toBeNull();
    expect(lookFor('prop', 'sweep_c', 'regular')).toBeNull();
    expect(lookFor('enemy', 'sweep_d', 'regular')).toBeNull();
  });
});

describe('the field\'s numbers are named once the shared pack stands with the kit\'s digits', () => {
  it('not before the shared pack stands; from then on, for every look and form', async () => {
    const { world, done } = await fresh();
    try {
      sharedNow = sharedOfField;
      const door = world.install('/d/', [world.SHARED, 'la1']);
      expect(world.lookFor('number', 'any', 'regular')).toBeNull();
      expect(world.lookFor('health', 'any', 'regular')).toBeNull();
      await expect(door.ready).resolves.toBe(true);
      expect(world.lookFor('number', 'any', 'regular')).not.toBeNull();
      expect(world.lookFor('health', 'other', 'elite')).not.toBeNull();
    } finally { done(); }
  });

  it('a shared pack that did not come names nothing, and the asking after it that comes names them', async () => {
    const { world, done } = await fresh();
    try {
      sharedNow = sharedOfField;
      noShared = true;
      const door = world.install('/d/', [world.SHARED, 'la1']);
      await expect(door.ready).resolves.toBe(false);
      expect(world.lookFor('number', 'any', 'regular')).toBeNull();
      noShared = false;
      await expect(door.common!()).resolves.toBe(true);
      expect(world.lookFor('number', 'any', 'regular')).not.toBeNull();
      expect(world.lookFor('health', 'any', 'regular')).not.toBeNull();
    } finally { done(); }
  });

  it('a shared pack of before the kit\'s digits names none: the scene\'s stand-in digits show', async () => {
    const { world, done } = await fresh();
    try {
      const door = world.install('/d/', [world.SHARED, 'la1']);
      await expect(door.ready).resolves.toBe(true);
      expect(world.lookFor('number', 'any', 'regular')).toBeNull();
      expect(world.lookFor('health', 'any', 'regular')).toBeNull();
    } finally { done(); }
  });
});
