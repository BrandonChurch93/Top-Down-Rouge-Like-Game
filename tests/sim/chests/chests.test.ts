// S8 of work/PHASE-1-MAP.md, 3.8: the chests, with the worked examples J4, J5, J6, J8 and J17 of
// game-plan/GAME-PLAN-exact-rules.md, section J, the chest counts over many seeds by chest_odds, and the first
// chest of a first run. Every expected number is read from the data or from the plan's own text; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { bossChestOddsFromLevel, catalogue, fusions, gamblersBonesChestShift, levels, settingFlag, settingNumber, settingNumbers, settings, warChestOdds } from '../../../src/data/index';
import { levelId, setOptions } from '../../../src/sim/contract/index';
import type { ChestPlace, DataId, GroundChest, InputEvent, Recipe, State } from '../../../src/sim/contract/index';
import { poolOf } from '../../../src/sim/cards/hand';
import { RELIC_IDS, WEAPON_IDS, baseOf, partnerRelic } from '../../../src/sim/cards/pool';
import { dreadRunner, dropOdds, warOdds } from '../../../src/sim/chests/index';
import { answer, cap, carry, chestOf, firstRank, fullBuild, handOf, numbersIn, openQueued, resume, rig, slotOfItem, worked } from '../cards/helpers';
import type { Rig } from '../cards/helpers';
import { CARRIED_FILE_MS } from '../cards/helpers';

/** Every test of this file reads the plan's carried tables or kept outputs: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const odds = Object.entries(settings.chest_odds.value as Record<string, number>).map(([count, points]) => ({ count: Number(count), points })).sort((a, b) => a.count - b.count);
const COUNTS = odds.map((o) => o.count);
const GOLD = settingNumbers('chest_gold');
const OVERFLOW = settingNumber('chest_overflow_gold');
const EARLY = settingNumber('early_new_weapon_hands');
const ORIGIN = { x: 0, y: 0 };
/** How many standard deviations a measured share may stand from the share the odds name: a width of the test, no number of the game. */
const DEVIATIONS = 4;
const relicA = RELIC_IDS[0]!;
const later = { start: { firstRun: false } };

const rolled = (state: State, id: number) => (state.draws.chestDrop.find((d) => d.object === id)!.outcome as { count: number }).count;
/** Drop elite chests until one rolled the count (the draws are the run's own, by the chest's id). */
function dropRolled(r: Rig, count: number): GroundChest {
  expect(COUNTS).toContain(count);
  for (let i = 0; i < odds.reduce((sum, o) => sum + o.points, 0) * COUNTS.length; i++) {
    const chest = r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'elite');
    if (rolled(r.state, chest.id) === count) return chest;
  }
  throw new Error(`No chest rolled ${count}`);
}
/** Touch a chest and open it: it stands at its reveal (exact-rules D7). */
const openReveal = (r: Rig, chest: GroundChest) => {
  r.state.field.touchedChests.push(chest.id);
  r.ctx.modules.chests.open(r.state, r.ctx, chest.id);
  expect(chestOf(r.state).stage).toBe('reveal');
  return chestOf(r.state);
};
/** Open a chest and skip its reveal: it stands at its first decision, the guard started anew. */
const open = (r: Rig, chest: GroundChest) => {
  openReveal(r, chest);
  answer(r, { type: 'skip' });
  expect(chestOf(r.state).stage).not.toBe('reveal');
  return chestOf(r.state);
};
const ranksOf = (state: State) => Object.fromEntries([...state.build.weapons, ...state.build.relics].map((s) => [s.item, s.rank]));
const rankTotals = (places: ChestPlace[]) => {
  const by: Record<string, number> = {};
  for (const p of places) if (p.kind === 'rank') by[p.item!] = (by[p.item!] ?? 0) + 1;
  return by;
};
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

