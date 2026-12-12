// The typed doors of the made data stopping by name. Found by a sweep of one-line changes (the lead's pb51,
// Dec 10, 2026): each door below kept its tests green with its stop taken out or its test of a kind turned,
// because the made data holds no setting, cell or name of the wrong kind to meet it. The cases here put one made-up
// entry under a made-up name into the data as this file holds it in memory, call the door, and take the entry out
// again; no file is written. No name, number or word of the game is typed: what stands in the data is read from it.
import { afterEach, describe, expect, it } from 'vitest';
import {
  attackCardLaysMark, attackCards, bossTimesS, dataTableNames, dataTableNumber, dataTableNumbers, dataTables, eliteAttackNumber,
  eliteTimesS, eliteTrimClasses, fieldNumberSize, goldRunnerTimesS, landRuleAttackNumber, landRuleFightOf, lordWordHas, minuteRows,
  pickWord, proseNumber, quarterBonusMarksS, relicCardDescKey, relicCardLineKeys, settingColumns, settingFlag, settingNumber,
  settingNumbers, settingOfLand, settingWord, settings, touchStickRadiusPt, views,
} from '../../src/data/index';
import type { SettingName } from '../../src/data/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data in memory.
const READS_MADE_DATA_MS = 60_000;

/** A name the data does not hold, and the same as any name a door takes. */
const NONE = 'a name the data does not hold';
const none = <T>(): T => NONE as unknown as T;
const held = settings as unknown as Record<string, unknown>;
const put = (entry: Record<string, unknown>): SettingName => { held[NONE] = entry; return none<SettingName>(); };
const kindOf = (want: (s: { kind: string; unit?: string; value: unknown }) => boolean): [string, { kind: string; unit?: string; value: unknown }] => {
  const e = Object.entries(settings as unknown as Record<string, { kind: string; unit?: string; value: unknown }>).find(([, s]) => want(s));
  if (!e) throw new Error('the settings hold none of that kind');
  return e;
};

