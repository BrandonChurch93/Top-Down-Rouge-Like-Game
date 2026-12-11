// OWED O2012 (the lead's sa66 (3), lent by the screens app builder, Dec 10, 2026, 3:53 PM MT): NO CODE WRITES
// records.longest OR records.lord_best. src/app/save/account.ts holds the form alone (l.110; l.364, `longest` by
// the level's id; l.365, `lord_best` by the land's id), so `menu.land.longest` and `menu.land.best_lord` never
// show. TESTS ALONE: this file changes no file of src, and each clause below is red on the head it was written
// over (46b9d954) for the record or the words that are not there.
//
// THE PLAN'S OWN LINES, what each record is and when it is written:
//  - game-plan/GAME-PLAN-exact-rules.md l.99, G4: "Longest survived keeps the greater of the saved best and this
//    run's wave-clock time; after the first clear the map shows Cleared instead (`LR14`)."
//  - l.101, G5: "Record actual kills, Bestiary, Longest survived, triggered deed progress and completed
//    achievement grants, and already revealed weapons on every terminal route. A revive does not terminally
//    record anything."
//  - l.224, J18: Fall and End the run "Both record the wave time". l.215, J9: "Keep the higher of old and current
//    survival records."
//  - l.105, G7: "On a terminal loss while inside a formed boss or lord ring, store the fight identity, remaining
//    health and maximum health from the last live state or paused checkpoint. ... Update the level's lord record
//    only if the remaining health share is lower than the saved best, or there was no previous lord loss. A tie
//    keeps the previous record. Show that best on the level's map detail; it does not replace Longest survived
//    or Cleared. Nothing is paid for this fight record."
//  - l.231, J25: "The last best loss left a lord with 40% health | Die inside its ring at 22% health; later die
//    at 37% | ... the map's best becomes 22%. Second Defeat shows 37%, but the map record stays 22%."
//  - game-plan/LEAD-RULINGS.md l.40, LR14: "Before the first clear: `Longest survived` with the time."; l.94,
//    LR68: "The level's place on the map keeps the best of these for a lord."
//  - game-plan/GAME-PLAN-text.md l.424, `menu.land.longest`, "Longest survived {clock}", "Left off until a run on
//    that level has ended"; l.428, `menu.land.best_lord`, "Best lord fight", "Best lord health bar with phase
//    marks under it".
//  - game-plan/SCREENS-menus.md l.188: "before first clear, show `Longest survived` only once a record exists";
//    l.487: "The second defeat (seed 30023, 16:48 total) ... Its wave record is `Longest survived 15:00`;
//    `Best lord fight` shows The Horned Warden at 34% remaining in phase II. The lowest remaining health share
//    wins, independent of real-time result clocks."
//
// THREE CLAUSES:
//  (1) a ride that ends writes records.longest for its level; a shorter ride after does not lower it; a longer
//      one raises it. End the run and Fall both write (J18).
//  (2) a fall inside the lord's ring writes the lord's best for its land; a fall with LESS of his health left
//      betters it; a fall with more leaves it. The plan's "best" is the LOWER share (G7, J25, l.487): the other
//      way round from (1).
//  (3) the land's screen shows `menu.land.longest` with the clock of the ride's wave time, and on the lord's
//      level `menu.land.best_lord` beside it, in each reference window.
//
// PICKS, each where the plan says no more:
//  - The plan gives no unit and no form for either stored figure (ticks, seconds, a share, a percent). So (1) and
//    (2) hold the ORDER of the figures alone (written, kept, raised; written, lowered, kept), and (3) ties the
//    figure to the clock the screen shows, by the words' own function and the clock's own (`words`, `clockText`).
//  - The lord's record is read under the land's id, as the form holds it (account.ts l.365); the plan says "the
//    level's lord record" (G7) and a land holds one lord's level. One function here reads it (`lordBest`).
//  - The time is the WAVE clock's (G4; l.487, 15:00 beside 16:48 total): the lord's ride of (3) stands longer than
//    its wave clock ran, and the screen must show the wave's.
// THE OTHER ROUTES (the lot of Dec 10, 5:17 PM MT; exact-rules l.108 to l.115, the table of the routes):
//  - (1) Restart writes the record of the ride it ended (l.114: "G4, G5 and G7 for the previous run only");
//    Save and leave writes none (l.112: "no terminal records or grants"), and the Abandon of the ride it saved
//    writes it (l.115: "G4, G5 and G7 through the last good checkpoint"; SCREENS-menus.md l.483, "Level 4 now
//    reads `Longest survived 04:30`").
//  - (1) The time is the wave clock's: a ride that stood longer in all and ran less of the wave clock (the lord
//    called early: his warning and his fight hold that clock still) does not raise the record (G4; l.487).
//  - (2) End the run inside the lord's ring writes his record as a fall does (G7: "On voluntary loss routes";
//    l.113: "G4, G5 and G7 through the pause"); a fall inside the ring of a boss that is no lord writes the
//    level's Longest survived and no lord's record (G7: "Update the level's lord record").
// NOT HELD here, and why: the best lord BAR (its fill, its phase marks): `menu.land.best_lord` has no blank, and
// no carried file of src/ui/layouts/land_view holds either key, so the bar's drawn form is not in this head; a
// tie (G7): one stored figure cannot tell a tie kept from a tie written; "Cleared" in the place of the time
// after a first clear (G4, LR14); the fight's identity, remaining and maximum health in the receipt (G7); a
// page with no save (its account in memory holds no record of a level).
// No number of the game is typed here: the lengths of the rides and the shares of the lord's health are the
// test's own hands, named below.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, landCode, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { levelId, stepHz } from '../../src/sim/index';
import type { LevelId, Modules } from '../../src/sim/index';
import { clockText } from '../../src/ui/bind';
import { ACTION as ABANDON_GO } from '../../src/ui/binders/abandon_confirm';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, handLimit, pastDeathMoment, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';

