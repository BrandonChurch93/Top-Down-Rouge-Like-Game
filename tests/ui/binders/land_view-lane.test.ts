// THE LANE'S FIND BADGES, BY THE SCHEDULE (the lead's order of Dec 8, 2026, 4:39 AM MT: "bindLane by the schedule
// (REVEAL_SCHEDULE), red first ... Build against those names from a small table ... beside the schedule, not
// sentences in the binder ... no land draws another lands badge. Land 8 marks none").
// game-plan/GAME-PLAN-exact-rules.md E1 (l.67): each found weapon is lent by one level; "The map marks the
// appropriate dark silhouette with a find hint".
// THE FAULT: the carried files of the Land view lay a find badge on the seals of the first land's two levels
// that lend a weapon, and the binder kept a seal's badge as the file has it: the lane of every other land
// marked those two seals, with the first land's two badges, and never its own level.
// WHAT IS READ: every carried file of the Land view, every level of every land of the data, the rules' own
// reveal schedule (src/sim/cards/pool.ts), the table of the badges (src/ui/binders/g2/find-badges.json). No
// level, land, weapon or badge is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { REVEAL_SCHEDULE } from '../../../src/sim/cards/pool';
import { show } from '../../../src/ui/binders/land_view';
import type { LandView } from '../../../src/ui/binders/land_view';
import { screens } from '../../../src/ui/binders/land_view';
import { levelName } from '../../../src/ui/binders/g2/account';
import table from '../../../src/ui/binders/g2/find-badges.json';
import type { LayoutElement } from '../../../src/ui/layouts';
import { each, kids } from '../../../src/ui/bind';
import { G2_READS_FILES_MS, carried } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
const HALF = ONE + ONE;

type Boxed = LayoutElement & { box: number[] };
const BADGES: Readonly<Record<string, string>> = table.badges;
/** The icons of the table: a badge of a seal that bears one of them is a find badge. */
const FIND = new Set(Object.values(BADGES));
/** The weapon a level lends, by the level's name. */
const LENT = new Map<string, string>(REVEAL_SCHEDULE.map((r) => [r.level, r.weapon]));
const LANDS = levels.map((land) => ({ code: land.code!, all: land.levels.map((l) => l.level) }));
/** The levels of a land that lend a weapon, and the badge of each. */
const marksOf = (code: string, all: readonly number[]): Map<number, string | undefined> =>
  new Map(all.filter((n) => LENT.has(levelName(code, n))).map((n) => [n, BADGES[LENT.get(levelName(code, n))!]]));

const sealsOn = (elements: LayoutElement[]): Map<number, Boxed> =>
  new Map([...each(elements)].flatMap((el) => { const m = /^seal (\d+)$/.exec(el.name); return m === null || !el.box ? [] : [[Number(m[ONE]), el as Boxed] as const]; }));
/** A badge of a seal, by the name the files give one. */
const isBadge = (el: LayoutElement): boolean => /^seal \d+ badge$/.test(el.name);
const isFind = (el: LayoutElement): boolean => isBadge(el) && el.icon !== undefined && FIND.has(el.icon);
/** The find badges of a lane, by seal. */
const findsOn = (elements: LayoutElement[]): Map<number, Boxed[]> => new Map([...sealsOn(elements)].map(([n, seal]) => [n, kids(seal).filter(isFind) as Boxed[]]));
/** The badges of a lane that are no find badge (a lord's), by seal: the icon of each. */
const othersOn = (elements: LayoutElement[]): string => JSON.stringify([...sealsOn(elements)].map(([n, seal]) => [n, kids(seal).filter((k) => isBadge(k) && !isFind(k)).map((k) => k.icon)]));
const sides = (el: Boxed): [number, number] => [el.box[HALF]!, el.box[HALF + ONE]!];
/** Where a piece on a seal stands from the seal's middle: its own corner, in the seal's box, less half the seal's sides. */
const fromMiddle = (seal: Boxed, piece: Boxed): [number, number] => { const [w, h] = sides(seal); return [piece.box[NONE]! - w / HALF, piece.box[ONE]! - h / HALF]; };
const close = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]!) < ONE / (HALF * HALF * HALF * HALF));

