// R119 (the lead's ruling of Dec 4, 2026, 2:58 PM MT): NO RIDE BEGINS ON STAND-INS OF A PACK THAT EXISTS.
// "(a) At the press that starts a level, every pack that level draws from (the common pack and the land's)
// must stand. A pack that does not stand is asked once more by the door, with no word. If it still does not
// stand the level does not start and nothing of a ride is written. (b) Then your plate of the kit's own parts
// stands over the screen before, with the working words THE LAND DID NOT LOAD / The game could not load this
// land's pictures. / TRY AGAIN, and Back to the Title by the back input. TRY AGAIN asks the door again, as
// often as pressed."
// The second ruling (6:16 PM MT): "1. THE PLATE BECOMES A VIEW OF ITS OWN ... BACK leads where it leads today,
// to the screen the press came from. ... 4. THE RULE BEHIND THE SECOND SENTENCE, yours to prove: a refusal loses
// nothing. At every door from which the view can open, by your own list of them, the stored save and a saved
// run are the same after the refusal as before the press, byte for byte, and after BACK the screen stands as
// it stood. One test a door. ... 5. FOCUS: when the view opens, TRY AGAIN holds the focus".
// Here: the core's side. The page asks the door (src/app/world.ts, tests/app/world-ask.test.ts) and answers
// the core; a core no page asks for (Node, a tool) rides at once, as before.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { GAME_QUERY, parseGameAsk } from '../../src/app/mode';
import type { Mode } from '../../src/app/mode';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { firstRideStart, stepHz } from '../../src/sim/index';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { ACTION as ABANDON_GO, CANCEL as ABANDON_CANCEL } from '../../src/ui/binders/abandon_confirm';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { BACK_LEADS, LAND_REFUSED, TRY_AGAIN } from '../../src/ui/land-refused';
import { words } from '../../src/ui/words';
import showcase from '../../config/showcase.json';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, SEED, WINDOW_NAMES, windowOf, toDefeat } from './helpers';

const RIDE = 'menu.title.ride';
/** A core whose page asks the door: the levels asked for are kept, and the test answers. */
function gated(core: Core = makeCore()): { core: Core; asked: string[] } {
  const asked: string[] = [];
  core.onLandAsk = (level) => { asked.push(level); };
  return { core, asked };
}
const FIRST = (core: Core): string => firstRideStart(core.data).level;

