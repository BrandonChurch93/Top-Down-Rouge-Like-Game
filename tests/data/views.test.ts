// The typed readers of src/data/index.ts over the views (src/data/views.json) and the switches of the plan.
// Every expected value is read from the made data; none is typed here.
import { describe, expect, it } from 'vitest';
import {
  bossTimeMarks, bossTimesS, cardWeights, eliteTimesS, frameStallPauseS, gamblersBonesChestShift, goldRunnerTimesS,
  levels, quarterBonusMarksS, settingFlag, settingNumber, settingWord, settings, views,
  proseNumber, proseNumbers, kitCard, kitCards, kitCardDurationS, kitCardNumber, enemyCards, enemyCardMeasures, enemyCardNumber,
  relics, relic, planTable, planTableNames,
  tacticalItemChances, tacticalCarrierShares, touchStickRadiusPt, bossChestOddsFromLevel, attackSpeed, attackSpeedLS,
  landRuleDamageShare, pricePerRankWeights, warChestOdds, splitterChildren, summonerRaiseCount, testUpgradeSet, weaponKindBudget,
} from '../../src/data/index';
import type { CardWeightWord, SettingName, ProseValueName, KitCardCode, RelicId, PlanTableName } from '../../src/data/index';

const names = Object.keys(settings) as SettingName[];

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('settingFlag over every setting of the unit flag', () => {
  const flags = names.filter((n) => settings[n].unit === 'flag');
  const words = flags.map((n) => settings[n].value);
  const [on, off] = [...new Set(words.filter((w) => flags.filter((n) => settings[n].value === w).length > 1))].sort().reverse() as [string, string];

  it('finds switches of both words in the data', () => {
    expect(flags.length).toBeGreaterThan(0);
    expect(settings.pause_on_focus_loss.value).toBe(on);
    expect(on).not.toBe(off);
  }, READS_MADE_DATA_MS);
  it('reads the word of pause_on_focus_loss as true, the other word as false, and throws on a third word', () => {
    for (const n of flags) {
      const s = settings[n];
      if (s.kind === 'boolean') expect(settingFlag(n)).toBe(s.value);
      else if (s.value === on) expect(settingFlag(n)).toBe(true);
      else if (s.value === off) expect(settingFlag(n)).toBe(false);
      else expect(() => settingFlag(n)).toThrow();
    }
    expect(settingFlag('pause_on_focus_loss')).toBe(true);
  }, READS_MADE_DATA_MS);
  it('leaves the entry of settings.json as it was: a word, read by settingWord as before', () => {
    for (const n of flags) if (settings[n].kind === 'word') expect(settingWord(n)).toBe(settings[n].value);
  }, READS_MADE_DATA_MS);
  it('still throws for a word that is no switch, and for a number', () => {
    const word = names.find((n) => settings[n].kind === 'word' && settings[n].unit !== 'flag' && settings[n].value !== on && settings[n].value !== off)!;
    const num = names.find((n) => settings[n].kind === 'number')!;
    expect(() => settingFlag(word)).toThrow();
    expect(() => settingFlag(num)).toThrow();
  }, READS_MADE_DATA_MS);
});

describe('the readers of the views', () => {
  it('give the boss and elite times of every level of the data, and throw on a level the plan does not name', () => {
    for (const land of levels) for (const lv of land.levels) {
      expect(bossTimesS(lv.level)).toEqual(lv.fights.map((f) => f.at_s));
      expect(eliteTimesS(lv.level)).toEqual(views.eliteTimes.rows.find((r) => r.levels.includes(lv.level))!.times_s);
      expect(Object.values(bossTimeMarks(lv.level))).toEqual(lv.fights.filter((f) => f.lord).map((f) => f.at_s));
    }
    const beyond = Math.max(...views.bossTimes.rows.flatMap((r) => r.levels)) + 1;
    expect(() => bossTimesS(beyond)).toThrow();
    expect(() => eliteTimesS(beyond)).toThrow();
  }, READS_MADE_DATA_MS);
  it('give the quarter marks and the gold runner times of the two level lengths, and throw on another length', () => {
    for (const length of [settingNumber('level_length_s'), settingNumber('lord_level_length_s')]) {
      expect(quarterBonusMarksS(length)).toEqual([length / 4, length / 2, (length * 3) / 4]);
      expect(goldRunnerTimesS(length).every((t) => t < length)).toBe(true);
    }
    expect(() => quarterBonusMarksS(settingNumber('level_length_s') + 1)).toThrow();
  }, READS_MADE_DATA_MS);
  it('hand out copies: a caller cannot change the data', () => {
    const level = views.bossTimes.rows[0]!.levels[0]!;
    bossTimesS(level).push(0);
    expect(bossTimesS(level)).toEqual(views.bossTimes.rows[0]!.times_s);
  }, READS_MADE_DATA_MS);
  it('give the card weights by the plan\'s words, the chest shift and the frame stall', () => {
    const words: CardWeightWord[] = cardWeights.order;
    for (const w of words) expect(Number.isInteger(cardWeights.weights[w])).toBe(true);
    expect(Object.keys(cardWeights.inBrackets).every((w) => words.includes(w as CardWeightWord))).toBe(true);
    expect(gamblersBonesChestShift.perRank.every((s) => s.points > 0 && s.toItems > s.fromItems)).toBe(true);
    expect(frameStallPauseS()).toBe(views.frameStallPause.value_s);
    expect(views.frameStallPause.readFromProse).toBe(true);
    expect(frameStallPauseS()).toBeGreaterThan(settingNumber('sim_max_frame_dt_s'));
  }, READS_MADE_DATA_MS);
});