/** The reference windows (the table's `note` is a line of words, not a window). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The window of the clauses that read the save alone. */
const ONE_WINDOW = WINDOWS[0]!;

// The lengths of the rides, in whole seconds of the wave clock: the test's own hands, a second apart so that the
// clock's words differ. No measure of the game.
const SHORT_S = 1;
const FIRST_S = SHORT_S + 1;
const LONG_S = FIRST_S + 1;
/** The first place of a level's list of fights. No measure of the game. */
const FIRST_FIGHT = 0;
/** Twice: the middle of a part is one half of it. Arithmetic, no measure of the game. */
const TWICE = 2;

/** The road from Main to the Loadout of the level the map opens on (SCREENS-menus.md l.576, l.569), and the press that rides. */
const TO_LOADOUT: [string, string][] = [['level_select', 'world_map'], ['menu.map.enter', 'land_view'], ['menu.land.start', 'loadout']];
const TO_LAND: [string, string][] = TO_LOADOUT.slice(0, TWICE);
const RIDE_OUT = 'menu.loadout.ride_out';
/** Pause, Leave, End the run, Confirm (exact-rules l.224, J18: "use Leave, End the run, then Confirm"). */
const END_THE_RUN = ['run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
/** Pause, Restart, Confirm (exact-rules l.114: "Restart | ... | G4, G5 and G7 for the previous run only | Fresh ride on the same level"). */
const RESTART = ['run.pause.restart', 'run.pause.restart_btn'];
/** Pause, Leave, Save and leave (exact-rules l.112: "no terminal records or grants"). */
const SAVE_AND_LEAVE = ['run.pause.leave', 'run.pause.leave_save_btn'];

interface Page { saves: Saves; core: Core }

/** A page on a store of its own: the save opened, and the app's core over it. */
async function page(window: string, modules?: () => Modules): Promise<Page> {
  const saves = createSaves({ door: memoryDoor() });
  await saves.open();
  return { saves, core: createCore({ window: windowOf(window), seed: SEED, saves, ...(modules ? { modules } : {}) }) };
}
/** All that was asked of the store is written. */
const settled = (saves: Saves): Promise<unknown> => saves.retry().catch(() => undefined);
/** Every line of words the screen shows. */
const shown = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));

