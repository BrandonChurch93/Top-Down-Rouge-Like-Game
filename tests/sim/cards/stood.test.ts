// THE RULE LINES OF THE CARDS THAT NO TEST HELD (the lead's cch183 of Dec 10, 2026, 10:08 PM MT: "in a scratch
// copy change one rule line at a time, see whether a test goes red, and write tests for the changes that
// stood; tests alone"). The sweep of Dec 10, 2026 changed one line at a time in src/sim/cards/ (hand.ts,
// index.ts, pool.ts, told.ts, unread.ts, xp.ts) and rode the tests of tests/sim/cards/ and tests/sim/chests/
// after each change. Each test below names the line whose change stood and the rule that line carries; each
// was red under that change and is green on the file as it is written.
//
// No number of the game is typed: every expected number is the data's setting, the data's own list or the
// rules' own answer on a state laid by hand. ONE and NONE count things of the test.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stubModules } from '../../../src/sim/contract/index';
import type { DataId, State } from '../../../src/sim/contract/index';
import { SKIP_FLOOR_XP } from '../../../src/sim/cards/index';
import { canReroll, dealHand, itemCard, legalPicks, poolOf, refillItem, withFallbacks } from '../../../src/sim/cards/hand';
import { RELIC_IDS, WEAPON_IDS, cardWeights, stableIndex } from '../../../src/sim/cards/pool';
import { xpNeed } from '../../../src/sim/cards/xp';
import { answer, carry, firstRank, handOf, openQueued, rig } from './helpers';
import { CARRIED_FILE_MS } from './helpers';

/** Every test of this file reads the data's carried tables: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const ONE = 1;
const NONE = 0;
const HAND = settingNumber('hand_size');
const EARLY = settingNumber('early_new_weapon_hands');
/** A hand after the early ones: its guarantee is a carried rank and no loan is pinned in it. */
const LATE = EARLY + ONE;
const relicA = RELIC_IDS[0]!;

/** Flags every legal item but the ones kept, so that the legal picks are exactly those, in the pool's order. */
function onlyLegal(state: State, kept: readonly DataId[]): void {
  for (const item of legalPicks(state)) if (!kept.includes(item)) state.build.banished.push(item);
  expect(legalPicks(state)).toEqual(poolOf(state).filter((item) => kept.includes(item)));
}

/** A stream that always says `u`: the draw's walk is then read at one known point. */
const saying = (u: number) => ({ next: () => u }) as unknown as Parameters<typeof refillItem>[1];

describe('the stable order (pool.ts l.117, stableIndex: "the weapons of the catalogue, then the relics of the plan\'s table")', () => {
  it('gives every weapon its place in the catalogue and every relic its place after the weapons, no two the same', () => {
    const order = [...WEAPON_IDS, ...RELIC_IDS];
    expect(order.length).toBeGreaterThan(WEAPON_IDS.length);
    expect(order.map(stableIndex)).toEqual(order.map((_, place) => place));
  });

  it('the pool of a Ride stands in that order', () => {
    const places = poolOf(rig().state).map(stableIndex);
    expect(places.length).toBeGreaterThan(ONE);
    expect(places).toEqual([...places].sort((a, b) => a - b));
    expect(new Set(places).size).toBe(places.length);
  });
});

describe('a carried relic that is banished (hand.ts l.50, isRankTarget; exact-rules A5: "neither banished nor closed")', () => {
  it('is no rank target: the chests are told no rank for it and a grant of it is refused', () => {
    const r = rig();
    const weapon = r.state.meta.start.loadout.starter;
    carry(r.state, weapon, firstRank());
    carry(r.state, relicA, firstRank());
    const ranks = () => r.ctx.modules.cards.legalRanks(r.state, r.ctx);
    expect(ranks()).toEqual([weapon, relicA]);
    r.state.build.banished.push(relicA);
    expect(ranks()).toEqual([weapon]);
    expect(() => r.ctx.modules.cards.grant(r.state, r.ctx, relicA)).toThrow();
    expect(r.state.build.relics.map((slot) => slot.rank)).toEqual([firstRank()]);
  });

  it('nor is one that a fusion closed', () => {
    const r = rig();
    carry(r.state, relicA, firstRank());
    r.state.build.closed.push(relicA);
    expect(r.ctx.modules.cards.legalRanks(r.state, r.ctx)).toEqual([]);
  });
});

