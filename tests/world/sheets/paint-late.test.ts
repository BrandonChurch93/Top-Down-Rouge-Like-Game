// A PAINTER NAMED AFTER ITS PACK STANDS (`paint` of src/world/index.ts, its second half).
//
// The counted pass of work/reports/sheets_builder.md (Dec 10, 2026) found that no test of the list named a
// painter for a pack that already stood: the lines that put such a painter into the register at once, or
// set it to wait beside its group's others, were reached by none. These clauses hold what PACK.md and the
// door's own words say of it: a line of the base, or of a group whose sheets stand, is in the register at
// once; a line of a group whose sheets do not stand waits with that group and comes with it at the first
// sight; a look the pack holds back gets no painter.
//
// The double of the engine is the one of two-loads.test.ts without its gate. No number of the game is typed:
// the level is the first of the staged level's land, read from the made data; the sizes and the looks that
// no level shows are this file's own.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldPainter } from '../../../src/contracts/world';
import { levels } from '../../../src/data/index';
import { ANY, SHARED, askedLate, install, leave, lookFor, paint } from '../../../src/world/index';
import { STAGED, levelOf, needsOf } from '../../../src/world/sheets/levels';
import { holdSide } from '../../../src/world/sheets/load';

interface Source { of: string }

/** The sheets asked of the engine, in order. */
const asked: string[] = [];

vi.mock('pixi.js', () => {
  class Texture {
    readonly source: Source;
    constructor(made: { source: Source }) { this.source = made.source; }
    destroy(): void { /* nothing to free in a double */ }
  }
  return {
    Assets: {
      load: (ask: { alias: string; src: string }) => { asked.push(ask.src); return Promise.resolve(new Texture({ source: { of: ask.src } })); },
      unload: () => Promise.resolve(),
    },
    Rectangle: class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} },
    Texture,
  };
});

const LAND = levelOf(STAGED[0]!)!.code;
const PACK = LAND.toLowerCase();
const LEVEL = `${LAND}.${levels.find((l) => l.code === LAND)!.levels[0]!.level}`;
/** A body the level shows: its group stands with the level. */
const BODY = needsOf(LEVEL)![0]!.look;
/** Looks no level shows (this file's own words): the group of the first waits, the second is held back, the third lies in no group. */
const AWAY = 'a body of this test that no level shows';
const HELD = 'a body of this test that the pack holds back';
const BASE = 'a thing of this test that lies in the base';
const OTHER_FORM = 'a form of this test';

const SIDE = 8;
const BYTES = SIDE * SIDE * 4;
const frame = (sheet: number) => ({ sheet, x: 0, y: 0, w: SIDE, h: SIDE, wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const sheet = (file: string, more: object = {}) => ({ file, width: SIDE, height: SIDE, bytes: 1, sha256: '', ...more });
const land = {
  packer: 1, pack: PACK,
  sheets: [sheet('land-0.webp'), sheet('land-1.webp', { group: 'body' }), sheet('land-2.webp', { group: 'away' })],
  frames: { 'floor/base': frame(0), 'body/one': frame(1), 'away/one': frame(2) },
  parts: {},
  looks: [
    { kind: 'enemy', look: BODY, form: 'regular', part: 'body', sets: { walk: ['body/one'] } },
    { kind: 'enemy', look: AWAY, form: 'regular', part: 'away', sets: { walk: ['away/one'] } },
  ],
  held: [{ kind: 'enemy', look: HELD, form: '*', part: 'away', why: 'this test' }],
  groups: { body: { parts: ['body'], sheets: [1], memoryBytes: BYTES }, away: { parts: ['away'], sheets: [2], memoryBytes: BYTES } },
  memoryBytes: 3 * BYTES,
};
const shared = { packer: 1, pack: SHARED, sheets: [sheet('common-0.webp')], frames: { 'kit/one': frame(0) }, parts: {}, looks: [], memoryBytes: BYTES };
const AWAY_SHEET = `/d/${PACK}/land-2.webp`;

function page(): void {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', (url: string) => {
    const json = url.endsWith('pack.json') ? (url.includes(`/${SHARED}/`) ? shared : land) : null;
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(json), arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)) });
  });
  holdSide(SIDE);
}
/** Every promise that is already answered runs to its end (a test's wait, not the game's). */
const settle = (): Promise<void> => new Promise((done) => { setTimeout(done, 0); });
/** A painter of this file: told from another by being itself. */
const painter = (): WorldPainter => () => undefined;

