// OWED O1360, THE KEPT RIDE, the app's half (the lead's sb11 of Dec 10, 2026, 1:08 AM MT: "the rest of
// O1360, a failing test first, ONE head"): Save and leave, the Resume card and its panel, Resume, Abandon,
// Abandon-and-ride and the discard of a ride this build cannot read, on the road of src/app/core.ts over the
// save (src/app/save). One clause of the plan, one test.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.103 (G6: "Save and leave writes the current paused checkpoint
// and opens Main without banking or ending anything. Resume then shows on Title and Main. If that write fails,
// stay frozen on the Leave screen with the failure banner and a route back to Pause; do not claim the run is
// saved or discard it ... saved Abandon uses gold in the saved checkpoint ... If starting a new Ride would
// replace a valid saved run, present Abandon-and-ride with the same disclosure. Any saved-run discard needs
// that confirmation instead of silently overwriting"); l.112 (Save and leave: "None, and lose none"; "Main
// menu; Resume appears there"); l.115 (Abandon: "Death share only"; "Main menu with receipt, or a fresh ride if
// explicitly confirmed as Abandon-and-ride"); l.125 (H4: "Resume restores the saved wave clock, health, build,
// position, facing, XP and gold; no offline simulation"); l.129 (H6: "starting, resuming ... is disabled
// there"); l.135 (H9); l.141 (I1: "Do not show Resume if no usable run exists"); l.197 (I7: "Explicit Resume
// first presents the saved level and wave clock ...; confirm returns to the correct screen under H3 and H4, and
// Back leaves the checkpoint untouched"); l.229 (J23). game-plan/SCREENS-menus.md l.578, l.579.
//
// The store is the save's own door of memory: what a second save reads from it is what a page loaded again
// would read. No number of the game is typed here: the gold of the ride is the data's own figure of a chest's
// gold, given through the field's own door (as tests/app/kept-prompt.test.ts gives it); the share an Abandon
// keeps is the data's.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor, readSaveRules } from '../../src/app/save/index';
import type { SaveRules, Saves } from '../../src/app/save/index';
import { settingNumbers } from '../../src/data/index';
import { hashState, resumeRide } from '../../src/sim/index';
import type { Modules, RunStart, State } from '../../src/sim/index';
import type { Moves } from '../../src/sound/count';
import { SoundSession } from '../../src/sound/session';
import type { Signal } from '../../src/sound/triggers';
import { shownItem } from '../../src/ui/item-art';
import { ACTION, abandonMoment } from '../../src/ui/binders/abandon_confirm';
import type { AbandonView } from '../../src/ui/binders/abandon_confirm';
import type { SavedRun } from '../../src/ui/binders/fixtures/account';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import type { LoadoutView } from '../../src/ui/binders/loadout';
import { ABANDONED, RESUME_CARD, READ_ONLY } from '../../src/ui/binders/main_menu';
import type { MainView } from '../../src/ui/binders/main_menu';
import { ABANDON, CANCEL, CLOSE, DISCARD, DISCARD_GO, RESUME, UNREADABLE } from '../../src/ui/binders/resume_panel';
import type { ResumeView } from '../../src/ui/binders/resume_panel';
import { OFFERS } from '../../src/ui/binders/save_notices';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';
import { faultyDoor } from './save/kit';
import { browser } from './stand-ins';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const LEAVE = 'run.pause.leave';
const LEAVE_CANCEL = 'run.pause.leave_cancel';
const END = 'run.pause.leave_end_btn';
/** The road from Main to the Loadout of the level the map opens on (tests/app/land-gate.test.ts walks the same). */
const TO_LOADOUT = ['level_select', 'menu.map.enter', 'menu.land.start'];

/** The registry with no foe on the field, whose field credits the gold of a chest once, on the ride's first collecting (tests/app/kept-prompt.test.ts). */
const withGold = (): Modules => {
  const quiet = quietField();
  const [, gold] = settingNumbers('chest_gold');
  return {
    ...quiet,
    field: {
      ...quiet.field,
      collect: (state, ctx) => {
        if (state.gold.collected === 0) ctx.modules.field.addGold(state, ctx, gold!, 'coin');
        quiet.field.collect(state, ctx);
      },
    },
  };
};

interface Page { saves: Saves; core: Core; map: Map<string, string>; door: ReturnType<typeof faultyDoor> }
/** A page on a store: the save opened, and the app's core over it. */
async function page(map: Map<string, string> = new Map(), with_: { rules?: SaveRules; tabs?: ReturnType<ReturnType<typeof browser>['tab']>; sounds?: SoundSession } = {}): Promise<Page> {
  const door = faultyDoor(memoryDoor(map));
  const saves = createSaves({ door, ...(with_.rules === undefined ? {} : { rules: with_.rules }), ...(with_.tabs === undefined ? {} : { tabs: with_.tabs }) });
  await saves.open();
  return { saves, map, door, core: createCore({ window: windowOf('wide'), seed: SEED, saves, modules: withGold, ...(with_.sounds === undefined ? {} : { sounds: with_.sounds }) }) };
}
/** A count of the sound that keeps what it was sent (tests/app/sound-lines.test.ts), and the rides it was told begun. */
class Kept extends SoundSession {
  readonly sent: Signal[] = [];
  readonly begun: RunStart[] = [];
  override signal(signal: Signal): Moves {
    this.sent.push(signal);
    return super.signal(signal);
  }
  override runBegins(start: RunStart): Moves {
    this.begun.push(start);
    return super.runBegins(start);
  }
}
/** The signal of a destructive confirm (game-plan/SOUND.md l.2213, U020), as the app's map names it (src/app/sound-signals.ts). */
const DESTRUCTIVE = 'app.destructiveConfirm';
/** The signal of a plain press (src/app/sound-signals.ts). */
const PRESS = 'app.press';
const confirms = (kept: Kept): number => kept.sent.filter((signal) => signal.trigger === DESTRUCTIVE).length;
/** Everything asked of the store so far has been answered: the save answers its asks in their order. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const shown = (core: Core): string[] => composed(core).controls.map((c) => c.id);
/** Every byte the store holds, when all that was asked of it is written. */
async function bytes(at: Page): Promise<string> {
  await settled(at.saves);
  return JSON.stringify([...at.map.entries()]);
}
/** The ride the save offers, where it offers one that can be taken up. */
function offered(saves: Saves): State {
  const run = saves.run();
  if (run.kind !== 'ready') throw new Error(`No ride is offered that can be taken up: ${run.kind}.`);
  return run.state;
}
/**
 * A ride taken up FROM THE STORE is the store's state as the rules' own door of a take-up lays it (row O158;
 * src/sim/loop/sim.ts `resumeRide`: "FOR WHOM: the app, for a take-up from the store alone."; exact-rules l.125,
 * H4, orders the field laid anew there): the door called here on a copy, with the modules the page rides with;
 * the store's state itself is not handed to it. It is not the store's state to the letter any more: the door
 * lays anew what `named` leaves out. What the plan names as kept is asked beside it, to the letter (`named`).
 */
