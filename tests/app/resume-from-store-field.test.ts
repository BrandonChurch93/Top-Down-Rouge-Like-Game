// OWED O158, THE FAILING TEST FIRST (the lead's sb90 (1) of Dec 12, 2026: "YOU write
// tests/app/resume-from-store-field.test.ts first, failing, one head"): a take-up of a saved ride FROM THE STORE
// lays the field anew, seen where a player meets it, on the road of src/app/core.ts over the save.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.125 (H4: "For waves, place the saved enemy counts at legal
// screen-edge positions, in stable order ... Respawn them with their matching saved type and current health";
// "Resume restores the saved wave clock, health, build, position, facing, XP and gold; no offline simulation"),
// l.119 (H1: "Do not attempt to save moving attack shots or tell progress for resuming combat."), l.265 ("A call
// or refresh does not erase work, reroll the offer or let a half-resumed strike hit immediately."), l.195 (I6:
// "the run goes on from the pause").
// THE RULING: the lead's of Dec 7, 2026, 3:22 AM MT (READING 1, THE LETTER); the row with its six owners stands
// in work/INTEGRATION.md under "O158, the row for the mapper", and its clause 6 filled under "O158, clause 6
// filled" (the world's tick stands through a take-up).
//
// WHAT THIS FILE HOLDS, and what it leaves. It holds the app's clause and, through the app, the guard of the
// row's clause 1: after a take-up from the store no hazard of an enemy and no weapon's shape under way stands;
// every body keeps its id, its kind and its health; the knight keeps what H1 and H4 name; the same save taken up
// twice gives the same state; and a return from Pause in one sitting is no take-up: there the field stands to
// the letter. It leaves to each owner's own clause WHERE a body is laid (the director's spawn place), what a
// boss's fight is made into, and each weapon's clocks.
//
// The ride is the game's own: every module the real one, a knight who never steers. No number of the game is
// typed here: the ride is stepped until its own state holds what a take-up must lay anew.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { hashState } from '../../src/sim/index';
import type { Enemy, State } from '../../src/sim/index';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME, RIDE as RIDING } from '../../src/ui/binders/resume_panel';
import { screens as LESSONS } from '../../src/ui/binders/teach_captions';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { handLimit, SEED, windowOf } from './helpers';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

/** The controls of Pause and of its Leave screen, as tests/app/resume-road.test.ts names them. */
const PAUSE = 'pause';
const PAUSE_RESUME = 'run.pause.resume';
const LEAVE = 'run.pause.leave';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';

interface Page { saves: Saves; core: Core; map: Map<string, string> }
/** A page on a store: the save opened, and the app's core over it, every module the real one. */
async function page(map: Map<string, string> = new Map()): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, map, core: createCore({ window: windowOf('wide'), seed: SEED, saves }) };
}
/** Everything asked of the store so far has been answered (tests/app/resume-road.test.ts). */
const settled = (saves: Saves): Promise<unknown> => saves.retry();

/** The hazards of the enemies that still stand (a spent one is no strike under way). */
const strikes = (state: State) => state.hazards.filter((h) => h.owner === 'enemies' && h.phase !== 'spent');
/** What H4 keeps of a body: "their matching saved type and current health", and H1's "enemy IDs". */
const kept = (body: Enemy) => ({ id: body.id, body: body.body, role: body.role, hpClass: body.hpClass, form: body.form, owner: body.owner, hp: body.hp, maxHp: body.maxHp });
const bodies = (state: State) => state.enemies.filter((b) => !b.gone).map(kept);
/** What H1 and H4 keep of the knight and the ride: health, build, position, facing, XP, gold, the safety time left, the charges, the clocks. */
const knight = (state: State) => ({
  hp: state.rider.hp, maxHp: state.rider.maxHp, pos: state.rider.pos, facing: state.rider.facing,
  safetyUntil: state.rider.safetyUntil, reviveLeft: state.rider.reviveLeft,
  weapons: state.build.weapons.map((s) => [s.item, s.rank, s.form]), relics: state.build.relics.map((s) => [s.item, s.rank, s.form]),
  xp: [state.xp.current, state.xp.level], gold: state.gold.collected, charges: state.charges,
  tick: state.clock.tick, wave: state.clock.wave,
});
/** The state holds what a take-up must lay anew: a body, a strike of an enemy under way and a weapon's shape under way. */
const underWay = (state: State): boolean => bodies(state).length > 0 && strikes(state).length > 0 && state.shapes.length > 0;

/** The ride the store offers to be taken up (tests/app/resume-road.test.ts, `offered`). */
function offered(saves: Saves): State {
  const run = saves.run();
  if (run.kind !== 'ready') throw new Error(`No ride is offered that can be taken up: ${run.kind}.`);
  return structuredClone(run.state);
}

