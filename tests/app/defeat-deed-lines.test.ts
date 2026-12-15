// THE DEFEAT SAYS A DEED'S COUNT THAT MOVED ON THE RIDE LOST, AND A LOOK THAT RIDE WON (OWED O1789:
// `run.result.achievement_moved` and `run.result.look_won`, on the Defeat; the Victory's side of the same words
// is held by tests/app/victory-unlock-lines.test.ts).
//
// THE PLAN: game-plan/GAME-PLAN-systems.md l.531: "Each count shows on the achievement's row, on its reward's
// Store or Outfitter tile, and as a line on Results when it moves, so the player always knows how far he is."
// l.527: "Counts move only on committed events ... Kill totals count true kills only". game-plan/
// GAME-PLAN-exact-rules.md l.101 (G5): "Record actual kills, Bestiary, Longest survived, triggered deed progress
// and completed achievement" on every terminal route. game-plan/GAME-PLAN-text.md l.317 to l.318: `Look won:
// {look}`, "Achievement reward granted at settlement"; `{achievement}: {done} of {count}`, "a line on Results
// when a count moves". game-plan/SCREENS-run.md l.861, of the Defeat: the things-won strip stands "directly
// under the title and the header's values, as on Victory, with any `Look won: {look}` line (LR371)"; l.822:
// "`{achievement}: {done} of {count}` lines are detail: all of them, no cap ... a look that an achievement pays
// is a thing won and stands in the strip (LR372)". src/app/deeds.ts says of itself: "NOT BUILT here: the count
// on Results \"on change\" is the Results' own."
//
// ON MAIN (c8fa7029), MEASURED in the window `wide`: a first ride of the real field from the Title, lost after
// its first true kill, settles two deeds' counts (the lifetime kills and the bodies of the Bestiary, each from
// nothing to one) and its Defeat (moment defeat_standard) draws its figures, its gold, its damage row and its
// buttons, and no line of either deed. The same ride on an account whose lifetime kills stand one under their
// target makes that deed whole: its look is the account's and NEW, and the Defeat says no `Look won`.
//
// THE BED is the one of tests/app/deeds-settled.test.ts (`killingRide`): a first ride of the real modules from
// the Title, stepped to its first true kill; here it is lost by tests/app/helpers.ts `toDefeat`, not ended from
// Pause, so the Defeat stands. Which deeds moved, and to what, is READ from the account before and after.
//
// WHAT IS HELD: that each line is drawn, by the plan's own row of the text filled with the catalogue's names;
// and, as guards that pass on main, that the save holds the facts and that a deed whose count did not move has
// no line. NOT HELD HERE: where the lines stand and how they are laid (the second screens' helper's); a count's
// line for the deed made whole (the look's line is asked for it, a PICK OF MINE as in the Victory's file: no
// line of the plan says whether its count is said beside its look; UNDO: none needed, the case asks the look
// alone). A PICK OF MINE: a figure's thousands mark is not held (a line is read with its commas taken out, on
// both sides); UNDO: drop `bare`.
// No number and no name of the game is typed.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { killKind } from '../../src/sim/contract/state';
import { ITEMS, deedTarget } from '../../src/ui/binders/store';
import { RIDE } from '../../src/ui/binders/title';
import { nameOf, words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, handLimit, SEED, toDefeat, windowOf } from './helpers';

const LOOK_WON = 'run.result.look_won';
const MOVED = 'run.result.achievement_moved';
const DEFEAT = 'defeat';
const DEATH = 'death';
/** The deed of the lifetime kills (src/data/tables.json, the achievements' table; src/app/deeds.ts). */
const SLAYER = 'achievement_slayer_of_hosts';
const NONE = 0;
const ONE = 1;

type Counts = Record<string, number>;
/** What a Defeat showed, and what the save held before the ride and beside its Defeat. */
interface Seen { screen: string; route: string | undefined; texts: string[]; before: Counts; counts: Counts; looks: string[]; fresh: string[] }

/** A line without the marks of its thousands. */
const bare = (line: string): string => line.replace(/,/g, '');
/** The look a deed gives, as the Store reads the data (src/app/deeds.ts `thingOf` reads the same). */
const lookOf = (deed: string): string | undefined => ITEMS.find((item) => item.lock.kind === 'deed' && item.lock.deed === deed)?.id;
/** The deeds the account may hold a count of: those of the Store's locks. */
const DEEDS = [...new Set(ITEMS.flatMap((item) => (item.lock.kind === 'deed' ? [item.lock.deed] : [])))];