describe('the readers of the values of the prose, the kit cards, the relics and the plan\'s tables', () => {
  it('give one number, or the numbers in the order of the words, and throw where the words hold several', () => {
    const names = Object.keys(views.prose) as ProseValueName[];
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) {
      const p = views.prose[n];
      expect(p.readFromProse).toBe(true);
      if (p.values) { expect(proseNumbers(n)).toEqual(p.values); expect(() => proseNumber(n)).toThrow(); }
      else { expect(proseNumber(n)).toBe(p.value); expect(proseNumbers(n)).toEqual([p.value]); }
    }
    const several = names.find((n) => views.prose[n].values)!;
    proseNumbers(several).push(0);
    expect(proseNumbers(several)).toEqual(views.prose[several].values);
  }, READS_MADE_DATA_MS);
  it('give a kit card by its code, the time of a label and a named measure, and throw where the plan names none', () => {
    const codes = Object.keys(kitCards) as KitCardCode[];
    expect(codes.length).toBeGreaterThan(0);
    let times = 0, named = 0;
    for (const code of codes) {
      const card = kitCard(code);
      expect(card.code).toBe(code);
      for (const label of card.fieldOrder) {
        const f = card.fields[label]!;
        if (f.duration_s === undefined) expect(() => kitCardDurationS(code, label)).toThrow();
        else { expect(kitCardDurationS(code, label)).toBe(f.duration_s); times++; }
        for (const [n, v] of Object.entries(f.named)) { expect(kitCardNumber(code, label, n)).toBe(v); named++; }
        for (const n of f.unclear) expect(() => kitCardNumber(code, label, n)).toThrow();
      }
      expect(() => kitCardNumber(code, 'a field no card holds', 'duration_s')).toThrow();
    }
    expect(times).toBeGreaterThan(0);
    expect(named).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);
  it('give the named measures of an enemy card beside its measures, each a measure of that field', () => {
    const headings = Object.keys(enemyCardMeasures);
    expect(headings.length).toBeGreaterThan(0);
    for (const h of headings) {
      const card = enemyCards.find((c) => c.heading === h)!;
      for (const [label, f] of Object.entries(enemyCardMeasures[h]!)) for (const [n, v] of Object.entries(f.named)) {
        expect(enemyCardNumber(h, label, n)).toBe(v);
        expect(card.fields[label]!.raw).toContain(String(v).split('.')[0]);
      }
    }
    expect(() => enemyCardNumber(headings[0]!, 'a field no card holds', 'duration_s')).toThrow();
    expect(() => enemyCardNumber('a card the plan does not hold', 'Strike', 'duration_s')).toThrow();
  }, READS_MADE_DATA_MS);
  it('give the relics by their setting names, every one a setting, in the table\'s order', () => {
    const ids: RelicId[] = relics.order;
    expect(ids.length).toBe(names.filter((n) => n.startsWith(relics.header[0]!.toLowerCase() + '_')).length);
    for (const id of ids) {
      expect(settings[id]).toBeDefined();
      expect(relic(id).setting).toBe(id);
      expect(Object.keys(relic(id).cells).sort()).toEqual([...relics.header].sort());
    }
  }, READS_MADE_DATA_MS);
  it('give every table of every plan file by the file\'s name', () => {
    const tableNames: PlanTableName[] = planTableNames;
    expect(tableNames.length).toBeGreaterThan(0);
    for (const n of tableNames) {
      const t = planTable(n);
      expect(t.file.endsWith('.md')).toBe(true);
      expect(t.tables.length).toBeGreaterThan(0);
      for (const table of t.tables) for (const row of table.rows) expect(row.length).toBe(table.header.length);
    }
  }, READS_MADE_DATA_MS);
});

