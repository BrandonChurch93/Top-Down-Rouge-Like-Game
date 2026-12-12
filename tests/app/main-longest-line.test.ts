// MAIN'S LEVEL SELECT REPEATS THE RECORD OF THE OPEN LEVEL ONCE A RIDE ON IT HAS ENDED: `menu.main.longest`,
// "Longest survived {clock}".
//
// THE PLAN: game-plan/GAME-PLAN-text.md l.346: `menu.main.longest`, `Longest survived {clock}`, "Best time on an
// uncleared level; left off until a run on that level has ended". game-plan/SCREENS-menus.md l.497, of Main:
// "On the first-attempt Resume proof, the Level Select line keeps the land and level with no prior record. In
// the post-Abandon proof it repeats `Longest survived 04:30`."; l.191: "use `Longest survived` until the first
// clear, then a tick and `Cleared`; do not show a best time (LR14). Use the same words wherever the menu repeats
// a stage record". game-plan/GAME-PLAN-exact-rules.md l.101 (G5): "Record actual kills, Bestiary, Longest
// survived ... on every terminal route".
//
// ON MAIN (c8fa7029), MEASURED in the window `wide`: after a first ride of the real field lost on the first
// level, the save holds that level's longest survived (src/app/settle.ts lays it) and Main's Level Select
// reads its title and "Borderland Keep • Level 1" alone. No file of src/ui or src/app names the key.
//
// THE BED is the one of tests/app/deeds-settled.test.ts: a first ride of the real modules from the Title,
// stepped to its first true kill, then lost (tests/app/helpers.ts `toDefeat`) and left by the Defeat's MAIN
// MENU, or ended from Pause by End the run; and a whole first level on a quiet field to its Clear, left by the
// Victory's MAIN MENU.
//
// WHAT IS HELD: that the line is drawn on Main with the clock of the save's own record, after a ride lost and
// after a ride ended; and, as guards that pass on main, that the save holds the record and Main names the
// level, and that after the level's Clear, where Main names the next level, which no ride has ended on, no
// such line is drawn. NOT HELD HERE: where the line stands and how it is laid (the plan calls it the Level
// Select's second line; the moment the planning calls after_abandon is not composed); the route of Abandon
// from Resume, the plan's own proof (the record is laid by the same settlement on every route).
// No number and no name of the game is typed.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { killKind } from '../../src/sim/contract/state';
import { firstRideStart } from '../../src/sim/index';
import type { Modules } from '../../src/sim/index';
import { clockText } from '../../src/ui/bind';
import { RIDE } from '../../src/ui/binders/title';
import { LANDS } from '../../src/ui/binders/world_map';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, handLimit, quietField, SEED, toDefeat, windowOf } from './helpers';

const LONGEST = 'menu.main.longest';
const LAND_LINE = 'menu.main.land_line';
const MAIN = 'main_menu';
const TO_MAIN = 'run.result.main_menu';
/** The presses that end a ride from its Pause: Pause, Leave, End the run, its confirm (tests/app/deeds-settled.test.ts). */
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
const NONE = 0;
const ONE = 1;

/** The first ride's level, by the rules' own start, and its name in the save's records. */
const LEVEL = String(firstRideStart().level);
/** The words of the record with no clock in them: how a line of it begins. */
const HEAD = words(LONGEST, { clock: '' }).trimEnd();

/** What Main showed after a ride, and what the save held beside it. */
interface Seen { screen: string; texts: string[]; longest: number; cleared: boolean; place: { land: number; level: number }; hz: number }