describe('the drop of a chest (exact-rules D1)', () => {
  it('chest_gold stands beside chest_odds, one base gold for each count', () => {
    expect(GOLD.length).toBe(COUNTS.length);
    expect(COUNTS.length).toBeGreaterThan(1);
  });

  it('over many chests of many seeds the counts fall by chest_odds, and the base gold is the row of the count', () => {
    const total = sum(odds.map((o) => o.points));
    const seen: Record<number, number> = {};
    let n = 0;
    for (let seed = 1; seed <= COUNTS.length * COUNTS.length; seed++) {
      const r = rig({ seed });
      for (let i = 0; i < total * COUNTS.length; i++) {
        const chest = r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'elite');
        const count = rolled(r.state, chest.id);
        expect(chest.baseGold).toBe(GOLD[COUNTS.indexOf(count)]);
        expect(chest).toMatchObject({ opened: false, touched: false, source: 'elite' });
        seen[count] = (seen[count] ?? 0) + 1;
        n += 1;
      }
      expect(r.state.field.chests.length).toBe(total * COUNTS.length);
      expect(r.ctx.takeEvents().filter((e) => e.type === 'chestDropped').length).toBe(total * COUNTS.length);
    }
    for (const o of odds) {
      const p = o.points / total;
      const width = DEVIATIONS * Math.sqrt((p * (1 - p)) / n);
      expect(Math.abs((seen[o.count] ?? 0) / n - p)).toBeLessThan(width);
      expect(seen[o.count] ?? 0).toBeGreaterThan(0);
    }
  });

  it('the same seed drops the same chests', () => {
    const counts = (seed: number) => {
      const r = rig({ seed });
      return COUNTS.flatMap(() => COUNTS.map(() => rolled(r.state, r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'elite').id)));
    };
    expect(counts(COUNTS.length)).toEqual(counts(COUNTS.length));
  });

  it('a middle boss uses boss_chest_odds_from_level5 from the level the view of the data gives, chest_odds before; an elite always chest_odds', () => {
    const boss = Object.entries(settings.boss_chest_odds_from_level5.value as Record<string, number>).map(([count, points]) => ({ count: Number(count), points })).sort((a, b) => a.count - b.count);
    expect(boss).not.toEqual(odds);
    const from = bossChestOddsFromLevel();
    const r = rig();
    const seenLevels = levels[0]!.levels.map((l) => l.level);
    expect(seenLevels).toContain(from);
    expect(Math.min(...seenLevels)).toBeLessThan(from);
    for (const level of seenLevels) {
      r.state.meta.level.level = level;
      expect(dropOdds(r.state, 'boss')).toEqual(level >= from ? boss : odds);
      expect(dropOdds(r.state, 'elite')).toEqual(odds);
    }
  });

  it('Gambler\'s Bones moves points from the one-place chest by its rank\'s row; at rank_cap the odds are those the plan prints', () => {
    const bones = 'relic_gamblers_bones';
    const example = gamblersBonesChestShift.example;
    expect(example.rank).toBe(cap());
    const r = rig();
    const slot = carry(r.state, bones, cap());
    expect(dropOdds(r.state, 'elite').map((o) => o.points)).toEqual(example.odds);
    const rows = Object.values(settings.relic_gamblers_bones.value as Record<string, number[]>);
    expect(rows.length).toBe(cap());
    rows.forEach((row, i) => {
      slot.rank = i + firstRank();
      const got = dropOdds(r.state, 'elite');
      const moved = row.slice(row.length - (COUNTS.length - 1));
      expect(got.map((o) => o.points)).toEqual(odds.map((o, at) => (at === 0 ? o.points - sum(moved) : o.points + moved[at - 1]!)));
      expect(sum(got.map((o) => o.points))).toBe(sum(odds.map((o) => o.points)));
      expect(sum(moved)).toBeLessThanOrEqual(settingNumber('luck_chest_shift_cap'));
    });
  });
});

describe('the first chest of a first run (exact-rules D2)', () => {
  it('holds first_chest_rank_count, counted at opening; its gold stays the stored baseline; the next chest holds its own roll', () => {
    const teach = settingNumber('first_chest_rank_count');
    const other = COUNTS.find((c) => c !== teach)!;
    const r = rig();
    expect(r.state.meta.start.firstRun).toBe(true);
    carry(r.state, r.state.meta.start.loadout.starter, firstRank());
    const first = dropRolled(r, other);
    const second = dropRolled(r, other);
    const overlay = open(r, first);
    expect(overlay.count).toBe(teach);
    expect(overlay.places.length).toBe(teach);
    expect(r.state.stats.chests).toBe(r.state.field.chests.filter((c) => c.opened).length);
    expect(r.ctx.takeEvents().filter((e) => e.type === 'chestOpened')).toEqual([expect.objectContaining({ id: first.id, count: teach })]);
    answer(r, { type: 'prompt', prompt: 'chestCollect' });
    expect(r.gold).toEqual([{ amount: GOLD[COUNTS.indexOf(other)], line: 'chest_gold' }]);
    expect(open(r, second).count).toBe(other);
  });

  it('is no privilege of a later run', () => {
    const teach = settingNumber('first_chest_rank_count');
    const other = COUNTS.find((c) => c !== teach)!;
    const r = rig(later);
    carry(r.state, r.state.meta.start.loadout.starter, firstRank());
    expect(open(r, dropRolled(r, other)).count).toBe(other);
  });
});

const lanceFusion = Object.entries(fusions).find(([, f]) => f.armoury['Shown name'] === 'Unbroken Charge')!;
const [lance, bulwark] = WEAPON_IDS.filter((id) => lanceFusion[1].parents.includes(id)) as [DataId, DataId];
const spurs = partnerRelic(lance);
const evolvedIds: DataId[] = WEAPON_IDS.map((id) => catalogue['Armoury and build IDs']!.items[id]!['Evolved ID']!.raw);
/** The evolved id of a weapon: the id of the catalogue whose base is this weapon. */
function evolvedIdOf(weapon: DataId): DataId {
  const found = evolvedIds.find((id) => baseOf(id) === weapon);
  if (!found) throw new Error(`No evolved id for ${weapon}`);
  return found;
}

/** The two transformations of J4, as the weapons module would name them ready, in the catalogue's order. */
function j4Recipes(): Recipe[] {
  return [
    { into: evolvedIdOf(lance), kind: 'evolve', from: [lance, spurs] },
    { into: lanceFusion[0], kind: 'fuse', from: [lance, bulwark] },
  ];
}

