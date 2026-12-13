// O2690 (the keeper's row, found by the capture's builder, Dec 10, 2026, 7:25 AM MT: "revealLoan: playback
// writes nothing ... live defeat_weapon_revealed, the loaded recording defeat_standard, hash equal; a limit for
// stills taken from stored rides"). The cure is the app's builder's (src/app/core.ts, revealLoan); this file
// changes no file of src and no value.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.71, E3: "The first revealing run's results list `Weapon
// revealed: {weapon}`." The app holds it for a ride that is live (tests/app/reveal-flag.test.ts). A ride played
// back from its own file writes nothing of the loan, which is right for the save, and so its results say
// nothing of it either: the picture of the first revealing run's results cannot be made from a stored ride.
//
// WHAT IS ASKED: on a page whose save stands as the live ride's stood before it, the ride's own file played
// back ends on the results the live ride ended on; and the save is still not written by it.
// THE DEATH: as tests/app/helpers `toDefeat` lays it (the rider's health and charges set to nothing, by hand),
// laid alike on the live ride and on the ride played back, each at the same step of the rules with the same
// hash; no input stands after it, so the file played back holds all the live ride was given.
// THE MARK IS LIFTED (Dec 12, 2026, 12:32 AM MT, the screens' app builder, on agent/screens-join-8 over 8fcf9460): the
// cure is c9024708 (src/app/core.ts); with it the clause of the plan holds, and the expected fail was red on
// the head that holds both. The clause now stands as a plain test; its row is out of tests/tools/skips.list.ts.
// No number of the game and no name of a thing is typed: the schedule, the ids and the levels are the data's.
import '../../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import type { Saves } from '../../../src/app/save/index';
import { REVEAL_SCHEDULE } from '../../../src/sim/cards/index';
import { LANDS_KEPT, levelName } from '../../../src/ui/binders/g2/account';
import { RIDE_OUT } from '../../../src/ui/binders/loadout';
import { nameOf, words } from '../../../src/ui/words';
import { composed, SEED, stepTo, windowOf, toDefeat } from '../../app/helpers';

const LAND = LANDS_KEPT[0]!.code;
/** The first level of the first land that lends a found weapon, by the reveal schedule. */
const LENT = REVEAL_SCHEDULE.find((row) => String(row.level).startsWith(`${LAND}.`))!;
const LENT_LEVEL = LANDS_KEPT[0]!.levels.map((l) => l.level).find((n) => levelName(LAND, n) === String(LENT.level))!;
const RESULTS = 'defeat';
const HAND = 'level_up';
const FIELD = 'hud';
const FIRST_CARD = 'card:0';
const REVEALED_LINE = words('run.result.weapon_revealed', { weapon: nameOf(String(LENT.weapon)) });

/** A save that has won every level of the first land before the lending one, and a page on it. */
async function page(): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((draft) => {
    draft.clears[LAND] = LANDS_KEPT[0]!.levels.map((l) => l.level).filter((n) => n < LENT_LEVEL);
  });
  return { saves, core: createCore({ window: windowOf('wide'), seed: SEED, saves }) };
}
function press(core: Core, id: string): void {
  const control = composed(core).controls.find((c) => c.id === id);
  expect(control, `${core.screen().id}/${core.screen().moment}: the control "${id}"`).toBeDefined();
  expect(core.act(id), `${core.screen().id}: "${id}" is taken`).toBe('screen');
}
const says = (core: Core, text: string): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === text);
/** The rules' steps a ride has taken (ReplayFile.steps). */
const rulesSteps = (core: Core): number => core.replay()!.steps;
/** The death laid by hand, and the steps to the results. */
function fall(core: Core): void {
  toDefeat(core);
  expect(core.state()!.run.end?.route).toBe('death');
  stepTo(core, RESULTS);
}

interface Rides {
  /** The live ride's results, and whether they say the weapon. */
  live: { screen: unknown; says: boolean; revealed: string[] };
  /** The same of the ride played back, the hashes of both where the file ends, and the save of the page that played. */
  played: { screen: unknown; says: boolean; revealed: string[] };
  hashes: { live: string | null; played: string | null };
  inputs: number;
}

/** The live ride of the lending level to its first hand, a card taken, the death; then its own file played back on a page whose save stands as the live ride's stood before it. */
async function rides(): Promise<Rides> {
  const first = await page();
  first.core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start']) press(first.core, id);
  press(first.core, RIDE_OUT);
  expect(String(first.core.state()!.meta.start.level)).toBe(String(LENT.level));
  stepTo(first.core, HAND);
  const hand = first.core.state()!.run.overlay!;
  expect(hand.kind === 'hand' && hand.cards.some((card) => card.item === LENT.weapon), 'the first hand of the lending level shows the loan').toBe(true);
  while (first.core.state()!.run.gateTick < hand.inputFrom) first.core.step();
  expect(first.core.act(FIRST_CARD)).toBe('input');
  stepTo(first.core, FIELD);
  // The ride's own file, as it stands before the death is laid.
  const file = structuredClone(first.core.replay()!);
  const liveHash = first.core.stateHash();
  fall(first.core);

  const second = await page();
  second.core.setPlayback(true);
  second.core.startRun(file.start, file.seed, file.capRow);
  second.core.queueInputs(file.inputs);
  while (rulesSteps(second.core) < file.steps) expect(second.core.step()).toBe(true);
  const playedHash = second.core.stateHash();
  fall(second.core);
  return {
    live: { screen: first.core.screen(), says: says(first.core, REVEALED_LINE), revealed: [...first.saves.account().revealed] },
    played: { screen: second.core.screen(), says: says(second.core, REVEALED_LINE), revealed: [...second.saves.account().revealed] },
    hashes: { live: liveHash, played: playedHash },
    inputs: file.inputs.length,
  };
}

describe('O2690: the results of the first revealing run, played back from the ride\'s own file (exact-rules l.71, E3)', () => {
  it('THE CONTROL: the live ride\'s results say the weapon revealed; its file plays back to the same hash, comes to results too, and the page that played writes nothing of the loan in its save', async () => {
    const r = await rides();
    expect(r.inputs).toBeGreaterThan(0);
    expect(r.hashes.live).not.toBeNull();
    expect(r.hashes.played).toBe(r.hashes.live);
    expect((r.live.screen as { id: string }).id).toBe(RESULTS);
    expect(r.live.says, REVEALED_LINE).toBe(true);
    expect(r.live.revealed).toEqual([String(LENT.weapon)]);
    expect((r.played.screen as { id: string }).id).toBe(RESULTS);
    expect(r.played.revealed, 'a ride played back writes nothing').toEqual([]);
    if (process.env['PLAYBACK_REVEAL'] === 'all') console.log(`O2690: level ${String(LENT.level)}; live ${JSON.stringify(r.live.screen)}, says the weapon: ${r.live.says}; played back ${JSON.stringify(r.played.screen)}, says the weapon: ${r.played.says}; hash equal: ${r.hashes.played === r.hashes.live}; inputs of the file: ${r.inputs}`);
  });

  it('O2690, the plan (GAME-PLAN-exact-rules.md l.71, E3: "The first revealing run\'s results list `Weapon revealed: {weapon}`"): the first revealing run played back from its own file ends on the results the live ride ended on, and they say the weapon revealed', async () => {
    const r = await rides();
    expect(r.played.screen).toEqual(r.live.screen);
    expect(r.played.says, REVEALED_LINE).toBe(true);
  });
});