/** Press along a road; each press must lead to the screen named. */
function walk(core: Core, road: [string, string][]): void {
  for (const [control, screen] of road) {
    if (core.act(control) !== 'screen' || core.screen().id !== screen) throw new Error(`the test's own road: ${control} did not lead to ${screen}; the screen is ${JSON.stringify(core.screen())}`);
  }
}
/** From the results of a fall, or from Main: Main. */
function toMain(core: Core): void {
  if (core.screen().id === 'defeat') core.act('run.result.main_menu');
  if (core.screen().id !== 'main_menu') throw new Error(`the test's own road: Main does not stand; the screen is ${JSON.stringify(core.screen())}`);
}
/** From Main, ride the level the map opens on; the level's id. */
async function rideFromMain({ saves, core }: Page): Promise<LevelId> {
  toMain(core);
  walk(core, TO_LOADOUT);
  if (core.act(RIDE_OUT) !== 'screen' || core.state() === null) throw new Error('the test\'s own road: Ride out began no ride');
  await settled(saves);
  return core.state()!.meta.start.level;
}
/** Step the ride until its wave clock has run the seconds asked. */
function rideFor(core: Core, seconds: number): void {
  for (let n = 0; core.state()!.clock.wave < seconds * stepHz(); n++) {
    if (n >= handLimit() || core.state()!.run.end !== null) throw new Error(`the test's own ride: the wave clock never reached ${seconds} s`);
    core.step();
  }
}
/** What the clocks read at the step a ride ended. */
interface Ended { wave: number; tick: number }
/** The rider falls with no revive left; the ride ends; its results open (as `toDefeat` of ./helpers, the clocks read at the end). */
async function fall({ saves, core }: Page): Promise<Ended> {
  const state = core.state()!;
  state.rider.reviveLeft = 0;
  state.rider.hp = 0;
  for (let n = 0; state.run.end === null; n++) {
    if (n >= handLimit()) throw new Error('the test\'s own ride: the fall never ended it');
    core.step();
  }
  const ended = { wave: state.clock.wave, tick: state.clock.tick };
  pastDeathMoment(core);
  await settled(saves);
  return ended;
}
/** Pause, Leave, End the run, Confirm; Main stands after. */
async function endTheRun({ saves, core }: Page): Promise<void> {
  core.act('pause');
  core.step();
  for (const press of END_THE_RUN) { core.act(press); core.step(); }
  await settled(saves);
  toMain(core);
}

/** Pause, Restart, Confirm; the level is ridden anew at once. */
async function restart({ saves, core }: Page): Promise<void> {
  const before = core.state();
  core.act('pause');
  core.step();
  for (const press of RESTART) { core.act(press); core.step(); }
  await settled(saves);
  if (core.state() === null || core.state() === before) throw new Error(`the test's own road: Restart began no ride anew; the screen is ${JSON.stringify(core.screen())}`);
}
/** Pause, Leave, Save and leave; Main stands when the store has the ride. */
async function saveAndLeave({ saves, core }: Page): Promise<void> {
  core.act('pause');
  core.step();
  for (const press of SAVE_AND_LEAVE) { core.act(press); core.step(); }
  for (let n = 0; core.screen().id !== 'main_menu'; n++) {
    if (n >= handLimit()) throw new Error(`the test's own road: Save and leave did not reach Main; the screen is ${JSON.stringify(core.screen())}`);
    await settled(saves);
    core.step();
  }
  if (!saves.canResume()) throw new Error('the test\'s own road: Save and leave kept no ride');
}