const takenUp = (kept: State): State => resumeRide(structuredClone(kept), withGold()).state;
/**
 * What a take-up keeps to the letter, each at its own place of the state (game-plan/GAME-PLAN-exact-rules.md
 * l.125, H4: "Resume restores the saved wave clock, health, build, position, facing, XP and gold"; "Preserve
 * depleted revive charges"; J23's spent charge). LEFT OUT, and nothing else of the build: the two bags of
 * the weapons module, which the rules' door of a take-up lays anew: the `own` of each weapon's slot
 * (src/sim/contract/types.ts, `Slot`: "The weapons module's own timers and counters for this slot.") and
 * the build's `own` (the same file, `Build`: "the weapons' own bag that is no slot's"). Measured on Dec 14,
 * 2026: on the quiet field four places of the first weapon's slot (startAt, side, circle, faced); on this
 * file's page one key of the build's bag, shapeIds. The hash asked beside this holds both bags.
 */
const named = (state: State) => ({
  clock: state.clock,
  health: [state.rider.hp, state.rider.maxHp],
  build: {
    weapons: state.build.weapons.map((slot) => ({ item: slot.item, rank: slot.rank, form: slot.form, since: slot.since })),
    relics: state.build.relics, banished: state.build.banished, closed: state.build.closed, mutation: state.build.mutation, derived: state.build.derived,
  },
  position: state.rider.pos,
  facing: state.rider.facing,
  xp: state.xp,
  gold: state.gold,
  revives: state.rider.reviveLeft,
  charges: state.charges,
});
/** What an Abandon keeps of a saved state: the data's death share of its collected gold, rounded down once (SCREENS-menus.md l.579). */
const keptOf = (core: Core, state: State): number => Math.floor(state.gold.collected * core.data.number('gold_kept_on_death'));

/** From the Title of a first launch: a ride with gold collected, under Pause. */
async function paused(at: Page): Promise<State> {
  const { core, saves } = at;
  expect(core.act(RIDE)).toBe('screen');
  core.step();
  expect(core.state()!.gold.collected, 'the ride holds gold').toBeGreaterThan(0);
  expect(core.act('pause')).toBe('input');
  core.step();
  expect(core.screen().id).toBe('pause');
  await settled(saves);
  return structuredClone(core.state()!);
}
/** Pause's Leave, then Save and leave, and the store's answer heard by the next step. */
async function saveAndLeave(at: Page): Promise<void> {
  const { core, saves } = at;
  expect(core.act(LEAVE)).toBe('input');
  core.step();
  expect(core.screen().id).toBe('leave_prompt');
  expect(core.act(SAVE_AND_LEAVE), 'Save and leave takes the press').not.toBe('none');
  await settled(saves);
  core.step();
}
/** A page whose ride was saved and left: Main stands with the card. */
async function left(map: Map<string, string> = new Map(), sounds?: SoundSession): Promise<{ at: Page; state: State }> {
  const at = await page(map, sounds === undefined ? {} : { sounds });
  const state = await paused(at);
  await saveAndLeave(at);
  expect(at.core.screen()).toEqual({ id: 'main_menu', moment: 'saved' });
  return { at, state };
}
/** The Resume panel opened from Main's card. */
function openPanel(core: Core): ResumeView {
  expect(core.act(RESUME_CARD)).toBe('screen');
  expect(core.screen().id).toBe('resume_panel');
  return core.view() as ResumeView;
}

it.each(['resume', 'ride'] as const)('protects the saved ride when %s Abandon loses focus', async road => {
  const { at, state } = await left();
  const { core, saves } = at;
  const before = await bytes(at);
  const gold = saves.account().gold;
  if (road === 'resume') openPanel(core);
  else for (const id of TO_LOADOUT) expect(core.act(id)).toBe('screen');
  const opener = core.screen().id;
  const ask = road === 'resume' ? ABANDON : RIDE_OUT;
  const focus = new Focus();
  const pad = new PadReader();
  const poll = (button: number) => {
    const sample = { connected: true, axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === button })) };
    for (const intent of pad.read(sample, false, false, core.bindings()).intents)
      takeIntent(core, focus, composed(core).controls, intent);
  };
  const arm = () => {
    expect(core.act(ask)).toBe('screen');
    expect(focus.on(core.screen(), composed(core).controls)).toBe(CANCEL);
    poll(PAD.right);
    poll(-1);
    expect(focus.on(core.screen(), composed(core).controls)).toBe(ACTION);
  };
  arm();
  vi.stubGlobal('document', { hidden: false, hasFocus: () => false });
  try {
    core.focusLost();
    poll(PAD.a);
  } finally { vi.unstubAllGlobals(); }
  poll(PAD.a);
  poll(-1);
  expect(core.screen().id).toBe(opener);
  expect(await bytes(at)).toBe(before);
  core.act(ask);
  core.act(CANCEL);
  expect(core.screen().id).toBe(opener);
  expect(await bytes(at)).toBe(before);
  focus.on(core.screen(), composed(core).controls);
  arm();
  poll(PAD.a);
  expect(saves.account().gold).toBe(gold + keptOf(core, state));
  expect(Object.keys(saves.account().receipts)).toHaveLength(1);
  expect(core.state() !== null).toBe(road === 'ride');
});

