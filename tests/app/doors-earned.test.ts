// OWED O286 with O354's doors, MAIN'S TWO EARNED DOORS (kit/REQUESTS.md R42; the lead's sb12 of Dec 10, 2026,
// 1:40 AM MT: "the rows of the save into the app are yours too"; the screens app builder's brief of 3:31 AM
// MT). Nothing wrote `account.doors` (src/app/settle.ts l.12: "NOT DONE here ... the doors of Main earned"),
// so the Codex and the Stable opened for no player. One clause of the plan, one test.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.145 (I3: "Show Codex locked with the first boss kill
// condition and Stable locked with the first mutation condition until earned"); l.121 (H2: account changes
// commit at once); l.129 (H6: a page that reads only writes nothing); game-plan/GAME-PLAN-systems.md l.580
// ("Codex and Stable show from the start with a lock; they open after the first boss kill and the first
// mutation"); game-plan/SCREENS-menus.md l.576 ("Codex remains a visible lock before the first boss kill;
// Stable before the first mutation"); l.497 (the early menu: "the first ride ended from Pause with End the
// run before any gold was collected, so ... Codex and Stable show locked (no boss kill, no mutation ...). It
// is not Balance seed 21329, which killed its 5:00 boss"); game-plan/BALANCE-build.md l.140 ("Carry one
// matching weapon to show stage 1, take a matching weapon to rank 3 for stage 2").
//
// THE PICK HELD HERE (l.497 against BALANCE-build.md l.140): every ride begins with the stage its starter
// carries, told by the rules at the ride's first step (MEASURED, Dec 10, 2026: the first ride's first step
// tells `mutationStage` of the Greatsword's line at its carried stage); l.497 calls a ride that held it and
// no more "no mutation". So the stages a ride begins with open no door; the first stage a ride GAINS does.
// A boss is any fight of a level's own list (l.497: "its 5:00 boss"), not the lord alone.
//
// The store is the save's own door of memory: what a second save reads from it is what a page loaded again
// would read. No number of the game is typed here: the rank that brings the second stage is the data's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, isDoor, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { proseNumber } from '../../src/data/index';
import { firstRideStart } from '../../src/sim/index';
import type { Modules } from '../../src/sim/index';
import { EARNED, doorKey } from '../../src/ui/binders/main_menu';
import type { Door, MainView } from '../../src/ui/binders/main_menu';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { composed, quietField, SEED, toDefeat, windowOf } from './helpers';
import { browser } from './stand-ins';

/** The two doors as the plan names them (I3), each one of the binder's own and one with a lock line in the data's text. */
const CODEX: Door = 'codex';
const STABLE: Door = 'stable';
/** The presses that end a ride from its Pause: Pause, Leave, End the run, its confirm (tests/app/end-run-main.test.ts). */
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];

/**
 * The registry with no foe on the field, whose field ranks the first weapon carried to the rank of the second
 * stage when the test asks it (`gain.now`), and has the weapons rebuild by their own door: the stage is then
 * the rules' own to reach and to tell (src/sim/weapons/recipes.ts `updateMutation`).
 */
function gaining(gain: { now: boolean }): () => Modules {
  return () => {
    const quiet = quietField();
    return {
      ...quiet,
      field: {
        ...quiet.field,
        collect: (state, ctx) => {
          if (gain.now) {
            gain.now = false;
            state.build.weapons[0]!.rank = proseNumber('mutation_ranked_stage_rank');
            ctx.modules.weapons.rebuild(state, ctx);
          }
          quiet.field.collect(state, ctx);
        },
      },
    };
  };
}

interface Page { saves: Saves; core: Core; map: Map<string, string>; gain: { now: boolean } }
async function page(map: Map<string, string> = new Map(), tabs?: ReturnType<ReturnType<typeof browser>['tab']>): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map), ...(tabs === undefined ? {} : { tabs }) });
  await saves.open();
  const gain = { now: false };
  return { saves, map, gain, core: createCore({ window: windowOf('wide'), seed: SEED, saves, modules: gaining(gain) }) };
}
/** Everything asked of the store so far has been answered: the save answers its asks in their order. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
/** What a page loaded again on the same store reads of the doors. */
async function stored(at: Page): Promise<string[]> {
  await settled(at.saves);
  const again = createSaves({ door: memoryDoor(at.map) });
  await again.open();
  return again.account().doors;
}
/** Step the ride until a fight of the level is over, within the level's own length. */
function toBossKilled(core: Core, fights = 1): void {
  const limit = core.data.level(core.state()!.meta.start.level).lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state() !== null && core.state()!.fightsDone.length < fights && core.state()!.run.end === null && n < limit; n += 1) core.step();
  expect(core.state()!.fightsDone.length, 'the rules told a boss killed').toBeGreaterThanOrEqual(fights);
}
/** The ride ended from its Pause by End the run: Main stands. */
function endToMain(core: Core): MainView {
  for (const id of END) { expect(core.act(id), id).toBe('input'); core.step(); }
  expect(core.screen().id).toBe('main_menu');
  return core.view() as MainView;
}
/** Main's door as composed: it is drawn, and whether it wears the lock. */
function locked(core: Core, door: Door): boolean {
  const at = composed(core).controls.find((c) => c.id === doorKey(door));
  expect(at, `Main draws the door ${door}`).toBeDefined();
  return (core.view() as MainView).doors.includes(door) === false;
}