describe('the weight of a new weapon (hand.ts l.86, weightOf; card_weights, BALANCE.md l.999: the bracket\'s weight in the first early_new_weapon_hands hands)', () => {
  it('is the early one up to the last early hand and the plain one from the hand after it', () => {
    const w = cardWeights();
    expect(w.newWeaponEarly).not.toBe(w.newWeapon);
    const r = rig();
    const weapon = poolOf(r.state).find((id) => WEAPON_IDS.includes(id))!;
    // No weapon is carried, so no relic is a recipe relic: the relic's weight is the other relic's.
    onlyLegal(r.state, [weapon, relicA]);
    // The share of the walk the weapon holds under each weight, and a point between the two.
    const early = w.newWeaponEarly / (w.newWeaponEarly + w.otherRelic);
    const plain = w.newWeapon / (w.newWeapon + w.otherRelic);
    const between = (early + plain) / (ONE + ONE);
    const drawn = (handNo: number) => refillItem(r.state, saying(between), [], false, handNo).item;
    const [underEarly, underPlain] = early > plain ? [weapon, relicA] : [relicA, weapon];
    for (let handNo = ONE; handNo <= EARLY; handNo++) expect(drawn(handNo), `hand ${handNo}`).toBe(underEarly);
    expect(drawn(LATE)).toBe(underPlain);
  });
});

describe('a reserve that is no longer legal (exact-rules C3: "Validate after each committed change and just before that hand opens. If no longer legal, release and refund the charge")', () => {
  it('is not dealt (hand.ts l.126, dealHand)', () => {
    const r = rig();
    carry(r.state, r.state.meta.start.loadout.starter, firstRank());
    const held = legalPicks(r.state).find((item) => RELIC_IDS.includes(item))!;
    r.state.xp.held = held;
    r.state.build.banished.push(held);
    const deal = r.ctx.draw('levelUp', LATE, NONE, (stream) => dealHand(r.state, stream, LATE));
    expect(deal.items.length).toBe(HAND);
    expect(deal.items).not.toContain(held);
    expect(deal.arrived).toBeNull();
  });

  it('is released when the next hand opens, and its charge comes back (index.ts l.128, openHand)', () => {
    const r = rig();
    carry(r.state, r.state.meta.start.loadout.starter, firstRank());
    const held = legalPicks(r.state).find((item) => RELIC_IDS.includes(item))!;
    r.state.xp.held = held;
    r.state.charges.hold -= ONE;
    const holds = r.state.charges.hold;
    r.state.build.banished.push(held);
    const open = openQueued(r);
    expect(r.state.xp.held).toBeNull();
    expect(r.state.charges.hold).toBe(holds + ONE);
    expect(open.cards.map((card) => card.item)).not.toContain(held);
    expect(open.landedAt).toBeNull();
  });
});

describe('a fallback card (hand.ts l.166, fallbackCard; exact-rules B3: Heal, then Gold)', () => {
  it('names no item, is under the first rank, and is neither new, held nor guaranteed', () => {
    const cards = withFallbacks([]);
    expect(cards.map((card) => card.kind)).toEqual(['heal', 'gold']);
    for (const card of cards) {
      expect(card.item).toBeNull();
      expect(card.rank).toBeLessThan(firstRank());
      expect([card.isNew, card.held, card.guaranteed]).toEqual([false, false, false]);
    }
  });
});

describe('a Reroll with one legal item outside the hand (hand.ts l.194, canReroll; exact-rules C2: "If no different legal choice set exists under these rules, dim Reroll and consume nothing")', () => {
  it('is ready with one item outside, and dim with none', () => {
    const r = rig();
    const legal = legalPicks(r.state);
    const inHand = legal.slice(0, HAND);
    const outside = legal[HAND]!;
    expect(inHand.length).toBe(HAND);
    onlyLegal(r.state, [...inHand, outside]);
    const cards = inHand.map((item) => itemCard(r.state, item, false, false));
    expect(canReroll(r.state, cards, LATE)).toBe(true);
    r.state.build.banished.push(outside);
    expect(canReroll(r.state, cards, LATE)).toBe(false);
  });
});