describe('the doors of the settings stop by name on a setting of another kind', () => {
  afterEach(() => { delete held[NONE]; });
  const [, number] = kindOf((s) => s.kind === 'number' && typeof s.value === 'number');
  const [, list] = kindOf((s) => s.kind === 'list' && Array.isArray(s.value) && s.value.length > 1 && s.value.every((x) => typeof x === 'number'));
  const [, word] = kindOf((s) => s.kind === 'word' && s.unit !== 'flag' && s.unit !== undefined);
  const [, map] = kindOf((s) => s.kind === 'map');
  const [, columns] = kindOf((s) => s.kind === 'columns');

  it('settingNumber: no setting, a number under another kind, another value under the kind of a number', () => {
    expect(NONE in held).toBe(false);
    const stop = `setting ${NONE} is not a number in `;
    expect(() => settingNumber(none())).toThrow(stop);
    expect(() => settingNumber(put({ ...word, value: number.value }))).toThrow(stop);
    expect(() => settingNumber(put({ ...number, value: String(number.value) }))).toThrow(stop);
    expect(settingNumber(put({ ...number }))).toBe(number.value);
  }, READS_MADE_DATA_MS);

  it('settingNumbers: no setting, a list under another kind, no list, a list that holds one thing that is no number', () => {
    const stop = `setting ${NONE} is not a list of numbers in `;
    const values = list.value as number[];
    expect(() => settingNumbers(none())).toThrow(stop);
    expect(() => settingNumbers(put({ ...word, value: values }))).toThrow(stop);
    expect(() => settingNumbers(put({ ...list, value: String(values[0]) }))).toThrow(stop);
    expect(() => settingNumbers(put({ ...list, value: [...values.slice(1), String(values[0])] }))).toThrow(stop);
    expect(() => settingNumbers(put({ ...list, value: [String(values[0]), ...values.slice(1)] }))).toThrow(stop);
    expect(settingNumbers(put({ ...list }))).toEqual(values);
  }, READS_MADE_DATA_MS);

  it('settingFlag: a yes or no is itself; a switch is its word; another kind, another unit, another word and no word are none', () => {
    const stop = `setting ${NONE} is not yes or no in `;
    expect(() => settingFlag(none())).toThrow(stop);
    for (const yes of [true, false]) {
      const [name, entry] = kindOf((s) => s.kind === 'boolean' && s.value === yes);
      expect(settingFlag(name as SettingName)).toBe(yes);
      expect(settingFlag(put({ ...entry }))).toBe(yes);
      // the value of a yes or no under another kind, and another value under its kind
      expect(() => settingFlag(put({ ...number, value: yes }))).toThrow(stop);
      expect(() => settingFlag(put({ ...entry, value: String(yes) }))).toThrow(stop);
    }
    const [flagName, flag] = kindOf((s) => s.kind === 'word' && s.unit === 'flag');
    const on = settingFlag(flagName as SettingName);
    expect(typeof on).toBe('boolean');
    expect(settingFlag(put({ ...flag }))).toBe(on);
    // a table with no column of units: the same word is the same switch
    const bare: Record<string, unknown> = { ...flag }; delete bare['unit'];
    expect(settingFlag(put(bare))).toBe(on);
    expect(() => settingFlag(put({ ...flag, kind: number.kind }))).toThrow(stop);
    expect(() => settingFlag(put({ ...flag, unit: word.unit }))).toThrow(stop);
    expect(() => settingFlag(put({ ...flag, value: `${String(flag.value)} ${NONE}` }))).toThrow(stop);
    expect(() => settingFlag(put({ ...flag, value: on }))).toThrow(stop);
    expect(() => settingFlag(put({ ...bare, value: on }))).toThrow(stop);
  }, READS_MADE_DATA_MS);

  it('settingWord: no setting, a word under another kind, another value under the kind of a word; a word, words and a colour are words', () => {
    const stop = `setting ${NONE} is not a word in `;
    expect(() => settingWord(none())).toThrow(stop);
    expect(() => settingWord(put({ ...number, value: word.value }))).toThrow(stop);
    expect(() => settingWord(put({ ...word, value: number.value }))).toThrow(stop);
    const kinds = ['word', 'words', 'colour'].map((k) => kindOf((s) => s.kind === k && typeof s.value === 'string'));
    for (const [name, entry] of kinds) {
      expect(settingWord(name as SettingName)).toBe(entry.value);
      expect(() => settingWord(put({ ...entry, value: number.value }))).toThrow(stop);
    }
  }, READS_MADE_DATA_MS);

  it('settingOfLand: no setting, a map under another kind, no map and nothing under the kind of a map', () => {
    const stop = `setting ${NONE} is not a value a land in `;
    const land = Object.keys(map.value as Record<string, number>)[0]!;
    expect(() => settingOfLand(none(), land)).toThrow(stop);
    expect(() => settingOfLand(put({ ...word, value: map.value }), land)).toThrow(stop);
    expect(() => settingOfLand(put({ ...map, value: land }), land)).toThrow(stop);
    expect(() => settingOfLand(put({ ...map, value: null }), land)).toThrow(stop);
    expect(settingOfLand(put({ ...map }), land)).toBe((map.value as Record<string, number>)[land]);
    expect(() => settingOfLand(put({ ...map }), NONE)).toThrow(`setting ${NONE} is not a number of the land ${NONE} in `);
  }, READS_MADE_DATA_MS);

  it('settingColumns: no setting, columns under another kind', () => {
    const stop = `setting ${NONE} is not a row of columns in `;
    expect(() => settingColumns(none())).toThrow(stop);
    expect(() => settingColumns(put({ ...word, value: columns.value }))).toThrow(stop);
    expect(settingColumns(put({ ...columns }))).toBe(columns.value);
  }, READS_MADE_DATA_MS);
});

