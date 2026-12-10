// The finds of Land 7 (the lead's order of Dec 9, 2026, 1:51 PM MT, step 2: "the rule of the land, its finds")
// read against the data and the rules, and the loan ridden once on the real loop. All of it AGREES today:
// these are plain tests, no expected fail.
//
// THE FOUND WEAPON. game-plan/GAME-PLAN-exact-rules.md l.67 (E1): "Iron Snares, Plague Mire, Cinder Hatchets,
//   Rime Glaive, Saint's Ray and Storm Falcons at the third level of LA2 through LA7, in that order"; "If not
//   bought at Ride, add only that level's loan". l.69 (E2): "On opening the first hand the scheduled unbought
//   loan is a guaranteed legal new-weapon choice ... before other draws." l.75 (E5): "Before purchase, every
//   later Ride on this reveal level lends it again; no other level lends it." game-plan/GAME-PLAN-catalogue.md
//   l.28: Storm Falcons, "Reveal in LA7 level 3", 1,300. game-plan/BALANCE.md l.429: the price of a found
//   weapon is "400 + 150 x (land of the reveal - 1) (D32)".
//   The rules: the reveal schedule and the loan of a Ride (src/sim/cards/pool.ts, REVEAL_SCHEDULE, loanAt),
//   read from the weapons table; the store's lock of the weapon is read from the catalogue's row. The two
//   are two places of the plan, and this file holds them against each other.
//   ON THE REAL LOOP: the riders' rides lay no loan of their own (bots/levels-ride.ts, levelRide: only "a
//   rider who holds a weapon starts with it as the level's loan"), so no table of the land's rides shows
//   it. Here one ride of the reveal level is started with the loan the rules give, and ended at its first
//   hand.
// THE ARMOUR AND THE MOUNT. GAME-PLAN-catalogue.md l.43: Fae Court, "First clear LA7 level 10", 1,500; l.149:
//   `mount_ninth`, the White Hart, opened by the first clear of the Queen. game-plan/ENEMIES-lords.md l.560:
//   her first clear opens Land 8. The Queen's kill on the real loop says the mount and the land it opens
//   (MEASURED in the ride of the land's last level, tests/lands/la7/rides/LA7.10-met.md); here the data's two
//   sayings of it are held against each other.
//
// No number of the game is typed here: a level is the data's, a price the catalogue's or the settings', a
// kind of lock one of the data's own words (views.unlocks.kinds).
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { armourSetPrice, catalogue, lordFightOfLand, unlockOf, views } from '../../../src/data/index';
import { levelId } from '../../../src/sim/contract/index';
import type { DataId, LevelId } from '../../../src/sim/contract/index';
import { REVEAL_SCHEDULE, loanAt } from '../../../src/sim/cards/index';
import { data } from '../../bots/files';
import { LA7_LOOP_MS } from './limits';
import { LAND_CODE, LEVELS, WATCHED, land, rideOf } from './ride';
import type { Facts } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** Two kinds of lock, in the data's own words (views.unlocks.kinds): found in a level; opened by a lord's fall. */
const FOUND = 'found';
const LORD = 'lord';
/** The catalogue's column of a price in gold, and the table of the mounts as a lock names it. */
const PRICE = 'Price (gold)';
const MOUNTS = 'mounts';
/** The two settings of a found weapon's price (BALANCE.md l.429). */
const PRICE_BASE = 'price_found_weapon_base';
const PRICE_STEP = 'price_found_weapon_step';

/** Every entry of the store and the mounts that a lock of one kind ties to this land, with its lock. */
const locked = (kind: string) => views.unlocks.order.map((id) => ({ id, lock: unlockOf(id) })).filter(({ lock }) => lock.kind === kind && lock.land === LAND_CODE);

/** The catalogue's price in gold of an entry, from whichever group holds it with a price. */
function priceOf(id: string): number {
  for (const group of Object.values(catalogue)) {
    const cell = group.items[id]?.[PRICE] as { kind?: string; value?: number } | undefined;
    if (cell?.kind === 'number' && typeof cell.value === 'number') return cell.value;
  }
  throw new Error(`The catalogue gives ${id} no price in gold`);
}

/** The land's rows of the reveal schedule, and the level and weapon the store's locks name as found in the land. */
const LENT = REVEAL_SCHEDULE.filter((row) => LEVELS.includes(row.level));
const FOUND_HERE = locked(FOUND).map(({ id, lock }) => ({ level: levelId({ land: land.number, level: lock.level ?? Number.NaN }), weapon: id as DataId }));
/** The land's last level, the lord's. */
const LAST = land.levels[land.levels.length - 1]!;
/** The first land's number, so that "land of the reveal - 1" counts lands past the first. */
const FIRST_LAND = Math.min(...data.tables.levels.map((l) => l.number));

