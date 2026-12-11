// The Smoke-Chain Bearer's called Acolytes come as a file (game-plan/boss-cards/LA8-dawnreach-terrace.md
// l.117; ENEMIES-behaviours.md l.605): the edges of `fileMarks` and `fileWord` that
// tests/sim/boss/bombardier-la8-files.test.ts did not hold. A sweep of single changed lines (the lead's sb33
// of Dec 10, 2026) left changes of src/sim/boss/bombardier-la8.ts with no test red:
//   - a file on the floor's first axis (the kit's marks of the fixture head files on the second alone), so
//     the sign and the measure of the spacing along it;
//   - a mark as near two axes: "Of two axes as near, the first of the compass's order" (wayIn's PICK);
//   - the list handed in for the files, emptied before anything else, and a fight with no ring;
//   - the knight level with a file's first body, and ahead of it by less than one length;
//   - the kit's marks left over, which come in plain while the room holds them, and no further;
//   - the word of a file given by the place of both its measures, and by the first file that holds it.
// The signature's two functions are asked as the role asks them (the way of bombardier-la8-files.test.ts);
// the marks are the test's own places. Every number of the game is read by its name.
import { describe, expect, it, vi } from 'vitest';
import type { Json, Vec } from '../../../src/sim/contract/index';
import { bombardier } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { FILE_KEY, fileMarks, fileOfCard, fileWord, snagTheChain } from '../../../src/sim/boss/bombardier-la8';
import type { CalledFile } from '../../../src/sim/boss/bombardier-la8';
import { rideTo, roleFixture } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT). Its ground: each test lays the role's fixture; a whole run on two cores has made such
// files many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<BombardierKit>;
type Word = { id: number; x: number; y: number };

const LAND = 8;
const CLEARANCE = 'boss_helper_clearance_L';
/** "north, east, south, west" (LA8 l.108), as ways on the state's ground, where y grows downward: directions, no measures. */
const COMPASS: readonly Vec[] = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
const [NORTH, EAST, , WEST] = COMPASS as [Vec, Vec, Vec, Vec];
/** A half, the test's own share; one length of the floor's measure; a body's number of the test's own. */
const HALF = 1 / 2;
const ONE_L = 1;
const A_BODY = 7;

const bearer = (): F => roleFixture((frame) => bombardier(frame, [snagTheChain()]), 'Bombardier', false, LAND);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const clearance = (f: F): number => f.data.number(CLEARANCE);
const card = (f: F) => fileOfCard(f.data);
const wordOf = (e: { ai: Record<string, Json> }): Word | null => (e.ai[FILE_KEY] as Word | undefined) ?? null;
const bodyAt = (id: number, pos: Vec): { id: number; pos: Vec; ai: Record<string, Json> } => ({ id, pos: { ...pos }, ai: {} });

/** The signature's answer for a call of the kit's own helpers; `files` is what it laid. */
function ask(f: F, marks: Vec[], room: number, files: CalledFile[] = []): { out: Vec[] | null; files: CalledFile[] } {
  return { out: fileMarks(f.state, f.ctx, f.fight, f.kit.helper, marks, room, files), files };
}

/** The Bearer with the knight in the ring's middle, and a mark east of him, half the ring's radius out: its way in is west. */
function eastMark(): { f: F; mark: Vec } {
  const f = bearer();
  rideTo(f, middle(f));
  const mark = { x: middle(f).x + f.fight.ring!.r * HALF, y: middle(f).y };
  expect(f.fight.ring!.r * HALF).toBeGreaterThan(clearance(f));
  return { f, mark };
}

describe('the Acolytes\' file: where its bodies stand (LA8 l.117; ENEMIES-behaviours.md l.605)', () => {
  it('a file whose way in is west stands eastward of its mark: each next body the card\'s spacing behind the one before it, on the same line', () => {
    const { f, mark } = eastMark();
    const { out, files } = ask(f, [mark], card(f).most);
    expect(files).toHaveLength([mark].length);
    expect({ x: files[0]!.x, y: files[0]!.y }).toEqual(WEST);
    expect(out).toHaveLength(card(f).most);
    out!.forEach((p, k) => {
      expect(p.x).toBeCloseTo(mark.x + card(f).gapL * k, 9);
      expect(p.y).toBe(mark.y);
    });
  });

  it('a mark as near two axes takes the first of them in the compass\'s order: north before west, east before south', () => {
    const f = bearer();
    rideTo(f, middle(f));
    const m = middle(f);
    const d = clearance(f) + clearance(f);
    const southEast = { x: m.x + d, y: m.y + d };
    const northWest = { x: m.x - d, y: m.y - d };
    // As near to the last bit (a stage of the test): the two ways to the middle are one length.
    expect(m.x - southEast.x).toBe(m.y - southEast.y);
    expect(m.x - northWest.x).toBe(m.y - northWest.y);
    const a = ask(f, [southEast], card(f).most).files[0]!;
    expect({ x: a.x, y: a.y }).toEqual(NORTH);
    const b = ask(f, [northWest], card(f).most).files[0]!;
    expect({ x: b.x, y: b.y }).toEqual(EAST);
  });
});

