// THE FIRST DEFEAT'S HINT INSIDE THE FIRST BOSS'S RING, ON THE REAL FIELD (the keeper's row O2964; a line under
// it, no new number).
//
// THE PLAN: game-plan/LEAD-RULINGS.md LR58: "The first defeat's results point to what the gold can buy (a rank,
// or a starter weapon)". game-plan/GAME-PLAN-exact-rules.md l.143 (I2): "On a first defeat, highlight an actual
// upgrade rank or starter the wallet can buy, if any, using current costs, not a sample number (`LR58`)".
// game-plan/SCREENS-run.md l.1358: the Defeat's UPGRADES is "accompanied on a player's first defeat on
// Borderland Keep level 1 at or after the first boss time by `Your gold can buy MIGHT.` per `LR58`".
// tests/ui/binders/results-first-buy.test.ts holds the binder in the ring's moment too, the fact handed in by
// hand ("defeat_boss_ring too, under the plate of UPGRADES as in defeat_standard").
//
// WHY THIS FILE: tests/app/first-defeat-hint.test.ts (the row's first failing test, on its own head) rides a
// field with NO FOE to the first boss time, so its Defeat is the moment `defeat_standard`, and it says of
// itself: "NOT HELD: the defeat inside a boss ring (no boss stands on the test's field)". On the real field the
// first boss stands at the first boss time, and a death there is the moment `defeat_boss_ring`: MEASURED on the
// built page of main e6621f0f (Dec 11, 2026; a scratch probe, not kept in the tree), 7 of 7 Defeats at the
// first boss time in the four windows were that moment, and none drew the line, while the Defeat's own UPGRADES
// had a BUY live: with the ride's own pay alone the ride banked 185 and two kinds' BUY were live.
//
// HERE, on the road of src/app/core.ts over a new save, the REAL modules (no field laid): the Title's RIDE, the
// first level ridden until its first boss has begun, the rider's death (tests/app/helpers.ts `toDefeat`), the
// Defeat. Asked of that Defeat:
//  - THE BED (a guard that passes on main): it is the ring's moment, at or after the first boss time, the save's
//    first and only defeat;
//  - with a purse that covers a thing, the Defeat shows the line once, it names a thing the plan lets it name,
//    and that thing's BUY is live with the wallet as it stands;
//  - with the ride's own pay alone (nothing laid in the purse): where a kind's BUY is live in the Defeat's own
//    UPGRADES, the Defeat shows the line once and it names a thing whose BUY is live; where none is, no line.
// LAID BY HAND, said plainly: the rider does nothing and would die before the boss comes (on the page: by
// himself at 00:30), so his health is kept whole each step until the boss has begun; the hands of the ride are
// answered by their first live control; the death is `toDefeat`'s. What a player's own ride pays is not held.
// THE WINDOWS: the first and the last of the showcase's (a ride to the first boss time is long: about 18,000
// steps of the real field each); the first test holds the four.
// NOT HELD: which of several covered things is named (the lead's PICK of Dec 6: the first the shop lists); a
// Defeat after the first boss is slain; the built page.
// No number of the game is typed: the boss time is the data's, the purse is the save's own bound, the names
// are read from the data (tests/data/first-buy-fills.ts).
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { bossTimesS, nameInSentence } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { nameOf, words } from '../../src/ui/words';
import { UPGRADE_BLANK, firstBuyFills, firstBuyHintKey } from '../data/first-buy-fills';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { ridePatience } from '../ui/fit/patience';
import { composed, handLimit, SEED, toDefeat, windowOf } from './helpers';

const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
const BACK = 'back';
const DEFEAT = 'defeat';
const RING = 'defeat_boss_ring';
const TO_UPGRADES = 'run.result.upgrades';
const TO_MAIN = 'run.result.main_menu';
const UPGRADES = 'upgrades';
const KIND = 'menu.upgrades.up_';
const BUY_RANK = 'menu.upgrades.buy';
const TO_STORE = 'menu.main.store';
const STORE_ITEM = 'menu.store.item.';
const BUY_ITEM = 'menu.store.buy';
const NONE = 0;
const ONE = 1;
/** A purse a test can buy from: more than the wallet may hold, so the save lays it on its bound (tests/app/save-wiring.test.ts). Not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;
/** The first and the last window of the showcase. */
const ASKED = [WINDOWS[NONE]!, WINDOWS[WINDOWS.length - ONE]!];

/** The line's words about its blank: what stands before the thing's name and after it. */
const MARK = '\u00a7';
const [HEAD, TAIL] = words(firstBuyHintKey(), { [UPGRADE_BLANK]: MARK }).split(MARK) as [string, string];
/** The names the line may hold, as they stand in a sentence (tests/ui/binders/results-first-buy.test.ts). */
const FILLS = firstBuyFills().map(nameInSentence);

/** The first boss time of the first level on the wave clock, in ticks (the data's), and the patience of a ride to it and past it. */
const BOSS_AT = ticksOf(bossTimesS(ONE)[NONE]!);
const RIDE_MS = ridePatience(BOSS_AT + BOSS_AT);

interface Fallen { saves: Saves; core: Core; moment: string | null; wave: number; names: string[]; receipts: number }