/** A first ride of the real field from the Title, lost after its first true kill; the Defeat stands, settled. */
async function lostRide(window: string, lay: (saves: Saves) => Promise<void> = async () => {}): Promise<Seen> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  await lay(saves);
  const before = { ...saves.account().records.achievements };
  let kills = NONE;
  core.onStep = (_state, events) => { for (const event of events) if (event.type === 'enemyKilled' && killKind(event) === 'kill') kills += ONE; };
  expect(core.act(RIDE)).toBe('screen');
  for (let n = NONE; kills === NONE && core.state()!.run.end === null && n < handLimit(); n += ONE) core.step();
  expect(kills, 'the rules told a true kill').toBeGreaterThan(NONE);
  toDefeat(core);
  await saves.retry();
  for (let n = NONE; core.screen().id !== DEFEAT && n < handLimit(); n += ONE) core.step();
  return {
    screen: core.screen().id,
    route: core.state()?.run.end?.route,
    texts: [composed(core), ...composed(core).scrolls.flatMap((list) => Array.from({ length: Math.ceil(list.over / list.rect.height) + ONE }, (_, i) => composed(core, { [list.name]: Math.min(list.over, i * list.rect.height) })))].flatMap((seen) => seen.items).flatMap((item) => (item.kind === 'text' ? [item.text] : [])),
    before,
    counts: { ...saves.account().records.achievements },
    looks: [...saves.account().unlocks.cosmetics],
    fresh: [...saves.account().fresh],
  };
}

describe.each(WINDOWS)('%s: the Defeat says a deed\'s count that moved and a look the ride won (GAME-PLAN-systems.md l.531; SCREENS-run.md l.861; OWED O1789)', (window) => {
  let plain: Seen | undefined;
  let near: Seen | undefined;

  beforeAll(async () => {
    plain = await lostRide(window);
    near = await lostRide(window, async (saves) => { await saves.changeAccount((draft) => { draft.records.achievements[SLAYER] = deedTarget(SLAYER)! - ONE; }); });
  }, RIDES_LOOP_MS);

  /** The deeds whose count rose at a settlement and still stand under their target. */
  const under = (seen: Seen): string[] => Object.keys(seen.counts).filter((deed) => seen.counts[deed]! > (seen.before[deed] ?? NONE) && deedTarget(deed) !== null && seen.counts[deed]! < deedTarget(deed)!);

  it('the bed (a guard): both rides end in a Defeat, settled; the first moved a count under its target, the second made a deed whole and its look is the account\'s, NEW', () => {
    for (const seen of [plain!, near!]) { expect(seen.screen).toBe(DEFEAT); expect(seen.route).toBe(DEATH); }
    expect(under(plain!), 'a deed whose count moved under its target').not.toHaveLength(NONE);
    expect(lookOf(SLAYER), 'the deed gives a look').toBeDefined();
    expect(plain!.looks, 'not won by the first ride').not.toContain(lookOf(SLAYER));
    // The ride may kill more than one before it is lost: the count stands at its target or over it.
    expect(near!.counts[SLAYER]).toBeGreaterThanOrEqual(deedTarget(SLAYER)!);
    expect(near!.before[SLAYER]).toBeLessThan(deedTarget(SLAYER)!);
    expect(near!.looks).toContain(lookOf(SLAYER));
    expect(near!.fresh).toContain(lookOf(SLAYER));
  });

  it('"`{achievement}: {done} of {count}`", "a line on Results when it moves": each deed whose count moved on the ride lost', () => {
    const deeds = under(plain!);
    expect(deeds).not.toHaveLength(NONE);
    for (const deed of deeds) expect(plain!.texts.map(bare), deed).toContain(bare(words(MOVED, { achievement: nameOf(deed), done: plain!.counts[deed]!, count: deedTarget(deed)! })));
  });

  it('"with any `Look won: {look}` line": the look of the deed the ride lost made whole', () => {
    expect(near!.texts).toContain(words(LOOK_WON, { look: nameOf(lookOf(SLAYER)!) }));
  });

  it('a deed whose count did not move has no line, and no look is said where none was won (a guard)', () => {
    const still = DEEDS.filter((deed) => (plain!.counts[deed] ?? NONE) === (plain!.before[deed] ?? NONE));
    expect(still, 'a deed of the Store that this ride did not move').not.toHaveLength(NONE);
    for (const deed of still) expect(plain!.texts.filter((text) => text.startsWith(nameOf(deed))), deed).toEqual([]);
    for (const deed of DEEDS) if (lookOf(deed) !== undefined) expect(plain!.texts, deed).not.toContain(words(LOOK_WON, { look: nameOf(lookOf(deed)!) }));
  });
});
