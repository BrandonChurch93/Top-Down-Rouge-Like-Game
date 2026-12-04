// S7 of work/PHASE-1-MAP.md, 3.8: the hand, its guarantee, its tools and the worked examples J1, J2, J3, J13
// and J14 of game-plan/GAME-PLAN-exact-rules.md, section J. Every expected number is read from the data or
// from the worked example's own text; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { fusions, proseNumber, settingNumber } from '../../../src/data/index';
import type { DataId, HandCard, State } from '../../../src/sim/contract/index';
import { SKIP_FLOOR_XP } from '../../../src/sim/cards/index';
import { legalPicks, poolOf } from '../../../src/sim/cards/hand';
import { ALWAYS_OPEN, RELIC_IDS, WEAPON_IDS } from '../../../src/sim/cards/pool';
import { answer, cap, carry, firstRank, fullBuild, handOf, numbersIn, openQueued, planTable, rig, slotOfItem, slots, worked } from './helpers';
import { CARRIED_FILE_MS } from './helpers';

/** Every test of this file reads the plan's carried tables or kept outputs: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const HAND = settingNumber('hand_size');
const EARLY = settingNumber('early_new_weapon_hands');
/** How many seeds a statistical reading takes: a size of the test, no number of the game. */
const SEEDS = Array.from({ length: HAND * HAND * HAND }, (_, i) => i + EARLY);
const kinds = (cards: HandCard[]) => cards.map((c) => c.kind);
const items = (cards: HandCard[]) => cards.map((c) => c.item);
const chargesOf = (state: State) => structuredClone(state.charges);
const relicA = RELIC_IDS[0]!;

describe('the pool of a first Ride (exact-rules A3; GAME-PLAN-systems.md, section 4)', () => {
  it('holds the weapons the plan\'s table opens from run 1, and every relic of the plan\'s table', () => {
    const table = planTable('GAME-PLAN-systems', (t) => t.header.includes('Starter or found') && t.header.includes('Relic'));
    const how = table.header.indexOf('Starter or found');
    const open = table.rows.filter((row) => row[how]!.startsWith('Starter') || row[how]!.startsWith('Open from run 1'));
    const relics = planTable('GAME-PLAN-systems', (t) => t.header.join('|') === 'Relic|Raises|Evolves');
    const pool = poolOf(rig().state);
    expect(pool.filter((id) => WEAPON_IDS.includes(id)).length).toBe(open.length);
    expect(pool.filter((id) => RELIC_IDS.includes(id)).length).toBe(relics.rows.length);
    expect(new Set(pool).size).toBe(pool.length);
    expect(ALWAYS_OPEN.length).toBe(open.length);
  });
});

