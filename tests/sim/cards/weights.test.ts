// The two UNKNOWNs of the first report: the loan of a level (exact-rules A3, B2, C2, E2; worked example J15) and
// the shares the hidden weights give (card_weights, BALANCE.md l.999), measured over seeds against the data's
// typed view cardWeights. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { cardWeights, catalogue, settingNumber } from '../../../src/data/index';
import type { DataId, HandCard } from '../../../src/sim/contract/index';
import { legalPicks, poolOf } from '../../../src/sim/cards/hand';
import { ALWAYS_OPEN, RELIC_IDS, WEAPON_IDS, partnerRelic } from '../../../src/sim/cards/pool';
import { answer, cap, carry, firstRank, handOf, openQueued, rig, slots, worked } from './helpers';
import { CARRIED_FILE_MS } from './helpers';

/** Every test of this file reads the plan's carried tables or kept outputs: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const HAND = settingNumber('hand_size');
const EARLY = settingNumber('early_new_weapon_hands');
const W = cardWeights.weights;
const EARLY_NEW = cardWeights.inBrackets['new weapon']!.weight;
/** How many seeds a share is measured over, and how many standard deviations it may stand off: sizes of the test. */
const SEEDS = 2400;
const DEVIATIONS = 4;
const items = (cards: HandCard[]) => cards.map((c) => c.item);

/** The measured share of each outcome over the seeds, checked against the shares the weights name. */
function expectShares(expected: Record<string, number>, outcome: (seed: number) => string): void {
  const total = Object.values(expected).reduce((a, b) => a + b, 0);
  const seen: Record<string, number> = {};
  for (let seed = 1; seed <= SEEDS; seed++) {
    const got = outcome(seed);
    seen[got] = (seen[got] ?? 0) + 1;
  }
  expect(Object.keys(seen).sort()).toEqual(Object.keys(expected).sort());
  for (const [name, weight] of Object.entries(expected)) {
    const p = weight / total;
    expect(Math.abs(seen[name]! / SEEDS - p), `${name}: ${seen[name]} of ${SEEDS}, expected share ${p}`).toBeLessThan(DEVIATIONS * Math.sqrt((p * (1 - p)) / SEEDS));
  }
}

describe('the shares card_weights give (BALANCE.md l.999), over seeds', () => {
  it('the view holds the four words of the plan, and the weights differ, so that a share can tell them apart', () => {
    expect(cardWeights.order).toEqual(['owned weapon rank', 'new weapon', 'recipe relic', 'other relic']);
    expect(W['owned weapon rank']).toBeGreaterThan(W['recipe relic']);
    expect(W['recipe relic']).toBeGreaterThan(W['other relic']);
    expect(EARLY_NEW).toBeGreaterThan(W['new weapon']);
  });

  it('a carried rank place is drawn among an owned weapon, its recipe relic and another relic by their three weights', () => {
    const weapon = ALWAYS_OPEN[0]!;
    const recipe = partnerRelic(weapon);
    const other = RELIC_IDS.find((id) => id !== recipe && !ALWAYS_OPEN.some((w) => partnerRelic(w) === id)) ?? RELIC_IDS.find((id) => id !== recipe)!;
    expectShares({ [weapon]: W['owned weapon rank'], [recipe]: W['recipe relic'], [other]: W['other relic'] }, (seed) => {
      const r = rig({ seed });
      carry(r.state, weapon, firstRank());
      carry(r.state, recipe, firstRank());
      carry(r.state, other, firstRank());
      // From the hand after the early ones the guarantee is one carried upgrade, drawn by weight.
      r.state.xp.handsShown = EARLY;
      const open = openQueued(r);
      const guaranteed = open.cards.filter((c) => c.guaranteed);
      expect(guaranteed.length).toBe(open.cards.length - (HAND - 1));
      return guaranteed[0]!.item!;
    });
  });

  it('with no carried rank left, a place is drawn among new weapons and new relics by the weights of a new weapon, a recipe relic and another relic', () => {
    // Carried, all at rank_cap: so many weapons that new ones still fit; the relic row holds none.
    const carried = ALWAYS_OPEN.slice(0, slots().weapons - 1);
    const fresh = (pool: readonly DataId[]) => pool.filter((id) => WEAPON_IDS.includes(id) && !carried.includes(id));
    const recipes = RELIC_IDS.filter((id) => carried.some((w) => partnerRelic(w) === id));
    const others = RELIC_IDS.filter((id) => !recipes.includes(id));
    expect(recipes.length).toBeGreaterThan(0);
    expect(others.length).toBeGreaterThan(0);
    const news = fresh(poolOf(rig().state));
    expect(news.length).toBeGreaterThan(0);
    expectShares(
      { 'new weapon': news.length * W['new weapon'], 'recipe relic': recipes.length * W['recipe relic'], 'other relic': others.length * W['other relic'] },
      (seed) => {
        const r = rig({ seed });
        for (const item of carried) carry(r.state, item, cap());
        r.state.xp.handsShown = EARLY;
        const first = openQueued(r).cards[0]!;
        // No carried upgrade exists: the guarantee expired and the first place is a plain weighted draw.
        expect(first.guaranteed).toBe(false);
        return first.kind === 'weapon' ? 'new weapon' : recipes.includes(first.item!) ? 'recipe relic' : 'other relic';
      },
    );
  });

  it('in the first early_new_weapon_hands hands a new weapon weighs what the brackets say: the place after the guarantee', () => {
    const starter = ALWAYS_OPEN[0]!;
    const recipe = partnerRelic(starter);
    const news = poolOf(rig().state).filter((id) => WEAPON_IDS.includes(id) && id !== starter);
    const others = RELIC_IDS.filter((id) => id !== recipe);
    // The starter is carried at rank_cap, so no card is an owned weapon rank: after the guaranteed new weapon,
    // the next place is drawn among the other new weapons (the bracket weight), the starter's relic and the other relics.
    expectShares(
      { 'new weapon': (news.length - 1) * EARLY_NEW, 'recipe relic': W['recipe relic'], 'other relic': others.length * W['other relic'] },
      (seed) => {
        const r = rig({ seed });
        carry(r.state, starter, cap());
        const open = openQueued(r);
        expect(open.handNo).toBeLessThanOrEqual(EARLY);
        expect(open.cards[0]).toMatchObject({ kind: 'weapon', isNew: true, guaranteed: true });
        const second = open.cards[1]!;
        return second.kind === 'weapon' ? 'new weapon' : second.item === recipe ? 'recipe relic' : 'other relic';
      },
    );
  });
});

