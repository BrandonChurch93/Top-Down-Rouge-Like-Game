// The most times one body begins a flash in a second, by the word of the player's flashing
// (views.hitFlashMostPerS, reader hitFlashMostPerS(word)), asked for by the lead on Dec 4, 2026, 1:09 PM MT so
// that the scene reads the cap by a name of the data and not from a cell of the plan's table. Every expected
// value is read from the made data, its record and the plan's own lines; none is typed.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hitFlashMostPerS, proseNumber, settingWord, settings, views } from '../../src/data/index';
import type { FlashingWord, ProseValueName } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and
// files of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

interface WordRecord { file: string; line: number; how: string; prose?: string; words?: string }
const prov = (viewsProvenance as unknown as { hitFlashMostPerS: { where: string; how: string; setting: { name: string; file: string; line: number }; words: Record<string, WordRecord> } }).hitFlashMostPerS;
const view = views.hitFlashMostPerS;
const lineOf = (file: string, line: number): string => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n')[line - 1]!;

describe('the most flashes of one body in a second, by the word of flashing', () => {
  it('has a count for every word of the setting, each word in code marks in the setting\'s own row', () => {
    expect(settings[view.ofSetting].kind).toBe('word');
    expect(prov.setting.name).toBe(view.ofSetting);
    const row = lineOf(prov.setting.file, prov.setting.line);
    expect(view.order.length).toBeGreaterThan(1);
    for (const word of view.order) {
      expect(row.includes('`' + word + '`'), word).toBe(true);
      expect(hitFlashMostPerS(word), word).toBe(view.perS[word]);
      expect(prov.words[word]!.how, word).toBeTruthy();
    }
    expect((view.order as readonly string[]).includes(settingWord(view.ofSetting))).toBe(true);
  }, READS_MADE_DATA_MS);

  it('reads each number from the plan\'s line it names, and none where the plan says the word removes them all', () => {
    let numbers = 0, none = 0;
    for (const word of view.order) {
      const p = prov.words[word]!, line = lineOf(p.file, p.line);
      if (p.prose !== undefined) {
        const name = p.prose as ProseValueName;
        expect(hitFlashMostPerS(word), word).toBe(proseNumber(name));
        expect(line.includes(views.prose[name].raw), word).toBe(true);
        expect(views.prose[name].raw.includes(String(hitFlashMostPerS(word))), word).toBe(true);
        numbers++;
      } else {
        expect(hitFlashMostPerS(word), word).toBe(0);
        expect(line.includes('`' + word + '` ' + p.words!), word).toBe(true);
        none++;
      }
    }
    expect(numbers).toBeGreaterThan(0);
    expect(none).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('is the less the calmer the word: no word that removes every flash has a count, and the setting\'s start has the most', () => {
    const most = Math.max(...view.order.map((w) => hitFlashMostPerS(w)));
    expect(hitFlashMostPerS(settingWord(view.ofSetting) as FlashingWord)).toBe(most);
    expect(most).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('stops by name on a word the setting does not have', () => {
    expect(() => hitFlashMostPerS('a word the plan does not name' as FlashingWord)).toThrow(/flashing/);
  }, READS_MADE_DATA_MS);
});
