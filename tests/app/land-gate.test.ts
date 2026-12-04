// R119 (the lead's ruling of Dec 4, 2026, 2:58 PM MT): NO RIDE BEGINS ON STAND-INS OF A PACK THAT EXISTS.
// "(a) At the press that starts a level, every pack that level draws from (the common pack and the land's)
// must stand. A pack that does not stand is asked once more by the door, with no word. If it still does not
// stand the level does not start and nothing of a ride is written. (b) Then your plate of the kit's own parts
// stands over the screen before, with the working words THE LAND DID NOT LOAD / The game could not load this
// land's pictures. / TRY AGAIN, and Back to the Title by the back input. TRY AGAIN asks the door again, as
// often as pressed."
// Here: the core's side. The page asks the door (src/app/world.ts, tests/app/world-ask.test.ts) and answers
// the core; a core no page asks for (Node, a tool) rides at once, as before.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { GAME_QUERY, parseGameAsk } from '../../src/app/mode';
import type { Mode } from '../../src/app/mode';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { firstRideStart, stepHz } from '../../src/sim/index';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { LAND_REFUSED, TRY_AGAIN } from '../../src/ui/land-refused';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, SEED, windowOf } from './helpers';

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
    // The screen before stays, and nothing of it takes a press: no second asking, no way back, no step.
    expect(core.screen()).toEqual(before);
    expect(core.act(RIDE)).toBe('none');
    expect(core.act(BACK)).toBe('none');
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
      // While it is asked the plate stays and takes no press.
      expect(core.screen().id).toBe(LAND_REFUSED);
      expect(core.act(TRY_AGAIN)).toBe('none');
      expect(core.act(BACK)).toBe('none');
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
