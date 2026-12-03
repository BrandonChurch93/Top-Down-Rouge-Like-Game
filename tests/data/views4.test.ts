// The fourth group: a switch the plan writes on or off in a table without units, the prices of the armour
// sets, the level of the boss chest, and the enemy attacks under one set of names.
// Every expected value is read from the made data; none is typed here.
import { describe, expect, it } from 'vitest';
import {
  armourSetPrice, armourSetPrices, bossChestOddsFromLevel, catalogue, enemyAttack, enemyAttackHas, enemyAttackNumber,
  enemyCards, settingFlag, settingWord, settings, views,
} from '../../src/data/index';
import type { EnemyAttackCard, EnemyAttackMeasure, SettingName } from '../../src/data/index';

const names = Object.keys(settings) as SettingName[];

describe('settingFlag over the switches the plan writes on or off', () => {
  const flags = names.filter((n) => settings[n].unit === 'flag' && settings[n].kind === 'word');
  const values = flags.map((n) => settings[n].value as string);
  // the two words of a switch: the words more than one flag setting holds
  const words = [...new Set(values.filter((w) => values.filter((x) => x === w).length > 1))];
  const on = settings.pause_on_focus_loss.value as string;
  const switches = names.filter((n) => settings[n].kind === 'word' && words.includes(settings[n].value as string));

  it('reads a switch of a table without units as it reads a switch of the unit flag', () => {
    const bare = switches.filter((n) => settings[n].unit === undefined);
    expect(bare).toContain('cap_toughness_convert');
    for (const n of bare) expect(settingFlag(n)).toBe(settings[n].value === on);
    expect(words.length).toBe([on, on].length);
    for (const n of switches.filter((x) => settings[x].unit === 'flag')) expect(settingFlag(n)).toBe(settings[n].value === on);
  });
  it('still throws for a word of a choice of several, though its word today is on or off', () => {
    const choices = switches.filter((n) => settings[n].unit !== undefined && settings[n].unit !== 'flag');
    expect(choices.length).toBeGreaterThan(0);
    for (const n of choices) expect(() => settingFlag(n)).toThrow();
  });
  it('leaves the entries of settings.json as they were: a word, read by settingWord as before', () => {
    for (const n of switches) expect(settingWord(n)).toBe(settings[n].value);
    expect(settings.cap_toughness_convert.kind).toBe('word');
  });
});

describe('the prices of the armour sets', () => {
  it('are as many as the catalogue has sets with a price in gold, the same prices in order of size', () => {
    const prices = armourSetPrices();
    const v = views.armourSetPrices;
    expect(prices.length).toBe(v.order.length);
    expect(v.order.map((id) => armourSetPrice(id)).sort((a, b) => a - b)).toEqual(prices);
    expect(prices[0]).toBe(v.from);
    expect(prices.filter((p) => p === v.lastPrice).length).toBe(v.lastCount);
    expect([...prices].sort((a, b) => a - b)).toEqual(prices);
    expect(settings.price_armour_sets.kind).toBe('text');
  });
  it('are the prices of the catalogue, set by set, and a set without a price in gold throws', () => {
    const all = Object.values(catalogue).flatMap((g) => JSON.stringify(g));
    for (const id of views.armourSetPrices.order) expect(all.some((t) => t.includes(`"${id}"`))).toBe(true);
    expect(() => armourSetPrice('armour_of_no_plan')).toThrow();
  });
});

describe('the level of the boss chest', () => {
  it('is one whole number, of the setting the view names', () => {
    expect(Number.isInteger(bossChestOddsFromLevel())).toBe(true);
    expect(settings[views.bossChestOddsFromLevel.ofSetting]).toBeDefined();
  });
});

describe('the enemy attacks under one set of names', () => {
  const cards = views.enemyAttacks.order;
  it('gives every card of the view by the heading of an enemy card', () => {
    expect(cards.length).toBeGreaterThan(0);
    for (const c of cards) {
      const card = enemyCards.find((x) => x.heading === c);
      expect(card, c).toBeDefined();
      expect(enemyAttack(c).file).toBe(card!.file);
    }
  });
  it('gives each measure as a number of the card\'s text, and throws for a measure the card does not name', () => {
    for (const c of cards) {
      for (const name of views.enemyAttacks.names) {
        if (!enemyAttackHas(c, name)) { expect(() => enemyAttackNumber(c, name)).toThrow(); continue; }
        expect(typeof enemyAttackNumber(c, name)).toBe('number');
      }
      for (const name of ['range_L', 'cooldown_s', 'tell_s', 'strike_s', 'reach_L', 'recovery_s', 'cuts'] as EnemyAttackMeasure[]) expect(enemyAttackHas(c, name), `${c} ${name}`).toBe(true);
      const k = enemyAttack(c).strikeClass;
      if (k !== null) expect(views.enemyAttacks.classes).toContain(k);
    }
  });
  it('reads the same numbers the cards hold by position (the first of a unit in the field)', () => {
    const first = (c: EnemyAttackCard, field: string, unit: string): number | undefined =>
      (enemyCards.find((x) => x.heading === c)!.fields[field]!.measures as { unit: string; value: number }[]).find((m) => m.unit === unit)?.value;
    for (const c of cards) {
      expect(enemyAttackNumber(c, 'range_L')).toBe(first(c, 'When', 'L'));
      expect(enemyAttackNumber(c, 'cooldown_s')).toBe(first(c, 'When', 's'));
      expect(enemyAttackNumber(c, 'tell_s')).toBe(first(c, 'Tell', 's'));
      expect(enemyAttackNumber(c, 'strike_s')).toBe(first(c, 'Strike', 's'));
      expect(enemyAttackNumber(c, 'reach_L')).toBe(first(c, 'Strike', 'L'));
      expect(enemyAttackNumber(c, 'recovery_s')).toBe(first(c, 'Recovery', 's'));
      if (enemyAttackHas(c, 'cone_deg')) expect(enemyAttackNumber(c, 'cone_deg')).toBe(first(c, 'Strike', 'degree'));
    }
  });
});