/** A lane shown: a file of the Land view under a land's save whose next level to win is `frontier`. */
interface Shown { of: Carried; what: string; code: string; frontier: number; elements: LayoutElement[] }
function* lanes(): Generator<Shown> {
  for (const of of FILES) {
    for (const { code, all } of LANDS) {
      // Every level to win next: each level of the land, and the one past the last (every level won).
      for (const frontier of [...all, all[all.length - ONE]! + ONE]) {
        const view: LandView = { gold: NONE, land: code, level: Math.min(frontier, all[all.length - ONE]!), cleared: all.filter((n) => n < frontier) };
        const elements = structuredClone(of.file.elements);
        show(elements, view);
        yield { of, what: `${of.name}, ${code}, the level to win ${frontier}`, code, frontier, elements };
      }
    }
  }
}

describe('the find badges of the lane, by the reveal schedule', () => {
  it('reads a table that gives every weapon of the schedule one badge and no two the same, files that lay the first land\'s badges and no other, and lands whose levels that lend a weapon are not the first land\'s', () => {
    expect(REVEAL_SCHEDULE.length).toBeGreaterThan(NONE);
    expect(Object.keys(BADGES).sort()).toEqual(REVEAL_SCHEDULE.map((r) => r.weapon).sort());
    expect(FIND.size).toBe(REVEAL_SCHEDULE.length);
    // The files are composed for the first land: their find badges are its schedule's, by the table.
    const first = LANDS[NONE]!;
    const marks = marksOf(first.code, first.all);
    expect(marks.size).toBeGreaterThan(NONE);
    expect(FILES.length).toBeGreaterThan(NONE);
    for (const of of FILES) {
      const finds = findsOn(of.file.elements);
      expect([...finds].length, of.name).toBe(first.all.length);
      for (const [n, on] of finds) expect(on.map((b) => b.icon), `${of.name}, seal ${n}`).toEqual(marks.has(n) ? [marks.get(n)] : []);
    }
    // The fault can be met: a land marks other levels than the first land's, and a land marks none.
    const others = LANDS.slice(ONE).map(({ code, all }) => [...marksOf(code, all).keys()].join());
    expect(others.some((ns) => ns !== [...marks.keys()].join() && ns.length > NONE)).toBe(true);
    expect(others.some((ns) => ns.length === NONE)).toBe(true);
  });

  it('a land\'s lane marks the levels the schedule lends a weapon on and no other, whatever is won; a land that lends none marks none', () => {
    const misses: string[] = [];
    let read = NONE;
    for (const { what, code, elements } of lanes()) {
      read += ONE;
      const all = LANDS.find((l) => l.code === code)!.all;
      const marks = marksOf(code, all);
      for (const [n, on] of findsOn(elements)) {
        if (marks.has(n) && on.length !== ONE) misses.push(`${what}: seal ${n} lends a weapon and bears ${on.length} find badges`);
        if (!marks.has(n) && on.length > NONE) misses.push(`${what}: seal ${n} lends no weapon and bears ${on.map((b) => b.icon).join()}`);
      }
    }
    expect(read).toBeGreaterThan(NONE);
    expect(misses.length, `${misses.length} faults on ${read} lanes; the first: ${misses[NONE]}`).toBe(NONE);
  });

  it('the badge of a seal is its weapon\'s own, by the table: no land draws another land\'s badge', () => {
    const misses: string[] = [];
    const drawn = new Map<string, Set<string>>();
    let read = NONE;
    for (const { what, code, elements } of lanes()) {
      const all = LANDS.find((l) => l.code === code)!.all;
      const marks = marksOf(code, all);
      for (const [n, on] of findsOn(elements)) {
        for (const badge of on) {
          read += ONE;
          drawn.set(code, (drawn.get(code) ?? new Set()).add(badge.icon!));
          if (badge.icon !== marks.get(n)) misses.push(`${what}: seal ${n} bears ${badge.icon}, its weapon's badge is ${marks.get(n)}`);
        }
      }
    }
    expect(read).toBeGreaterThan(NONE);
    expect(misses.length, `${misses.length} of ${read} find badges are not their weapon's; the first: ${misses[NONE]}`).toBe(NONE);
    const shared = [...drawn].flatMap(([code, icons]) => [...drawn].filter(([other, theirs]) => other > code && [...icons].some((i) => theirs.has(i))).map(([other]) => `${code} and ${other}`));
    expect(shared, 'lands that draw one badge').toEqual([]);
    console.log(`land_view-lane: the seals that bear a find badge, by land: ${LANDS.map(({ code, all }) => { const ms = [...marksOf(code, all)]; return `${code} ${ms.length === NONE ? 'none' : ms.map(([n, icon]) => `${n} ${icon}`).join(' and ')}`; }).join('; ')}; ${read} find badges read`);
  });

  it('a find badge stands on its seal as the files lay one: named by its seal, of the file\'s size, as far from its seal\'s middle, the last of the seal\'s pieces; a badge that is no find badge stays as the file has it', () => {
    const misses: string[] = [];
    let read = NONE;
    for (const { of, what, elements } of lanes()) {
      const file = sealsOn(of.file.elements);
      const model = [...file].flatMap(([, seal]) => (kids(seal).filter(isFind) as Boxed[]).map((badge) => ({ seal, badge })))[NONE]!;
      for (const [n, seal] of sealsOn(elements)) {
        const on = kids(seal);
        for (const badge of on.filter(isFind) as Boxed[]) {
          read += ONE;
          if (badge.name !== `seal ${n} badge`) misses.push(`${what}: a badge of seal ${n} is named ${badge.name}`);
          if (!close(sides(badge), sides(model.badge))) misses.push(`${what}: the badge of seal ${n} is ${sides(badge).join(' by ')}, the file's ${sides(model.badge).join(' by ')}`);
          if (!close(fromMiddle(seal, badge), fromMiddle(model.seal, model.badge))) misses.push(`${what}: the badge of seal ${n} stands ${fromMiddle(seal, badge).join()} from its seal's middle, the file's ${fromMiddle(model.seal, model.badge).join()}`);
          if (!isBadge(on[on.length - ONE]!)) misses.push(`${what}: the badge of seal ${n} is not over the seal's other pieces`);
          if (badge.hidden === true) misses.push(`${what}: the badge of seal ${n} is hidden`);
        }
      }
      if (othersOn(elements) !== othersOn(of.file.elements)) misses.push(`${what}: a badge that is no find badge moved from its seal`);
    }
    expect(read).toBeGreaterThan(NONE);
    expect(misses.length, `${misses.length} faults on ${read} find badges; the first: ${misses[NONE]}`).toBe(NONE);
  });

  it('the level panel\'s found weapon row shows the badge of its level\'s weapon on every land', () => {
    const misses: string[] = [];
    let read = NONE;
    for (const of of FILES) {
      const row = [...each(of.file.elements)].find((el) => el.icon !== undefined && FIND.has(el.icon) && !isBadge(el));
      if (row === undefined) continue;
      for (const { code, all } of LANDS) {
        for (const [n, icon] of marksOf(code, all)) {
          // A save that has won nothing of the land: the level is locked where it is not the land's first.
          const elements = structuredClone(of.file.elements);
          show(elements, { gold: NONE, land: code, level: n, cleared: [] });
          const shown = [...each(elements)].find((el) => el.name === row.name)!;
          read += ONE;
          if (shown.hidden === true || shown.icon !== icon) misses.push(`${of.name}, ${code} level ${n}: the row's badge is ${shown.hidden === true ? 'hidden' : shown.icon}, the weapon's is ${icon}`);
        }
      }
    }
    expect(read).toBeGreaterThan(NONE);
    expect(misses.length, `${misses.length} of ${read} rows do not show their weapon's badge; the first: ${misses[NONE]}`).toBe(NONE);
  });
});