describe('OWED O1360, G6 l.103, l.112, J23 l.229: Save and leave', () => {
  it('on a ride of the profile Save and leave is live, takes the press, and Main opens with the Resume card; nothing is banked and nothing ended: the wallet as it was, no receipt, the ride in the store as it stood under Pause', async () => {
    const at = await page();
    const state = await paused(at);
    const gold = at.saves.account().gold;
    expect(at.core.act(LEAVE)).toBe('input');
    at.core.step();
    expect(live(at.core), 'Save and leave is live').toContain(SAVE_AND_LEAVE);
    expect(at.core.act(SAVE_AND_LEAVE)).not.toBe('none');
    await settled(at.saves);
    at.core.step();
    expect(at.core.screen()).toEqual({ id: 'main_menu', moment: 'saved' });
    expect(live(at.core), 'the Resume card stands and takes a press').toContain(RESUME_CARD);
    expect(at.core.state(), 'no ride stands on the page').toBeNull();
    expect(at.saves.account().gold).toBe(gold);
    expect(at.saves.account().receipts).toEqual({});
    expect(at.saves.hasRun()).toBe(true);
    const kept = offered(at.saves);
    expect(kept.run.end).toBeNull();
    expect(kept.run.pause).not.toBeNull();
    expect(kept.clock.tick).toBe(state.clock.tick);
    expect(kept.clock.wave).toBe(state.clock.wave);
    expect(kept.gold.collected).toBe(state.gold.collected);
  });

  it('"Resume then shows on ... Main": a page opened again on the store shows the card on Main, with the saved ride\'s level, wave clock and what the abandon would keep', async () => {
    const { at, state } = await left();
    const again = await page(new Map(at.map));
    expect(again.core.screen()).toEqual({ id: 'title', moment: 'returning_main' });
    expect(again.core.act(TO_MAIN)).toBe('screen');
    expect(again.core.screen()).toEqual({ id: 'main_menu', moment: 'saved' });
    expect(live(again.core)).toContain(RESUME_CARD);
    const ride = (again.core.view() as MainView).ride!;
    expect(ride.level).toBe(state.meta.level.level);
    expect(ride.clock).toBe(state.clock.wave);
    expect(ride.kept).toBe(keptOf(again.core, state));
    expect(ride.weapons.map((w) => w.rank)).toEqual(state.build.weapons.map((s) => s.rank));
  });

  it('"If that write fails, stay frozen on the Leave screen ... and a route back to Pause; do not claim the run is saved or discard it": the store refuses, the Leave screen stands, the ride stands, nothing is paid; Cancel returns to Pause', async () => {
    const at = await page();
    await paused(at);
    const gold = at.saves.account().gold;
    expect(at.core.act(LEAVE)).toBe('input');
    at.core.step();
    at.door.failWrites = true;
    expect(at.core.act(SAVE_AND_LEAVE)).not.toBe('none');
    await settled(at.saves);
    for (let step = 0; step < 3; step++) {
      at.core.step();
      expect(at.core.screen().id).toBe('leave_prompt');
    }
    expect(at.core.state()!.run.end).toBeNull();
    expect(at.saves.hasRun()).toBe(true);
    expect(at.saves.account().gold).toBe(gold);
    expect(at.saves.account().receipts).toEqual({});
    expect(at.saves.status()).toBe('cannotSave');
    expect(live(at.core)).toContain(LEAVE_CANCEL);
    expect(at.core.act(LEAVE_CANCEL)).toBe('input');
    at.core.step();
    expect(at.core.screen().id).toBe('pause');
  });

  it('after a write that failed the same press is taken again, and leaves when the store takes the checkpoint', async () => {
    const at = await page();
    await paused(at);
    expect(at.core.act(LEAVE)).toBe('input');
    at.core.step();
    at.door.failWrites = true;
    expect(at.core.act(SAVE_AND_LEAVE)).not.toBe('none');
    await settled(at.saves);
    at.core.step();
    expect(at.core.screen().id).toBe('leave_prompt');
    at.door.failWrites = false;
    expect(at.core.act(SAVE_AND_LEAVE)).not.toBe('none');
    await settled(at.saves);
    at.core.step();
    expect(at.core.screen().id).toBe('main_menu');
    expect(at.saves.status()).toBe('saved');
    expect(at.saves.run().kind).toBe('ready');
  });

  it('"stay frozen": while the store has not answered, the Leave screen stands and takes no press, and the ride is neither left nor ended', async () => {
    const at = await page();
    await paused(at);
    expect(at.core.act(LEAVE)).toBe('input');
    at.core.step();
    expect(at.core.act(SAVE_AND_LEAVE)).not.toBe('none');
    // No turn is given to the store between the press and these steps: its answer has not come.
    for (let step = 0; step < 3; step++) {
      at.core.step();
      expect(at.core.screen().id).toBe('leave_prompt');
      for (const control of [LEAVE_CANCEL, END, SAVE_AND_LEAVE]) expect(at.core.act(control), control).toBe('none');
    }
    expect(at.core.state()!.run.end).toBeNull();
    await settled(at.saves);
    at.core.step();
    expect(at.core.screen().id).toBe('main_menu');
  });

  it('lets Cancel leave a stalled checkpoint behind without a late success navigating away from Pause', async () => {
    const at = await page();
    const state = await paused(at);
    const write = at.door.write;
    let release!: () => void;
    const blocked = new Promise<void>(resolve => { release = resolve; });
    let started!: () => void;
    const writing = new Promise<void>(resolve => { started = resolve; });
    at.door.write = async (key, value) => {
      started();
      await blocked;
      await write(key, value);
    };
    const clock = vi.spyOn(performance, 'now').mockReturnValue(100);
    try {
      at.core.act(LEAVE);
      at.core.step();
      expect(at.core.act(SAVE_AND_LEAVE)).toBe('screen');
      await writing;
      const choices = () => live(at.core).filter(id => [LEAVE_CANCEL, END, SAVE_AND_LEAVE].includes(id));
      expect(choices()).toEqual([]);
      expect(at.core.act(LEAVE_CANCEL)).toBe('none');
      clock.mockReturnValue(5_101);
      expect(choices()).toEqual([LEAVE_CANCEL]);
      at.core.setControllerLost(true);
      expect(at.core.act('back')).toBe('screen');
      expect(at.core.screen().id).toBe('leave_prompt');
      expect(at.core.act(END)).toBe('none');
      expect(at.core.act(SAVE_AND_LEAVE)).toBe('none');
      expect(at.core.act(LEAVE_CANCEL)).toBe('input');
      at.core.step();
      expect(at.core.screen().id).toBe('pause');
      at.core.act(LEAVE);
      at.core.step();
      expect(at.core.ui().leaveWrite).toBe('background');
      expect(choices()).toContain(LEAVE_CANCEL);
      at.core.act(LEAVE_CANCEL);
      at.core.step();
    } finally {
      clock.mockRestore();
      release();
    }
    await settled(at.saves);
    at.core.step();
    expect(at.core.screen().id).toBe('pause');
    expect(at.core.state()!.clock.tick).toBe(state.clock.tick);
    expect(at.saves.account().receipts).toEqual({});
    await saveAndLeave(at);
    expect(at.core.screen().id).toBe('main_menu');
  });

  it('a ride that is not the profile\'s (a page with no save) shows Save and leave dim and takes no press on it, as before', () => {
    const core = createCore({ window: windowOf('wide'), seed: SEED, modules: withGold });
    core.act(RIDE);
    core.step();
    core.act('pause');
    core.step();
    core.act(LEAVE);
    core.step();
    expect(shown(core)).toContain(SAVE_AND_LEAVE);
    expect(live(core)).not.toContain(SAVE_AND_LEAVE);
    expect(core.act(SAVE_AND_LEAVE)).toBe('none');
  });
});