async function ride(window: string, modules: (() => Modules) | undefined, end: (core: Core, saves: Saves) => Promise<void>): Promise<Seen> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, ...(modules === undefined ? {} : { modules }) });
  expect(core.act(RIDE)).toBe('screen');
  const place = { ...core.state()!.meta.level };
  await end(core, saves);
  await saves.retry();
  core.step();
  const land = LANDS.find((l) => l.number === place.land)!;
  return {
    screen: core.screen().id,
    texts: composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : [])),
    longest: saves.account().records.longest[LEVEL] ?? NONE,
    cleared: (saves.account().clears[land.code] ?? []).includes(place.level),
    place,
    hz: core.data.stepHz,
  };
}
/** The ride stepped to its first true kill: a while of the level survived. */
function toFirstKill(core: Core): void {
  let kills = NONE;
  core.onStep = (_state, events) => { for (const event of events) if (event.type === 'enemyKilled' && killKind(event) === 'kill') kills += ONE; };
  for (let n = NONE; kills === NONE && core.state()!.run.end === null && n < handLimit(); n += ONE) core.step();
  expect(kills, 'the rules told a true kill').toBeGreaterThan(NONE);
}
/** Lost, and left by the Defeat's MAIN MENU. */
const lost = async (core: Core, saves: Saves): Promise<void> => {
  toFirstKill(core);
  toDefeat(core);
  await saves.retry();
  expect(core.act(TO_MAIN)).toBe('screen');
};
/** Ended from Pause by End the run. */
const ended = async (core: Core): Promise<void> => {
  toFirstKill(core);
  for (const id of END) { expect(core.act(id), id).toBe('input'); core.step(); }
};
/** Ridden whole on a quiet field to its Clear, and left by the Victory's MAIN MENU. */
const won = async (core: Core, saves: Saves): Promise<void> => {
  const limit = core.data.level(firstRideStart().level).lengthS * core.data.stepHz * 2;
  for (let n = NONE; core.state()!.run.end === null && n < limit; n += ONE) if (!core.step()) break;
  expect(core.state()!.run.end?.route).toBe(CLEAR);
  await saves.retry();
  expect(core.act(TO_MAIN)).toBe('screen');
};

/** The line of the record as Main is to say it: the save's own seconds on the clock's face. */
const lineOf = (seen: Seen): string => words(LONGEST, { clock: clockText(Math.round(seen.longest * seen.hz)) });
/** Main's line of the land and the level a ride stood on. */
const placeLine = (seen: Seen, level = seen.place.level): string => words(LAND_LINE, { land: LANDS.find((l) => l.number === seen.place.land)!.name, level });

describe.each(WINDOWS)('%s: Main\'s Level Select repeats "Longest survived" for the open level once a ride on it has ended (GAME-PLAN-text.md l.346; SCREENS-menus.md l.497)', (window) => {
  let afterLost: Seen | undefined;
  let afterEnded: Seen | undefined;
  let afterWon: Seen | undefined;

  beforeAll(async () => {
    afterLost = await ride(window, undefined, lost);
    afterEnded = await ride(window, undefined, ended);
    afterWon = await ride(window, quietField, won);
  }, RIDES_LOOP_MS);

  it('the bed (a guard): after a ride lost and after a ride ended Main stands, names the level still open, and the save holds its longest survived', () => {
    for (const seen of [afterLost!, afterEnded!]) {
      expect(seen.screen).toBe(MAIN);
      expect(seen.cleared, 'the level is not cleared').toBe(false);
      expect(seen.longest, 'the save holds the record').toBeGreaterThan(NONE);
      expect(seen.texts, 'Main names the level').toContain(placeLine(seen));
    }
  });

  it('after a ride lost: "`Longest survived {clock}`", "left off until a run on that level has ended"', () => {
    expect(afterLost!.texts).toContain(lineOf(afterLost!));
  });

  it('after a ride ended from Pause: the same line, the record of that ride', () => {
    expect(afterEnded!.texts).toContain(lineOf(afterEnded!));
  });

  it('after the level\'s Clear (a guard): Main names the next level, which no ride has ended on, and says no record', () => {
    const seen = afterWon!;
    expect(seen.screen).toBe(MAIN);
    expect(seen.cleared).toBe(true);
    expect(seen.texts, 'Main names the level after it').toContain(placeLine(seen, seen.place.level + ONE));
    expect(seen.texts.filter((text) => text.startsWith(HEAD))).toEqual([]);
  });
});
