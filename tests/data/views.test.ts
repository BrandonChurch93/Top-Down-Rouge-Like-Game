// The typed readers of src/data/index.ts over the views (src/data/views.json) and the switches of the plan.
// Every expected value is read from the made data; none is typed here.
import { describe, expect, it } from 'vitest';
import {
  bossTimeMarks, bossTimesS, cardWeights, eliteTimesS, frameStallPauseS, gamblersBonesChestShift, goldRunnerTimesS,
  levels, quarterBonusMarksS, settingFlag, settingNumber, settingWord, settings, views,
} from '../../src/data/index';
import type { CardWeightWord, SettingName } from '../../src/data/index';

const names = Object.keys(settings) as SettingName[];

describe('settingFlag over every setting of the unit flag', () => {
  const flags = names.filter((n) => settings[n].unit === 'flag');
  const words = flags.map((n) => settings[n].value);
  const [on, off] = [...new Set(words.filter((w) => flags.filter((n) => settings[n].value === w).length > 1))].sort().reverse() as [string, string];

  it('finds switches of both words in the data', () => {
    expect(flags.length).toBeGreaterThan(0);
    expect(settings.pause_on_focus_loss.value).toBe(on);
    expect(on).not.toBe(off);
  });
  it('reads the word of pause_on_focus_loss as true, the other word as false, and throws on a third word', () => {
    for (const n of flags) {
      const s = settings[n];
      if (s.kind === 'boolean') expect(settingFlag(n)).toBe(s.value);
      else if (s.value === on) expect(settingFlag(n)).toBe(true);
      else if (s.value === off) expect(settingFlag(n)).toBe(false);
      else expect(() => settingFlag(n)).toThrow();
    }
    expect(settingFlag('pause_on_focus_loss')).toBe(true);
  });
  it('leaves the entry of settings.json as it was: a word, read by settingWord as before', () => {
    for (const n of flags) if (settings[n].kind === 'word') expect(settingWord(n)).toBe(settings[n].value);
  });
  it('still throws for a word that is no switch, and for a number', () => {
    const word = names.find((n) => settings[n].kind === 'word' && settings[n].unit !== 'flag')!;
    const num = names.find((n) => settings[n].kind === 'number')!;
    expect(() => settingFlag(word)).toThrow();
    expect(() => settingFlag(num)).toThrow();
  });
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
  });
  it('give the quarter marks and the gold runner times of the two level lengths, and throw on another length', () => {
    for (const length of [settingNumber('level_length_s'), settingNumber('lord_level_length_s')]) {
      expect(quarterBonusMarksS(length)).toEqual([length / 4, length / 2, (length * 3) / 4]);
      expect(goldRunnerTimesS(length).every((t) => t < length)).toBe(true);
    }
    expect(() => quarterBonusMarksS(settingNumber('level_length_s') + 1)).toThrow();
  });
  it('hand out copies: a caller cannot change the data', () => {
    const level = views.bossTimes.rows[0]!.levels[0]!;
    bossTimesS(level).push(0);
    expect(bossTimesS(level)).toEqual(views.bossTimes.rows[0]!.times_s);
  });
  it('give the card weights by the plan\'s words, the chest shift and the frame stall', () => {
    const words: CardWeightWord[] = cardWeights.order;
    for (const w of words) expect(Number.isInteger(cardWeights.weights[w])).toBe(true);
    expect(Object.keys(cardWeights.inBrackets).every((w) => words.includes(w as CardWeightWord))).toBe(true);
    expect(gamblersBonesChestShift.perRank.every((s) => s.points > 0 && s.toItems > s.fromItems)).toBe(true);
    expect(frameStallPauseS()).toBe(views.frameStallPause.value_s);
    expect(views.frameStallPause.readFromProse).toBe(true);
    expect(frameStallPauseS()).toBeGreaterThan(settingNumber('sim_max_frame_dt_s'));
  });
});