describe('the loan of a level (exact-rules A3, B2, C2; worked example J15)', () => {
  const j = worked('J15');
  const name = j.start.slice(0, j.start.indexOf(' unbought'));
  const armoury = catalogue['Armoury and build IDs']!;
  const loan = WEAPON_IDS.find((id) => armoury.items[id]!['Shown name']!.raw === name)!;
  const start = () => {
    const r = rig({ start: { loan } });
    carry(r.state, r.state.meta.start.loadout.starter, firstRank());
    return r;
  };

  it('the example names a weapon of the armoury that is not in every run\'s pool', () => {
    expect(loan).toBeDefined();
    expect(ALWAYS_OPEN).not.toContain(loan);
    expect(poolOf(rig().state)).not.toContain(loan);
    expect(poolOf(start().state)).toContain(loan);
  });

  it('J15. Loan then Reroll: the loan is in the first hand, in its place before and after; one Reroll is spent and an unprotected option changes', () => {
    for (let seed = 1; seed <= HAND * HAND; seed++) {
      const r = rig({ seed, start: { loan } });
      carry(r.state, r.state.meta.start.loadout.starter, firstRank());
      const open = openQueued(r);
      const at = items(open.cards).indexOf(loan);
      // Reserved first: the first place, a new weapon that meets the early guarantee.
      expect(at).toBe(0);
      expect(open.cards[at]).toMatchObject({ kind: 'weapon', isNew: true, rank: firstRank(), guaranteed: true });
      expect(open.cards.filter((c) => c.guaranteed).length).toBe(open.cards.length - (HAND - 1));
      const before = items(open.cards);
      const rerolls = r.state.charges.reroll;
      const sent = [{ type: 'reroll' }];
      for (const input of sent) answer(r, input);
      const after = handOf(r.state);
      expect(after.handNo).toBe(open.handNo);
      expect(items(after.cards)[at]).toBe(loan);
      expect(rerolls - r.state.charges.reroll).toBe(sent.length);
      expect(items(after.cards).filter((item, i) => item !== before[i]).length).toBeGreaterThan(0);
      expect(new Set(items(after.cards)).size).toBe(HAND);
      // Still found, not owned: nothing joined the build by the Reroll.
      expect(r.state.build.weapons.map((s) => s.item)).not.toContain(loan);
      // Picked, it joins by the rank-one rules.
      answer(r, { type: 'pick', position: at });
      expect(r.state.build.weapons.find((s) => s.item === loan)).toMatchObject({ rank: firstRank(), form: 'base' });
    }
  });

  it('the loan obeys legality: banished, or with the weapon row full, it is not reserved; after the first hand it is an ordinary card', () => {
    const banished = start();
    banished.state.build.banished.push(loan);
    expect(items(openQueued(banished).cards)).not.toContain(loan);

    const full = rig({ start: { loan } });
    for (const item of ALWAYS_OPEN.slice(0, slots().weapons)) carry(full.state, item, firstRank());
    expect(legalPicks(full.state)).not.toContain(loan);
    expect(items(openQueued(full).cards)).not.toContain(loan);

    // After the first hand the Reroll may take it out: over seeds it is not always kept.
    let kept = 0;
    let shown = 0;
    for (let seed = 1; seed <= HAND * HAND * HAND; seed++) {
      const r = rig({ seed, start: { loan } });
      carry(r.state, r.state.meta.start.loadout.starter, firstRank());
      r.state.xp.handsShown = EARLY;
      const open = openQueued(r);
      const at = items(open.cards).indexOf(loan);
      if (at < 0 || open.cards[at]!.guaranteed) continue;
      shown += 1;
      answer(r, { type: 'reroll' });
      if (items(handOf(r.state).cards)[at] === loan) kept += 1;
    }
    expect(shown).toBeGreaterThan(0);
    expect(kept).toBeLessThan(shown);
  });
});
