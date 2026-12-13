// THE RECORDS OF A LEVEL ON THE LAND'S SCREEN (row O2012, the binder's half; the app builder's lot of Dec 10, 2026,
// 5:18 PM MT; the app's half, the two records written at a ride's end, is floor reader 7's, whose red
// tests/app/records-written.test.ts clause (3) asks both words of the page).
// THE PLAN: game-plan/GAME-PLAN-text.md l.424, `menu.land.longest`, "Best time on an uncleared level; left off
// until a run on that level has ended"; l.428, `menu.land.best_lord`; game-plan/SCREENS-menus.md l.188, LR14:
// "before first clear, show `Longest survived` only once a record exists ... after first clear, a tick and
// `Cleared`"; l.18, LR68: "the best lord bar" of a lord's level.
// THE FAULT (a new player meets it after his first ride that is not won: the land's screen says nothing of how
// long he stood): the Land view's binder reads no record of the account and no carried file holds either word.
// WHAT IS READ: the account as the save keeps it (`records.longest` by the level's id, in seconds, as
// src/app/settle.ts lays it; `records.lord_best` by the land's code, the share of the lord's health left), through the road's own
// `viewOf`; every carried file of the moment `momentOf` gives the view; every land and level of the data.
// No level, land, clock or word is typed here.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { REVEAL_SCHEDULE } from '../../../src/sim/cards/pool';
import { buildData } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { clockText, each, kids, named } from '../../../src/ui/bind';
import { bind, featuredKey, momentOf, screens, viewOf } from '../../../src/ui/binders/land_view';
import type { LandView } from '../../../src/ui/binders/land_view';
import { emptyKept, levelName } from '../../../src/ui/binders/g2/account';
import type { Kept } from '../../../src/ui/binders/g2/account';
import type { LayoutElement } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { words } from '../../../src/ui/words';
import { G2_READS_FILES_MS, boundOf, carried, said, g2Patience } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
const [TOP, TALL] = [ONE, ONE + ONE + ONE];
const ROWS = 'level panel rows';
const LONGEST = 'menu.land.longest';
const BEST = 'menu.land.best_lord';
const LENGTH = 'menu.land.length';
const FIRST_CLEAR = 'menu.land.first_clear';
const HINT = 'menu.land.found_hint';
const BAR = 'best lord fight bar';
const FILL = 'best lord fight bar fill';
const HOLDS = new Set<string>(REVEAL_SCHEDULE.map((r) => r.level));

type Boxed = LayoutElement & { box: number[] };
type Pane = Boxed & { content_h?: number };
const levelOf = (land: string, level: number): LevelData => buildData().level(levelName(land, level) as LevelData['id']);
/** A record of a ride that ended before the level's end: half of its length, in seconds as the save keeps it (src/app/settle.ts). */
const stood = (land: string, level: number): number => levelOf(land, level).lengthS / (ONE + ONE);
/** A share of a lord's health left: a third of it. */
const LEFT = ONE / (ONE + ONE + ONE);

interface Told { longest: boolean; lord: boolean; won: boolean }
/** The account of a save that stands on a level of a land, with the records told, and the view the road makes of it. */
function viewOn(land: string, all: number[], level: number, told: Told): LandView {
  const records = { achievements: {}, ...(told.longest ? { longest: { [levelName(land, level)]: stood(land, level) } } : {}), ...(told.lord ? { lord_best: { [land]: LEFT } } : {}) };
  const account = { ...emptyKept(), clears: { [land]: all.filter((n) => (told.won ? n <= level : n < level)) }, records } as Kept;
  return viewOf(account, { land, level });
}
/** The words a bound file shows, element by element: what is not hidden, and stands under nothing hidden. */
function shown(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (list: LayoutElement[]): void => { for (const el of list) { if (el.hidden === true) continue; out.push(el); walk(kids(el)); } };
  walk(elements);
  return out;
}
const saysKey = (elements: LayoutElement[], key: string): LayoutElement[] => shown(elements).filter((el) => el.text_key === key);
const paneOf = (elements: LayoutElement[]): Pane => named(elements, ROWS) as Pane;
const footOf = (el: Boxed): number => el.box[TOP]! + el.box[TALL]!;
const rowOf = (pane: Pane, key: string): Boxed | undefined => (kids(pane) as Boxed[]).find((k) => k.hidden !== true && k.text_key === key);

interface Laid { what: string; of: Carried; land: string; level: number; told: Told; view: LandView; elements: LayoutElement[] }
const LAID: Laid[] = [];
const CASES: Told[] = [
  { longest: false, lord: false, won: false },
  { longest: true, lord: false, won: false },
  { longest: true, lord: true, won: false },
  { longest: true, lord: true, won: true },
];
const lordLevel = (all: number[]): number => all[all.length - ONE]!;
const of = (pick: (l: Laid) => boolean): Laid[] => LAID.filter(pick);