describe('the worked examples of the chests (exact-rules, section J)', () => {
  it('J4. Shared evolution and fusion: both and Not now are shown; the fusion takes position one; the other positions are provisional ranks until Collect', () => {
    const j = worked('J4');
    const count = numbersIn(j.start.slice(j.start.indexOf('rolled')))[0]!;
    const r = rig({ ...later, start: { firstRun: false, poolUnlocks: [lance, bulwark] } });
    carry(r.state, lance, cap());
    carry(r.state, bulwark, cap());
    carry(r.state, spurs, firstRank());
    const other = carry(r.state, RELIC_IDS.find((id) => id !== spurs)!, firstRank());
    r.ready.push(...j4Recipes());
    expect(catalogue['Armoury and build IDs']!.items[lance]!['Evolved name']!.raw).toBe('Sunderlance');
    const chest = dropRolled(r, count);
    const overlay = open(r, chest);
    expect(overlay.stage).toBe('choice');
    expect(overlay.choices).toEqual(r.ready.map((x) => x.into));
    expect(overlay.places).toEqual([]);
    const before = ranksOf(r.state);
    answer(r, { type: 'prompt', prompt: 'chestChoice', choice: lanceFusion[0] });
    const summary = chestOf(r.state);
    expect(summary.stage).toBe('summary');
    expect(summary.places.length).toBe(count);
    expect(summary.places[0]).toMatchObject({ kind: 'fuse', item: lanceFusion[0] });
    expect(summary.places.slice(1).every((p) => p.kind === 'rank' && [spurs, other.item].includes(p.item!))).toBe(true);
    // Nothing has taken effect yet.
    expect(ranksOf(r.state)).toEqual(before);
    expect(r.applied).toEqual([]);
    expect(r.gold).toEqual([]);
    expect(r.ctx.asks).toContain('afterRecipe');
    answer(r, { type: 'prompt', prompt: 'chestCollect' });
    expect(r.applied).toEqual([r.ready[r.ready.length - 1]]);
    const after = ranksOf(r.state);
    expect(sum(Object.values(after)) - sum(Object.values(before))).toBe(count - r.applied.length);
    for (const [item, n] of Object.entries(rankTotals(summary.places))) expect(after[item]).toBe(before[item]! + n);
    // Gilded Spurs remains.
    expect(slotOfItem(r.state, spurs)).toBeDefined();
    expect(r.gold).toEqual([{ amount: chest.baseGold, line: 'chest_gold' }]);
    expect(r.state.run.overlay).toBeNull();
    expect(r.ctx.asks).toContain('afterCollect');
  });

  it('J5. Overflow: two rank steps end at cap, the other positions pay chest_overflow_gold, plus the base gold; no rank goes beyond cap', () => {
    const j = worked('J5');
    const count = numbersIn(j.start)[0]!;
    const r = rig(later);
    fullBuild(r.state, poolOf(r.state));
    const slot = slotOfItem(r.state, relicA);
    // The example's own sum: "three overflow grants of 25, plus 250 base gold, for 325": the overflow's amount, the
    // base and the total; the count of overflow places follows from them, and the ranks left from the chest's count.
    const printed = numbersIn(j.result.slice(j.result.indexOf('overflow grants')));
    const [overflowEach, base, total] = printed as [number, number, number];
    const left = count - (total - base) / overflowEach;
    expect(left).toBeGreaterThan(0);
    slot.rank = cap() - left;
    const chest = dropRolled(r, count);
    const overlay = open(r, chest);
    expect(overlay.stage).toBe('summary');
    expect(overlay.places.map((p) => p.kind)).toEqual([...Array.from({ length: left }, () => 'rank'), ...Array.from({ length: count - left }, () => 'gold')]);
    expect(overlay.places.filter((p) => p.kind === 'rank').map((p) => p.rank)).toEqual(Array.from({ length: left }, (_, i) => cap() - left + i + 1));
    expect(overlay.places.filter((p) => p.kind === 'gold').every((p) => p.gold === OVERFLOW)).toBe(true);
    answer(r, { type: 'prompt', prompt: 'chestCollect' });
    expect(slot.rank).toBe(cap());
    expect([...r.state.build.weapons, ...r.state.build.relics].every((s) => s.rank <= cap())).toBe(true);
    expect(r.gold).toEqual([{ amount: chest.baseGold, line: 'chest_gold' }, { amount: (count - left) * OVERFLOW, line: 'chest_overflow_gold' }]);
    expect([OVERFLOW, chest.baseGold, sum(r.gold.map((g) => g.amount))]).toEqual(printed);
    expect(r.ctx.takeEvents().filter((e) => e.type === 'chestCollected')).toEqual([expect.objectContaining({ id: chest.id, gold: sum(r.gold.map((g) => g.amount)) })]);
  });

  it('J6. Held card maxed by chest: the chest sets A to cap, the Hold releases and its charge returns, and the next hand neither pins nor offers A', () => {
    const r = rig(later);
    const starter = r.state.meta.start.loadout.starter;
    carry(r.state, starter, cap());
    const a = carry(r.state, relicA, cap() - 1);
    expect(numbersIn(worked('J6').start)[0]).toBe(a.rank);
    r.state.xp.handsShown = EARLY;
    const hand = openQueued(r);
    const charges = r.state.charges.hold;
    const at = hand.cards.findIndex((c) => c.item === relicA);
    expect(at).toBeGreaterThanOrEqual(0);
    answer(r, { type: 'hold', position: at });
    expect(r.state.xp.held).toBe(relicA);
    expect(r.state.charges.hold).toBe(charges - 1);
    // Take a different item.
    const different = hand.cards.findIndex((c) => c.item !== null && c.item !== relicA);
    const taken = hand.cards[different]!.item!;
    answer(r, { type: 'pick', position: different });
    expect(r.state.xp.held).toBe(relicA);
    expect(r.state.xp.handQueue).toEqual([]);
    // A chest with room for every rank left in the build ranks A for certain.
    const room = (cap() - a.rank) + (cap() - slotOfItem(r.state, taken).rank);
    const count = COUNTS[COUNTS.length - 1]!;
    expect(count).toBeGreaterThanOrEqual(room);
    const overlay = open(r, dropRolled(r, count));
    expect(rankTotals(overlay.places)[relicA]).toBe(cap() - a.rank);
    expect(r.state.xp.held).toBe(relicA);
    answer(r, { type: 'prompt', prompt: 'chestCollect' });
    expect(a.rank).toBe(cap());
    expect(r.state.xp.held).toBeNull();
    expect(r.state.charges.hold).toBe(charges);
    const next = openQueued(r);
    expect(next.cards.some((c) => c.held)).toBe(false);
    expect(next.cards.map((c) => c.item)).not.toContain(relicA);
    expect(handOf(r.state)).toBe(next);
  });

  it('J8. Reload at chest summary: the same evolution and allocation, Redraw at 0, nothing applied until Collect, and that Collect grants once', () => {
    const j = worked('J8');
    const count = numbersIn(j.start)[0]!;
    let r = rig({ start: { firstRun: false, poolUnlocks: [lance, bulwark] } });
    carry(r.state, lance, cap());
    carry(r.state, spurs, firstRank());
    const other = carry(r.state, RELIC_IDS.find((id) => id !== spurs)!, firstRank());
    r.ready.push(j4Recipes()[0]!);
    r.state.charges.redraw = settingNumber('chest_redraw_charges');
    const chest = dropRolled(r, count);
    open(r, chest);
    answer(r, { type: 'prompt', prompt: 'chestChoice', choice: r.ready[0]!.into });
    const first = structuredClone(chestOf(r.state).places);
    answer(r, { type: 'prompt', prompt: 'chestRedraw' });
    const shown = structuredClone(chestOf(r.state));
    expect(rankTotals(shown.places)).not.toEqual(rankTotals(first));
    expect(shown.places[0]).toEqual(first[0]);
    expect(shown.redraws).toBe(settingNumber('chest_redraw_charges'));
    const before = ranksOf(r.state);
    const draws = structuredClone(r.state.draws);
    // Close and Resume.
    r = resume(r);
    expect(chestOf(r.state)).toEqual(shown);
    expect(chestOf(r.state).places.length).toBe(count);
    expect(r.state.charges.redraw).toBe(settingNumber('chest_redraw_charges') - shown.redraws);
    expect(numbersIn(j.result.slice(j.result.indexOf('Redraw shows')))[0]).toBe(r.state.charges.redraw);
    expect(ranksOf(r.state)).toEqual(before);
    expect(r.applied).toEqual([]);
    expect(r.gold).toEqual([]);
    // A Redraw with no charge left changes nothing and draws nothing.
    answer(r, { type: 'prompt', prompt: 'chestRedraw' });
    expect(chestOf(r.state).places).toEqual(shown.places);
    expect(r.state.draws).toEqual(draws);
    answer(r, { type: 'prompt', prompt: 'chestCollect' });
    answer(r, { type: 'prompt', prompt: 'chestCollect' });
    expect(r.applied).toEqual([r.ready[0]]);
    expect(r.gold).toEqual([{ amount: chest.baseGold, line: 'chest_gold' }]);
    const after = ranksOf(r.state);
    expect(sum(Object.values(after)) - sum(Object.values(before))).toBe(count - r.applied.length);
    expect(after[other.item]! + after[spurs]!).toBe(before[other.item]! + before[spurs]! + count - r.applied.length);
  });

  it('J17. Shared recipe deferred: Not now, then Collect gives one legal carried rank and no transformation; both recipes stay ready', () => {
    const j = worked('J17');
    const count = numbersIn(j.start.slice(j.start.indexOf('rolled')))[0]!;
    const r = rig({ start: { firstRun: false, poolUnlocks: [lance, bulwark] } });
    carry(r.state, lance, cap());
    carry(r.state, bulwark, cap());
    carry(r.state, spurs, firstRank());
    r.ready.push(...j4Recipes());
    const chest = dropRolled(r, count);
    const overlay = open(r, chest);
    expect(overlay.choices.length).toBe(r.ready.length);
    answer(r, { type: 'prompt', prompt: 'chestChoice', choice: null });
    expect(chestOf(r.state).places).toEqual([{ kind: 'rank', item: spurs, rank: firstRank() + count, gold: 0 }]);
    expect(r.ctx.takeEvents().filter((e) => e.type === 'chestChoice')).toEqual([expect.objectContaining({ id: chest.id, choice: null })]);
    answer(r, { type: 'prompt', prompt: 'chestCollect' });
    expect(r.applied).toEqual([]);
    expect(slotOfItem(r.state, spurs).rank).toBe(firstRank() + count);
    expect(r.ctx.modules.weapons.readyRecipes(r.state, r.ctx)).toEqual(r.ready);
    expect(r.state.run.overlay).toBeNull();
  });
});