/** The record of a level's longest ride, as the save holds it; undefined where none is written. */
const longest = (saves: Saves, level: LevelId): number | undefined => saves.account().records.longest[level];
/** The record of a land's lord, as the save holds it (account.ts l.365: by the land's id); undefined where none is written. */
const lordBest = (saves: Saves, land: string): number | undefined => saves.account().records.lord_best[land];

/** The lord's level of the data: its land's id, its id, its number, the levels before it, and his fight's place in it. */
interface LordLevel { land: string; level: LevelId; number: number; before: number[]; at: number }
function lordLevel(core: Core): LordLevel {
  for (const land of core.data.tables.levels) for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const at = core.data.level(level).fights.findIndex((fight) => fight.row.lord === true);
    const code = landCode(land.number);
    if (at >= 0 && code !== null) return { land: code, level, number: row.level, before: land.levels.map((l) => l.level).filter((n) => n < row.level), at };
  }
  throw new Error('no level of the data holds a lord\'s fight');
}
/**
 * A page whose save has won every level before the lord's, so the map opens on his (the stand-in of the rides
 * before, by the save's own door), shown at Main as a returning profile's.
 */
async function lordPage(window: string): Promise<Page & { lord: LordLevel }> {
  const at = await page(window);
  const lord = lordLevel(at.core);
  await at.saves.changeAccount((draft) => { draft.clears[lord.land] = [...lord.before]; });
  at.core.openScreen('title', 'returning_main');
  walk(at.core, [['menu.title.main_menu', 'main_menu']]);
  return { ...at, lord };
}
/** What a fall in the lord's ring left: the share of his health that stood, and the clocks. */
interface RingFall extends Ended { share: number }
/**
 * One ride of the lord's level from Main to a fall inside his ring. The stand-in of the long ride: the wave
 * clock runs the seconds asked, the fights before his are marked over and he is called (as
 * tests/app/lord-marker-over-mark.test.ts calls him); when his ring is locked his health is set by the test's
 * hand to the share `shareOf` gives for his phases, and the rider falls, or the ride is ended by End the run.
 */
async function fallInRing(at: Page & { lord: LordLevel }, shareOf: (phases: number) => number, how: 'fall' | 'endTheRun' = 'fall'): Promise<RingFall> {
  const { core, lord } = at;
  const level = await rideFromMain(at);
  if (level !== lord.level) throw new Error(`the test's own road: the map opened on ${level}, not on the lord's level ${lord.level}`);
  rideFor(core, SHORT_S);
  const state = core.state()!;
  for (let i = 0; i < lord.at; i++) state.fightsDone.push(i);
  state.due.bossWarning = lord.at;
  const inRing = (): boolean => state.boss !== null && state.boss.stage === 'fight' && state.boss.ring !== null && state.boss.ring.locked;
  for (let n = 0; !inRing(); n++) {
    if (n >= handLimit() || state.run.end !== null) throw new Error('the test\'s own ride: the lord\'s ring never locked');
    core.step();
  }
  const body = state.enemies.find((e) => e.id === state.boss!.enemyId);
  if (body === undefined || state.boss!.phases === undefined) throw new Error('the test\'s own ride: the fight in the ring is no lord\'s');
  body.hp = body.maxHp * shareOf(state.boss!.phases);
  if (how === 'endTheRun') {
    const share = body.hp / body.maxHp;
    if (!inRing()) throw new Error('the test\'s own ride: the ring did not stand at the press of Pause');
    await endTheRun(at);
    return { wave: state.clock.wave, tick: state.clock.tick, share };
  }
  const ended = await fall(at);
  if (!inRing()) throw new Error('the test\'s own ride: the rider did not fall inside the locked ring');
  return { ...ended, share: body.hp / body.maxHp };
}
/** The middle of the lord's first phase: most of his health stands. The test's own hand. */
const MOST_LEFT = (phases: number): number => (TWICE * phases - 1) / (TWICE * phases);
/** The middle of his last phase: little of it stands. The test's own hand. */
const LITTLE_LEFT = (phases: number): number => 1 / (TWICE * phases);

