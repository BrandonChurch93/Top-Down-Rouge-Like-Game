// The optional word of the scene's contract for the player's Damage numbers (src/contracts/level-scene.ts,
// LevelScene.setDamageNumbers; game-plan/GAME-PLAN-settings.md, the row `damage_numbers`; the scene's
// builder's words of Dec 5, 2026, 3:15 PM MT, the lead's yes of 3:13 PM MT: "the door on LevelScene is
// yours when he asks; the three of you (he, you, the apps builder) land it as ONE piece in T50"). The form
// alone is held here: tsc holds the name and its shape and that a scene without it is a whole scene still;
// the sentence beside the line is held by its bounds, and its three words are read from the plan's own row
// and its start from the data. Which hit gets a number is the scene's; who tells the word is the app's.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingWord } from '../../../src/data/index';
import type { LevelScene } from '../../../src/contracts/level-scene';
import { readLimit } from './limits';

readLimit();

type Words = Pick<LevelScene, 'setDamageNumbers'>;

const ROOT = path.resolve(__dirname, '../../..');
const KEY = 'damage_numbers';
/** The setting's start, as the data holds it. */
const START = settingWord(KEY);

/** The words the plan's own row gives the setting: the cell after its start, each word in code marks. */
function planWords(): string[] {
  const rows = fs.readFileSync(path.join(ROOT, 'game-plan/GAME-PLAN-settings.md'), 'utf8').split('\n').filter((line) => line.includes(`| \`${KEY}\` |`));
  expect(rows.length, `the rows of game-plan/GAME-PLAN-settings.md that name ${KEY}`).toBe(1);
  const cells = rows[0]!.split('|').map((cell) => cell.trim());
  const at = cells.indexOf(`\`${KEY}\``);
  expect(cells[at + 1], 'the cell of the start').toBe(START);
  return [...cells[at + 2]!.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
}

/** The sentence beside the line, as one run of words: the comment's stars and line ends taken out. */
function sentence(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/level-scene.ts'), 'utf8');
  const at = text.indexOf('  setDamageNumbers?(word: string | null): void;');
  expect(at, 'the line of setDamageNumbers in src/contracts/level-scene.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
}

describe("the scene's contract: the optional word of the player's Damage numbers", () => {
  it('a scene that does not say it is whole: its caller tells it through the optional call and nothing happens', () => {
    const none: Words = {};
    expect(none.setDamageNumbers?.(START)).toBeUndefined();
    expect(none.setDamageNumbers?.(null)).toBeUndefined();
  });

  it('a scene that says it is told a word of the plan or null: null is the setting\'s start, and a word that is none of the plan\'s throws', () => {
    const words = planWords();
    expect(words).toContain(START);
    expect(new Set(words).size).toBe(words.length);
    let stands = START;
    const says: Required<Words> = {
      setDamageNumbers: (word) => {
        if (word !== null && !words.includes(word)) throw new Error(`${word} is no word of ${KEY}`);
        stands = word ?? START;
      },
    };
    const scene: Words = says;
    for (const word of words) {
      scene.setDamageNumbers?.(word);
      expect(stands, word).toBe(word);
      scene.setDamageNumbers?.(null);
      expect(stands, `${word}, then null`).toBe(START);
    }
    expect(() => scene.setDamageNumbers?.(words.join(''))).toThrow(KEY);
    expect(stands).toBe(START);
  });

  it('the sentence beside the line names the plan\'s row and each of its words, from when the word holds, what null is, what throws, that it stands through a reset and what its absence means', () => {
    const said = sentence();
    expect(said).toContain(`game-plan/GAME-PLAN-settings.md`);
    expect(said).toContain(`\`${KEY}\``);
    for (const word of planWords()) expect(said, word).toContain(`\`${word}\``);
    for (const bound of [
      'which hits get a number, from the scene\'s next `tick()` on; a number in flight stays',
      'Called once before the first picture and again at each change, as `setFlashing` is',
      'null, or never called, is the setting\'s start',
      'A word that is none of the three throws.',
      'It is the player\'s word and stands through `reset()`.',
      'Absent on a scene that reads no such word',
    ]) expect(said, bound).toContain(bound);
  });
});
