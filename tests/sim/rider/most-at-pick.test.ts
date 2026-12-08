// THE KNIGHT'S MOST FOLLOWS THE BUILD AT THE PICK (the lead's order and ruling of Dec 8, 2026, 10:28 AM MT:
// "at the rise, so at the pick; the guard stays on every gate").
// The plan: game-plan/BALANCE-build.md l.40, "When max HP rises, raise current HP by the same HP delta,
// without overflow" (it names no time: the ruling does); game-plan/GAME-PLAN-exact-rules.md l.25, B3, "Heal
// gives `full_build_heal` of current maximum health, capped at that maximum".
// THE FINDING (the contract builder's bed, as the order tells it): Troll's Heart taken from a hand; the next
// hand opened in the same call and stood for 21 gates while the world's clock stood; through them rider.maxHp
// stayed the old most, since the rider followed build.derived.maxHp only from his own doors of the world's
// tick, and no door a pick calls was among them.
// What is held here, on a made state with the real cards, the real weapons and the real rider (no loop: the
// hands are opened and answered by the test's hand, as the loop's gate would):
//  (1) a rank of Troll's Heart taken from a hand while a second hand is owed: at once, and still with the
//      second hand standing, rider.maxHp is build.derived.maxHp and his health has risen by the rise;
//  (2) a Heal picked from that second hand gives full_build_heal of the NEW most;
//  (3) ruling O11 kept: a rider at zero health gains nothing by the rise; his most follows all the same;
//  (4) the grant as a chest makes it (the cards' door `grant`, src/sim/chests/index.ts) follows too: Troll's
//      Heart new, its first rank, the finding's own case;
//  (5) the door `follow` itself, by the rider's hand: it follows a build that rose, tells no event, and
//      moves nothing where the most did not move.
// No number of the game is typed: the ranks are the data's, the most is the weapons' own sum of the build
// (build.derived.maxHp), and every health here is a sum of those.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { DataId, Fixture, SimEvent } from '../../../src/sim/contract/index';
import { cards } from '../../../src/sim/cards/index';
import { legalPicks, poolOf } from '../../../src/sim/cards/hand';
import { RELIC_IDS, WEAPON_IDS } from '../../../src/sim/cards/pool';
import { rider } from '../../../src/sim/rider/index';
import { weapons } from '../../../src/sim/weapons/index';
import { answer, cap, carry, handOf, slotOfItem, slots } from '../cards/helpers';
import { TEST_LIMIT_MS } from './ride-limit';

const TWO = 1 + 1;
const HEART: DataId = 'relic_trolls_heart';
/** The share of the most a Heal of a full build gives (exact-rules B3). */
const HEAL = settingNumber('full_build_heal');

type Healed = Extract<SimEvent, { type: 'riderHealed' }>;

/** The real cards, weapons and rider on a made state; every other module the contract's stub. */
const bed = (): Fixture => makeFixture({ modules: { cards, weapons, rider } });

/** The build is made anew and the knight stands on it, as after a tick of the world: his most is the build's. */
function settle(f: Fixture, hp: (most: number) => number): number {
  f.ctx.modules.weapons.rebuild(f.state, f.ctx);
  const most = f.state.build.derived.maxHp;
  f.state.rider.maxHp = most;
  f.state.rider.hp = hp(most);
  return most;
}

/**
 * Both rows full and every slot at rank_cap but Troll's Heart, one rank under it: the one legal card of a
 * hand is its last rank (exact-rules J1), and the hand after it holds the fallbacks alone, Heal and Gold.
 */
function oneRankShort(f: Fixture): void {
  const { weapons: weaponSlots, relics: relicSlots } = slots();
  const carried = new Set(f.state.build.weapons.map((s) => s.item));
  for (const s of f.state.build.weapons) s.rank = cap();
  for (const item of poolOf(f.state).filter((id) => WEAPON_IDS.includes(id) && !carried.has(id)).slice(0, weaponSlots - carried.size)) carry(f.state, item, cap());
  carry(f.state, HEART, cap() - 1);
  for (const item of RELIC_IDS.filter((id) => id !== HEART).slice(0, relicSlots - 1)) carry(f.state, item, cap());
  expect(legalPicks(f.state)).toEqual([HEART]);
}

/** Two hands are owed, as two levels gained in one tick; the first is opened. */
function twoOwed(f: Fixture): void {
  const cost = f.ctx.modules.cards.xpForNextLevel(f.state, f.ctx);
  for (let n = 0; n < TWO; n++) f.state.xp.handQueue.push({ level: f.state.xp.level, cost });
  f.ctx.modules.cards.openHand(f.state, f.ctx);
}