describe('R119: the press that starts a level waits for the land', () => {
  it('a core no page asks for rides at once, as before', () => {
    const core = makeCore();
    expect(core.act(RIDE)).toBe('screen');
    expect(core.state()).not.toBeNull();
    expect(core.asking()).toBe(false);
  }, RIDES_LOOP_MS);

  it('the press asks the page for the level and starts nothing: no run, no count, no press taken while it is asked', () => {
    const { core, asked } = gated();
    const before = core.screen();
    const runs = core.store.runsStarted();
    expect(core.act(RIDE)).toBe('screen');
    expect(asked).toEqual([FIRST(core)]);
    expect(core.asking()).toBe(true);
    expect(core.state()).toBeNull();
    expect(core.store.runsStarted()).toBe(runs);
    // The screen before stays, and nothing of it takes a press: no second asking, no step. (The way back out of
    // the wait is the ruling of Dec 6, 2026, 7:23 AM MT: tests/app/wait-back.test.ts.)
    expect(core.screen()).toEqual(before);
    expect(core.act(RIDE)).toBe('none');
    expect(asked).toHaveLength(1);
    expect(core.frame(1 / stepHz())).toBe(0);
  }, RIDES_LOOP_MS);

  it('the land stands: the ride begins as the press alone began it, the same seed and start', () => {
    const { core, asked } = gated();
    core.act(RIDE);
    core.landAnswer(true);
    expect(core.asking()).toBe(false);
    expect(core.refused()).toBeNull();
    const plain = makeCore();
    plain.act(RIDE);
    expect(core.state()!.meta).toEqual(plain.state()!.meta);
    expect(core.screen()).toEqual(plain.screen());
    expect(asked).toHaveLength(1);
  }, RIDES_LOOP_MS);

  it('the land does not stand: the plate, no run, no tick; TRY AGAIN asks again as often as pressed', () => {
    const { core, asked } = gated();
    const runs = core.store.runsStarted();
    core.act(RIDE);
    core.landAnswer(false);
    expect(core.asking()).toBe(false);
    expect(core.refused()).toBe(FIRST(core));
    expect(core.screen().id).toBe(LAND_REFUSED);
    expect(core.state()).toBeNull();
    expect(core.frame(1 / stepHz())).toBe(0);
    expect(core.step()).toBe(false);
    expect(core.store.runsStarted()).toBe(runs);
    expect(core.store.hasSave()).toBe(false);
    // A control of the screen before is no control of the plate.
    expect(core.act(RIDE)).toBe('none');
    for (const n of [2, 3]) {
      expect(core.act(TRY_AGAIN)).toBe('screen');
      expect(asked).toHaveLength(n);
      expect(asked[n - 1]).toBe(FIRST(core));
      // While it is asked the plate stays and takes no press but the way back (tests/app/wait-back.test.ts).
      expect(core.screen().id).toBe(LAND_REFUSED);
      expect(core.act(TRY_AGAIN)).toBe('none');
      core.landAnswer(false);
      expect(core.screen().id).toBe(LAND_REFUSED);
    }
    expect(core.state()).toBeNull();
    expect(core.store.runsStarted()).toBe(runs);
  }, RIDES_LOOP_MS);

  it('TRY AGAIN and the land stands: the ride that was pressed begins', () => {
    const { core } = gated();
    core.act(RIDE);
    core.landAnswer(false);
    core.act(TRY_AGAIN);
    core.landAnswer(true);
    expect(core.refused()).toBeNull();
    const plain = makeCore();
    plain.act(RIDE);
    expect(core.state()!.meta).toEqual(plain.state()!.meta);
    expect(core.screen()).toEqual(plain.screen());
  }, RIDES_LOOP_MS);

  it('the back input on the plate: the Title, as a fresh launch shows it, and a Ride pressed there is asked anew', () => {
    const { core, asked } = gated();
    const title = core.screen();
    core.act(RIDE);
    core.landAnswer(false);
    expect(core.act(BACK)).toBe('screen');
    expect(core.refused()).toBeNull();
    expect(core.screen()).toEqual(title);
    expect(composed(core).controls.some((c) => c.id === RIDE && c.enabled)).toBe(true);
    expect(core.act(RIDE)).toBe('screen');
    expect(asked).toHaveLength(2);
  }, RIDES_LOOP_MS);

  it('an answer no one asked for is nothing', () => {
    const { core } = gated();
    core.landAnswer(true);
    expect(core.state()).toBeNull();
    core.landAnswer(false);
    expect(core.refused()).toBeNull();
    expect(core.screen().id).toBe('title');
  }, RIDES_LOOP_MS);

  it('a tool\'s door is no press: rideAt rides at once on a page that asks', () => {
    const { core, asked } = gated();
    core.rideAt(FIRST(core));
    expect(core.state()).not.toBeNull();
    expect(asked).toEqual([]);
  }, RIDES_LOOP_MS);
});

describe('R119: nothing of a ride is written', () => {
  /** A page on a store: the save opened, and the app's core over it. */
  async function page(): Promise<{ saves: Saves; core: Core; map: Map<string, string> }> {
    const map = new Map<string, string>();
    const saves = createSaves({ door: memoryDoor(map) });
    await saves.open();
    return { saves, map, core: createCore({ window: windowOf('wide'), seed: SEED, saves }) };
  }

  it('asked and refused, the save holds no ride and counts none; the store is as a page that never pressed left it', async () => {
    const { saves, core, map } = await page();
    const untouched = await page();
    await untouched.saves.retry();
    core.onLandAsk = () => {};
    core.act(RIDE);
    expect(saves.rides()).toBe(emptyKept().rides);
    expect(saves.hasRun()).toBe(false);
    core.landAnswer(false);
    core.act(TRY_AGAIN);
    core.landAnswer(false);
    core.act(BACK);
    await saves.retry();
    expect(saves.rides()).toBe(emptyKept().rides);
    expect(saves.hasRun()).toBe(false);
    expect([...map.entries()]).toEqual([...untouched.map.entries()]);
  }, RIDES_LOOP_MS);

  it('answered well, the ride is the profile\'s: counted and kept, as a press alone keeps it', async () => {
    const { saves, core } = await page();
    core.onLandAsk = () => {};
    core.act(RIDE);
    core.landAnswer(true);
    expect(saves.rides()).toBe(emptyKept().rides + 1);
    expect(saves.hasRun()).toBe(true);
  }, RIDES_LOOP_MS);
});