describe('O2012 (1): a ride that ends writes the level\'s Longest survived (exact-rules l.99, G4; l.101, G5; l.224, J18)', () => {
  it('End the run writes it; a shorter ride after does not lower it; a longer one, ended by a fall, raises it', async () => {
    const at = await page(ONE_WINDOW, quietField);
    const { saves, core } = at;
    // The first ride (ruling O2: Title, Ride, the level), its wave clock run FIRST_S seconds, ended by End the run.
    if (core.act('menu.title.ride') !== 'screen' || core.state() === null) throw new Error('the test\'s own road: the Title\'s Ride began no ride');
    await settled(saves);
    const level = core.state()!.meta.start.level;
    rideFor(core, FIRST_S);
    await endTheRun(at);
    const first = longest(saves, level);
    expect(first, `records.longest of ${level} after a ride of ${FIRST_S} s of the wave clock ended by End the run (G5: "on every terminal route")`).toBeTypeOf('number');

    // A shorter ride of the same level, ended the same way: the record stands (G4: "keeps the greater").
    expect(await rideFromMain(at)).toBe(level);
    rideFor(core, SHORT_S);
    await endTheRun(at);
    expect(longest(saves, level), `records.longest of ${level} after a shorter ride of ${SHORT_S} s`).toBe(first);

    // A longer one, ended by a fall (J18: "Both record the wave time"): the record rises.
    expect(await rideFromMain(at)).toBe(level);
    rideFor(core, LONG_S);
    await fall(at);
    expect(longest(saves, level), `records.longest of ${level} after a longer ride of ${LONG_S} s ended by a fall`).toBeGreaterThan(first!);
  }, RIDES_LOOP_MS);
});

describe('O2012 (1), the other routes that end a ride (exact-rules l.108 to l.115, the table of the routes)', () => {
  it('Restart writes it for the ride it ended (l.114: "G4, G5 and G7 for the previous run only")', async () => {
    const at = await page(ONE_WINDOW, quietField);
    const { saves, core } = at;
    if (core.act('menu.title.ride') !== 'screen' || core.state() === null) throw new Error('the test\'s own road: the Title\'s Ride began no ride');
    await settled(saves);
    const level = core.state()!.meta.start.level;
    rideFor(core, FIRST_S);
    await restart(at);
    expect(core.state()!.meta.start.level).toBe(level);
    expect(longest(saves, level), `records.longest of ${level} after a ride of ${FIRST_S} s of the wave clock ended by Restart`).toBeTypeOf('number');
  }, RIDES_LOOP_MS);

  it('Save and leave writes none (l.112); the Abandon of the ride it saved writes it (l.115: "through the last good checkpoint")', async () => {
    const at = await page(ONE_WINDOW, quietField);
    const { saves, core } = at;
    if (core.act('menu.title.ride') !== 'screen' || core.state() === null) throw new Error('the test\'s own road: the Title\'s Ride began no ride');
    await settled(saves);
    const level = core.state()!.meta.start.level;
    rideFor(core, FIRST_S);
    await saveAndLeave(at);
    expect(longest(saves, level), `records.longest of ${level} after Save and leave ("no terminal records or grants")`).toBeUndefined();
    // A new ride over the saved one is asked first (l.103, G6): RIDE OUT opens Abandon-and-ride, and its confirm ends the saved ride.
    walk(core, TO_LOADOUT);
    walk(core, [[RIDE_OUT, 'abandon_confirm']]);
    if (core.act(ABANDON_GO) !== 'screen' || core.state() === null) throw new Error(`the test's own road: Abandon-and-ride began no ride; the screen is ${JSON.stringify(core.screen())}`);
    await settled(saves);
    expect(saves.canResume() && core.state()!.clock.wave >= FIRST_S * stepHz(), 'the ride on hand is the new one, not the one saved').toBe(false);
    expect(longest(saves, level), `records.longest of ${level} after the Abandon of a ride saved at ${FIRST_S} s of the wave clock`).toBeTypeOf('number');
  }, RIDES_LOOP_MS);
});