describe('the choice, the Redraw and the guard (exact-rules D3, D6, D7; LR359)', () => {
  const twoTargets = () => {
    const r = rig(later);
    carry(r.state, r.state.meta.start.loadout.starter, firstRank());
    carry(r.state, relicA, firstRank());
    r.state.charges.redraw = settingNumber('chest_redraw_charges');
    return r;
  };

  it('a choice outside the frozen list is no choice', () => {
    const r = twoTargets();
    r.ready.push(...j4Recipes());
    open(r, dropRolled(r, COUNTS[0]!));
    answer(r, { type: 'prompt', prompt: 'chestChoice', choice: relicA });
    expect(chestOf(r.state).stage).toBe('choice');
    answer(r, { type: 'prompt', prompt: 'chestCollect' });
    expect(chestOf(r.state).stage).toBe('choice');
  });

  it('on the choice a press inside card_input_delay_s is ignored and starts the delay again; the summary keeps the plain delay', () => {
    const r = twoTargets();
    r.ready.push(...j4Recipes());
    const delay = r.ctx.ticks(settingNumber('card_input_delay_s'));
    const overlay = open(r, dropRolled(r, COUNTS[0]!));
    expect(overlay.inputFrom).toBe(r.state.run.gateTick + delay);
    r.state.run.gateTick = overlay.inputFrom - 1;
    r.ctx.modules.chests.overlayInput(r.state, r.ctx, { type: 'prompt', prompt: 'chestChoice', choice: null, tick: r.state.clock.tick });
    expect(overlay.stage).toBe('choice');
    expect(overlay.inputFrom).toBe(r.state.run.gateTick + delay);
    answer(r, { type: 'prompt', prompt: 'chestChoice', choice: null });
    expect(overlay.stage).toBe('summary');
    const from = overlay.inputFrom;
    expect(from).toBe(r.state.run.gateTick + delay);
    r.ctx.modules.chests.overlayInput(r.state, r.ctx, { type: 'prompt', prompt: 'chestCollect', tick: r.state.clock.tick });
    expect(chestOf(r.state)).toBe(overlay);
    expect(overlay.inputFrom).toBe(from);
    expect(r.gold).toEqual([]);
    // Skip never picks, redraws or collects.
    answer(r, { type: 'skip' });
    expect(chestOf(r.state).stage).toBe('summary');
    expect(r.gold).toEqual([]);
  });

  it('Redraw spends one charge, changes the rank totals by item, keeps the count and the gold, and draws by the chest and the redraw\'s number', () => {
    for (const count of COUNTS) {
      const r = twoTargets();
      const chest = dropRolled(r, count);
      const overlay = open(r, chest);
      const first = structuredClone(overlay.places);
      const charges = r.state.charges.redraw;
      answer(r, { type: 'prompt', prompt: 'chestRedraw' });
      expect(overlay.places.length).toBe(count);
      expect(overlay.places.every((p) => p.kind === 'rank')).toBe(true);
      expect(rankTotals(overlay.places)).not.toEqual(rankTotals(first));
      expect(r.state.charges.redraw).toBe(charges - 1);
      expect(overlay.redraws).toBe(charges - r.state.charges.redraw);
      expect(r.state.draws.redraw.filter((d) => d.object === chest.id).map((d) => d.op)).toEqual([overlay.redraws - 1]);
      expect(r.ctx.takeEvents().filter((e) => e.type === 'chestRedrawn')).toEqual([expect.objectContaining({ id: chest.id, redraw: overlay.redraws })]);
      expect(r.ctx.asks).toContain('afterTool');
      const before = ranksOf(r.state);
      answer(r, { type: 'prompt', prompt: 'chestCollect' });
      const after = ranksOf(r.state);
      for (const [item, n] of Object.entries(rankTotals(overlay.places))) expect(after[item]).toBe(before[item]! + n);
      expect(r.gold).toEqual([{ amount: chest.baseGold, line: 'chest_gold' }]);
    }
  });

  it('Redraw is dim, and spends nothing, when no other allocation exists: one target, or overflow only', () => {
    const one = rig(later);
    carry(one.state, relicA, firstRank());
    one.state.charges.redraw = settingNumber('chest_redraw_charges');
    const overlay = open(one, dropRolled(one, COUNTS[0]!));
    const places = structuredClone(overlay.places);
    answer(one, { type: 'prompt', prompt: 'chestRedraw' });
    expect(overlay.places).toEqual(places);
    expect(one.state.charges.redraw).toBe(settingNumber('chest_redraw_charges'));
    expect(one.state.draws.redraw).toEqual([]);

    const none = rig(later);
    fullBuild(none.state, poolOf(none.state));
    none.state.charges.redraw = settingNumber('chest_redraw_charges');
    const all = open(none, dropRolled(none, COUNTS[0]!));
    expect(all.places.every((p) => p.kind === 'gold')).toBe(true);
    answer(none, { type: 'prompt', prompt: 'chestRedraw' });
    expect(none.state.charges.redraw).toBe(settingNumber('chest_redraw_charges'));
    expect(none.state.draws.redraw).toEqual([]);
  });

  it('a chest opened again from the same state shows the same places and draws nothing new', () => {
    const r = twoTargets();
    const chest = dropRolled(r, COUNTS[COUNTS.length - 1]!);
    const before = structuredClone(r.state);
    const first = structuredClone(open(r, chest));
    const draws = structuredClone(r.state.draws);
    Object.assign(r.state, structuredClone(before), { draws: structuredClone(draws) });
    expect(open(r, r.state.field.chests.find((c) => c.id === chest.id)!)).toEqual(first);
    expect(r.state.draws).toEqual(draws);
  });
});