/** The reference windows (the table's `note` is a line of words, not a window). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The road from the Title to the Loadout of the level the map opens on. */
const TO_LOADOUT = ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start'];
/** What stands on the screen: where the core is, what it shows of the account, and every control with whether it takes a press. */
const stood = (core: Core): string => JSON.stringify({ screen: core.screen(), view: core.view() ?? null, controls: composed(core).controls.map((c) => [c.id, c.enabled]) });

describe('R119, the second ruling, 4: a refusal loses nothing; one test a door', () => {
  /** A page on a store: the save opened, and the app's core over it; the page asks the door and the test answers. */
  async function page(map: Map<string, string>, window = 'wide'): Promise<{ saves: Saves; core: Core; map: Map<string, string>; asked: string[] }> {
    const saves = createSaves({ door: memoryDoor(map) });
    await saves.open();
    return { saves, map, ...gated(createCore({ window: windowOf(window), seed: SEED, saves })) };
  }
  /** Every byte the store holds, when all that was asked of it is written. */
  async function bytes(saves: Saves, map: Map<string, string>): Promise<string> {
    await saves.retry();
    return JSON.stringify([...map.entries()]);
  }
  /**
   * The press, the refusal, TRY AGAIN refused, and BACK: at each the store's bytes and the saved run are the
   * ones before the press, and after BACK the screen stands as it stood.
   */
  async function refusedAt(at: { saves: Saves; core: Core; map: Map<string, string>; asked: string[] }, press: string): Promise<void> {
    const { saves, core, map, asked } = at;
    const before = { bytes: await bytes(saves, map), run: JSON.stringify(saves.run()), has: saves.hasRun(), rides: saves.rides(), runs: core.store.runsStarted(), stood: stood(core) };
    const same = async (when: string): Promise<void> => {
      expect(await bytes(saves, map), `${when}: the store's bytes`).toBe(before.bytes);
      expect(JSON.stringify(saves.run()), `${when}: the saved run`).toBe(before.run);
      expect(saves.hasRun(), when).toBe(before.has);
      expect(saves.rides(), when).toBe(before.rides);
      expect(core.store.runsStarted(), when).toBe(before.runs);
    };
    expect(core.act(press)).toBe('screen');
    expect(asked).toHaveLength(1);
    await same('asked');
    core.landAnswer(false);
    expect(core.screen().id).toBe(LAND_REFUSED);
    await same('refused');
    expect(core.act(TRY_AGAIN)).toBe('screen');
    core.landAnswer(false);
    expect(core.screen().id).toBe(LAND_REFUSED);
    await same('refused again');
    expect(core.act(BACK)).toBe('screen');
    expect(core.refused()).toBeNull();
    await same('after BACK');
    expect(stood(core)).toBe(before.stood);
    // And a page opened on the same bytes finds what a page that never pressed finds.
    const again = await createSaves({ door: memoryDoor(new Map(map)) }).open();
    const never = await createSaves({ door: memoryDoor(new Map(JSON.parse(before.bytes) as [string, string][])) }).open();
    expect(JSON.stringify(again)).toBe(JSON.stringify(never));
  }

  it('the Title\'s RIDE, a profile with nothing saved', async () => {
    const at = await page(new Map());
    expect(at.core.screen().id).toBe('title');
    await refusedAt(at, RIDE);
    expect(at.saves.hasRun()).toBe(false);
  }, RIDES_LOOP_MS);

  it('the Loadout\'s RIDE OUT, a profile with a ride saved: the saved ride stays, and the Loadout with its way back', async () => {
    // A ride begun on a page that asks no door, and left mid-ride: the store holds it.
    const first = await page(new Map());
    first.core.onLandAsk = null;
    first.core.act(RIDE);
    first.core.step();
    await first.saves.retry();
    const at = await page(new Map(first.map));
    expect(at.saves.run().kind).toBe('ready');
    for (const id of TO_LOADOUT) expect(at.core.act(id), id).toBe('screen');
    expect(at.core.screen().id).toBe('loadout');
    // A new ride over a saved one is asked first (G6 l.103, O2563): RIDE OUT opens Abandon-and-ride, and the land is asked at its confirm.
    expect(at.core.act(RIDE_OUT)).toBe('screen');
    expect(at.core.screen().id).toBe('abandon_confirm');
    await refusedAt(at, ABANDON_GO);
    expect(at.saves.run().kind).toBe('ready');
    expect(at.core.act(ABANDON_CANCEL)).toBe('screen');
    expect(at.core.screen().id).toBe('loadout');
    // The way back of the Loadout is the one it had: the Land view.
    expect(at.core.act(BACK)).toBe('screen');
    expect(at.core.screen().id).toBe('land_view');
  }, RIDES_LOOP_MS);

  it('the Loadout\'s RIDE OUT after Retry on a ride that ended on this page: its receipt stays, and the Loadout', async () => {
    const at = await page(new Map());
    at.core.onLandAsk = null;
    at.core.act(RIDE);
    at.core.step();
    toDefeat(at.core);
    expect(at.core.act('run.result.retry')).toBe('screen');
    expect(at.core.screen().id).toBe('loadout');
    const receipts = JSON.stringify(at.saves.account().receipts);
    at.core.onLandAsk = (level) => { at.asked.push(level); };
    await refusedAt(at, RIDE_OUT);
    expect(JSON.stringify(at.saves.account().receipts)).toBe(receipts);
    expect(at.core.act(BACK)).toBe('screen');
    expect(at.core.screen().id).toBe('land_view');
  }, RIDES_LOOP_MS);

  it.each(WINDOWS)('%s: Retry\'s own ride (a window whose family holds no Loadout) is a door no window opens: Retry opens the Loadout and asks for no land', (name) => {
    const { core, asked } = gated(makeCore(name));
    core.onLandAsk = null;
    core.act(RIDE);
    core.step();
    toDefeat(core);
    core.onLandAsk = (level) => { asked.push(level); };
    expect(core.act('run.result.retry')).toBe('screen');
    expect(core.screen().id).toBe('loadout');
    expect(asked).toEqual([]);
    expect(core.asking()).toBe(false);
  }, RIDES_LOOP_MS);
});