describe('O2012 (1), the time is the wave clock\'s, not the ride\'s whole (exact-rules l.99, G4; SCREENS-menus.md l.487)', () => {
  it('a ride that stood longer in all, with less of the wave clock run, does not raise it', async () => {
    const at = await lordPage(ONE_WINDOW);
    const { saves, core, lord } = at;
    const level = await rideFromMain(at);
    if (level !== lord.level) throw new Error(`the test's own road: the map opened on ${level}, not on the lord's level ${lord.level}`);
    rideFor(core, LONG_S);
    const first: Ended = { wave: core.state()!.clock.wave, tick: core.state()!.clock.tick };
    await endTheRun(at);
    const kept = longest(saves, level);
    expect(kept, `records.longest of ${level} after End the run`).toBeTypeOf('number');

    // The lord is called early: his warning and his fight hold the wave clock still while the ride goes on.
    const ended = await fallInRing(at, MOST_LEFT);
    expect(ended.wave, 'the test\'s own rides: the second ran less of the wave clock than the first').toBeLessThan(first.wave);
    expect(ended.tick, 'the test\'s own rides: the second stood longer in all than the first').toBeGreaterThan(first.tick);
    expect(longest(saves, level), `records.longest of ${level} after a ride that stood longer in all and ran less of the wave clock`).toBe(kept);
  }, RIDES_LOOP_MS);
});

describe('O2012 (2): a fall inside the lord\'s ring writes the lord\'s best for its land (exact-rules l.105, G7; l.231, J25)', () => {
  it('the first fall writes it; a fall with less of his health left lowers it; a fall with more leaves it', async () => {
    const at = await lordPage(ONE_WINDOW);
    const { saves, lord } = at;
    expect(lordBest(saves, lord.land), 'before any fall in his ring the land holds no lord\'s record').toBeUndefined();

    const most = await fallInRing(at, MOST_LEFT);
    const first = lordBest(saves, lord.land);
    expect(first, `records.lord_best of ${lord.land} after a fall inside the lord's ring of ${lord.level} (G7: "or there was no previous lord loss")`).toBeTypeOf('number');

    // Less of his health left: the record is bettered, and the better is the LOWER share (G7; J25, "the map's best becomes 22%").
    const little = await fallInRing(at, LITTLE_LEFT);
    expect(little.share, 'the test\'s own hands: the second fall left less of his health than the first').toBeLessThan(most.share);
    const second = lordBest(saves, lord.land);
    expect(second, `records.lord_best of ${lord.land} after a fall with less of his health left`).toBeLessThan(first!);

    // More of it left again: the record stands (J25, "the map record stays 22%").
    const again = await fallInRing(at, MOST_LEFT);
    expect(again.share, 'the test\'s own hands: the third fall left more of his health than the second').toBeGreaterThan(little.share);
    expect(lordBest(saves, lord.land), `records.lord_best of ${lord.land} after a fall with more of his health left`).toBe(second);
  }, RIDES_LOOP_MS);
});