const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const press = (core: Core, id: string): void => {
  expect(live(core), `${core.screen().id}/${core.screen().moment}: "${id}" is live`).toContain(id);
  expect(core.act(id), id).not.toBe('none');
};
/** The names the Defeat's line holds: one for each line of the screen that says the hint. */
function named(core: Core): string[] {
  return composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text.replace(/\s+/g, ' ').trim()] : []))
    .filter((text) => text.startsWith(HEAD) && text.endsWith(TAIL) && text.length > HEAD.length + TAIL.length)
    .map((text) => text.slice(HEAD.length, text.length - TAIL.length));
}

/** A first ride of the real field from the Title of a new save, kept alive until its first boss has begun, then lost; the Defeat stands, settled. */
async function fallenInTheRing(window: string, purse: boolean): Promise<Fallen> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  if (purse) await saves.changeAccount((draft) => { draft.gold = RICH; });
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  expect(core.act(RIDE)).toBe('screen');
  core.step();
  for (let n = NONE; core.state()!.stats.bossStartTicks.length === NONE; n += ONE) {
    const state = core.state()!;
    if (n > BOSS_AT + BOSS_AT || state.run.end !== null) throw new Error(`The ride did not reach its first boss: the wave clock stands at ${state.clock.wave} of ${BOSS_AT}, the screen is ${JSON.stringify(core.screen())}, the end ${JSON.stringify(state.run.end)}.`);
    // A hand of the ride (a card, a chest) is answered by its first live control; the Pause is never asked.
    if (state.run.overlay !== null) { const first = live(core).find((id) => id !== PAUSE); if (first !== undefined) core.act(first); }
    // LAID BY HAND: the rider who does nothing is kept whole until the boss has begun.
    state.rider.hp = state.rider.maxHp;
    core.step();
  }
  toDefeat(core);
  await saves.retry();
  for (let n = NONE; core.screen().id !== DEFEAT && n < handLimit(); n += ONE) core.step();
  expect(core.screen().id).toBe(DEFEAT);
  return { saves, core, moment: core.screen().moment, wave: core.state()!.clock.wave, names: named(core), receipts: Object.keys(saves.account().receipts).length };
}

/** The kinds of upgrade whose BUY is live from the Defeat's own UPGRADES with the wallet as it stands, by their names in a sentence; the Defeat stands again after. */
function coveredKinds(core: Core): string[] {
  press(core, TO_UPGRADES);
  expect(core.screen().id).toBe(UPGRADES);
  const covered: string[] = [];
  for (const kind of live(core).filter((id) => id.startsWith(KIND))) {
    core.act(kind);
    if (live(core).includes(BUY_RANK)) covered.push(nameInSentence(words(kind)));
  }
  press(core, BACK);
  expect(core.screen().id).toBe(DEFEAT);
  return covered;
}
/** The thing named can be bought with the wallet as it stands: a kind's BUY from the Defeat's own UPGRADES, a starter's from the Store. */
function buyIsLive(core: Core, name: string): void {
  expect(FILLS, `"${name}" is a kind of upgrade or a starter gold buys`).toContain(name);
  if (coveredKinds(core).includes(name)) return;
  press(core, TO_MAIN);
  press(core, TO_STORE);
  const item = live(core).find((id) => id.startsWith(STORE_ITEM) && nameOf(id.slice(STORE_ITEM.length)) === name);
  expect(item, `"${name}" stands in the Store`).toBeDefined();
  core.act(item!);
  expect(live(core), `the wallet covers "${name}": its BUY is live`).toContain(BUY_ITEM);
}

describe.each(ASKED)('%s: the first defeat inside the first boss\'s ring points to what the gold can buy (LR58; exact rules l.143, I2; SCREENS-run.md l.1358; OWED O2964)', (window) => {
  let rich: Fallen | undefined;

  beforeAll(async () => { rich = await fallenInTheRing(window, true); }, RIDE_MS);

  it('the bed (a guard): the Defeat of the real field at the first boss time is the ring\'s moment, the save\'s first and only defeat', () => {
    expect(rich!.moment).toBe(RING);
    expect(rich!.wave, 'at or after the first boss time').toBeGreaterThanOrEqual(BOSS_AT);
    expect(rich!.receipts, 'the save holds this defeat and no other').toBe(ONE);
  });

  it('with a purse that covers a thing, the Defeat in the ring shows the line once, and the thing it names can be bought', () => {
    expect(rich!.names.length, 'the Defeat says once what the gold can buy').toBe(ONE);
    buyIsLive(rich!.core, rich!.names[NONE]!);
  });
});

describe(`${ASKED[NONE]!}: the first defeat inside the first boss's ring, the ride's own pay alone (LR58: "if any, using current costs")`, () => {
  let plain: Fallen | undefined;
  let covered: string[] = [];

  beforeAll(async () => { plain = await fallenInTheRing(ASKED[NONE]!, false); covered = coveredKinds(plain.core); }, RIDE_MS);

  it('the bed (a guard): the same Defeat, in the ring, the save\'s first and only', () => {
    expect(plain!.moment).toBe(RING);
    expect(plain!.receipts).toBe(ONE);
  });

  it('where a kind\'s BUY is live with that pay, the Defeat shows the line once and it names a thing whose BUY is live; where none is, a line it shows names a thing that pay covers', () => {
    if (covered.length > NONE) expect(plain!.names.length, `the pay covers ${covered.join(', ')}: the Defeat says once what the gold can buy`).toBe(ONE);
    expect(plain!.names.length).toBeLessThanOrEqual(ONE);
    for (const name of plain!.names) buyIsLive(plain!.core, name);
  });
});