describe('R119, the second ruling, 5: when the view opens, TRY AGAIN holds the focus', () => {
  it.each(WINDOWS)('%s: from the Title, and still after TRY AGAIN is refused; BACK is the other stop', (name) => {
    const { core } = gated(makeCore(name));
    const focus = new Focus();
    expect(focus.on(core.screen(), composed(core).controls)).not.toBeNull();
    core.act(RIDE);
    core.landAnswer(false);
    expect(focus.on(core.screen(), composed(core).controls)).toBe(TRY_AGAIN);
    core.act(TRY_AGAIN);
    core.landAnswer(false);
    expect(focus.on(core.screen(), composed(core).controls)).toBe(TRY_AGAIN);
    // Two stops and no third: a step from TRY AGAIN is BACK, and a step from BACK is TRY AGAIN.
    expect(focus.move(core.screen(), composed(core).controls, 1)).toBe(true);
    expect(focus.on(core.screen(), composed(core).controls)).toBe(BACK);
    expect(focus.move(core.screen(), composed(core).controls, 1)).toBe(true);
    expect(focus.on(core.screen(), composed(core).controls)).toBe(TRY_AGAIN);
  }, RIDES_LOOP_MS);

  it('from the Loadout, with the focus on RIDE OUT before the press', () => {
    const { core } = gated(makeCore());
    core.openScreen('title', 'returning_main');
    for (const id of TO_LOADOUT) expect(core.act(id), id).toBe('screen');
    const focus = new Focus();
    focus.on(core.screen(), composed(core).controls);
    for (let n = 0; focus.on(core.screen(), composed(core).controls) !== RIDE_OUT && n < composed(core).controls.length; n += 1) focus.move(core.screen(), composed(core).controls, 1);
    expect(focus.on(core.screen(), composed(core).controls)).toBe(RIDE_OUT);
    core.act(RIDE_OUT);
    core.landAnswer(false);
    expect(focus.on(core.screen(), composed(core).controls)).toBe(TRY_AGAIN);
  }, RIDES_LOOP_MS);
});

// The lead's ruling of Dec 4, 2026, 7:34 PM MT: "BACK says where it leads"; its yes of 7:40 PM MT to the working words.
describe('R119, the view, BACK says where it leads: the app tells the view the screen the press came from', () => {
  /** The words the composed screen draws, as they stand on it. */
  const drawn = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
  it('from the Title\'s RIDE the view says the Title\'s words, from the Loadout\'s RIDE OUT the Loadout\'s, and neither says the other\'s', () => {
    const fromTitle = gated(makeCore()).core;
    fromTitle.act(RIDE);
    fromTitle.landAnswer(false);
    const fromLoadout = gated(makeCore()).core;
    fromLoadout.openScreen('title', 'returning_main');
    for (const id of TO_LOADOUT) expect(fromLoadout.act(id), id).toBe('screen');
    fromLoadout.act(RIDE_OUT);
    fromLoadout.landAnswer(false);
    const told = [fromTitle, fromLoadout].map((core) => {
      expect(core.screen().id).toBe(LAND_REFUSED);
      const key = BACK_LEADS[core.under().id];
      expect(key, core.under().id).toBeDefined();
      const says = words(key!);
      expect(drawn(core), core.under().id).toContain(says);
      return says;
    });
    expect(new Set(told).size).toBe(told.length);
    expect(drawn(fromTitle)).not.toContain(told[1]);
    expect(drawn(fromLoadout)).not.toContain(told[0]);
  }, RIDES_LOOP_MS);
});