describe('OWED O1360, I1 l.141: "Do not show Resume if no usable run exists"', () => {
  it('a profile whose ride was ended and settled: Main stands with no Resume card, and a press on the card\'s name is none', async () => {
    const at = await page();
    await paused(at);
    for (const id of [LEAVE, END, END]) { expect(at.core.act(id), id).toBe('input'); at.core.step(); }
    expect(at.core.screen().id).toBe('main_menu');
    expect((at.core.view() as MainView).run).toBe(false);
    expect(live(at.core)).not.toContain(RESUME_CARD);
    expect(at.core.act(RESUME_CARD)).toBe('none');
  });
});

describe('OWED O1360, H4 l.125, I7 l.197, J23 l.229: Resume', () => {
  it('I7, "first presents the saved level and wave clock": the card opens the panel, which tells the saved ride\'s land, level, wave clock, weapons and relics with their ranks, and what an Abandon keeps', async () => {
    const { at, state } = await left();
    const view = openPanel(at.core);
    expect(at.core.screen().moment).toBe('panel');
    const run = view.run as SavedRun;
    expect(run.level).toBe(state.meta.level.level);
    expect(run.clock).toBe(state.clock.wave);
    expect(run.atBoss).toBe(false);
    // Each by the item its slot is shown by under Pause (src/ui/item-art.ts, `shownItem`), with its rank.
    expect(run.weapons).toEqual(state.build.weapons.map((s) => ({ id: shownItem(s), rank: s.rank })));
    expect(run.relics).toEqual(state.build.relics.map((s) => ({ id: shownItem(s), rank: s.rank })));
    expect(run.weapons.length).toBeGreaterThan(0);
    expect(run.kept).toBe(keptOf(at.core, state));
    expect(view.wallet).toBe(at.saves.account().gold);
    expect(live(at.core)).toEqual(expect.arrayContaining([RESUME, ABANDON, CLOSE]));
  });

  it('I7, "Back leaves the checkpoint untouched": the panel\'s X returns to Main with the card, and the store holds what it held', async () => {
    const { at } = await left();
    const before = await bytes(at);
    openPanel(at.core);
    expect(at.core.act(CLOSE)).toBe('screen');
    expect(at.core.screen()).toEqual({ id: 'main_menu', moment: 'saved' });
    expect(live(at.core)).toContain(RESUME_CARD);
    expect(await bytes(at)).toBe(before);
  });

  it('H4, J23, "Resume brings back the same collected gold, wave clock and spent charge": RESUME takes the saved state up as the rules\' door of a take-up lays what the store holds, with what H4 names to the letter, on the screen it was saved on; no ride is counted and none is begun', async () => {
    const { at, state } = await left();
    const kept = offered(at.saves);
    const rides = at.saves.rides();
    const started = at.core.store.runsStarted();
    openPanel(at.core);
    expect(at.core.act(RESUME)).toBe('screen');
    const now = at.core.state()!;
    expect(hashState(now)).toBe(hashState(takenUp(kept)));
    expect(named(now)).toEqual(named(kept));
    expect(now.gold.collected).toBe(state.gold.collected);
    expect(now.clock.wave).toBe(state.clock.wave);
    expect(now.charges).toEqual(kept.charges);
    expect(at.core.screen().id).toBe('pause');
    expect(at.saves.rides()).toBe(rides);
    expect(at.core.store.runsStarted()).toBe(started);
    expect(at.saves.account().receipts).toEqual({});
  });

  it('a page opened again takes the ride up as the page that left it does', async () => {
    const { at } = await left();
    const again = await page(new Map(at.map));
    const kept = offered(again.saves);
    expect(again.core.act(TO_MAIN)).toBe('screen');
    openPanel(again.core);
    expect(again.core.act(RESUME)).toBe('screen');
    expect(hashState(again.core.state()!)).toBe(hashState(takenUp(kept)));
    expect(named(again.core.state()!)).toEqual(named(kept));
    expect(again.core.screen().id).toBe('pause');
  });

  it('H2, the ride taken up is the profile\'s again: it rides on, and the checkpoint of its next Pause is the one the store then holds', async () => {
    const { at, state } = await left();
    openPanel(at.core);
    at.core.act(RESUME);
    expect(at.core.act('run.pause.resume')).toBe('input');
    for (let step = 0; step < 4; step++) at.core.step();
    expect(at.core.screen().id).not.toBe('pause');
    expect(at.core.state()!.clock.tick).toBeGreaterThan(state.clock.tick);
    expect(at.core.act('pause')).toBe('input');
    at.core.step();
    await settled(at.saves);
    expect(offered(at.saves).clock.tick).toBe(at.core.state()!.clock.tick);
    expect((await page(new Map(at.map))).saves.run().kind).toBe('ready');
  });

  it('H5, the ride taken up is settled once at its end: End the run pays the death share of its gold into the wallet, one receipt, and no ride is left', async () => {
    const { at, state } = await left();
    const gold = at.saves.account().gold;
    openPanel(at.core);
    at.core.act(RESUME);
    for (const id of [LEAVE, END, END]) { expect(at.core.act(id), id).toBe('input'); at.core.step(); }
    expect(at.core.screen().id).toBe('main_menu');
    expect(Object.values(at.saves.account().receipts)).toHaveLength(1);
    expect(at.saves.account().gold).toBe(gold + keptOf(at.core, state));
    expect(at.saves.hasRun()).toBe(false);
    expect((at.core.view() as MainView).run).toBe(false);
  });

  it('the ride taken up can be saved and left again', async () => {
    const { at } = await left();
    openPanel(at.core);
    at.core.act(RESUME);
    await saveAndLeave(at);
    expect(at.core.screen()).toEqual({ id: 'main_menu', moment: 'saved' });
    expect(at.saves.run().kind).toBe('ready');
    expect(at.saves.account().receipts).toEqual({});
  });
});