describe('OWED O286, I3 l.145: the two doors are the binder\'s and the data\'s', () => {
  it('each door the plan names is one of Main\'s earned doors and has its lock line in the data\'s text', () => {
    expect([...EARNED].sort()).toEqual([CODEX, STABLE].sort());
    for (const door of EARNED) expect(isDoor(door), door).toBe(true);
  });
});

describe('OWED O286, I3 l.145, systems l.580: the Codex opens at the first boss kill', () => {
  it('at the step the rules tell a boss killed in a ride of the profile, the account holds the Codex\'s door and the store has it; the ride goes on', async () => {
    const at = await page();
    expect(at.core.act(RIDE)).toBe('screen');
    expect(at.saves.account().doors).toEqual([]);
    toBossKilled(at.core);
    expect(at.saves.account().doors, 'asked in the task of the step that told the kill').toEqual([CODEX]);
    expect(at.core.state()!.run.end, 'nothing is ended by it').toBeNull();
    expect(await stored(at)).toEqual([CODEX]);
  });

  it('Main then shows the Codex open and it opens at a press; the Stable keeps its lock and a press lays its lock tip', async () => {
    const at = await page();
    at.core.act(RIDE);
    toBossKilled(at.core);
    const main = endToMain(at.core);
    expect(main.doors).toEqual([CODEX]);
    expect(locked(at.core, CODEX)).toBe(false);
    expect(locked(at.core, STABLE)).toBe(true);
    expect(at.core.act(doorKey(STABLE))).not.toBe('none');
    expect(at.core.screen().id, 'a locked door opens nothing').toBe('main_menu');
    expect((at.core.view() as MainView).tip).toBe(STABLE);
    expect(at.core.act(doorKey(CODEX))).toBe('screen');
    expect(at.core.screen().id, 'the Codex stands').not.toBe('main_menu');
  });

  it('a ride lost after the kill keeps the door (the save\'s pick: "a ride closed or lost after it keeps the door open")', async () => {
    const at = await page();
    at.core.act(RIDE);
    toBossKilled(at.core);
    toDefeat(at.core);
    expect(at.core.state()!.run.end!.route).toBe('death');
    expect(at.saves.account().doors).toEqual([CODEX]);
    expect(await stored(at)).toEqual([CODEX]);
  });

  it('a page closed with the ride under way keeps the door: a page loaded again on the store shows the Codex open on Main', async () => {
    const at = await page();
    at.core.act(RIDE);
    toBossKilled(at.core);
    await settled(at.saves);
    const again = await page(at.map);
    expect(again.core.act(TO_MAIN)).toBe('screen');
    expect((again.core.view() as MainView).doors).toEqual([CODEX]);
  });

  it('the door is written once: a level ridden to its Clear tells every fight killed, the account names the Codex once and holds the level won', async () => {
    const at = await page();
    at.core.act(RIDE);
    const fights = at.core.data.level(firstRideStart().level).fights.length;
    expect(fights, 'the level holds more than one fight').toBeGreaterThan(1);
    toBossKilled(at.core, fights);
    const limit = at.core.data.level(firstRideStart().level).lengthS * at.core.data.stepHz;
    for (let n = 0; at.core.state()!.run.end === null && n < limit; n += 1) at.core.step();
    expect(at.core.state()!.run.end?.route, 'the last fight killed ends the level').toBe('clear');
    expect(at.saves.account().doors).toEqual([CODEX]);
    expect(Object.values(at.saves.account().clears).flat().length, 'the settlement of the same step stands').toBe(1);
    expect(await stored(at)).toEqual([CODEX]);
  });
});