describe('the reveal (exact-rules D7; the contract\'s revision 1)', () => {
  const press = (r: Rig, input: Record<string, unknown>) => r.ctx.modules.chests.overlayInput(r.state, r.ctx, { ...input, tick: r.state.clock.tick } as unknown as InputEvent);
  const delayOf = (r: Rig) => r.ctx.ticks(settingNumber('card_input_delay_s'));

  it('the data\'s Quick Chests is off, so a chest opens at its reveal, the first chest of a first run too', () => {
    expect(settingFlag('quick_chests')).toBe(false);
    for (const start of [{ firstRun: true }, { firstRun: false }]) {
      const r = rig({ start });
      carry(r.state, relicA, firstRank());
      const overlay = openReveal(r, r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'elite'));
      expect(overlay.inputFrom).toBe(r.state.run.gateTick + delayOf(r));
      expect(r.ctx.takeEvents().filter((e) => e.type === 'chestOpened').length).toBe(r.state.stats.chests);
    }
  });

  it('Quick Chests given by the player stands over the data: on, a chest opens at its decision (the choice when a recipe is ready, else the summary) under the guard, and Collect takes it; off, at its reveal', () => {
    const touch = (r: Rig, chest: GroundChest) => {
      r.state.field.touchedChests.push(chest.id);
      r.ctx.modules.chests.open(r.state, r.ctx, chest.id);
      return chestOf(r.state);
    };
    const quick = rig(later);
    setOptions(quick.state, { quickChests: true });
    carry(quick.state, relicA, firstRank());
    const summary = touch(quick, dropRolled(quick, COUNTS[0]!));
    expect(summary).toMatchObject({ stage: 'summary', redraws: 0, inputFrom: quick.state.run.gateTick + delayOf(quick) });
    expect(summary.places.length).toBe(summary.count);
    // Inside the guard the Collect is not taken; after it the chest is collected, with no reveal in between.
    press(quick, { type: 'prompt', prompt: 'chestCollect' });
    expect(chestOf(quick.state)).toBe(summary);
    answer(quick, { type: 'prompt', prompt: 'chestCollect' });
    expect(quick.state.run.overlay).toBeNull();
    expect(quick.ctx.takeEvents().filter((e) => e.type === 'chestCollected').length).toBe(quick.state.stats.chests);
    // With a recipe ready the decision is the choice.
    quick.ready.push(...j4Recipes());
    const choice = touch(quick, dropRolled(quick, COUNTS[0]!));
    expect(choice).toMatchObject({ stage: 'choice', places: [], choices: quick.ready.map((recipe) => recipe.into) });
    // Given off, the reveal, whatever the data says.
    const slow = rig(later);
    setOptions(slow.state, { quickChests: false });
    carry(slow.state, relicA, firstRank());
    expect(touch(slow, dropRolled(slow, COUNTS[0]!)).stage).toBe('reveal');
  });

  it('a skip inside card_input_delay_s is dropped: not kept for later, the delay not started again; the first skip after it is taken', () => {
    const r = rig(later);
    carry(r.state, relicA, firstRank());
    const overlay = openReveal(r, r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'elite'));
    const from = overlay.inputFrom;
    expect(from).toBeGreaterThan(r.state.run.gateTick);
    // A skip at every tick of the guard: each is dropped and the guard's end stays where it was.
    for (; r.state.run.gateTick < from; r.state.run.gateTick++) {
      press(r, { type: 'skip' });
      expect(overlay).toMatchObject({ stage: 'reveal', inputFrom: from });
    }
    // The guard is over and no press comes: none of the dropped ones was kept.
    expect(r.state.run.gateTick).toBe(from);
    expect(chestOf(r.state)).toMatchObject({ stage: 'reveal', inputFrom: from });
    // The first skip after the guard is taken.
    press(r, { type: 'skip' });
    expect(overlay.stage).toBe('summary');
    expect(overlay.inputFrom).toBe(from + delayOf(r));
  });

  it('a press ends it and is used up: it goes to the summary with the places drawn at the opening, and nothing is collected, redrawn or picked', () => {
    for (const input of [{ type: 'skip' }, { type: 'confirm' }, { type: 'prompt', prompt: 'chestCollect' }, { type: 'prompt', prompt: 'chestRedraw' }, { type: 'prompt', prompt: 'chestChoice', choice: null }]) {
      const r = rig(later);
      carry(r.state, r.state.meta.start.loadout.starter, firstRank());
      carry(r.state, relicA, firstRank());
      r.state.charges.redraw = settingNumber('chest_redraw_charges');
      const overlay = openReveal(r, dropRolled(r, COUNTS[COUNTS.length - 1]!));
      const places = structuredClone(overlay.places);
      expect(places.length).toBe(overlay.count);
      const ranks = ranksOf(r.state);
      const from = overlay.inputFrom;
      // Inside the delay of the opening the press is not taken.
      press(r, input);
      expect(overlay).toMatchObject({ stage: 'reveal', inputFrom: from });
      // What is no press does not end it.
      r.state.run.gateTick = from;
      press(r, { type: 'steer', x: 0, y: 0 });
      press(r, { type: 'pick', position: 0 });
      expect(overlay.stage).toBe('reveal');
      press(r, input);
      expect(overlay.stage).toBe('summary');
      // Used up: the decision arms after the whole delay, and the same press again inside it does nothing.
      expect(overlay.inputFrom).toBe(r.state.run.gateTick + delayOf(r));
      press(r, input);
      expect(chestOf(r.state)).toBe(overlay);
      expect(overlay).toMatchObject({ stage: 'summary', places, redraws: 0 });
      expect(r.gold).toEqual([]);
      expect(ranksOf(r.state)).toEqual(ranks);
      expect(r.state.charges.redraw).toBe(settingNumber('chest_redraw_charges'));
      expect(r.ctx.takeEvents().filter((e) => e.type === 'chestCollected' || e.type === 'chestRedrawn' || e.type === 'chestChoice')).toEqual([]);
    }
  });

  it('with a recipe ready the press goes to the choice and picks nothing, though it names a recipe; the state at the reveal comes back the same from a reload', () => {
    const r = rig(later);
    carry(r.state, r.state.meta.start.loadout.starter, firstRank());
    r.ready.push(...j4Recipes());
    const overlay = openReveal(r, dropRolled(r, COUNTS[0]!));
    expect(overlay.choices).toEqual(r.ready.map((recipe) => recipe.into));
    expect(overlay.places).toEqual([]);
    const again = resume(r);
    expect(again.state).toEqual(r.state);
    answer(r, { type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0]! });
    expect(overlay).toMatchObject({ stage: 'choice', places: [] });
    expect(r.applied).toEqual([]);
    // On the choice and on the summary only the buttons act: a Skip there changes nothing, the guard neither.
    const from = overlay.inputFrom;
    answer(r, { type: 'skip' });
    expect(overlay).toMatchObject({ stage: 'choice', inputFrom: from });
    answer(r, { type: 'prompt', prompt: 'chestChoice', choice: null });
    const summary = overlay.inputFrom;
    answer(r, { type: 'skip' });
    answer(r, { type: 'confirm' });
    expect(overlay).toMatchObject({ stage: 'summary', inputFrom: summary });
    expect(r.gold).toEqual([]);
  });
});