describe('the doors of the tables stop by name on a cell of another kind', () => {
  const table = dataTableNames[0]!, id = dataTables[table].order[0]!;
  const cells = (dataTables[table].rows as unknown as Record<string, { cells: Record<string, unknown> }>)[id]!.cells;
  afterEach(() => { delete cells[NONE]; });
  const cell = (entry: Record<string, unknown>): string => { cells[NONE] = entry; return NONE; };
  const [, number] = kindOf((s) => s.kind === 'number' && typeof s.value === 'number');
  const [, list] = kindOf((s) => s.kind === 'list' && Array.isArray(s.value) && s.value.length > 1 && s.value.every((x) => typeof x === 'number'));
  const values = list.value as number[];

  it('dataTableNumber: no cell, a number under another kind, another value under the kind of a number', () => {
    const stop = `the cell "${NONE}" of ${id} in the table ${table} is not one number`;
    expect(NONE in cells).toBe(false);
    expect(() => dataTableNumber(table, id, NONE)).toThrow(stop);
    expect(() => dataTableNumber(table, id, cell({ kind: list.kind, value: number.value }))).toThrow(stop);
    expect(() => dataTableNumber(table, id, cell({ kind: number.kind, value: String(number.value) }))).toThrow(stop);
    expect(dataTableNumber(table, id, cell({ kind: number.kind, value: number.value }))).toBe(number.value);
  }, READS_MADE_DATA_MS);

  it('dataTableNumbers: no cell, a list under another kind, no list, a list that holds one thing that is no number; a list given is a fresh one', () => {
    const stop = `the cell "${NONE}" of ${id} in the table ${table} is not a list of numbers`;
    expect(() => dataTableNumbers(table, id, NONE)).toThrow(stop);
    expect(() => dataTableNumbers(table, id, cell({ kind: number.kind, value: values }))).toThrow(stop);
    expect(() => dataTableNumbers(table, id, cell({ kind: list.kind, value: String(values[0]) }))).toThrow(stop);
    expect(() => dataTableNumbers(table, id, cell({ kind: list.kind, value: [...values.slice(1), String(values[0])] }))).toThrow(stop);
    expect(() => dataTableNumbers(table, id, cell({ kind: list.kind, value: [String(values[0]), ...values.slice(1)] }))).toThrow(stop);
    const given = dataTableNumbers(table, id, cell({ kind: list.kind, value: values }));
    expect(given).toEqual(values);
    expect(given).not.toBe(values);
  }, READS_MADE_DATA_MS);
});