describe('OWED O286, I3 l.145, systems l.580: the Stable opens at the first mutation', () => {
  it('SCREENS-menus.md l.497: a first ride ended from Pause by End the run earns no door, though it began with its starter\'s stage: Main shows the Codex and the Stable locked', async () => {
    const at = await page();
    at.core.act(RIDE);
    at.core.step();
    expect(Object.keys(at.core.state()!.build.mutation).length, 'the ride began with a stage of its starter').toBeGreaterThan(0);
    const main = endToMain(at.core);
    expect(main.doors).toEqual([]);
    expect(locked(at.core, CODEX)).toBe(true);
    expect(locked(at.core, STABLE)).toBe(true);
    expect(await stored(at)).toEqual([]);
  });

  it('at the step the rules tell a stage gained in a ride of the profile, the account holds the Stable\'s door and the store has it', async () => {
    const at = await page();
    at.core.act(RIDE);
    at.core.step();
    const before = structuredClone(at.core.state()!.build.mutation);
    expect(at.saves.account().doors).toEqual([]);
    at.gain.now = true;
    at.core.step();
    expect(at.core.state()!.build.mutation, 'the rules raised a stage').not.toEqual(before);
    expect(at.saves.account().doors).toEqual([STABLE]);
    expect(await stored(at)).toEqual([STABLE]);
  });

  it('Main then shows the Stable open and it opens at a press', async () => {
    const at = await page();
    at.core.act(RIDE);
    at.core.step();
    at.gain.now = true;
    at.core.step();
    const main = endToMain(at.core);
    expect(main.doors).toEqual([STABLE]);
    expect(locked(at.core, STABLE)).toBe(false);
    expect(locked(at.core, CODEX)).toBe(true);
    expect(at.core.act(doorKey(STABLE))).toBe('screen');
    expect(at.core.screen().id, 'the Stable stands').not.toBe('main_menu');
  });

  it('the first Stable visit paints the earned mutation on the ridden mount once', async () => {
    const at = await page();
    const mount = 'mount_giant_boar';
    await at.saves.changeAccount(d => {
      d.rides = 1;
      d.unlocks.mounts.push(mount);
      d.loadout = { mount, starter: 'longbow' };
      d.unlocks.weapons.push('longbow');
    });
    at.core.openScreen('title', 'returning_main');
    for (const id of [TO_MAIN, 'level_select', 'menu.map.enter', 'menu.land.start', RIDE_OUT]) {
      expect(at.core.act(id), id).not.toBe('none');
    }
    at.core.step();
    expect(at.core.state()!.meta.start.loadout.mount).toBe(mount);
    at.gain.now = true;
    at.core.step();
    const [line, stage] = Object.entries(at.core.state()!.build.mutation)[0]!;
    endToMain(at.core);
    expect(at.core.act(doorKey(STABLE))).toBe('screen');
    const painted = () => composed(at.core).items.some(i => i.kind !== 'text'
      && i.piece?.part === 'picture.' + mount && i.piece.starter === 'longbow'
      && i.piece.stages?.[line.toLowerCase()] === stage);
    expect(painted()).toBe(true);
    at.core.act('back');
    expect(at.core.act(doorKey(STABLE))).toBe('screen');
    expect(composed(at.core).items.some(i => i.kind !== 'text'
      && i.piece?.part === 'picture.' + mount && i.piece.starter === 'longbow' && !i.piece.stages)).toBe(true);
  });

  it('both doors of one ride stand together, each once', async () => {
    const at = await page();
    at.core.act(RIDE);
    at.core.step();
    at.gain.now = true;
    at.core.step();
    toBossKilled(at.core);
    expect([...at.saves.account().doors].sort()).toEqual([CODEX, STABLE].sort());
    expect([...(await stored(at))].sort()).toEqual([CODEX, STABLE].sort());
  });
});

describe('OWED O286: who earns no door', () => {
  it('with no save the account in memory takes the doors: Main shows them open', () => {
    const gain = { now: false };
    const core = createCore({ window: windowOf('wide'), seed: SEED, modules: gaining(gain) });
    core.act(RIDE);
    core.step();
    gain.now = true;
    core.step();
    toBossKilled(core);
    const main = endToMain(core);
    expect([...main.doors].sort()).toEqual([CODEX, STABLE].sort());
  });

  it('a run given from outside (a replay, a capture) is none of the profile: its boss killed and its stage gained write no door', async () => {
    const at = await page();
    at.core.startRun(firstRideStart(), SEED, at.core.capRow());
    at.core.step();
    const before = structuredClone(at.core.state()!.build.mutation);
    at.gain.now = true;
    at.core.step();
    expect(at.core.state()!.build.mutation, 'the rules raised a stage').not.toEqual(before);
    toBossKilled(at.core);
    expect(at.saves.account().doors).toEqual([]);
    expect(await stored(at)).toEqual([]);
  });

  // Until the lead's ruling of Dec 10, 2026, 2:39 PM MT (fault 1b) this clause rode the reading page's ride to
  // a boss killed and asked that no door was written for it. A page that reads only rides no further now
  // (src/app/core.ts `rideHeld`): the clause asks that the ride a tool's door begins there stands paused at
  // its first step, tells no fight, and that no door and no byte is written.
  it('H6 l.129: a page that reads only writes no door: the ride a tool\'s door begins there (no screen begins one) is paused at its first step and tells no fight', async () => {
    const map = new Map<string, string>();
    const web = browser();
    const first = await page(map, web.tab());
    const second = await page(map, web.tab());
    expect(second.saves.status()).toBe('elsewhere');
    await settled(first.saves);
    const before = JSON.stringify([...map.entries()]);
    second.core.rideAt(String(firstRideStart().level));
    second.core.step();
    second.gain.now = true;
    second.core.step();
    const tick = second.core.state()!.clock.tick;
    for (let n = 0; n < second.core.data.stepHz; n += 1) second.core.step();
    expect(second.core.state()!.run.pause, 'the ride stands paused').not.toBeNull();
    expect(second.core.state()!.clock.tick).toBe(tick);
    expect(second.core.state()!.fightsDone).toEqual([]);
    expect(second.saves.account().doors).toEqual([]);
    await settled(second.saves);
    expect(JSON.stringify([...map.entries()]), 'not a byte of the store moved').toBe(before);
  });
});