describe('building a hand (exact-rules B2, B3)', () => {
  it(`the first early_new_weapon_hands hands hold a new weapon while a slot is free; never the same item twice`, () => {
    for (const seed of SEEDS) {
      const r = rig({ seed });
      carry(r.state, r.state.meta.start.loadout.starter, firstRank());
      for (let n = 1; n <= EARLY; n++) {
        const open = openQueued(r);
        expect(open.handNo).toBe(n);
        expect(open.cards.length).toBe(HAND);
        expect(open.cards.some((c) => c.kind === 'weapon' && c.isNew && c.guaranteed)).toBe(true);
        expect(new Set(items(open.cards)).size).toBe(HAND);
        for (const c of open.cards) expect(legalPicks(r.state)).toContain(c.item);
        answer(r, { type: 'pick', position: open.cards.findIndex((c) => c.guaranteed) });
        expect(r.state.run.overlay).toBeNull();
      }
      // From the next hand: a carried rank, when one exists.
      const next = openQueued(r);
      expect(next.handNo).toBe(EARLY + 1);
      expect(next.cards.some((c) => !c.isNew && c.item !== null && c.guaranteed)).toBe(true);
      expect(new Set(items(next.cards)).size).toBe(HAND);
    }
  });

  it('with no weapon slot free the early guarantee expires and the hand is still full of legal items', () => {
    const r = rig();
    for (const item of poolOf(r.state).filter((id) => WEAPON_IDS.includes(id)).slice(0, slots().weapons)) carry(r.state, item, cap());
    const open = openQueued(r);
    expect(open.cards.length).toBe(HAND);
    expect(open.cards.every((c) => c.kind === 'relic' && c.isNew && !c.guaranteed)).toBe(true);
  });

  it('a card states the exact rank change: rank 1 for a new item, one more for a carried one', () => {
    const r = rig();
    const starter = r.state.meta.start.loadout.starter;
    const slot = carry(r.state, starter, cap() - 1);
    r.state.xp.handsShown = EARLY;
    const open = openQueued(r);
    const card = open.cards.find((c) => c.item === starter)!;
    expect(card.rank).toBe(slot.rank + 1);
    expect(card.isNew).toBe(false);
    for (const c of open.cards.filter((c) => c.isNew)) expect(c.rank).toBe(firstRank());
  });

  it('a hand opened, closed and opened again from the same state draws nothing new (exact-rules H3)', () => {
    const r = rig();
    carry(r.state, r.state.meta.start.loadout.starter, cap() - 1);
    r.state.xp.handQueue.push({ level: r.state.xp.level, cost: r.ctx.modules.cards.xpForNextLevel(r.state, r.ctx) });
    const before = structuredClone(r.state);
    r.ctx.modules.cards.openHand(r.state, r.ctx);
    const first = structuredClone(handOf(r.state).cards);
    const draws = structuredClone(r.state.draws);
    expect(draws.levelUp.length).toBeGreaterThan(0);
    // The page is closed before any answer: the state of before the hand, with the draws the run has kept.
    Object.assign(r.state, structuredClone(before), { draws: structuredClone(draws) });
    r.ctx.modules.cards.openHand(r.state, r.ctx);
    expect(handOf(r.state).cards).toEqual(first);
    expect(r.state.draws).toEqual(draws);
  });

  it('the guard: no answer commits before card_input_delay_s has run on the gate\'s clock, for each new hand (exact-rules B5)', () => {
    const r = rig();
    carry(r.state, r.state.meta.start.loadout.starter, cap() - 1);
    r.state.xp.handQueue.push({ level: r.state.xp.level, cost: r.ctx.modules.cards.xpForNextLevel(r.state, r.ctx) });
    const open = openQueued(r);
    expect(open.inputFrom).toBe(r.state.run.gateTick + r.ctx.ticks(settingNumber('card_input_delay_s')));
    expect(open.inputFrom).toBeGreaterThan(r.state.run.gateTick);
    r.ctx.modules.cards.overlayInput(r.state, r.ctx, { type: 'pick', position: 0, tick: r.state.clock.tick });
    expect(r.state.run.overlay).toBe(open);
    r.state.run.gateTick = open.inputFrom - 1;
    r.ctx.modules.cards.overlayInput(r.state, r.ctx, { type: 'pick', position: 0, tick: r.state.clock.tick });
    expect(r.state.run.overlay).toBe(open);
    r.state.run.gateTick = open.inputFrom;
    r.ctx.modules.cards.overlayInput(r.state, r.ctx, { type: 'pick', position: 0, tick: r.state.clock.tick });
    expect(r.state.run.overlay).toBeNull();
    // The press that picked cannot pick the next hand.
    r.ctx.modules.cards.openHand(r.state, r.ctx);
    const second = handOf(r.state);
    r.ctx.modules.cards.overlayInput(r.state, r.ctx, { type: 'pick', position: 0, tick: r.state.clock.tick });
    expect(r.state.run.overlay).toBe(second);
  });
});