describe('OWED O1360, G6 l.103, l.115, SCREENS-menus.md l.579: Abandon', () => {
  it('ABANDON on the panel asks first: the prompt says the death share of the saved checkpoint\'s gold, rounded down once; nothing is paid by the asking', async () => {
    const { at, state } = await left();
    const before = await bytes(at);
    openPanel(at.core);
    expect(at.core.act(ABANDON)).toBe('screen');
    expect(at.core.screen()).toEqual({ id: 'abandon_confirm', moment: abandonMoment('resume') });
    const view = at.core.view() as AbandonView;
    expect(view.road).toBe('resume');
    expect(view.run.kept).toBe(keptOf(at.core, state));
    expect(view.run.kept).toBeGreaterThan(0);
    expect(await bytes(at)).toBe(before);
  });

  it('"Cancel and Back return to that caller and keep the save": CANCEL returns to the panel, and the store holds what it held', async () => {
    const { at } = await left();
    const before = await bytes(at);
    openPanel(at.core);
    at.core.act(ABANDON);
    expect(at.core.act(CANCEL)).toBe('screen');
    expect(at.core.screen().id).toBe('resume_panel');
    expect(at.saves.run().kind).toBe('ready');
    expect(await bytes(at)).toBe(before);
  });

  it('"Confirm from Resume goes to Main with the receipt": the ride is settled once, the wallet takes the share the prompt said and no more, Main shows the receipt and no card, and a page opened again finds no ride and the same wallet', async () => {
    const { at, state } = await left();
    const gold = at.saves.account().gold;
    const kept = keptOf(at.core, state);
    openPanel(at.core);
    at.core.act(ABANDON);
    expect(at.core.act(ACTION)).toBe('screen');
    expect(at.core.screen().id).toBe('main_menu');
    const receipts = Object.values(at.saves.account().receipts);
    expect(receipts).toHaveLength(1);
    expect(receipts[0]!.gold).toBe(kept);
    expect(receipts[0]!.level).toBe(String(state.meta.start.level));
    expect(receipts[0]!.mount_used_id).toBe(state.meta.start.loadout.mount);
    expect(at.saves.account().gold).toBe(gold + kept);
    expect(at.saves.hasRun()).toBe(false);
    const main = at.core.view() as MainView;
    expect(main.run).toBe(false);
    expect(main.receipt).toEqual({ key: ABANDONED, amount: kept });
    expect(live(at.core)).not.toContain(RESUME_CARD);
    // Main has no way back to a screen of the ride abandoned: its way back is the Title.
    expect(at.core.act('back')).toBe('screen');
    expect(at.core.screen().id).toBe('title');
    await settled(at.saves);
    const again = await page(new Map(at.map));
    expect(again.saves.run()).toEqual({ kind: 'none' });
    expect(again.saves.account().gold).toBe(gold + kept);
    expect(Object.values(again.saves.account().receipts)).toHaveLength(1);
  });

  it('SOUND.md l.2213, U020, "menu.abandon.action ABANDON (confirm of the Abandon prompt ...)": the confirm taken tells the destructive confirm once; the asking and a CANCEL tell none', async () => {
    const sounds = new Kept();
    const { at } = await left(new Map(), sounds);
    openPanel(at.core);
    at.core.act(ABANDON);
    at.core.act(CANCEL);
    at.core.act(ABANDON);
    expect(confirms(sounds), 'nothing is confirmed yet').toBe(0);
    const before = sounds.sent.length;
    expect(at.core.act(ACTION)).toBe('screen');
    expect(at.core.screen().id).toBe('main_menu');
    expect(confirms(sounds)).toBe(1);
    expect(sounds.sent.slice(before).map((signal) => signal.trigger), 'the confirm sounds as no plain button').not.toContain(PRESS);
  });

  it('SOUND.md l.2200, U007: a ride taken up is told to the sound as a ride begun, once', async () => {
    const sounds = new Kept();
    const { at, state } = await left(new Map(), sounds);
    const before = sounds.begun.length;
    openPanel(at.core);
    expect(at.core.act(RESUME)).toBe('screen');
    expect(at.core.state()).not.toBeNull();
    expect(sounds.begun.slice(before)).toEqual([state.meta.start]);
  });

  it('what the Abandon pays is what the rules bank for End the run on the same state (l.113, l.115: "Death share only")', async () => {
    const ended = await left();
    openPanel(ended.at.core);
    ended.at.core.act(RESUME);
    for (const id of [LEAVE, END, END]) { ended.at.core.act(id); ended.at.core.step(); }
    const abandoned = await left();
    openPanel(abandoned.at.core);
    abandoned.at.core.act(ABANDON);
    abandoned.at.core.act(ACTION);
    const [byEnd] = Object.values(ended.at.saves.account().receipts);
    const [byAbandon] = Object.values(abandoned.at.saves.account().receipts);
    expect(byAbandon!.gold).toBe(byEnd!.gold);
    expect(byAbandon!.gold).toBeGreaterThan(0);
  });
});