describe('the war chest of a caught Runner (exact-rules D1; BALANCE.md l.406)', () => {
  const war = warChestOdds();
  const WAR_GOLD = settingNumber('war_chest_gold');
  /** The levels of the data whose Runner is the stronger one, and those with a Runner that is not. */
  const runnerLevels = (stronger: boolean) => levels.flatMap((land) => land.levels
    .filter((level) => level.fights.some((fight) => fight.role === 'Runner') && level.fights.some((fight) => fight.role === 'Runner' && fight.strongerForm) === stronger)
    .map((level) => levelId({ land: land.number, level: level.level })));

  it('war_chest_odds names counts that chest_odds holds, never the one-place chest, and shares that make a whole', () => {
    expect(war.length).toBeGreaterThan(1);
    for (const o of war) expect(COUNTS).toContain(o.items);
    expect(war.map((o) => o.items)).not.toContain(Math.min(...COUNTS));
    expect(sum(war.map((o) => o.share))).toBeCloseTo(sum(odds.map((o) => o.points)) / sum(odds.map((o) => o.points)));
  });

  it('over many war chests of many seeds the counts fall by war_chest_odds; the base gold is the count\'s row of chest_gold and war_chest_gold', () => {
    const plain = runnerLevels(false);
    expect(plain.length).toBeGreaterThan(0);
    const seen: Record<number, number> = {};
    let n = 0;
    const each = sum(odds.map((o) => o.points)) * COUNTS.length;
    for (let seed = 1; seed <= COUNTS.length * COUNTS.length; seed++) {
      const r = rig({ seed, start: { level: plain[0]! } });
      expect(dreadRunner(r.state)).toBe(false);
      for (let i = 0; i < each; i++) {
        const chest = r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'war');
        const count = rolled(r.state, chest.id);
        expect(chest.baseGold).toBe(GOLD[COUNTS.indexOf(count)]! + WAR_GOLD);
        expect(chest).toMatchObject({ opened: false, touched: false, source: 'war' });
        seen[count] = (seen[count] ?? 0) + 1;
        n += 1;
      }
      expect(r.ctx.takeEvents().filter((e) => e.type === 'chestDropped' && e.source === 'war').length).toBe(each);
    }
    expect(Object.keys(seen).map(Number).sort((a, b) => a - b)).toEqual(war.map((o) => o.items).sort((a, b) => a - b));
    for (const o of war) {
      const width = DEVIATIONS * Math.sqrt((o.share * (1 - o.share)) / n);
      expect(Math.abs(seen[o.items]! / n - o.share)).toBeLessThan(width);
    }
  });

  it('Gambler\'s Bones cannot move the Runner\'s roll', () => {
    const r = rig({ start: { level: runnerLevels(false)[0]! } });
    const before = warOdds(r.state);
    const elite = dropOdds(r.state, 'elite');
    carry(r.state, 'relic_gamblers_bones', cap());
    expect(dropOdds(r.state, 'elite')).not.toEqual(elite);
    expect(warOdds(r.state)).toEqual(before);
    expect(before.map((o) => [o.count, o.points])).toEqual(war.map((o) => [o.items, o.share]));
  });

  it('the stronger Runner\'s war chest always holds runner.dread_chest, on every level of the data that has one', () => {
    const dread = runnerLevels(true);
    expect(dread.length).toBeGreaterThan(0);
    const DREAD = settingNumber('runner.dread_chest');
    expect(COUNTS).toContain(DREAD);
    for (const level of dread) {
      const r = rig({ start: { level } });
      expect(dreadRunner(r.state)).toBe(true);
      for (let i = 0; i < COUNTS.length * COUNTS.length; i++) {
        const chest = r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'war');
        expect(rolled(r.state, chest.id)).toBe(DREAD);
        expect(chest.baseGold).toBe(GOLD[COUNTS.indexOf(DREAD)]! + WAR_GOLD);
      }
    }
  });

  it('a war chest opens as any chest: its count of places at the summary, its stored gold raw to the field at Collect', () => {
    const r = rig({ ...later, start: { ...later.start, level: runnerLevels(false)[0]! } });
    carry(r.state, r.state.meta.start.loadout.starter, firstRank());
    carry(r.state, relicA, firstRank());
    const chest = r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'war');
    const overlay = open(r, chest);
    expect(overlay.count).toBe(rolled(r.state, chest.id));
    expect(overlay.places.length).toBe(overlay.count);
    answer(r, { type: 'prompt', prompt: 'chestCollect' });
    expect(r.gold[0]).toEqual({ amount: chest.baseGold, line: 'chest_gold' });
    expect(r.state.run.overlay).toBeNull();
  });
});