describe('the refill of a banished place (hand.ts l.225, l.227, refillItem; exact-rules C4: "Prefer the old guarantee category if one is still legal and not already on the hand. Otherwise use any fresh legal item")', () => {
  /** A weapon carried under the cap (the one item of the late guarantee's category) among new items. */
  function oneCarried() {
    const r = rig();
    const carried = r.state.meta.start.loadout.starter;
    carry(r.state, carried, firstRank());
    expect(legalPicks(r.state).length).toBeGreaterThan(HAND);
    const refill = (wasGuaranteed: boolean) => r.ctx.draw('levelUp', LATE, ONE, (stream) => refillItem(r.state, stream, [], wasGuaranteed, LATE));
    return { r, carried, refill };
  }

  it('with one item of the category outside the hand: that item, and it holds the guarantee', () => {
    const { carried, refill } = oneCarried();
    expect(refill(true)).toEqual({ item: carried, guaranteed: true });
  });

  it('with none of the category outside the hand: another legal item, and it holds no guarantee', () => {
    const { r, carried, refill } = oneCarried();
    r.state.build.banished.push(carried);
    const given = refill(true);
    expect(given.item).not.toBeNull();
    expect(given.item).not.toBe(carried);
    expect(given.guaranteed).toBe(false);
  });

  it('for a place that held no guarantee: a legal item that holds none', () => {
    const { refill } = oneCarried();
    const given = refill(false);
    expect(given.item).not.toBeNull();
    expect(given.guaranteed).toBe(false);
  });
});

describe('the level by the minute (index.ts l.61, l.62, l.96, noteLevel; its own comment: "written here at each level-up, by the clock\'s minute", "a minute with no level-up is filled with the level held before it")', () => {
  it('writes the level reached at its minute, and the level held before in each minute that passed with none', () => {
    const r = rig();
    const levelUp = (times: number) => {
      let need = NONE;
      for (let n = NONE; n < times; n++) need += xpNeed(r.state.xp.level + n);
      r.ctx.modules.cards.gainXp(r.state, r.ctx, need, 'gem');
    };
    const start = r.state.xp.level;
    expect(r.state.stats.levelByMinute).toEqual([]);
    // Two minutes pass with no level-up, then one level-up in the third.
    const quiet = ONE + ONE;
    r.state.clock.minute = quiet;
    levelUp(ONE);
    expect(r.state.xp.level).toBe(start + ONE);
    expect(r.state.stats.levelByMinute).toEqual([...Array.from({ length: quiet }, () => start), start + ONE]);
    // One minute more with none, then two level-ups in one minute: the minute reads the last.
    r.state.clock.minute = quiet + quiet;
    levelUp(ONE + ONE);
    expect(r.state.stats.levelByMinute).toEqual([...Array.from({ length: quiet }, () => start), start + ONE, start + ONE, start + ONE + ONE + ONE]);
  });
});

describe('a gain of no experience (index.ts l.83, gainXp)', () => {
  it('says nothing and changes nothing', () => {
    const r = rig();
    const xp = structuredClone(r.state.xp);
    r.ctx.takeEvents();
    r.ctx.modules.cards.gainXp(r.state, r.ctx, NONE, 'gem');
    expect(r.ctx.takeEvents()).toEqual([]);
    expect(r.state.xp).toEqual(xp);
  });
});