describe('the finds of Land 7, the data and the rules', () => {
  it('the land lends something: the schedule and the store both name a find in it', () => {
    expect(LENT.length).toBeGreaterThan(0);
    expect(FOUND_HERE.length).toBeGreaterThan(0);
  });

  it('the reveal schedule of the rules lends in the land what the store\'s locks say is found in it, on the same level (E1; the catalogue\'s "Reveal in")', () => {
    expect(LENT.map((row) => ({ level: row.level, weapon: row.weapon }))).toEqual(FOUND_HERE);
  });

  it('a Ride on the reveal level is lent the weapon while it is not bought, and no more once it is (E5)', () => {
    for (const { level, weapon } of LENT) {
      expect(loanAt(level, []), level).toBe(weapon);
      expect(loanAt(level, [weapon]), level).toBeNull();
    }
  });

  it('no other level of the land lends anything (E5: "no other level lends it")', () => {
    const lending = new Set<LevelId>(LENT.map((row) => row.level));
    for (const level of LEVELS) if (!lending.has(level)) expect(loanAt(level, []), level).toBeNull();
  });

  it('the found weapon\'s price is the base and one step for each land past the first (BALANCE.md l.429, D32)', () => {
    for (const { weapon } of LENT) expect(priceOf(weapon), weapon).toBe(data.number(PRICE_BASE) + data.number(PRICE_STEP) * (land.number - FIRST_LAND));
  });

  it('the land\'s armour is opened by the first clear of its last level, and its price in gold is the catalogue\'s', () => {
    const armour = locked(LORD).filter(({ lock }) => lock.table !== MOUNTS);
    expect(armour.length).toBeGreaterThan(0);
    for (const { id, lock } of armour) {
      expect(lock.level, id).toBe(LAST.level);
      expect(armourSetPrice(id), id).toBe(priceOf(id));
    }
  });

  it('the lord\'s first clear gives the mount whose lock names the land\'s last level and its lord, and opens the next land', () => {
    const fight = lordFightOfLand(LAND_CODE);
    const clear = fight.firstClear;
    const mounts = locked(LORD).filter(({ lock }) => lock.table === MOUNTS);
    expect(mounts.map(({ id }) => id)).toEqual([clear.mount]);
    expect(mounts[0]!.lock.level).toBe(LAST.level);
    expect(mounts[0]!.lock.lord).toBe(fight.name);
    expect(land.lord?.name).toBe(fight.name);
    const next = [...data.tables.levels].sort((x, y) => x.number - y.number).find((l) => l.number > land.number);
    expect(next).toBeDefined();
    expect(clear.opensLand).toBe(next?.code);
  });
});

describe('the loan of the land\'s reveal level on the real loop', () => {
  let rides: { level: LevelId; weapon: DataId; facts: Facts }[] = [];

  beforeAll(() => {
    // The ride is ended at the first world tick after its first hand opened: the hand is all this file reads.
    rides = LENT.map(({ level, weapon }) => ({ level, weapon, facts: rideOf(level, undefined, (_state, facts) => facts.hands.length > 0, loanAt(level, []) ?? undefined) }));
  });

  it('the ride came to a first hand and threw nothing', () => {
    expect(rides.length).toBe(LENT.length);
    for (const { level, facts } of rides) {
      expect(facts.thrown, level).toBeNull();
      expect(facts.end, level).toBe(WATCHED);
      expect(facts.hands.length, level).toBeGreaterThan(0);
    }
  });

  it('the first hand holds the loan as a new weapon that met the guarantee (E2)', () => {
    for (const { level, weapon, facts } of rides) {
      const first = facts.hands[0]!;
      const cards = first.cards.filter((card) => card.item === weapon);
      expect(cards.length, `${level}: ${JSON.stringify(first.cards)}`).toBeGreaterThan(0);
      for (const card of cards) {
        expect(card.kind, level).toBe('weapon');
        expect(card.isNew, level).toBe(true);
        expect(card.guaranteed, level).toBe(true);
      }
    }
  });

  // PICK (game-plan/GAME-PLAN-exact-rules.md l.69, E2: "a guaranteed legal new-weapon choice ... before other
  // draws"): the plan settles the order of the drawing, not the place of the card in the hand shown. Read here
  // as the hand's first card, which is what the rules do today; if the hand is ever shown in another order, this
  // one test goes and the one above stands.
  it('the loan is the first card dealt of that hand (E2: "before other draws")', () => {
    for (const { level, weapon, facts } of rides) expect(facts.hands[0]!.cards[0]?.item, level).toBe(weapon);
  });
});