describe('the worked examples of the hand (exact-rules, section J)', () => {
  it('J1. One legal card: Relic A, Heal, Gold; Heal restores full_build_heal of the maximum and Relic A stays', () => {
    const j = worked('J1');
    const r = rig();
    fullBuild(r.state, poolOf(r.state));
    const slot = slotOfItem(r.state, relicA);
    slot.rank = cap() - 1;
    // The example's own ranks are those of the data: "Relic A rank 4 to 5".
    expect(numbersIn(j.result).slice(0, 2)).toEqual([slot.rank, cap()]);
    const open = openQueued(r);
    expect(kinds(open.cards)).toEqual(['relic', 'heal', 'gold']);
    expect(open.cards[0]).toMatchObject({ item: relicA, rank: cap(), isNew: false });
    answer(r, { type: 'pick', position: kinds(open.cards).indexOf('heal') });
    expect(r.heals).toEqual([{ amount: settingNumber('full_build_heal') * r.state.rider.maxHp, source: 'full_build_heal' }]);
    expect(j.result).toContain(`${new Intl.NumberFormat('en-US', { style: 'percent' }).format(settingNumber('full_build_heal'))} of maximum`);
    expect(slot.rank).toBe(cap() - 1);
    expect(r.gold).toEqual([]);
    expect(r.state.run.overlay).toBeNull();
    expect(r.ctx.asks).toContain('afterPick');
  });

  it('J2. No legal card: only Heal and Gold, all four tools dim with unchanged counters, Gold gives full_build_gold', () => {
    const j = worked('J2');
    const r = rig();
    fullBuild(r.state, poolOf(r.state));
    const open = openQueued(r);
    expect(kinds(open.cards)).toEqual(['heal', 'gold']);
    const before = chargesOf(r.state);
    expect(before.reroll).toBeGreaterThan(0);
    const xp = structuredClone(r.state.xp);
    answer(r, { type: 'reroll' });
    answer(r, { type: 'hold', position: 0 });
    answer(r, { type: 'banish', position: 0 });
    answer(r, { type: 'confirm' });
    answer(r, { type: 'skip' });
    expect(chargesOf(r.state)).toEqual(before);
    expect(r.state.xp).toEqual(xp);
    expect(r.state.build.banished).toEqual([]);
    expect(handOf(r.state).cards).toEqual(open.cards);
    answer(r, { type: 'pick', position: kinds(open.cards).indexOf('gold') });
    expect(r.gold).toEqual([{ amount: settingNumber('full_build_gold'), line: 'full_build_gold' }]);
    expect(j.result).toContain(`gives ${settingNumber('full_build_gold')} current-run gold`);
    expect(r.state.run.overlay).toBeNull();
  });

  it('J3. Two legal cards: A, B and Heal; no different legal set, so Reroll is disabled and no charge is lost', () => {
    const r = rig();
    fullBuild(r.state, poolOf(r.state));
    const a = r.state.build.relics[0]!;
    const b = r.state.build.weapons[0]!;
    a.rank = cap() - 1;
    b.rank = cap() - 1;
    r.state.xp.handsShown = EARLY;
    const open = openQueued(r);
    expect(new Set(items(open.cards).slice(0, HAND - 1))).toEqual(new Set([a.item, b.item]));
    expect(kinds(open.cards)[HAND - 1]).toBe('heal');
    const before = chargesOf(r.state);
    const cardsBefore = structuredClone(open.cards);
    expect(before.reroll).toBeGreaterThan(0);
    answer(r, { type: 'reroll' });
    expect(chargesOf(r.state)).toEqual(before);
    expect(handOf(r.state).cards).toEqual(cardsBefore);
    expect(r.ctx.takeEvents().some((e) => e.type === 'toolUsed')).toBe(false);
  });

  it('J13. Two queued level-ups and a Reroll: the same hand, its guaranteed new weapon, one Reroll spent; the second hand draws against the new build', () => {
    for (const seed of SEEDS.slice(0, HAND)) {
      const r = rig({ seed });
      const starter = r.state.meta.start.loadout.starter;
      carry(r.state, starter, firstRank());
      const first = r.ctx.modules.cards.xpForNextLevel(r.state, r.ctx);
      r.state.xp.level += 1;
      const second = r.ctx.modules.cards.xpForNextLevel(r.state, r.ctx);
      r.state.xp.level -= 1;
      r.ctx.modules.cards.gainXp(r.state, r.ctx, first + second, 'gem');
      expect(r.state.xp.handQueue.map((h) => h.cost)).toEqual([first, second]);
      r.ctx.modules.cards.openHand(r.state, r.ctx);
      const open = handOf(r.state);
      const shown = structuredClone(open.cards);
      expect(shown.some((c) => c.kind === 'weapon' && c.isNew && c.guaranteed)).toBe(true);
      const charges = chargesOf(r.state);
      const sent = [{ type: 'reroll' }];
      for (const input of sent) answer(r, input);
      const rerolled = handOf(r.state);
      expect(rerolled.handNo).toBe(open.handNo);
      expect(rerolled.cards.some((c) => c.kind === 'weapon' && c.isNew && c.guaranteed)).toBe(true);
      expect(items(rerolled.cards)).not.toEqual(items(shown));
      expect(new Set(items(rerolled.cards)).size).toBe(HAND);
      expect(charges.reroll - r.state.charges.reroll).toBe(sent.length);
      expect(r.ctx.takeEvents().filter((e) => e.type === 'toolUsed' && e.tool === 'reroll').length).toBe(sent.length);
      expect(r.state.xp.handQueue.length).toBe(EARLY - 1);
      const position = rerolled.cards.findIndex((c) => c.item !== null && c.item !== starter);
      const picked = rerolled.cards[position]!.item!;
      answer(r, { type: 'pick', position });
      expect(r.state.run.overlay).toBeNull();
      expect(slotOfItem(r.state, picked)).toBeDefined();
      expect(r.rebuilds.count).toBeGreaterThan(0);
      // The second hand: its own number, its own early guarantee, against the new build.
      r.ctx.modules.cards.openHand(r.state, r.ctx);
      const next = handOf(r.state);
      expect(next.handNo).toBe(open.handNo + 1);
      expect(next.cost).toBe(second);
      expect(next.cards.some((c) => c.kind === 'weapon' && c.isNew && c.guaranteed)).toBe(true);
      const again = next.cards.find((c) => c.item === picked);
      if (again) expect(again).toMatchObject({ isNew: false, rank: slotOfItem(r.state, picked).rank + 1 });
      // The previous input cannot pick again: the gate's clock has not moved.
      r.ctx.modules.cards.overlayInput(r.state, r.ctx, { type: 'pick', position, tick: r.state.clock.tick });
      expect(r.state.run.overlay).toBe(next);
      expect(r.state.xp.handQueue).toEqual([]);
    }
  });

  const comet = Object.entries(fusions).find(([, f]) => f.armoury['Shown name'] === 'Comet Flail');
  const fireball = WEAPON_IDS.find((id) => comet?.[1].parents.includes(id) && id.startsWith('fire'))!;
  const flail = comet![1].parents.find((id) => id !== fireball)!;
  const j14 = (relics: number) => {
    const r = rig({ start: { poolUnlocks: [fireball, flail] } });
    const rank = numbersIn(worked('J14').start)[0]!;
    expect(rank).toBe(cap() - 1);
    carry(r.state, fireball, rank);
    carry(r.state, flail, cap());
    for (const item of poolOf(r.state).filter((id) => WEAPON_IDS.includes(id) && id !== fireball && id !== flail).slice(0, slots().weapons - EARLY)) carry(r.state, item, cap());
    for (const item of RELIC_IDS.slice(0, relics)) carry(r.state, item, cap());
    r.state.xp.handsShown = EARLY;
    return { r, rank };
  };

  it('J14. Banish a fusion parent: Fireball stays at its rank, its place takes a fallback when no legal item is left, and nothing can grant its next rank', () => {
    expect(comet).toBeDefined();
    const { r, rank } = j14(slots().relics);
    expect(r.state.build.weapons.length).toBe(slots().weapons);
    const open = openQueued(r);
    expect(kinds(open.cards)).toEqual(['weapon', 'heal', 'gold']);
    expect(open.cards[0]).toMatchObject({ item: fireball, rank: rank + 1 });
    const charges = chargesOf(r.state);
    answer(r, { type: 'banish', position: 0 });
    // The confirm stands: nothing is spent yet, and Cancel returns to the same hand.
    expect(handOf(r.state).banishAsk).toBe(0);
    expect(chargesOf(r.state)).toEqual(charges);
    answer(r, { type: 'cancel' });
    expect(handOf(r.state).banishAsk).toBeNull();
    expect(r.state.build.banished).toEqual([]);
    answer(r, { type: 'banish', position: 0 });
    answer(r, { type: 'confirm' });
    expect(r.state.build.banished).toEqual([fireball]);
    const used = r.ctx.takeEvents().filter((e) => e.type === 'toolUsed' && e.tool === 'banish');
    expect(used.length).toBeGreaterThan(0);
    expect(r.state.charges.banish).toBe(charges.banish - used.length);
    expect(r.state.charges.banish).toBe(settingNumber('starting_banishes') - used.length);
    expect(slotOfItem(r.state, fireball).rank).toBe(rank);
    expect(kinds(handOf(r.state).cards)).toEqual(['heal', 'gold']);
    expect(r.ctx.modules.cards.legalRanks(r.state, r.ctx)).not.toContain(fireball);
    expect(() => r.ctx.modules.cards.grant(r.state, r.ctx, fireball)).toThrow();
    expect(slotOfItem(r.state, fireball).rank).toBe(rank);
    expect(r.ctx.asks).toContain('afterTool');
  });

  it('J14. Banish a fusion parent: with a legal item left, its place is refilled by a fresh legal item', () => {
    const { r } = j14(slots().relics - 1);
    const open = openQueued(r);
    const position = items(open.cards).indexOf(fireball);
    expect(position).toBeGreaterThanOrEqual(0);
    expect(open.cards[position]!.guaranteed).toBe(true);
    const others = items(open.cards).filter((id) => id !== fireball);
    answer(r, { type: 'banish', position });
    answer(r, { type: 'confirm' });
    const after = handOf(r.state);
    expect(after.cards.length).toBe(HAND);
    const refill = after.cards[position]!;
    expect(refill.item).not.toBe(fireball);
    expect(others).not.toContain(refill.item);
    expect(new Set(items(after.cards)).size).toBe(HAND);
    expect(items(after.cards)).not.toContain(fireball);
    // No later hand offers it.
    answer(r, { type: 'pick', position });
    for (let n = 0; n < HAND; n++) {
      const later = openQueued(r);
      expect(items(later.cards)).not.toContain(fireball);
      answer(r, { type: 'skip' });
    }
  });
});