describe('a grant (index.ts l.119, grant; its own comment, of the lead\'s ruling of Dec 8, 2026: "The knight\'s most follows the build at the pick, not at the world\'s next tick")', () => {
  it('has the rider follow the build once, after the weapons are built again', () => {
    const said: string[] = [];
    const stubs = stubModules();
    const r = rig({
      modules: {
        weapons: { ...stubs.weapons, rebuild: () => { said.push('rebuild'); } },
        rider: { ...stubs.rider, follow: () => { said.push('follow'); } },
      },
    });
    r.ctx.modules.cards.grant(r.state, r.ctx, relicA);
    expect(said).toEqual(['rebuild', 'follow']);
    expect(r.state.build.relics.map((slot) => slot.item)).toEqual([relicA]);
  });
});

describe('the tick of the first card (index.ts l.139, openHand; the contract\'s stats.firstCardTick)', () => {
  it('is the tick the first hand opened on, and a later hand leaves it', () => {
    const r = rig();
    carry(r.state, r.state.meta.start.loadout.starter, firstRank());
    expect(r.state.stats.firstCardTick).toBeLessThan(NONE);
    const wait = r.ctx.ticks(settingNumber('card_input_delay_s'));
    expect(wait).toBeGreaterThan(NONE);
    r.state.clock.tick = wait;
    const first = openQueued(r);
    expect(r.state.stats.firstCardTick).toBe(wait);
    answer(r, { type: 'pick', position: first.cards.findIndex((card) => card.item !== null) });
    expect(r.state.run.overlay).toBeNull();
    r.state.clock.tick = wait + wait;
    openQueued(r);
    expect(r.state.stats.firstCardTick).toBe(wait);
  });
});

describe('a Skip (index.ts l.170, l.174, skip; exact-rules C5: "rounded down in the smallest XP unit and never less than 1 (LR234)")', () => {
  /** A hand whose paid cost times skip_xp_share is no whole number and is over the least credit. */
  function brokenCost(r: ReturnType<typeof rig>): number {
    const share = settingNumber('skip_xp_share');
    for (let level = r.state.xp.level, tried = NONE; tried < HAND * HAND * HAND; level++, tried++) {
      const credit = xpNeed(level) * share;
      if (Math.floor(credit) !== Math.ceil(credit) && Math.floor(credit) >= SKIP_FLOOR_XP) return xpNeed(level);
    }
    throw new Error('No level-up of the list costs an amount whose skip_xp_share is broken and over the least credit');
  }

  it('credits the cost times skip_xp_share rounded DOWN where the product is no whole number', () => {
    const r = rig();
    carry(r.state, r.state.meta.start.loadout.starter, firstRank());
    const cost = brokenCost(r);
    const want = Math.floor(cost * settingNumber('skip_xp_share'));
    expect(want).toBeLessThan(cost * settingNumber('skip_xp_share'));
    const open = openQueued(r, cost);
    r.ctx.takeEvents();
    answer(r, { type: 'skip' });
    const events = r.ctx.takeEvents();
    expect(events.filter((e) => e.type === 'handSkipped')).toEqual([expect.objectContaining({ handNo: open.handNo, xp: want })]);
    expect(events.filter((e) => e.type === 'xpGained')).toEqual([expect.objectContaining({ amount: want, source: 'skip' })]);
  });

  it('asks for the checkpoint a pick asks for', () => {
    const r = rig();
    carry(r.state, r.state.meta.start.loadout.starter, firstRank());
    openQueued(r);
    r.ctx.asks.length = NONE;
    answer(r, { type: 'skip' });
    expect(r.state.run.overlay).toBeNull();
    expect(r.ctx.asks).toEqual(['afterPick']);
  });
});

describe('a Banish (index.ts l.215, banish: the hand\'s draws are numbered, one a tool used)', () => {
  it('moves the hand on to its next draw, as a Reroll does', () => {
    const r = rig();
    carry(r.state, r.state.meta.start.loadout.starter, firstRank());
    const open = openQueued(r);
    const before = open.op;
    const position = open.cards.findIndex((card) => card.item !== null);
    answer(r, { type: 'banish', position });
    expect(handOf(r.state).banishAsk).toBe(position);
    expect(handOf(r.state).op).toBe(before);
    answer(r, { type: 'confirm' });
    expect(r.state.build.banished.length).toBe(ONE);
    expect(handOf(r.state).op).toBe(before + ONE);
  });
});