describe('the records of a level on the land\'s screen (O2012, the binder\'s half)', () => {
  beforeAll(async () => {
    await widths();
    for (const land of levels) {
      const all = land.levels.map((l) => l.level);
      for (const level of all) {
        for (const told of CASES) {
          const view = viewOn(land.code!, all, level, told);
          for (const file of FILES.filter((f) => f.moment === momentOf(view))) {
            LAID.push({ what: `${file.name}, ${land.code} level ${level}, ${JSON.stringify(told)}`, of: file, land: land.code!, level, told, view, elements: boundOf(bind, SCREEN, file, view) });
          }
        }
      }
    }
  }, g2Patience('landRecordsLaid'));

  it('reads every level of every land in four stands, each on every window and Text size of its moment; levels with an event and without, levels that hold a weapon and levels that hold none', () => {
    const whole = new Set(FILES.map((f) => `${f.family} ${f.size}`)).size;
    expect(whole).toBeGreaterThan(ONE);
    for (const land of levels) for (const l of land.levels) for (const told of CASES) {
      expect(of((x) => x.land === land.code && x.level === l.level && x.told === told).length, `${land.code} level ${l.level} ${JSON.stringify(told)}`).toBe(whole);
    }
    const open = of((x) => !x.told.won);
    for (const pick of [(x: Laid) => HOLDS.has(levelName(x.land, x.level)), (x: Laid) => featuredKey(levelOf(x.land, x.level)) !== null]) {
      expect(open.some(pick)).toBe(true);
      expect(open.some((x) => !pick(x))).toBe(true);
    }
  });

  it('a level ridden and not won says Longest survived with the clock of its record, once, under the level\'s length and over the first clear\'s reward', () => {
    const rode = of((x) => x.told.longest && !x.told.won);
    expect(rode.length).toBeGreaterThan(NONE);
    for (const x of rode) {
      const lines = saysKey(x.elements, LONGEST);
      expect(lines.length, x.what).toBe(ONE);
      expect(said(lines[NONE]!), x.what).toBe(words(LONGEST, { clock: clockText(Math.round(stood(x.land, x.level) * stepHz())) }));
      const pane = paneOf(x.elements);
      const [length, longest, reward] = [rowOf(pane, LENGTH), rowOf(pane, LONGEST), rowOf(pane, FIRST_CLEAR)];
      expect(length !== undefined && longest !== undefined && reward !== undefined, x.what).toBe(true);
      expect(longest!.box[TOP]!, x.what).toBeGreaterThanOrEqual(footOf(length!));
      expect(reward!.box[TOP]!, x.what).toBeGreaterThanOrEqual(footOf(longest!));
    }
  });

  it('a level with no ride ended, and a level won, say no Longest survived and no Best lord fight, whatever the save keeps', () => {
    const quiet = of((x) => !x.told.longest || x.told.won);
    expect(quiet.some((x) => x.told.won && x.told.lord)).toBe(true);
    for (const x of quiet) {
      expect(saysKey(x.elements, LONGEST).length, x.what).toBe(NONE);
      expect(saysKey(x.elements, BEST).length, x.what).toBe(NONE);
      expect(shown(x.elements).filter((el) => el.name === BAR).length, x.what).toBe(NONE);
    }
  });

  it('the lord\'s level of a land whose lord the knight fell to says Best lord fight over a bar filled to the share of his health left; no other level of the land does, and no level of a land with no such record', () => {
    const lords = of((x) => x.told.lord && !x.told.won && x.level === lordLevel(levels.find((l) => l.code === x.land)!.levels.map((l) => l.level)));
    expect(lords.length).toBeGreaterThan(NONE);
    for (const x of lords) {
      expect(saysKey(x.elements, BEST).length, x.what).toBe(ONE);
      const bars = shown(x.elements).filter((el) => el.name === BAR);
      expect(bars.length, x.what).toBe(ONE);
      const fill = [...each(bars)].find((el) => el.name === FILL);
      expect(fill?.amount, x.what).toBe(LEFT);
      const pane = paneOf(x.elements);
      const [longest, best, reward] = [rowOf(pane, LONGEST), rowOf(pane, BEST), rowOf(pane, FIRST_CLEAR)];
      expect(best!.box[TOP]!, x.what).toBeGreaterThanOrEqual(footOf(longest!));
      expect((bars[NONE] as Boxed).box[TOP]!, x.what).toBeGreaterThanOrEqual(footOf(best!));
      expect(reward!.box[TOP]!, x.what).toBeGreaterThanOrEqual(footOf(bars[NONE] as Boxed));
    }
    const others = of((x) => !x.told.won && !lords.includes(x));
    expect(others.some((x) => x.told.lord)).toBe(true);
    for (const x of others) {
      expect(saysKey(x.elements, BEST).length, x.what).toBe(NONE);
      expect(shown(x.elements).filter((el) => el.name === BAR).length, x.what).toBe(NONE);
    }
  });

  it('the record takes nothing from the panel: a level that holds a weapon still says its row, a level with an event its event, and the rows end inside what the window scrolls', () => {
    for (const x of of((y) => y.told.longest && !y.told.won)) {
      expect(saysKey(x.elements, HINT).length, x.what).toBe(HOLDS.has(levelName(x.land, x.level)) ? ONE : NONE);
      const event = featuredKey(levelOf(x.land, x.level));
      if (event !== null) expect(saysKey(x.elements, event).length, x.what).toBe(ONE);
      const pane = paneOf(x.elements);
      const end = Math.max(...(kids(pane) as Boxed[]).filter((k) => k.box !== undefined && k.hidden !== true).map(footOf));
      expect(end, x.what).toBeLessThanOrEqual(Math.max(pane.box[TALL]!, pane.content_h ?? NONE));
    }
  });

  it('the view of an account with no record holds none, and a view that was hands on its land and its pick, never its records', () => {
    const land = levels[NONE]!;
    const all = land.levels.map((l) => l.level);
    const first = all[NONE]!;
    const bare = viewOn(land.code!, all, first, CASES[NONE]!);
    const rode = viewOn(land.code!, all, first, CASES[ONE]!);
    expect(bare).not.toEqual(rode);
    // The account's records as they stand now: a view that was, made again of an account with none, shows none.
    expect(viewOf({ ...emptyKept() }, rode)).toEqual(viewOf({ ...emptyKept() }, { land: rode.land, level: rode.level }));
  });
});
