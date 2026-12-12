// O2690 (the keeper's row; found by the capture's builder, Dec 10, 2026, 7:25 AM MT: "revealLoan: playback writes
// nothing ... live defeat_weapon_revealed, the loaded recording defeat_standard, hash equal; a limit for stills
// taken from stored rides"). Lent by the app's builder in his lot of 5:18 PM MT: "O2690 (a ride played back never
// shows WEAPON REVEALED on its results)", test and cure.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.71, E3: "The first revealing run's results list `Weapon
// revealed: {weapon}`." and "In later runs where the same unbought loan is guaranteed again, use FOUND to mark
// the trial but do not award the reveal again." And l.129, H6, of a page that writes nothing. A ride played back
// writes nothing of the loan (src/app/core.ts, revealLoan), which is right for the save; but with that it kept
// no word of the reveal for its own results either, so the first revealing run's results could not be shown
// from the ride's own file.
//
// WHAT IS HELD HERE:
//   1. THE CONTROL: the live ride's results say the weapon; its own file plays back to the same hash.
//   2. On a page whose save stands as the live ride's stood before it, the file played back ends on the results
//      the live ride ended on, the line said; and that page's save holds no reveal and no NEW badge after it.
//   3. On a page whose save holds the weapon revealed already (a later run, E3), the file played back ends on
//      the results of a later run: the line not said.
//   4. On a page with no save the file played back says the line, the account kept in memory is not written
//      (the Store reads no weapon revealed after it), and the same file played once more says the line again.
// THE DEATH is laid as tests/app/helpers `toDefeat` lays it, alike on the live ride and on each ride played
// back, each at the same step of the rules; no input stands after it, so the file holds all the live ride got.
// The way to the ride and to the file is that of the floors' builder's own file of this row
// (tests/world/floors/playback-weapon-revealed.test.ts on his line, d254202f, not on main), in this folder.
// No number of the game and no name of a thing is typed: the schedule, the ids and the levels are the data's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { REVEAL_SCHEDULE } from '../../src/sim/cards/index';
import type { ReplayFile } from '../../src/sim/contract/index';
import { LANDS_KEPT, emptyKept, levelName } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import type { StoreView } from '../../src/ui/binders/store';
import { nameOf, words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, SEED, stepTo, windowOf, toDefeat } from './helpers';

const LAND = LANDS_KEPT[0]!.code;
/** The first level of the first land that lends a found weapon, by the reveal schedule. */
const LENT = REVEAL_SCHEDULE.find((row) => String(row.level).startsWith(`${LAND}.`))!;
const LENT_LEVEL = LANDS_KEPT[0]!.levels.map((l) => l.level).find((n) => levelName(LAND, n) === String(LENT.level))!;
const WON_BEFORE = LANDS_KEPT[0]!.levels.map((l) => l.level).filter((n) => n < LENT_LEVEL);
const WEAPON = String(LENT.weapon);
const RESULTS = 'defeat';
const HAND = 'level_up';
const FIELD = 'hud';
const STORE = 'store';
const FIRST_CARD = 'card:0';
const WINDOW = 'wide';
const REVEALED_LINE = words('run.result.weapon_revealed', { weapon: nameOf(WEAPON) });

type Draft = Parameters<Parameters<Saves['changeAccount']>[0]>[0];
/** A save that has won every level of the first land before the lending one, and a page on it. */
async function page(more: (draft: Draft) => void = () => {}): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((draft) => {
    draft.clears[LAND] = [...WON_BEFORE];
    more(draft);
  });
  return { saves, core: createCore({ window: windowOf(WINDOW), seed: SEED, saves }) };
}
function press(core: Core, id: string): void {
  const control = composed(core).controls.find((c) => c.id === id);
  expect(control, `${core.screen().id}/${core.screen().moment}: the control "${id}"`).toBeDefined();
  expect(core.act(id), `${core.screen().id}: "${id}" is taken`).toBe('screen');
}
const says = (core: Core, text: string): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === text);
/** The death laid by hand, and the steps to the results. */
function fall(core: Core): void {
  toDefeat(core);
  expect(core.state()!.run.end?.route).toBe('death');
  stepTo(core, RESULTS);
}
/** What a ride's results are: the screen and its moment, and whether they say the weapon. */
interface Ended { screen: { id: string; moment: string | null }; says: boolean }
const ended = (core: Core): Ended => ({ screen: { id: core.screen().id, moment: core.screen().moment }, says: says(core, REVEALED_LINE) });