describe('OWED O1360 and O2563, G6 l.103: "If starting a new Ride would replace a valid saved run, present Abandon-and-ride ... instead of silently overwriting"', () => {
  /** Main with a ride saved, walked to the Loadout. */
  async function atLoadout(): Promise<{ at: Page; state: State }> {
    const made = await left();
    for (const id of TO_LOADOUT) expect(made.at.core.act(id), id).toBe('screen');
    expect(made.at.core.screen().id).toBe('loadout');
    return made;
  }

  it('RIDE OUT with a ride saved begins nothing: the prompt of the ride road opens with the saved ride\'s share, and the store holds what it held', async () => {
    const { at, state } = await atLoadout();
    const before = await bytes(at);
    const rides = at.saves.rides();
    expect(at.core.act(RIDE_OUT)).toBe('screen');
    expect(at.core.screen()).toEqual({ id: 'abandon_confirm', moment: abandonMoment('ride') });
    const riders = composed(at.core).items.flatMap((item) =>
      item.kind === 'rect' && item.alpha > 0 && item.piece?.part === 'picture.mount_destrier' ? [item.piece.starter] : []);
    expect(riders).toEqual(['greatsword']);
    const view = at.core.view() as AbandonView;
    expect(view.road).toBe('ride');
    expect(view.run.kept).toBe(keptOf(at.core, state));
    expect(at.core.state()).toBeNull();
    expect(at.saves.rides()).toBe(rides);
    expect(await bytes(at)).toBe(before);
  });

  it('CANCEL returns to the Loadout and keeps the saved ride', async () => {
    const { at } = await atLoadout();
    const before = await bytes(at);
    at.core.act(RIDE_OUT);
    expect(at.core.act(CANCEL)).toBe('screen');
    expect(at.core.screen().id).toBe('loadout');
    expect(at.core.state()).toBeNull();
    expect(await bytes(at)).toBe(before);
  });

  it('"confirm from Ride starts the requested ride": the saved ride is settled once with its share, and the ride asked begins, a new ride of the profile', async () => {
    const { at, state } = await atLoadout();
    const gold = at.saves.account().gold;
    const rides = at.saves.rides();
    const kept = keptOf(at.core, state);
    at.core.act(RIDE_OUT);
    expect(at.core.act(ACTION)).toBe('screen');
    const now = at.core.state()!;
    expect(now, 'a ride stands').not.toBeNull();
    expect(now.run.end).toBeNull();
    expect(now.meta.seed).not.toBe(state.meta.seed);
    expect(now.gold.collected).toBe(0);
    const receipts = Object.values(at.saves.account().receipts);
    expect(receipts).toHaveLength(1);
    expect(receipts[0]!.gold).toBe(kept);
    expect(at.saves.account().gold).toBe(gold + kept);
    expect(at.saves.rides()).toBe(rides + 1);
    expect(at.saves.hasRun()).toBe(true);
    await settled(at.saves);
    const again = await page(new Map(at.map));
    expect(offered(again.saves).meta.seed).toBe(now.meta.seed);
    expect(Object.values(again.saves.account().receipts)).toHaveLength(1);
  });

  it('R119, the land asked at that confirm and refused: nothing is settled and nothing begun; the saved ride and the prompt stand', async () => {
    const { at } = await atLoadout();
    at.core.act(RIDE_OUT);
    const before = await bytes(at);
    const asked: string[] = [];
    at.core.onLandAsk = (level) => { asked.push(level); };
    expect(at.core.act(ACTION)).toBe('screen');
    expect(asked).toHaveLength(1);
    expect(await bytes(at)).toBe(before);
    at.core.landAnswer(false);
    expect(await bytes(at)).toBe(before);
    expect(at.core.act('back')).toBe('screen');
    expect(at.core.screen().id).toBe('abandon_confirm');
    expect(at.saves.run().kind).toBe('ready');
    expect(at.saves.account().receipts).toEqual({});
    expect(at.core.state()).toBeNull();
  });
});