describe('the Acolytes\' file: what a call leaves (LA8 l.117)', () => {
  it('the files of an earlier call are gone from the list whatever the call lays, a call with no room among them', () => {
    const { f, mark } = eastMark();
    const files = ask(f, [mark], card(f).most).files;
    expect(files).toHaveLength([mark].length);
    expect(ask(f, [mark], [].length, files).out).toBeNull();
    expect(files).toEqual([]);
  });

  it('a fight with no ring lays no file and stops nothing', () => {
    const { f, mark } = eastMark();
    f.fight.ring = null;
    const { out, files } = ask(f, [mark], card(f).most);
    expect(out).toBeNull();
    expect(files).toEqual([]);
  });

  it('the knight level with a file\'s first body on its bearing is not ahead of it: no file; ahead by less than one length, a file', () => {
    const { f, mark } = eastMark();
    const aside = clearance(f) + clearance(f);
    // Level: straight south of the mark, clear of every place of the file.
    rideTo(f, { x: mark.x, y: mark.y + aside });
    expect(ask(f, [mark], card(f).most).out).toBeNull();
    // Ahead by half the card's spacing, under one length: the file is laid.
    const little = card(f).gapL * HALF;
    expect(little).toBeLessThan(ONE_L);
    rideTo(f, { x: mark.x - little, y: mark.y + aside });
    expect(ask(f, [mark], card(f).most).files).toHaveLength([mark].length);
  });

  it('the kit\'s marks that can head no file come in plain after the files, in the kit\'s order, while the room holds them and no further', () => {
    const { f, mark } = eastMark();
    const m = middle(f);
    // Two marks within the helpers' clearance of the knight: neither can head a file.
    const near = [{ x: m.x + clearance(f) * HALF, y: m.y }, { x: m.x, y: m.y + clearance(f) * HALF }];
    const most = card(f).most;
    // Room for the file and one body more: the first mark left over, and not the second.
    const one = ask(f, [near[0]!, mark, near[1]!], most + [mark].length);
    expect(one.files).toHaveLength([mark].length);
    expect(one.out).toEqual([...one.files[0]!.places, near[0]!]);
    // Room for both: both, in the kit's order.
    const both = ask(f, [near[0]!, mark, near[1]!], most + near.length);
    expect(both.out).toEqual([...both.files[0]!.places, ...near]);
    // Room for the file alone: none of them.
    const none = ask(f, [near[0]!, mark, near[1]!], most);
    expect(none.out).toEqual(none.files[0]!.places);
  });
});

describe('the Acolytes\' file: the word a body is born with (LA8 l.117)', () => {
  it('a body is of a file by its whole place: on the file\'s one place it has the word, level with it on one measure alone it has none', () => {
    const { f, mark } = eastMark();
    const { files } = ask(f, [mark], [mark].length);
    expect(files[0]!.places).toEqual([mark]);
    const on = bodyAt(A_BODY, mark);
    fileWord(files, on);
    expect(wordOf(on)).toEqual({ id: Number.MAX_SAFE_INTEGER - A_BODY, ...WEST });
    const beside = bodyAt(A_BODY + A_BODY, { x: mark.x, y: mark.y + clearance(f) });
    fileWord(files, beside);
    expect(wordOf(beside)).toBeNull();
  });

  it('a body on a place two files hold (a stage of the test) is of the first of them alone', () => {
    const { mark } = eastMark();
    const files: CalledFile[] = [{ id: -A_BODY, ...WEST, places: [mark] }, { id: -A_BODY, ...NORTH, places: [mark] }];
    const born = bodyAt(A_BODY, mark);
    fileWord(files, born);
    expect(wordOf(born)).toEqual({ id: Number.MAX_SAFE_INTEGER - A_BODY, ...WEST });
    expect(files[1]!.id).toBe(-A_BODY);
  });
});