interface Live { file: ReplayFile; hash: string | null; ended: Ended; revealed: string[] }
/** The live ride of the lending level to its first hand, a card taken, the death; its own file as it stood before the death was laid. */
async function liveRide(): Promise<Live> {
  const { saves, core } = await page();
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start']) press(core, id);
  press(core, RIDE_OUT);
  expect(String(core.state()!.meta.start.level)).toBe(String(LENT.level));
  stepTo(core, HAND);
  const hand = core.state()!.run.overlay!;
  expect(hand.kind === 'hand' && hand.cards.some((card) => card.item === LENT.weapon), 'the first hand of the lending level shows the loan').toBe(true);
  while (core.state()!.run.gateTick < hand.inputFrom) core.step();
  expect(core.act(FIRST_CARD)).toBe('input');
  stepTo(core, FIELD);
  const file = structuredClone(core.replay()!);
  const hash = core.stateHash();
  fall(core);
  return { file, hash, ended: ended(core), revealed: [...saves.account().revealed] };
}
let lived: Promise<Live> | null = null;
/** The one live ride of the file, ridden by the first case that asks. */
const live = (): Promise<Live> => (lived ??= liveRide());

/** The file played back on a core, to the step it ends on; the hash there; then the death and the results. */
function playBack(core: Core, file: ReplayFile): { hash: string | null; ended: Ended } {
  core.setPlayback(true);
  core.startRun(file.start, file.seed, file.capRow);
  core.queueInputs(file.inputs);
  while (core.replay()!.steps < file.steps) expect(core.step()).toBe(true);
  const hash = core.stateHash();
  fall(core);
  return { hash, ended: ended(core) };
}
/** The Store of a page, by its own road from the Title of a returning profile (tests/app/reveal-flag.test.ts). */
function store(core: Core): StoreView {
  core.setPlayback(false);
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'menu.main.store']) press(core, id);
  expect(core.screen().id).toBe(STORE);
  return core.view() as StoreView;
}

describe('O2690: the results of the first revealing run, played back from the ride\'s own file (exact-rules l.71, E3)', () => {
  it('THE CONTROL: the live ride\'s results say the weapon revealed and its save holds the reveal; its file holds inputs and plays back to the same hash', async () => {
    const ride = await live();
    expect(ride.file.inputs.length).toBeGreaterThan(0);
    expect(ride.ended.screen.id).toBe(RESULTS);
    expect(ride.ended.says, REVEALED_LINE).toBe(true);
    expect(ride.revealed).toEqual([WEAPON]);
    const second = await page();
    const played = playBack(second.core, ride.file);
    expect(ride.hash).not.toBeNull();
    expect(played.hash).toBe(ride.hash);
    expect(played.ended.screen.id).toBe(RESULTS);
  }, RIDES_LOOP_MS);

  it('on a page whose save stands as the live ride\'s stood before it, the file played back ends on the results the live ride ended on, the line said; and that page\'s save holds no reveal and no NEW badge after it (l.129, H6)', async () => {
    const ride = await live();
    const second = await page();
    const played = playBack(second.core, ride.file);
    expect(played.hash).toBe(ride.hash);
    expect(played.ended.screen).toEqual(ride.ended.screen);
    expect(played.ended.says, REVEALED_LINE).toBe(true);
    expect(second.saves.account().revealed, 'a ride played back writes no reveal').toEqual([]);
    expect(second.saves.account().fresh, 'a ride played back writes no NEW badge').toEqual([]);
  }, RIDES_LOOP_MS);

  it('on a page whose save holds the weapon revealed already, the file played back ends on the results of a later run: the line not said (E3: "do not award the reveal again")', async () => {
    const ride = await live();
    const later = await page((draft) => { draft.revealed.push(WEAPON); });
    const played = playBack(later.core, ride.file);
    expect(played.hash).toBe(ride.hash);
    expect(played.ended.screen.id).toBe(RESULTS);
    expect(played.ended.screen).not.toEqual(ride.ended.screen);
    expect(played.ended.says, REVEALED_LINE).toBe(false);
    expect(later.saves.account().revealed).toEqual([WEAPON]);
  }, RIDES_LOOP_MS);

  it('on a page with no save the file played back says the line and writes nothing in the account kept in memory: the Store reads no weapon revealed after it, and the file played once more says the line again', async () => {
    const ride = await live();
    const account: Kept = { ...emptyKept(), clears: { [LAND]: [...WON_BEFORE] } };
    const core = makeCore(WINDOW, undefined, undefined, account);
    const first = playBack(core, ride.file);
    expect(first.hash).toBe(ride.hash);
    expect(first.ended.screen).toEqual(ride.ended.screen);
    expect(first.ended.says, REVEALED_LINE).toBe(true);
    const read = store(core);
    expect(read.revealed).toEqual([]);
    expect(read.fresh).not.toContain(LENT.weapon);
    const again = playBack(core, ride.file);
    expect(again.hash).toBe(ride.hash);
    expect(again.ended.screen).toEqual(ride.ended.screen);
    expect(again.ended.says, REVEALED_LINE).toBe(true);
  }, RIDES_LOOP_MS);
});