describe('OWED O1360, H9 l.135, SCREENS-menus.md l.578: a saved ride this build cannot read', () => {
  /** A page of a build whose ride version is one under the stored ride's: the ride reads as newer. */
  async function unread(sounds?: SoundSession): Promise<Page> {
    const { at } = await left();
    const rules = readSaveRules();
    const again = await page(new Map(at.map), { rules: { ...rules, runVersion: rules.runVersion - 1 }, ...(sounds === undefined ? {} : { sounds }) });
    expect(again.saves.run().kind).toBe('newer');
    expect(again.core.act(TO_MAIN)).toBe('screen');
    return again;
  }

  /** The Loadout's RIDE OUT over the ride that cannot be read: the panel on its reason. */
  function askedToRide(core: Core): ResumeView {
    for (const id of TO_LOADOUT) expect(core.act(id), id).toBe('screen');
    expect(core.act(RIDE_OUT)).toBe('screen');
    expect(core.screen()).toEqual({ id: 'resume_panel', moment: 'incompatible' });
    return core.view() as ResumeView;
  }

  // SCREENS-menus.md l.578 (LR390 with LR490 (15)) asks the card kept on Main, drawn dark, with its reason and
  // no value of the ride; "it can be pressed ... Opening it shows the panel with `RESUME` dimmed and one reason
  // line under it". BUILT (the keeper's row O2618): Main's files compose the dark card (the second screens'
  // helper's a3f292e8) and the core tells Main the ride by the panel's own word (src/app/core.ts `accountAt`).
  // The card as drawn is held in tests/app/main-dark-card.test.ts (floor reader 3's). Until Dec 11, 2026 this
  // test asked the PICK of the time before the card was composed ("Main tells no ride ... and holds no card to
  // press"); it is turned in the sha of the cure. The PICK stands for every other screen (the tests after this).
  it('H9, "no invented run value": Main is told the ride as one it cannot read and no value of one; its card opens the panel on its reason, and the way back is Main with the card', async () => {
    const at = await unread();
    const before = await bytes(at);
    const main = at.core.view() as MainView;
    expect(main.run).toBe(true);
    expect(main.unread).toBe(true);
    expect(main.ride).toBeUndefined();
    const stood = at.core.screen();
    expect(shown(at.core)).toContain(RESUME_CARD);
    expect(at.core.act(RESUME_CARD)).toBe('screen');
    expect(at.core.screen()).toEqual({ id: 'resume_panel', moment: 'incompatible' });
    expect((at.core.view() as ResumeView).run).toBe(UNREADABLE);
    expect(at.core.act(RESUME)).toBe('none');
    expect(at.core.act(ABANDON)).toBe('none');
    expect(live(at.core)).toContain(DISCARD);
    expect(at.core.act(CLOSE)).toBe('screen');
    expect(at.core.screen()).toEqual(stood);
    expect((at.core.view() as MainView).unread).toBe(true);
    expect(at.saves.run().kind).toBe('newer');
    expect(await bytes(at)).toBe(before);
  });

  it('O2618, "After DISCARD the card is gone": DISCARD RUN confirmed on the panel the card opened leaves Main with no card and no ride told, the wallet and the receipts as they were', async () => {
    const at = await unread();
    const gold = at.saves.account().gold;
    expect(at.core.act(RESUME_CARD)).toBe('screen');
    expect(at.core.act(DISCARD)).toBe('screen');
    expect(at.core.act(DISCARD_GO)).toBe('screen');
    expect(at.core.screen().id).toBe('main_menu');
    const main = at.core.view() as MainView;
    expect(main.run).toBe(false);
    expect(main.unread).toBeUndefined();
    expect(shown(at.core)).not.toContain(RESUME_CARD);
    expect(at.saves.hasRun()).toBe(false);
    expect(at.saves.account().gold).toBe(gold);
    expect(at.saves.account().receipts).toEqual({});
  });

  it('O2618, the PICK that stands: the Loadout is told no ride where the ride cannot be read (its binder reads any ride kept as one that can be abandoned), and holds no word of it', async () => {
    const at = await unread();
    for (const id of TO_LOADOUT) expect(at.core.act(id), id).toBe('screen');
    expect(at.core.screen().id).toBe('loadout');
    expect((at.core.view() as LoadoutView).run, 'the Loadout is told no ride').toBe(false);
    expect(JSON.stringify(at.core.view()), 'and holds no word of the ride that cannot be read').not.toContain(`"${UNREADABLE}"`);
  });

  it('G6, "Any saved-run discard needs that confirmation instead of silently overwriting": RIDE OUT over a ride that cannot be read begins nothing; the panel opens on its reason, RESUME and ABANDON take no press, DISCARD RUN stands, the store holds what it held, and the X returns to the Loadout', async () => {
    const at = await unread();
    const before = await bytes(at);
    const view = askedToRide(at.core);
    expect(view.run).toBe(UNREADABLE);
    expect(at.core.act(RESUME)).toBe('none');
    expect(at.core.act(ABANDON)).toBe('none');
    expect(live(at.core)).toContain(DISCARD);
    expect(at.core.state()).toBeNull();
    expect(at.saves.run().kind).toBe('newer');
    expect(await bytes(at)).toBe(before);
    expect(at.core.act(CLOSE)).toBe('screen');
    expect(at.core.screen().id).toBe('loadout');
    expect(await bytes(at)).toBe(before);
  });

  it('DISCARD RUN asks first, and CANCEL keeps the ride: the store holds what it held', async () => {
    const at = await unread();
    const before = await bytes(at);
    askedToRide(at.core);
    expect(at.core.act(DISCARD)).toBe('screen');
    expect(at.core.screen().moment).toBe('discard_prompt');
    expect(at.core.act(CANCEL)).toBe('screen');
    expect(at.core.screen().moment).toBe('incompatible');
    expect(at.saves.hasRun()).toBe(true);
    expect(await bytes(at)).toBe(before);
  });

  it('"After DISCARD the card is gone and no receipt stands in its place": the ride is gone from the store, the wallet and the receipts as they were; the Loadout stands again, and its RIDE OUT begins the ride asked', async () => {
    const at = await unread();
    const gold = at.saves.account().gold;
    askedToRide(at.core);
    at.core.act(DISCARD);
    expect(at.core.act(DISCARD_GO)).toBe('screen');
    expect(at.core.screen().id).toBe('loadout');
    expect(at.saves.hasRun()).toBe(false);
    expect(at.saves.account().gold).toBe(gold);
    expect(at.saves.account().receipts).toEqual({});
    await settled(at.saves);
    expect((await page(new Map(at.map))).saves.run()).toEqual({ kind: 'none' });
    expect(at.core.act(RIDE_OUT)).toBe('screen');
    expect(at.core.state()).not.toBeNull();
    expect(at.saves.hasRun()).toBe(true);
  });

  it('SOUND.md l.2213, U020, "menu.resume.discard_btn DISCARD": the discard confirmed tells the destructive confirm once; the asking and a CANCEL tell none', async () => {
    const sounds = new Kept();
    const at = await unread(sounds);
    askedToRide(at.core);
    at.core.act(DISCARD);
    at.core.act(CANCEL);
    at.core.act(DISCARD);
    expect(confirms(sounds), 'nothing is confirmed yet').toBe(0);
    const before = sounds.sent.length;
    expect(at.core.act(DISCARD_GO)).toBe('screen');
    expect(at.saves.hasRun()).toBe(false);
    expect(confirms(sounds)).toBe(1);
    expect(sounds.sent.slice(before).map((signal) => signal.trigger), 'the confirm sounds as no plain button').not.toContain(PRESS);
  });
});