async function stood(): Promise<ReturnType<typeof install>> {
  page();
  const door = install('/d/', [SHARED, PACK]);
  await door.ready;
  await expect(door.enter(LEVEL)).resolves.toBe(true);
  await settle();
  return door;
}

afterEach(async () => {
  await settle();
  leave(PACK);
  leave(SHARED);
  await settle();
  holdSide(null);
  vi.unstubAllGlobals();
  asked.length = 0;
});

describe('a painter named for a pack that stands', () => {
  it('of the level\'s own group: the newer painter stands at once in place of the pack\'s, and a new form beside it', async () => {
    await stood();
    const before = lookFor('enemy', BODY, 'regular');
    expect(before).not.toBeNull();
    const newer = painter();
    paint(PACK, 'enemy', BODY, 'regular', newer);
    expect(lookFor('enemy', BODY, 'regular')).toBe(newer);
    expect(newer).not.toBe(before);
    const form = painter();
    paint(PACK, 'enemy', BODY, OTHER_FORM, form);
    expect(lookFor('enemy', BODY, OTHER_FORM)).toBe(form);
    expect(lookFor('enemy', BODY, 'regular')).toBe(newer);
  });

  it('of the base (a look the pack\'s groups do not name): it stands at once, leaves with the pack and stands again with it', async () => {
    const door = await stood();
    const mine = painter();
    paint(PACK, 'enemy', BASE, 'regular', mine);
    expect(lookFor('enemy', BASE, 'regular')).toBe(mine);
    door.leave(LEVEL);
    await settle();
    expect(lookFor('enemy', BASE, 'regular')).toBeNull();
    await expect(door.enter(LEVEL)).resolves.toBe(true);
    await settle();
    expect(lookFor('enemy', BASE, 'regular')).toBe(mine);
  });

  it('of a group whose sheets do not stand: it waits with the group, and the first sight brings the group and the painter', async () => {
    await stood();
    expect(asked).not.toContain(AWAY_SHEET);
    const late = askedLate().length;
    const mine = painter();
    paint(PACK, 'enemy', AWAY, 'regular', mine);
    // named, and not in the register: the group's sheet was not asked for by the naming
    expect(asked).not.toContain(AWAY_SHEET);
    expect(lookFor('enemy', AWAY, 'regular')).toBeNull();
    await settle();
    expect(asked.filter((a) => a === AWAY_SHEET)).toHaveLength(1);
    expect(askedLate().slice(late)).toEqual([`${PACK}/away`]);
    expect(lookFor('enemy', AWAY, 'regular')).toBe(mine);
  });

  it('a new form of a group whose sheets do not stand waits on the group\'s one asking: its sight brings every line of the group, the sheet asked once', async () => {
    await stood();
    const late = askedLate().length;
    const form = painter();
    paint(PACK, 'enemy', AWAY, OTHER_FORM, form);
    expect(lookFor('enemy', AWAY, OTHER_FORM)).toBeNull();
    // a second sight, of the group's other line, while the group comes: no second asking
    expect(lookFor('enemy', AWAY, 'regular')).toBeNull();
    await settle();
    expect(asked.filter((a) => a === AWAY_SHEET)).toHaveLength(1);
    // one asking of the group for the two sights: the new line waits on the group's own wait, not on one of its own
    expect(askedLate().slice(late)).toEqual([`${PACK}/away`]);
    expect(lookFor('enemy', AWAY, OTHER_FORM)).toBe(form);
    expect(lookFor('enemy', AWAY, 'regular')).not.toBeNull();
  });

  it('of a look the pack holds back: no painter, at once or after any sight, and no sheet is asked for it', async () => {
    await stood();
    const before = asked.length;
    paint(PACK, 'enemy', HELD, 'regular', painter());
    expect(lookFor('enemy', HELD, 'regular')).toBeNull();
    await settle();
    expect(lookFor('enemy', HELD, 'regular')).toBeNull();
    expect(asked).toHaveLength(before);
  });

  // the last clause of the file: the line it names stays named for the pack (the door keeps a painter named by code)
  it('for every form of a group whose sheets do not stand: the sight of a form no line names brings the group, and that painter', async () => {
    await stood();
    const late = askedLate().length;
    const every = painter();
    paint(PACK, 'enemy', AWAY, ANY, every);
    const unnamed = `${OTHER_FORM}, and another`;
    expect(lookFor('enemy', AWAY, unnamed)).toBeNull();
    await settle();
    expect(askedLate().slice(late)).toEqual([`${PACK}/away`]);
    expect(asked.filter((a) => a === AWAY_SHEET)).toHaveLength(1);
    expect(lookFor('enemy', AWAY, unnamed)).toBe(every);
  });
});