describe('the doors of the views and the attack cards stop by name on a name the data does not hold', () => {
  it('a card the behaviours of a regular enemy lay no mark for lays one for a regular enemy only where the plan says so', () => {
    const cards = attackCards.cards.filter((c) => c.groundMark.regularNone);
    expect(cards.some((c) => c.groundMark.laysForRegular === true)).toBe(true);
    expect(cards.some((c) => c.groundMark.laysForRegular !== true && c.groundMark.lays)).toBe(true);
    for (const c of cards) {
      expect(attackCardLaysMark(c.set, c.card, true), c.card).toBe(c.groundMark.laysForRegular === true);
      expect(attackCardLaysMark(c.set, c.card), c.card).toBe(c.groundMark.lays);
    }
    const other = attackCards.cards.find((c) => !c.groundMark.regularNone && c.groundMark.lays)!;
    expect(attackCardLaysMark(other.set, other.card, true)).toBe(true);
  }, READS_MADE_DATA_MS);

  it('the times of a level: a level and a length the plan gives no times for', () => {
    const level = Math.max(...views.bossTimes.rows.flatMap((r) => r.levels), ...views.eliteTimes.rows.flatMap((r) => r.levels)) + 1;
    expect(() => bossTimesS(level)).toThrow(`the setting ${views.bossTimes.setting} holds no times for level ${level}`);
    expect(() => eliteTimesS(level)).toThrow(`the setting ${views.eliteTimes.setting} holds no times for level ${level}`);
    const length = Math.max(...views.quarterBonusMarks.rows.map((r) => r.levelLength_s), ...views.goldRunnerTimes.rows.map((r) => r.levelLength_s)) + 1;
    expect(() => quarterBonusMarksS(length)).toThrow(`the setting ${views.quarterBonusMarks.setting} holds no times for a level of ${length} s`);
    expect(() => goldRunnerTimesS(length)).toThrow(`the setting ${views.goldRunnerTimes.setting} holds no times for a level of ${length} s`);
  }, READS_MADE_DATA_MS);

  it('a size of the touch stick, a pick, an elite, a number of a card, a relic and a number size of the field the data does not hold', () => {
    expect(() => touchStickRadiusPt(none())).toThrow(`the plan names no radius of the touch stick for ${NONE}`);
    expect(() => pickWord(NONE)).toThrow(`the picks hold no value named ${NONE}`);
    expect(() => eliteTrimClasses(NONE)).toThrow(`the plan names no elite called ${NONE}`);
    const elite = Object.keys(views.eliteAttacks.cards)[0] as keyof typeof views.eliteAttacks.cards;
    expect(() => eliteAttackNumber(elite, none())).toThrow(`the card ${elite} names no ${NONE}`);
    const rule = Object.keys(views.landRuleAttacks.cards)[0] as keyof typeof views.landRuleAttacks.cards;
    expect(() => landRuleAttackNumber(rule, none())).toThrow(`the card ${rule} names no ${NONE}`);
    expect(() => relicCardLineKeys(none())).toThrow(`the text file holds no card lines for the relic ${NONE}`);
    expect(() => relicCardDescKey(none())).toThrow(`the text file holds no card lines for the relic ${NONE}`);
    const family = Object.keys(Object.values(views.fieldNumberSizes.faces)[0]!.sizes)[0];
    expect(() => fieldNumberSize(none(), family as never)).toThrow(`the field has no number size named ${NONE}`);
  }, READS_MADE_DATA_MS);

  it('lordWordHas: yes for each word a lord\'s card holds, no for a word it does not', () => {
    const cards = Object.entries(views.lordWords.cards) as [keyof typeof views.lordWords.cards, { words: Record<string, string | undefined> }][];
    let held = 0;
    for (const [card, c] of cards) {
      for (const name of Object.keys(c.words)) { expect(lordWordHas(card, name as never), `${card} ${name}`).toBe(true); held++; }
      expect(lordWordHas(card, none()), card).toBe(false);
    }
    expect(held).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('the fight of a land\'s rule: a rule with no fight, or with several, is said with their count', () => {
    const rules = Object.values(views.landRuleCarriers.rules);
    const not = rules.filter((r) => r.fights.length !== 1);
    expect(not.length).toBeGreaterThan(0);
    for (const r of not) expect(() => landRuleFightOf(r.rule as never), r.rule).toThrow(`the plan names ${r.fights.length} fights whose helpers carry ${r.rule}`);
    for (const r of rules.filter((x) => x.fights.length === 1)) expect(landRuleFightOf(r.rule as never)).toBe(r.fights[0]);
  }, READS_MADE_DATA_MS);

  it('the rows of the minute pattern: a column with no run is said by its setting', () => {
    const pattern = views.minutePattern as unknown as { runs: unknown[] };
    const runs = pattern.runs;
    const whole = { run: minuteRows('run'), lord: minuteRows('lord') };
    expect(whole.run).not.toBe(whole.lord);
    try {
      pattern.runs = [];
      for (const column of ['run', 'lord'] as const) {
        const at = runs.indexOf(whole[column]);
        expect(at).toBeGreaterThanOrEqual(0);
        expect(() => minuteRows(column)).toThrow(`the minute pattern holds no column of ${views.minutePattern.columns[at]!.lengthSetting}`);
      }
    } finally { pattern.runs = runs; }
    expect(minuteRows('run')).toBe(whole.run);
  }, READS_MADE_DATA_MS);

  it('proseNumber: words that hold several numbers are no one number', () => {
    const several = Object.entries(views.prose).filter(([, p]) => (p as { value?: number }).value === undefined);
    expect(several.length).toBeGreaterThan(0);
    for (const [name] of several) expect(() => proseNumber(name as never), name).toThrow(`the words of ${name} hold several numbers: use proseNumbers`);
  }, READS_MADE_DATA_MS);
});