describe('the four tools (exact-rules, section C)', () => {
  const start = () => {
    const r = rig();
    carry(r.state, r.state.meta.start.loadout.starter, cap() - 1);
    return r;
  };

  it('Skip pays the floor of the hand\'s cost times skip_xp_share', () => {
    const r = start();
    const share = settingNumber('skip_xp_share');
    const cost = Math.ceil(HAND / share);
    const open = openQueued(r, cost);
    const xp = r.state.xp.current;
    answer(r, { type: 'skip' });
    expect(r.state.run.overlay).toBeNull();
    expect(r.state.xp.current - xp).toBe(Math.floor(cost * share));
    expect(Math.floor(cost * share)).toBeGreaterThan(SKIP_FLOOR_XP);
    expect(r.ctx.takeEvents().filter((e) => e.type === 'handSkipped')).toEqual([{ type: 'handSkipped', handNo: open.handNo, xp: Math.floor(cost * share) }].map((e) => expect.objectContaining(e)));
    expect(r.state.build.weapons.length + r.state.build.relics.length).toBe(1);
  });

  it('Skip never pays under 1, the smallest unit of XP', () => {
    const r = start();
    const share = settingNumber('skip_xp_share');
    // The dearest cost whose share still rounds down to nothing.
    const cost = Math.ceil(1 / share) - 1;
    expect(Math.floor(cost * share)).toBeLessThan(SKIP_FLOOR_XP);
    openQueued(r, cost);
    answer(r, { type: 'skip' });
    expect(r.state.xp.current).toBe(SKIP_FLOOR_XP);
    // The floor is the plan's own word, by the data's view of it (exact-rules C5).
    expect(SKIP_FLOOR_XP).toBe(proseNumber('skip_credit_least_xp'));
  });

  it('Skip\'s credit is not multiplied by the Experience gain, can cross a threshold, and that hand queues at the tail', () => {
    const r = start();
    const need = r.ctx.modules.cards.xpForNextLevel(r.state, r.ctx);
    const share = settingNumber('skip_xp_share');
    const cost = Math.ceil(HAND / share);
    const credit = Math.floor(cost * share);
    r.state.build.derived.xpMult = HAND;
    r.state.xp.current = need - credit;
    const waiting = { level: r.state.xp.level, cost: need + credit };
    r.state.xp.handQueue.push({ level: r.state.xp.level, cost }, waiting);
    r.ctx.modules.cards.openHand(r.state, r.ctx);
    const level = r.state.xp.level;
    answer(r, { type: 'skip' });
    expect(r.state.xp.level).toBe(level + 1);
    expect(r.state.xp.current).toBe(0);
    expect(r.state.xp.handQueue).toEqual([waiting, { level: level + 1, cost: need }]);
  });

  it('Hold: one charge, the item comes back in the next hand as a held card, and the charge is spent there', () => {
    const r = start();
    const open = openQueued(r);
    const charges = chargesOf(r.state);
    expect(charges.hold).toBeGreaterThan(0);
    const position = HAND - 1;
    const item = open.cards[position]!.item!;
    answer(r, { type: 'hold', position });
    expect(r.state.xp.held).toBe(item);
    expect(handOf(r.state).cards[position]!.held).toBe(true);
    expect(r.state.charges.hold).toBe(charges.hold - 1);
    // A second Hold while one stands does nothing.
    answer(r, { type: 'hold', position: 0 });
    expect(r.state.xp.held).toBe(item);
    expect(r.state.charges.hold).toBe(charges.hold - 1);
    // A Reroll never changes the held place.
    answer(r, { type: 'reroll' });
    expect(handOf(r.state).cards[position]).toMatchObject({ item, held: true });
    // The reserve survives Skip.
    answer(r, { type: 'skip' });
    expect(r.state.xp.held).toBe(item);
    // No Hold landed in the hand it was made in: landedAt says so, and stays so through its Reroll.
    expect(open.landedAt).toBeNull();
    const next = openQueued(r);
    expect(next.cards.filter((c) => c.held).map((c) => c.item)).toEqual([item]);
    expect(r.state.xp.held).toBeNull();
    // The contract's revision 1 (exact-rules C3): the place the held item took is written at the opening.
    const landed = next.cards.findIndex((c) => c.held);
    expect(next.landedAt).toBe(landed);
    expect(next.cards[landed]!.item).toBe(item);
    // A Reroll does not move it: the place keeps the item and landedAt its number.
    if (r.state.charges.reroll > 0) {
      const op = next.op;
      answer(r, { type: 'reroll' });
      expect(handOf(r.state).op).toBeGreaterThan(op);
    }
    expect(handOf(r.state).landedAt).toBe(landed);
    expect(handOf(r.state).cards[landed]).toMatchObject({ item, held: true });
    expect(r.state.charges.hold).toBe(charges.hold - 1);
  });

  it('Hold: picking in the same hand the item just reserved releases the reserve and refunds the charge', () => {
    const r = start();
    const open = openQueued(r);
    const charges = chargesOf(r.state);
    answer(r, { type: 'hold', position: 0 });
    expect(r.state.charges.hold).toBe(charges.hold - 1);
    answer(r, { type: 'pick', position: 0 });
    expect(r.state.xp.held).toBeNull();
    expect(r.state.charges.hold).toBe(charges.hold);
    expect(slotOfItem(r.state, open.cards[0]!.item!)).toBeDefined();
  });

  it('Banish of the item reserved for a later hand releases the reserve and refunds its charge', () => {
    const r = start();
    openQueued(r);
    const charges = chargesOf(r.state);
    answer(r, { type: 'hold', position: 0 });
    const item: DataId = r.state.xp.held!;
    answer(r, { type: 'banish', position: 0 });
    answer(r, { type: 'confirm' });
    expect(r.state.build.banished).toEqual([item]);
    expect(r.state.xp.held).toBeNull();
    expect(r.state.charges.hold).toBe(charges.hold);
    expect(r.state.charges.banish).toBe(charges.banish - 1);
    expect(legalPicks(r.state)).not.toContain(item);
  });

  it('Reroll with no charge left does nothing', () => {
    const r = start();
    const open = openQueued(r);
    r.state.charges.reroll = 0;
    const cardsBefore = structuredClone(open.cards);
    answer(r, { type: 'reroll' });
    expect(handOf(r.state).cards).toEqual(cardsBefore);
    expect(r.state.charges.reroll).toBe(0);
  });

  it('grant gives a new item at rank 1 or one rank more, then has the weapons rebuild; legalRanks names the carried items below rank_cap', () => {
    const r = start();
    const starter = r.state.meta.start.loadout.starter;
    const rank = slotOfItem(r.state, starter).rank;
    r.ctx.modules.cards.grant(r.state, r.ctx, relicA);
    expect(slotOfItem(r.state, relicA).rank).toBe(firstRank());
    expect(slotOfItem(r.state, starter).rank).toBe(rank);
    expect(r.rebuilds.count).toBe(r.state.build.relics.length);
    expect(r.ctx.modules.cards.legalRanks(r.state, r.ctx)).toEqual([starter, relicA]);
    r.ctx.modules.cards.grant(r.state, r.ctx, starter);
    expect(slotOfItem(r.state, starter).rank).toBe(cap());
    expect(r.ctx.modules.cards.legalRanks(r.state, r.ctx)).toEqual([relicA]);
    expect(() => r.ctx.modules.cards.grant(r.state, r.ctx, starter)).toThrow();
    expect(slotOfItem(r.state, starter).rank).toBe(cap());
  });
});