describe('the unopened chest at Clear (exact-rules D9)', () => {
  it('pays the stored base gold of every chest never opened, once, and credits nothing itself', () => {
    const r = rig(later);
    carry(r.state, relicA, firstRank());
    const dropped = COUNTS.map((count) => dropRolled(r, count));
    const opened = dropped[0]!;
    open(r, opened);
    answer(r, { type: 'prompt', prompt: 'chestCollect' });
    const credited = structuredClone(r.gold);
    const unopened = r.state.field.chests.filter((c) => !c.opened);
    expect(unopened.length).toBe(r.state.field.chests.length - r.state.stats.chests);
    expect(unopened.length).toBeGreaterThan(0);
    const due = sum(unopened.map((c) => c.baseGold));
    const ranks = ranksOf(r.state);
    expect(r.ctx.modules.chests.payUnopened(r.state, r.ctx)).toBe(due);
    // The field credits what is given (the lead's ruling of Dec 2, 2026, 6:34 PM MT, point 4): no addGold here.
    expect(r.gold).toEqual(credited);
    expect(ranksOf(r.state)).toEqual(ranks);
    expect(r.state.run.overlay).toBeNull();
    expect(r.ctx.modules.chests.payUnopened(r.state, r.ctx)).toBe(due - due);
  });

  it('pays the stored baseline of a first run\'s chest never touched, not the teaching count\'s gold', () => {
    const r = rig();
    const teach = settingNumber('first_chest_rank_count');
    const chest = dropRolled(r, COUNTS.find((c) => c !== teach)!);
    const others = sum(r.state.field.chests.filter((c) => c.id !== chest.id).map((c) => c.baseGold));
    expect(r.ctx.modules.chests.payUnopened(r.state, r.ctx) - others).toBe(GOLD[COUNTS.indexOf(rolled(r.state, chest.id))]);
  });
});
