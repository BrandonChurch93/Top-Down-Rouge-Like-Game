// THE SMOKE-CHAIN BEARER'S CALLED ACOLYTES COME AS A FILE (Land 8's difference D6, the keeper's row O2391).
// game-plan/boss-cards/LA8-dawnreach-terrace.md l.117: "Helpers and the land rule: the kit calls up to 3
// Marble Acolytes each loop. On this fight they use the land rule, Geometric Formation, exactly as the
// behaviours file sets it: its registered cap and lesson-instance rule (LR46), its 0.40 s neutral file cue
// before the file moves, its own entry clearances (the kit's helper marks at least 2 L from the knight),
// files of up to three bodies 0.80 L apart, and release into their normal chase at `ColumnRelease`".
// game-plan/ENEMIES-behaviours.md l.517: "arena helpers keep the plain attack unless the fight explicitly
// calls for the land variant"; l.605: "up to three bodies per file, 0.80 L apart along the grid bearing".
//
// MEASURED before the cure, Dec 9, 2026, in rides of LA8.4, LA8.6, LA8.8 and LA8.10
// (tests/lands/la8/helper-files-ride.test.ts): every Acolyte the Bearer called came in on a mark of the
// kit's with no word of a file in its bag, and the land's rule, which reads that word, took none.
//
// What is held here, of the signature's two answers to the role's seams (bombardier.ts, BombardierSeams
// `calls` and `called`; tests/sim/boss/bombardier-calls.test.ts holds the seams themselves):
//  1. the signature reads the file's body, its count and its spacing from the rule's card as the rule and
//     the director do, and names the word's key as they do;
//  2. at the loop's call the helpers the cap leaves room for are born as one file: its first body on a mark
//     of the kit's, each next one the card's spacing behind it, on the floor's axis that leads in through
//     the ring wall there; each carries the file's word, one number and one bearing a file;
//  3. the file's number is no number of a file of the waves, and no two calls share one;
//  4. every place of a file stands the helpers' clearance from the knight, and the knight ahead of it: a
//     mark that cannot head a file so is passed over, and where none can the kit's marks stand, with no word;
//  5. a file holds no more bodies than the card's count and a call no more than its room;
//  6. a call of another body is left as the kit calls it;
//  7. a helper the frame set off its place is given no word.
// The rule's side (the march, the cue, the release, the cap) is held in
// tests/sim/enemies/formation.called.test.ts; the two together in the ride of
// tests/lands/la8/helper-files-ride.test.ts.
// Every number of the game is read by its name from the data or the cards; the places a test hands in and
// the ids of its stand-in bodies are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { bossHelperCap, rosters } from '../../../src/data/index';
import type { Enemy, Json, Vec } from '../../../src/sim/contract/index';
import { bombardier } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { FILE_KEY, fileMarks, fileOfCard, fileWord, snagOwn, snagTheChain } from '../../../src/sim/boss/bombardier-la8';
import type { CalledFile } from '../../../src/sim/boss/bombardier-la8';
import { FILE_KEY as SENT_KEY, fileGapL, fileMost as sentMost } from '../../../src/sim/director/index';
import { FILE_KEY as READ_KEY, FORMATION_CARRIERS, GRID_AXES, fileMost } from '../../../src/sim/enemies/formation';
import { rideTo, roleFixture, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT: no test stands on vitest's own 5,000). Its ground: each test rides the role's fixture
// for a tick or two; a whole run on two cores has made such files many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<BombardierKit>;
type Word = { id: number; x: number; y: number };

/** The land of the card, as the signature says it. */
const LAND = 8;
const CAP = bossHelperCap('Bombardier');
const CLEARANCE = 'boss_helper_clearance_L';

/** The Smoke-Chain Bearer: the Bombardier's role with the Terrace's signature; and the role alone, in the same fight. */
const bearer = (): F => roleFixture((frame) => bombardier(frame, [snagTheChain()]), 'Bombardier', false, LAND);
const plain = (): F => roleFixture((frame) => bombardier(frame), 'Bombardier', false, LAND);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const helpersOf = (f: F): Enemy[] => f.state.enemies.filter((e) => e.form === 'helper' && !e.gone);
const wordOf = (e: { ai: Record<string, Json> }): Word | null => (e.ai[FILE_KEY] as Word | undefined) ?? null;
const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const clearance = (f: F): number => f.data.number(CLEARANCE);
const card = (f: F) => fileOfCard(f.data);
/** The loop's first call: the knight in the ring's middle, and the fixture's first tick calls the helpers (ENEMIES-bosses.md l.362). */
function firstCall(f: F): void {
  rideTo(f, middle(f));
  tick(f);
}
/** The kit's marks of the loop's first call, as the role alone hands them to the frame. */
function kitMarks(): Vec[] {
  const twin = plain();
  firstCall(twin);
  expect(twin.calls.helpers).toHaveLength(CAP);
  return twin.calls.helpers.map((h) => h.mark);
}
/** The floor's axis that goes most toward the ring's middle from a place: the way in through the wall there. */
function wayIn(f: F, at: Vec): Vec {
  const m = middle(f);
  return GRID_AXES.reduce((a, b) => ((m.x - at.x) * b.x + (m.y - at.y) * b.y > (m.x - at.x) * a.x + (m.y - at.y) * a.y ? b : a));
}
/** The signature's answer for a call, asked as the role asks it; `files` is what it laid. */
function ask(f: F, marks: Vec[], room: number, behaviour: string = f.kit.helper): { out: Vec[] | null; files: CalledFile[] } {
  const files: CalledFile[] = [];
  const out = fileMarks(f.state, f.ctx, f.fight, behaviour, marks, room, files);
  return { out, files };
}
/** A stand-in body born at a place: what the signature is told of a helper. */
const bodyAt = (id: number, pos: Vec): { id: number; pos: Vec; ai: Record<string, Json> } => ({ id, pos: { ...pos }, ai: {} });

describe('the Smoke-Chain Bearer\'s called Acolytes come as a file (LA8-dawnreach-terrace.md l.117; ENEMIES-behaviours.md l.517, l.605)', () => {
  it('reads the file\'s body, count and spacing from the rule\'s card as the rule and the director do, and names the word\'s key as they do', () => {
    const f = bearer();
    expect(card(f).body).toBe(FORMATION_CARRIERS.file);
    expect(card(f).most).toBe(fileMost());
    expect(card(f).most).toBe(sentMost(f.data));
    expect(card(f).gapL).toBe(fileGapL(f.data));
    expect(card(f).gapL).toBeGreaterThan(0);
    expect(FILE_KEY).toBe(READ_KEY);
    expect(FILE_KEY).toBe(SENT_KEY);
    // The helpers of this fight are that body: the land's body of the kit's behaviour.
    expect(rosters.find((l) => l.number === LAND)!.bodies.find((b) => b.fields['Behaviour']?.raw === f.kit.helper)!.name).toBe(card(f).body);
  });

  it('at the loop\'s call the helpers are born as one file: its first body on the kit\'s first mark, each next one the card\'s spacing behind it on the floor\'s axis that leads in through the wall, each with the file\'s word', () => {
    const marks = kitMarks();
    const f = bearer();
    firstCall(f);
    const born = helpersOf(f);
    // As many as the kit alone calls: the cap's room, and a file's count holds them all.
    expect(born).toHaveLength(CAP);
    expect(CAP).toBeLessThanOrEqual(card(f).most);
    const head = born[0]!;
    expect(head.pos).toEqual(marks[0]);
    const way = wayIn(f, head.pos);
    born.forEach((e, k) => {
      expect(e.pos.x).toBeCloseTo(head.pos.x - way.x * card(f).gapL * k);
      expect(e.pos.y).toBeCloseTo(head.pos.y - way.y * card(f).gapL * k);
      expect(wordOf(e)).toEqual({ id: wordOf(head)!.id, x: way.x, y: way.y });
      expect(dist(e.pos, f.state.rider.pos)).toBeGreaterThanOrEqual(clearance(f));
    });
    // The bearing is a floor axis of the rule's, and the knight stands ahead of the first body on it.
    expect(GRID_AXES.some((a) => a.x === way.x && a.y === way.y)).toBe(true);
    expect((f.state.rider.pos.x - head.pos.x) * way.x + (f.state.rider.pos.y - head.pos.y) * way.y).toBeGreaterThan(0);
    // What was laid stands in the signature's own state: one file of these places.
    expect(snagOwn(f.fight).files).toHaveLength([head].length);
    expect(snagOwn(f.fight).files[0]!.places).toEqual(born.map((e) => e.pos));
  });

  it('the file\'s number is no number of a file of the waves, and no two calls share one', () => {
    const f = bearer();
    firstCall(f);
    const born = helpersOf(f);
    const id = wordOf(born[0]!)!.id;
    // The director counts its files in whole numbers from one upward on a level (src/sim/director/index.ts,
    // `files`): a count of files can never come to a number so near the machine's greatest.
    expect(Number.isSafeInteger(id)).toBe(true);
    expect(Number.MAX_SAFE_INTEGER - id).toBe(born[0]!.id);
    expect(id).toBeGreaterThan(f.ctx.ticks(f.data.number('level_length_s')) * f.data.stepHz);
    // A second call, of other bodies: another number.
    const marks = kitMarks();
    const again = ask(f, marks, CAP);
    expect(again.files).toHaveLength([id].length);
    const next = bodyAt(born[born.length - 1]!.id + [id].length, again.files[0]!.places[0]!);
    fileWord(again.files, next);
    expect(wordOf(next)!.id).not.toBe(id);
    expect(Number.MAX_SAFE_INTEGER - wordOf(next)!.id).toBe(next.id);
  });

  it('a mark whose file would stand nearer the knight than the helpers\' clearance, or behind him, heads no file: the next that can does, and where none can the kit\'s marks stand, with no word', () => {
    const marks = kitMarks();
    const f = bearer();
    rideTo(f, middle(f));
    const m = middle(f);
    const inward = (mark: Vec, by: number): Vec => {
      const d = dist(mark, m);
      return { x: mark.x + ((m.x - mark.x) / d) * by, y: mark.y + ((m.y - mark.y) / d) * by };
    };
    // The knight inside the clearance of the first mark: the file is laid from another mark of the kit's.
    rideTo(f, inward(marks[0]!, clearance(f) / 2));
    const second = ask(f, marks, CAP);
    expect(second.files).toHaveLength([marks].length);
    const head = second.files[0]!.places[0]!;
    expect(marks.slice(1)).toContainEqual(head);
    expect(second.out).toEqual(second.files[0]!.places);
    for (const p of second.files[0]!.places) expect(dist(p, f.state.rider.pos)).toBeGreaterThanOrEqual(clearance(f));
    // The knight behind the first mark on its way in, clear of every place of its file: no file from it.
    const way = wayIn(f, marks[0]!);
    const reach = card(f).gapL * card(f).most + clearance(f);
    rideTo(f, { x: marks[0]!.x - way.x * reach, y: marks[0]!.y - way.y * reach });
    const behind = ask(f, [marks[0]!], CAP);
    expect(behind.out).toBeNull();
    expect(behind.files).toEqual([]);
    // Every mark within the clearance of the knight: no file, the kit's marks stand, and a helper born on
    // one is given no word.
    const at = f.state.rider.pos;
    const close = marks.map((_, k) => ({ x: at.x + (clearance(f) / (k + CAP)), y: at.y }));
    const none = ask(f, close, CAP);
    expect(none.out).toBeNull();
    expect(none.files).toEqual([]);
    const plainOne = bodyAt(CAP, close[0]!);
    fileWord(none.files, plainOne);
    expect(wordOf(plainOne)).toBeNull();
  });

  it('a file holds no more bodies than the card\'s count, and a call no more than its room', () => {
    const marks = kitMarks();
    const f = bearer();
    rideTo(f, middle(f));
    const most = card(f).most;
    for (let room = 1; room <= most + marks.length; room++) {
      const { out, files } = ask(f, marks, room);
      expect(out, String(room)).not.toBeNull();
      expect(out!.length, String(room)).toBeLessThanOrEqual(room);
      for (const file of files) expect(file.places.length, String(room)).toBeLessThanOrEqual(most);
      // The files' places come first, file by file, in the kit's order of their marks.
      expect(out!.slice(0, files.flatMap((x) => x.places).length)).toEqual(files.flatMap((x) => x.places));
      expect(files.map((x) => x.places[0])).toEqual(marks.slice(0, files.length));
      // With the knight in the middle every mark can head one: the room is filled while marks are left.
      expect(out!.length, String(room)).toBe(Math.min(room, most * marks.length));
    }
    // No room: nothing is laid.
    expect(ask(f, marks, [].length).out).toBeNull();
  });

  it('a call of another body of the land is left as the kit calls it: no marks of the signature\'s, no file', () => {
    const marks = kitMarks();
    const f = bearer();
    rideTo(f, middle(f));
    const others = rosters.find((l) => l.number === LAND)!.bodies.filter((b) => b.name !== card(f).body && b.fields['Behaviour']?.raw !== f.kit.helper);
    expect(others.length).toBeGreaterThan(0);
    for (const b of others) {
      const { out, files } = ask(f, marks, CAP, b.fields['Behaviour']!.raw);
      expect(out, b.name).toBeNull();
      expect(files, b.name).toEqual([]);
    }
    // The control: the kit's own behaviour, asked the same way, is laid as a file.
    expect(ask(f, marks, CAP).files).toHaveLength([marks].length);
  });

  it('a helper the frame set off its place is given no word; the others of its file keep theirs', () => {
    const marks = kitMarks();
    const f = bearer();
    rideTo(f, middle(f));
    const { files } = ask(f, marks, CAP);
    const places = files[0]!.places;
    expect(places.length).toBeGreaterThan([marks].length);
    const bodies = places.map((p, k) => bodyAt(CAP + k, k === [marks].length ? { x: p.x + clearance(f), y: p.y } : p));
    for (const b of bodies) fileWord(files, b);
    bodies.forEach((b, k) => {
      if (k === [marks].length) expect(wordOf(b)).toBeNull();
      else expect(wordOf(b)).toEqual({ id: Number.MAX_SAFE_INTEGER - bodies[0]!.id, x: files[0]!.x, y: files[0]!.y });
    });
  });

  // What follows was found by turning lines of fileMarks and fileWord (the sweep of Dec 10, 2026): the kit's
  // first mark leads in down one axis of the floor, and every scene above asked that one axis alone.

  /** The compass's order on the floor, y growing southward: north, east, south, west (bombardier-la8.ts, wayIn: "the first of the compass's order"). */
  const COMPASS: Vec[] = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
  /** The axis that leads in at a place: of the compass's four the one most toward the middle, the first of them where two are as near. */
  const inAt = (f: F, at: Vec): Vec => {
    const m = middle(f);
    const toward = (o: Vec): number => (m.x - at.x) * o.x + (m.y - at.y) * o.y;
    const most = Math.max(...COMPASS.map(toward));
    return COMPASS.find((o) => toward(o) === most)!;
  };

  it('a file leads in down whichever axis its mark stands on, each next place the card\'s spacing behind the first against that axis; on a diagonal of the ring, where two axes are as near, the first of the compass\'s order', () => {
    const f = bearer();
    rideTo(f, middle(f));
    const m = middle(f);
    const far = clearance(f) + clearance(f);
    const ways: Vec[] = [];
    // Round the middle: the four axes and the four diagonals between them.
    for (const a of COMPASS) {
      for (const b of [{ x: [].length, y: [].length }, { x: -a.y, y: a.x }]) {
        const mark = { x: m.x + (a.x + b.x) * far, y: m.y + (a.y + b.y) * far };
        const way = inAt(f, mark);
        const { out, files } = ask(f, [mark], CAP);
        expect(files, `${mark.x} ${mark.y}`).toHaveLength([mark].length);
        expect({ x: files[0]!.x, y: files[0]!.y }, `${mark.x} ${mark.y}`).toEqual(way);
        expect(files[0]!.places.length).toBeGreaterThan([mark].length);
        files[0]!.places.forEach((p, k) => {
          expect(p.x, `${mark.x} ${mark.y} ${k}`).toBeCloseTo(mark.x - way.x * card(f).gapL * k);
          expect(p.y, `${mark.x} ${mark.y} ${k}`).toBeCloseTo(mark.y - way.y * card(f).gapL * k);
        });
        expect(out).toEqual(files[0]!.places);
        ways.push(way);
      }
    }
    // Each of the four axes is asked: no one of them stands for the others.
    for (const o of COMPASS) expect(ways).toContainEqual(o);
    // A diagonal's two axes: the tie is met, and the later of the compass's order is not taken.
    const tie = { x: m.x - far, y: m.y + far };
    expect((m.x - tie.x) * COMPASS[1]!.x).toBe((m.y - tie.y) * COMPASS[0]!.y);
    expect(ask(f, [tie], CAP).files[0]).toMatchObject(COMPASS[0]!);
  });

  it('a first place at the helpers\' clearance itself heads a file ("at least"), and a mark the knight stands level with, not ahead of, heads none', () => {
    const f = bearer();
    const m = middle(f);
    const clear = clearance(f);
    // The knight in the middle, the mark the clearance from him down the axis that leads in.
    rideTo(f, m);
    const edge = { x: m.x - clear, y: m.y };
    expect(dist(edge, f.state.rider.pos)).toBe(clear);
    const one = ask(f, [edge], [edge].length);
    expect(one.out).toEqual([edge]);
    expect(one.files).toHaveLength([edge].length);
    // The knight west of the middle; a mark level with him on the axis that leads in there, well clear of him to the side.
    const side = clear + clear / [edge, edge].length;
    rideTo(f, { x: m.x - clear - clear, y: m.y });
    const at = f.state.rider.pos;
    const level = { x: at.x, y: at.y + side };
    expect(inAt(f, level)).toEqual(COMPASS[1]);
    expect(dist(level, at)).toBeGreaterThan(clear);
    const none = ask(f, [level], CAP);
    expect(none.out).toBeNull();
    expect(none.files).toEqual([]);
    // The control: the same mark a little farther out, the knight now ahead of it, heads a file.
    const behind = { x: level.x - clear / [edge, edge].length, y: level.y };
    expect(inAt(f, behind)).toEqual(COMPASS[1]);
    expect(ask(f, [behind], CAP).files).toHaveLength([behind].length);
  });

  it('the marks that can head no file take what room the files leave, in the kit\'s order, and no more', () => {
    const f = bearer();
    const m = middle(f);
    rideTo(f, m);
    const clear = clearance(f);
    const most = card(f).most;
    const good = { x: m.x - clear - clear, y: m.y };
    // Two marks nearer the knight than the clearance: neither heads a file.
    const near = [{ x: m.x + clear / [m, m].length, y: m.y }, { x: m.x, y: m.y + clear / [m, m].length }];
    const { out, files } = ask(f, [good, ...near], most + [good].length);
    expect(files).toHaveLength([good].length);
    expect(files[0]!.places).toHaveLength(most);
    // One place of the room is left: the first of the two takes it, the second gets none.
    expect(out).toEqual([...files[0]!.places, near[0]]);
  });

  it('with no ring there is no wall to lead in through: no marks of the signature\'s, no file', () => {
    const marks = kitMarks();
    const f = bearer();
    rideTo(f, middle(f));
    expect(ask(f, marks, CAP).files.length).toBeGreaterThan([].length);
    f.fight.ring = null;
    const { out, files } = ask(f, marks, CAP);
    expect(out).toBeNull();
    expect(files).toEqual([]);
  });

  it('the word is given by the place itself, both of its numbers: on a file down either axis a helper on a place has the word, and one level with the file on no place of it has none', () => {
    const f = bearer();
    const m = middle(f);
    rideTo(f, m);
    const far = clearance(f) + clearance(f);
    for (const a of COMPASS) {
      const mark = { x: m.x + a.x * far, y: m.y + a.y * far };
      const { files } = ask(f, [mark], CAP);
      const file = files[0]!;
      expect(file.places.length).toBeGreaterThan([mark].length);
      const half = card(f).gapL / [mark, mark].length;
      // Between two places of the file, on its own line.
      const between = bodyAt(CAP, { x: mark.x - file.x * half, y: mark.y - file.y * half });
      fileWord(files, between);
      expect(wordOf(between), `${a.x} ${a.y}`).toBeNull();
      expect(file.id).toBeLessThan([].length);
      file.places.forEach((p, k) => {
        const on = bodyAt(CAP + k, p);
        fileWord(files, on);
        expect(wordOf(on), `${a.x} ${a.y} ${k}`).toEqual({ id: Number.MAX_SAFE_INTEGER - CAP, x: file.x, y: file.y });
      });
    }
  });

  it('a place two files hold gives the word of the first of them alone; the second is left unnumbered', () => {
    const at = { x: CAP, y: CAP };
    const files: CalledFile[] = [{ id: -[at].length, ...COMPASS[0]!, places: [at] }, { id: -[at].length, ...COMPASS[1]!, places: [at] }];
    const helper = bodyAt(CAP, at);
    fileWord(files, helper);
    expect(wordOf(helper)).toEqual({ id: Number.MAX_SAFE_INTEGER - CAP, ...COMPASS[0]! });
    expect(files[1]!.id).toBe(-[at].length);
  });
});