describe('OWED O1360, H6 l.129: "starting, resuming ... is disabled there"; "After release or takeover reread storage before offering Resume"', () => {
  /** Two pages of one browser on one store: the first saved its ride and left it; the second reads only. */
  async function two(): Promise<{ a: Page; b: Page }> {
    const map = new Map<string, string>();
    const web = browser();
    const a = await page(map, { tabs: web.tab() });
    await paused(a);
    await saveAndLeave(a);
    expect(a.core.screen()).toEqual({ id: 'main_menu', moment: 'saved' });
    const b = await page(map, { tabs: web.tab() });
    expect(b.saves.status()).toBe('elsewhere');
    expect(b.core.act(TO_MAIN)).toBe('screen');
    return { a, b };
  }

  it('the page that reads only shows the stored ride\'s card on its read-only Main and opens no panel; nothing of the ride can be taken up, abandoned or discarded there', async () => {
    const { b } = await two();
    expect(b.core.screen()).toEqual({ id: 'main_menu', moment: 'second_tab' });
    expect((b.core.view() as MainView).trouble).toBe(READ_ONLY);
    expect(live(b.core)).not.toContain(RESUME_CARD);
    expect(b.core.act(RESUME_CARD)).toBe('none');
    expect(b.core.state()).toBeNull();
    expect(b.saves.run().kind).toBe('ready');
  });

  it('O2618 with H6: on the page that reads only, of a build that cannot read the stored ride, the dark card stands and takes no press; no panel opens and the store holds the ride', async () => {
    const map = new Map<string, string>();
    const web = browser();
    const a = await page(map, { tabs: web.tab() });
    await paused(a);
    await saveAndLeave(a);
    const rules = readSaveRules();
    const b = await page(map, { tabs: web.tab(), rules: { ...rules, runVersion: rules.runVersion - 1 } });
    expect(b.saves.status()).toBe('elsewhere');
    expect(b.saves.run().kind).toBe('newer');
    expect(b.core.act(TO_MAIN)).toBe('screen');
    const main = b.core.view() as MainView;
    expect(main.trouble).toBe(READ_ONLY);
    expect(main.unread).toBe(true);
    expect(shown(b.core), 'the card is kept where it was').toContain(RESUME_CARD);
    expect(live(b.core)).not.toContain(RESUME_CARD);
    expect(b.core.act(RESUME_CARD)).toBe('none');
    expect(b.core.screen().id).toBe('main_menu');
    expect(b.saves.run().kind).toBe('newer');
  });

  it('after its Take over the card is live, and RESUME takes up the ride the store holds', async () => {
    const { a, b } = await two();
    for (const offer of OFFERS.other_tab) expect(b.core.act(offer), offer).toBe('screen');
    await vi.waitFor(() => expect(b.saves.status()).toBe('saved'));
    expect(b.core.screen()).toEqual({ id: 'main_menu', moment: 'saved' });
    expect(live(b.core)).toContain(RESUME_CARD);
    const kept = offered(b.saves);
    openPanel(b.core);
    expect(b.core.act(RESUME)).toBe('screen');
    expect(hashState(b.core.state()!)).toBe(hashState(takenUp(kept)));
    expect(named(b.core.state()!)).toEqual(named(kept));
    // The page that let go reads only: its card takes no press.
    expect(a.saves.status()).toBe('elsewhere');
    a.core.screen();
    expect(a.core.act(RESUME_CARD)).toBe('none');
    expect(a.core.state()).toBeNull();
  });

  it('a page whose claim is taken while its panel stands open takes up nothing and settles nothing: whatever its RESUME and its ABANDON answer, no ride is on hand there, and the store holds the ride, the wallet and the receipts as the page that took over holds them', async () => {
    const { a, b } = await two();
    openPanel(a.core);
    for (const offer of OFFERS.other_tab) expect(b.core.act(offer), offer).toBe('screen');
    await vi.waitFor(() => expect(b.saves.status()).toBe('saved'));
    await vi.waitFor(() => expect(a.saves.status()).toBe('elsewhere'));
    const before = await bytes(b);
    const kept = hashState(offered(b.saves));
    a.core.screen();
    a.core.act(RESUME);
    a.core.step();
    expect(a.core.state(), 'no ride is taken up on the page that reads only').toBeNull();
    a.core.act(ABANDON);
    a.core.act(ACTION);
    a.core.step();
    await settled(a.saves);
    expect(await bytes(b)).toBe(before);
    expect(hashState(offered(b.saves))).toBe(kept);
    expect(Object.keys(b.saves.account().receipts)).toEqual([]);
  });
});

describe('the wallet and the rides of a page with no ride saved are as before', () => {
  it('a fresh profile: the Title\'s RIDE begins the first ride with no prompt between', async () => {
    const at = await page();
    expect(at.core.act(RIDE)).toBe('screen');
    expect(at.core.state()).not.toBeNull();
    expect(at.saves.rides()).toBe(emptyKept().rides + 1);
  });
});