describe('O2012 (2), what else the lord\'s record is and is not (exact-rules l.105, G7; l.113)', () => {
  it('End the run inside his ring writes it as a fall does (G7: "On voluntary loss routes"; l.113: "G4, G5 and G7 through the pause")', async () => {
    const at = await lordPage(ONE_WINDOW);
    const { saves, lord } = at;
    await fallInRing(at, MOST_LEFT, 'endTheRun');
    expect(lordBest(saves, lord.land), `records.lord_best of ${lord.land} after End the run inside the lord's ring of ${lord.level}`).toBeTypeOf('number');
  }, RIDES_LOOP_MS);

  it('a fall inside the ring of a boss that is no lord writes the level\'s Longest survived and no lord\'s record (G7: "the level\'s lord record")', async () => {
    const at = await lordPage(ONE_WINDOW);
    const { saves, core, lord } = at;
    const level = await rideFromMain(at);
    rideFor(core, SHORT_S);
    const state = core.state()!;
    // The level's first fight, a boss's: the test asks that the data's row is no lord's.
    const first = FIRST_FIGHT;
    if (lord.at === first || core.data.level(level).fights[first]!.row.lord === true) throw new Error('the test\'s own ride: the level\'s first fight is the lord\'s');
    state.due.bossWarning = first;
    const inRing = (): boolean => state.boss !== null && state.boss.fight === first && state.boss.stage === 'fight' && state.boss.ring !== null && state.boss.ring.locked;
    for (let n = 0; !inRing(); n++) {
      if (n >= handLimit() || state.run.end !== null) throw new Error('the test\'s own ride: the boss\'s ring never locked');
      core.step();
    }
    await fall(at);
    if (!inRing()) throw new Error('the test\'s own ride: the rider did not fall inside the boss\'s ring');
    expect(lordBest(saves, lord.land), `records.lord_best of ${lord.land} after a fall inside a boss's ring`).toBeUndefined();
    expect(longest(saves, level), `records.longest of ${level} after that fall`).toBeTypeOf('number');
  }, RIDES_LOOP_MS);
});

describe.each(WINDOWS)('O2012 (3), %s: the land\'s screen shows both words with the record\'s own figure (GAME-PLAN-text.md l.424, l.428; LEAD-RULINGS.md l.40, LR14; l.94, LR68)', (window) => {
  it('a level ridden and not won shows Longest survived with the clock of its wave time', async () => {
    const at = await page(window, quietField);
    const { saves, core } = at;
    if (core.act('menu.title.ride') !== 'screen' || core.state() === null) throw new Error('the test\'s own road: the Title\'s Ride began no ride');
    await settled(saves);
    rideFor(core, FIRST_S);
    const ended = await fall(at);
    toMain(core);
    walk(core, TO_LAND);
    expect(shown(core), `the land's screen after a ride whose wave clock stood at ${clockText(ended.wave)}`).toContain(words('menu.land.longest', { clock: clockText(ended.wave) }));
  }, RIDES_LOOP_MS);

  it('the lord\'s level after a fall in his ring shows Best lord fight, and Longest survived with the wave clock\'s time, not the ride\'s whole', async () => {
    const at = await lordPage(window);
    const { core, lord } = at;
    // Before any ride of the level: neither line ("Left off until a run on that level has ended"; SCREENS-menus.md l.188).
    walk(core, TO_LAND);
    expect(shown(core), `the land's screen shows the lord's level ${lord.level}`).toContain(words('menu.land.level', { level: lord.number }));
    expect(shown(core)).not.toContain(words('menu.land.best_lord'));
    expect(shown(core).some((line) => line.startsWith(words('menu.land.longest', { clock: '' }))), 'no Longest survived before a ride of the level has ended').toBe(false);
    core.act('back');
    core.act('back');

    const ended = await fallInRing(at, MOST_LEFT);
    // The wave clock stood still through his warning and his fight (SCREENS-menus.md l.487: 15:00 beside 16:48 total).
    expect(clockText(ended.wave), 'the test\'s own ride: the ride stood longer than its wave clock ran').not.toBe(clockText(ended.tick));
    toMain(core);
    walk(core, TO_LAND);
    expect(shown(core), `the land's screen after a fall in the lord's ring of ${lord.level}`).toContain(words('menu.land.best_lord'));
    expect(shown(core), `the land's screen after a ride whose wave clock stood at ${clockText(ended.wave)} of ${clockText(ended.tick)} in all`).toContain(words('menu.land.longest', { clock: clockText(ended.wave) }));
  }, RIDES_LOOP_MS);
});