/** Troll's Heart is picked from the open hand, and the hand owed after it is opened: it stands. */
function pickHeart(f: Fixture): void {
  const first = handOf(f.state);
  const at = first.cards.findIndex((c) => c.item === HEART);
  expect(at).toBeGreaterThanOrEqual(0);
  answer(f, { type: 'pick', position: at });
  expect(f.state.run.overlay).toBeNull();
  f.ctx.modules.cards.openHand(f.state, f.ctx);
  expect(handOf(f.state).handNo).toBe(first.handNo + 1);
}

describe('the knight\'s most follows the build at the pick (BALANCE-build.md l.40; the lead\'s ruling of Dec 8, 2026)', () => {
  it('(1) Troll\'s Heart taken from a hand while a second hand is owed: with the second hand standing his most is the build\'s, and his health has risen by the same amount', () => {
    const f = bed();
    oneRankShort(f);
    const old = settle(f, (most) => most / TWO);
    const hp = f.state.rider.hp;
    twoOwed(f);
    const tick = f.state.clock.tick;
    pickHeart(f);
    const most = f.state.build.derived.maxHp;
    // The premise: the pick raised the build's most, and the world's clock stood.
    expect(slotOfItem(f.state, HEART).rank).toBe(cap());
    expect(most).toBeGreaterThan(old);
    expect(f.state.clock.tick).toBe(tick);
    expect(f.state.rider.maxHp).toBe(most);
    expect(f.state.rider.hp).toBe(hp + (most - old));
  }, TEST_LIMIT_MS);

  it('(2) a Heal picked from that second hand gives full_build_heal of the NEW most (exact-rules B3)', () => {
    const f = bed();
    oneRankShort(f);
    // His health is low enough that neither the rise nor the Heal meets the cap: the Heal's whole amount is seen.
    const old = settle(f, (most) => (most - HEAL * most) / (TWO + TWO));
    const hp = f.state.rider.hp;
    twoOwed(f);
    pickHeart(f);
    const most = f.state.build.derived.maxHp;
    const risen = hp + (most - old);
    expect(risen + HEAL * most).toBeLessThan(most);
    expect(hp).toBeGreaterThan(0);
    const second = handOf(f.state);
    const at = second.cards.findIndex((c) => c.kind === 'heal');
    expect(at).toBeGreaterThanOrEqual(0);
    f.ctx.takeEvents();
    answer(f, { type: 'pick', position: at });
    const healed = f.ctx.takeEvents().filter((e): e is Healed => e.type === 'riderHealed');
    expect(healed.map((e) => [e.amount, e.source])).toEqual([[HEAL * most, 'full_build_heal']]);
    // Not the old most's share: the two differ.
    expect(HEAL * most).toBeGreaterThan(HEAL * old);
    expect(f.state.rider.hp).toBe(risen + HEAL * most);
    expect(f.state.rider.maxHp).toBe(most);
  }, TEST_LIMIT_MS);

  it('(3) ruling O11 kept: a rider at zero health gains nothing by the rise, and his most follows all the same', () => {
    const f = bed();
    oneRankShort(f);
    const old = settle(f, () => 0);
    twoOwed(f);
    pickHeart(f);
    expect(f.state.build.derived.maxHp).toBeGreaterThan(old);
    expect(f.state.rider.maxHp).toBe(f.state.build.derived.maxHp);
    expect(f.state.rider.hp).toBe(0);
  }, TEST_LIMIT_MS);

  it('(4) a grant as a chest makes it (the cards\' door grant): Troll\'s Heart new, at its first rank, and his most and his health follow at once', () => {
    const f = bed();
    const old = settle(f, (most) => most / TWO);
    const hp = f.state.rider.hp;
    expect(f.state.build.relics.some((s) => s.item === HEART)).toBe(false);
    f.ctx.modules.cards.grant(f.state, f.ctx, HEART);
    const most = f.state.build.derived.maxHp;
    expect(most).toBeGreaterThan(old);
    expect(f.state.rider.maxHp).toBe(most);
    expect(f.state.rider.hp).toBe(hp + (most - old));
  }, TEST_LIMIT_MS);

  it('(5) the door follow by the rider\'s hand: it follows a build that rose and tells no event; called again, with the most unmoved, it moves nothing', () => {
    const f = bed();
    const old = settle(f, (most) => most / TWO);
    const hp = f.state.rider.hp;
    carry(f.state, HEART, cap());
    f.ctx.modules.weapons.rebuild(f.state, f.ctx);
    const most = f.state.build.derived.maxHp;
    expect(most).toBeGreaterThan(old);
    f.ctx.takeEvents();
    f.ctx.modules.rider.follow(f.state, f.ctx);
    expect([f.state.rider.maxHp, f.state.rider.hp]).toEqual([most, hp + (most - old)]);
    const stood = JSON.stringify(f.state);
    f.ctx.modules.rider.follow(f.state, f.ctx);
    expect(JSON.stringify(f.state)).toBe(stood);
    expect(f.ctx.takeEvents()).toEqual([]);
  }, TEST_LIMIT_MS);
});