/** From the Title of a first launch: the ride stepped until its field holds all three, then Pause. Returns the state under Pause. */
async function pausedInTheThick(at: Page): Promise<State> {
  const { core, saves } = at;
  expect(core.act(RIDE)).toBe('screen');
  let steps = 0;
  while (!underWay(core.state()!)) {
    if (core.screen().id !== RIDING && !(LESSONS as readonly string[]).includes(core.screen().id)) throw new Error(`The ride left the field for "${core.screen().id}" after ${steps} steps, before a strike and a shape stood together.`);
    if (steps >= handLimit() || !core.step()) throw new Error(`No strike of an enemy and no weapon's shape stood together in ${steps} steps.`);
    steps += 1;
  }
  expect(core.act(PAUSE)).toBe('input');
  core.step();
  expect(core.screen().id).toBe('pause');
  await settled(saves);
  return structuredClone(core.state()!);
}
/** Pause's Leave, then Save and leave, and the store's answer heard by the next step (tests/app/resume-road.test.ts). */
async function saveAndLeave(at: Page): Promise<void> {
  const { core, saves } = at;
  expect(core.act(LEAVE)).toBe('input');
  core.step();
  expect(core.screen().id).toBe('leave_prompt');
  expect(core.act(SAVE_AND_LEAVE), 'Save and leave takes the press').not.toBe('none');
  await settled(saves);
  core.step();
  expect(core.screen()).toEqual({ id: 'main_menu', moment: 'saved' });
}
/** A page opened again on a copy of the store, its ride taken up by the card, the panel and RESUME. */
async function takenUp(map: Map<string, string>): Promise<State> {
  const again = await page(new Map(map));
  expect(again.core.act(TO_MAIN)).toBe('screen');
  expect(again.core.act(RESUME_CARD)).toBe('screen');
  expect(again.core.screen().id).toBe('resume_panel');
  expect(again.core.act(RESUME)).toBe('screen');
  return again.core.state()!;
}

/** A ride saved and left in the thick of it: the page, and the state its store offers. */
async function savedAndLeft(): Promise<{ at: Page; saved: State }> {
  const at = await page();
  await pausedInTheThick(at);
  await saveAndLeave(at);
  return { at, saved: offered(at.saves) };
}
/** One such ride for every clause below; no clause writes to its page or its store (each takes it up on a copy). */
let once: Promise<{ at: Page; saved: State }> | null = null;
const left = (): Promise<{ at: Page; saved: State }> => (once ??= savedAndLeft());

describe('OWED O158, H4 l.125, H1 l.119, l.265: a take-up from the store lays the field anew', () => {
  it('the witness: the ride saved and left holds bodies, a strike of an enemy under way and a weapon\'s shape under way, in the store itself', async () => {
    const { saved } = await left();
    expect(underWay(saved)).toBe(true);
    expect(saved.run.end).toBeNull();
    expect(saved.run.pause).not.toBeNull();
  });

  it('H1, "Do not attempt to save moving attack shots or tell progress for resuming combat"; l.265, no "half-resumed strike": on the page opened again no hazard of an enemy stands after RESUME', async () => {
    const { at } = await left();
    const now = await takenUp(at.map);
    expect(strikes(now)).toEqual([]);
  });

  it('the row\'s clause 6, "every shape under way is dropped": no weapon\'s shape stands after RESUME', async () => {
    const { at } = await left();
    const now = await takenUp(at.map);
    expect(now.shapes).toEqual([]);
  });

  it('H4, "Respawn them with their matching saved type and current health"; H1, "enemy IDs and health": every body stands after RESUME with its id, its kind and its health, in the order it stood', async () => {
    const { at, saved } = await left();
    const now = await takenUp(at.map);
    expect(bodies(now)).toEqual(bodies(saved));
  });

  it('H4, "Resume restores the saved wave clock, health, build, position, facing, XP and gold": the knight and the clocks stand as saved, on Pause', async () => {
    const { at, saved } = await left();
    const again = await page(new Map(at.map));
    again.core.act(TO_MAIN);
    again.core.act(RESUME_CARD);
    expect(again.core.act(RESUME)).toBe('screen');
    expect(knight(again.core.state()!)).toEqual(knight(saved));
    expect(again.core.screen().id).toBe('pause');
  });

  it('the row\'s clause 1, "the same save taken up twice gives the same state": two pages opened on the same store hold one state, and the page that left takes it up as they do', async () => {
    const { at } = await left();
    const first = await takenUp(at.map);
    const second = await takenUp(at.map);
    expect(hashState(second)).toBe(hashState(first));
    // The page that left, on a ride of its own made the same way: its store holds the same ride.
    const { at: own, saved: again } = await savedAndLeft();
    expect(hashState(again)).toBe(hashState((await left()).saved));
    expect(own.core.act(RESUME_CARD)).toBe('screen');
    expect(own.core.act(RESUME)).toBe('screen');
    expect(hashState(own.core.state()!)).toBe(hashState(first));
  });

  it('I6 l.195, "the run goes on from the pause": a return from Pause in one sitting is no take-up: the strike of the enemy and the weapon\'s shape under way stand on, each by its id', async () => {
    const at = await page();
    const stood = await pausedInTheThick(at);
    expect(underWay(stood)).toBe(true);
    expect(at.core.act(PAUSE_RESUME)).toBe('input');
    at.core.step();
    const on = at.core.state()!;
    expect(on.run.pause).toBeNull();
    expect(at.core.screen().id).not.toBe('pause');
    expect(on.clock.tick).toBeGreaterThan(stood.clock.tick);
    expect(strikes(on).map((h) => h.id)).toEqual(expect.arrayContaining(strikes(stood).map((h) => h.id)));
    expect(on.shapes.map((w) => w.id)).toEqual(expect.arrayContaining(stood.shapes.map((w) => w.id)));
  });
});