describe('the readers of more settings the plan keeps as text', () => {
  it('give the land rule\'s share of every land of the data, the named part on the named levels, and throw on a land the text does not name', () => {
    const v = views.landRuleDamageShare;
    expect(v.byLand.length).toBe(levels.length);
    for (const land of levels) for (const l of land.levels) {
      const whole = v.byLand[land.number - 1]!;
      const named = l.level >= v.onLevels.from && l.level <= v.onLevels.to;
      expect(landRuleDamageShare(land.number, l.level)).toBe(named ? whole * v.onLevels.times : whole);
    }
    expect(() => landRuleDamageShare(levels.length + 1, v.onLevels.from)).toThrow();
    expect(settings[v.setting].kind).toBe('text');
  }, READS_MADE_DATA_MS);
  it('give the weights of the ranks, the odds of the war chest, the counts by the roster, the test sets and the budgets of the weapon kinds', () => {
    expect(pricePerRankWeights()).toEqual(views.pricePerRank.weights);
    expect(pricePerRankWeights().every((w) => w > 0)).toBe(true);
    expect(warChestOdds().map((o) => o.items)).toEqual(views.warChestOdds.odds.map((o) => o.items));
    expect(warChestOdds().reduce((a, o) => a + o.share, 0)).toBeCloseTo(views.warChestOdds.odds.reduce((a, o) => a + o.percent, 0) / views.warChestOdds.odds[0]!.percent * views.warChestOdds.odds[0]!.share);
    expect(splitterChildren(false)).toBe(views.splitterChildren.count);
    expect(splitterChildren(true)).toBe(views.splitterChildren.whereTheRosterNamesIt);
    expect(summonerRaiseCount(false)).toBe(views.summonerRaiseCount.count);
    expect(summonerRaiseCount(true)).toBe(views.summonerRaiseCount.whereTheRosterNamesIt);
    expect(testUpgradeSet.length).toBeGreaterThan(0);
    for (const k of views.weaponKindBudgets.order) {
      expect(settings[k].kind).toBe('text');
      expect(Object.keys(weaponKindBudget(k)).sort()).toEqual([...views.weaponKindBudgets.header].sort());
      expect(Object.values(weaponKindBudget(k)).every((n) => typeof n === 'number' && n > 0)).toBe(true);
    }
  }, READS_MADE_DATA_MS);
});

describe('the readers of the third group of views', () => {
  it('give the tactical roll of a prop as shares that add up to the whole, the last being no item, and the carriers\' shares', () => {
    const roll = tacticalItemChances();
    expect(roll.length).toBe(views.dropChances.items.length + 1);
    expect(roll.reduce((a, r) => a + r.share, 0)).toBeCloseTo(views.dropChances.items[0]!.share * (views.dropChances.items.reduce((a, i) => a + i.percent, views.dropChances.none.percent) / views.dropChances.items[0]!.percent));
    expect(roll[roll.length - 1]!.pickup).toBeNull();
    expect(roll.slice(0, -1).every((r) => r.pickup !== null && r.pickup.includes(r.word))).toBe(true);
    expect(tacticalCarrierShares().map((c) => c.share)).toEqual(views.dropChances.items.map((i) => i.carrierFraction[0]! / i.carrierFraction[1]!));
    expect((settings as Record<string, unknown>)[views.dropChances.name]).toBeUndefined();
    expect(views.dropChances.readFromProse).toBe(true);
  }, READS_MADE_DATA_MS);
  it('give the radius of the touch stick for every word the plan names, the word of the setting among them', () => {
    const t = views.touchStickSize;
    expect(t.order).toContain(settingWord('touch_stick_size'));
    for (const w of t.order) expect(touchStickRadiusPt(w)).toBe(t.sizes[w].radius_pt);
    const first = t.sizes[t.order[0]!];
    for (const w of t.order) if (t.sizes[w].times !== undefined) expect(t.sizes[w].radius_mm).toBeCloseTo(first.radius_mm * t.sizes[w].times!);
    expect(() => touchStickRadiusPt('a word the plan does not name' as never)).toThrow();
  }, READS_MADE_DATA_MS);
  it('give the level from which the boss chest\'s better odds hold, a level of the data', () => {
    const level = bossChestOddsFromLevel();
    expect(settings[views.bossChestOddsFromLevel.ofSetting]).toBeDefined();
    expect(levels[0]!.levels.some((l) => l.level === level)).toBe(true);
  }, READS_MADE_DATA_MS);
  it('give the speed of every attack and speed class; a row of several speeds needs the word of one', () => {
    for (const name of views.attackSpeeds.order) {
      const a = attackSpeed(name);
      expect(a.name).toBe(name);
      if (a.labels) {
        expect(() => attackSpeedLS(name)).toThrow();
        a.labels.forEach((w, i) => expect(attackSpeedLS(name, w)).toBe(a.speeds_L_s[i]));
      } else {
        expect(attackSpeedLS(name)).toBe(a.speeds_L_s[0]);
        expect(() => attackSpeedLS(name, 'a word')).toThrow();
        if (a.inBrackets?.unit === 'L/s') expect(attackSpeedLS(name)).toBe(a.inBrackets.value);
      }
      expect(a.tell_s).toBeGreaterThanOrEqual(0);
    }
  }, READS_MADE_DATA_MS);
});