// The lead's ruling of Dec 4, 2026, 6:56 PM MT, (2): "after BACK the keys' focus returns to the control that
// was pressed, red first."
describe('R119, the view, after BACK: the keys\' focus returns to the control that was pressed', () => {
  const CONFIRM = { kind: 'confirm' } as const;
  /** The Loadout of a profile that has ridden, on a page that asks the door. */
  function atLoadout(name?: string): Core {
    const { core } = gated(name === undefined ? makeCore() : makeCore(name));
    core.openScreen('title', 'returning_main');
    for (const id of TO_LOADOUT) expect(core.act(id), id).toBe('screen');
    return core;
  }
  const controls = (core: Core) => composed(core).controls;
  /** The keys' focus walked to a control, a step a stop, never more steps than the screen has controls. */
  function walkTo(core: Core, focus: Focus, id: string): void {
    for (let n = 0; focus.on(core.screen(), controls(core)) !== id && n < controls(core).length; n += 1) focus.move(core.screen(), controls(core), 1);
    expect(focus.on(core.screen(), controls(core))).toBe(id);
  }

  // MEASURED before the rule was built: on both doors of today the control pressed is its screen's first stop
  // (RIDE on the Title, RIDE OUT on the Loadout), so a focus that falls to the first stop is on it already and
  // the tests of the two doors below stood green; they hold the doors. The rule itself is asked on a press
  // that is not a first stop, which no screen of the game has today: there it was red.
  it('the rule itself: a press on a control that is not its screen\'s first stop, the view, and the screen again: the focus is on the control pressed', () => {
    const core = atLoadout();
    const loadout = { screen: core.screen(), controls: controls(core) };
    const { core: refused } = gated(makeCore());
    refused.act(RIDE);
    refused.landAnswer(false);
    const view = { screen: refused.screen(), controls: controls(refused) };
    expect(view.screen.id).toBe(LAND_REFUSED);
    const first = new Focus().on(loadout.screen, loadout.controls);
    const other = loadout.controls.find((c) => c.enabled && c.aside !== true && c.id !== first)!.id;
    for (const told of ['a key', 'a pointer'] as const) {
      const focus = new Focus();
      if (told === 'a key') walkTo(core, focus, other);
      focus.press(loadout.screen, other);
      // The view stands: seen at its picture, by the keys' focus or by the pointer's page.
      if (told === 'a key') expect(focus.on(view.screen, view.controls), told).toBe(TRY_AGAIN);
      else focus.sees(view.screen);
      // A press on the view is not the press that led to it.
      focus.press(view.screen, TRY_AGAIN);
      if (told === 'a pointer') focus.sees(loadout.screen);
      expect(focus.peek(loadout.screen, loadout.controls), told).toBe(other);
      expect(focus.on(loadout.screen, loadout.controls), told).toBe(other);
    }
    // With no view between, the screen come to again takes its first stop, as before.
    const plain = new Focus();
    walkTo(core, plain, other);
    plain.press(loadout.screen, other);
    plain.on({ ...loadout.screen, id: 'title' }, []);
    expect(plain.on(loadout.screen, loadout.controls)).toBe(first);
  }, RIDES_LOOP_MS);

  it.each(WINDOWS)('%s: by the keys, from the Loadout: RIDE OUT, refused, refused again, BACK: the focus is on RIDE OUT', (name) => {
    const core = atLoadout(name);
    const focus = new Focus();
    const first = focus.on(core.screen(), controls(core));
    const stood = core.screen();
    walkTo(core, focus, RIDE_OUT);
    expect(takeIntent(core, focus, controls(core), CONFIRM)).toBe('screen');
    core.landAnswer(false);
    expect(focus.on(core.screen(), controls(core))).toBe(TRY_AGAIN);
    expect(takeIntent(core, focus, controls(core), CONFIRM)).toBe('screen');
    core.landAnswer(false);
    walkTo(core, focus, BACK);
    expect(takeIntent(core, focus, controls(core), CONFIRM)).toBe('screen');
    expect(core.screen()).toEqual(stood);
    // What a reader that moves nothing is told, and what the next picture and the next Confirm land on.
    expect(focus.peek(core.screen(), controls(core))).toBe(RIDE_OUT);
    expect(focus.on(core.screen(), controls(core))).toBe(RIDE_OUT);
    // It is a focus like any other from there: a step leaves it, and the screen left and come back to by
    // another way takes its first control again.
    expect(focus.move(core.screen(), controls(core), 1)).toBe(true);
    expect(focus.on(core.screen(), controls(core))).not.toBe(RIDE_OUT);
    expect(core.act(BACK)).toBe('screen');
    focus.on(core.screen(), controls(core));
    expect(core.act(TO_LOADOUT.at(-1)!)).toBe('screen');
    expect(core.screen()).toEqual(stood);
    expect(focus.on(core.screen(), controls(core))).toBe(first);
  }, RIDES_LOOP_MS);

  it('by a pointer, from the Loadout: the press is told, the view is seen with no key touched, BACK by the pointer: the first key finds RIDE OUT', () => {
    const core = atLoadout();
    const focus = new Focus();
    // The page's pointer: it tells the press and the screen that stands at each picture, and asks no focus.
    focus.press(core.screen(), RIDE_OUT);
    expect(core.act(RIDE_OUT)).toBe('screen');
    focus.sees(core.screen());
    core.landAnswer(false);
    focus.sees(core.screen());
    expect(core.act(BACK)).toBe('screen');
    focus.sees(core.screen());
    expect(focus.peek(core.screen(), controls(core))).toBe(RIDE_OUT);
    expect(focus.on(core.screen(), controls(core))).toBe(RIDE_OUT);
  }, RIDES_LOOP_MS);

  it('from the Title: RIDE, refused, BACK by the back input: the focus is on RIDE', () => {
    const { core } = gated(makeCore());
    const focus = new Focus();
    walkTo(core, focus, RIDE);
    expect(takeIntent(core, focus, controls(core), CONFIRM)).toBe('screen');
    core.landAnswer(false);
    expect(focus.on(core.screen(), controls(core))).toBe(TRY_AGAIN);
    expect(takeIntent(core, focus, controls(core), { kind: 'back' })).toBe('screen');
    expect(core.screen().id).toBe('title');
    expect(focus.on(core.screen(), controls(core))).toBe(RIDE);
  }, RIDES_LOOP_MS);

  it('TRY AGAIN and the land stands: the ride begins and nothing of the view\'s way back is kept', () => {
    const core = atLoadout();
    const focus = new Focus();
    walkTo(core, focus, RIDE_OUT);
    expect(takeIntent(core, focus, controls(core), CONFIRM)).toBe('screen');
    core.landAnswer(false);
    expect(focus.on(core.screen(), controls(core))).toBe(TRY_AGAIN);
    expect(takeIntent(core, focus, controls(core), CONFIRM)).toBe('screen');
    core.landAnswer(true);
    expect(core.state()).not.toBeNull();
    focus.on(core.screen(), controls(core));
    // A Loadout come to anew, with no view between: its first control.
    const fresh = atLoadout();
    const first = new Focus().on(fresh.screen(), controls(fresh));
    expect(focus.peek(fresh.screen(), controls(fresh))).toBe(first);
  }, RIDES_LOOP_MS);
});

describe('R119 (d): a page that rides on stand-ins on purpose says so by one named switch', () => {
  const MODES: readonly Mode[] = ['live', 'autopilot', 'capture', 'probe'];
  const game = `${GAME_QUERY.word}=${GAME_QUERY.value}`;

  it('off where the address does not name it: the shipped page, and every mode', () => {
    for (const mode of MODES) expect(parseGameAsk(`?${game}`, mode).standIns, mode).toBeUndefined();
    expect(parseGameAsk('', 'live').standIns).toBeUndefined();
  });

  it('on by its one word and its one value, and by no other value', () => {
    for (const mode of MODES) {
      expect(parseGameAsk(`?${game}&${GAME_QUERY.standIns}=${GAME_QUERY.ride}`, mode).standIns, mode).toBe(true);
      expect(parseGameAsk(`?${game}&${GAME_QUERY.standIns}=yes`, mode).standIns, mode).toBeUndefined();
    }
  });
});
