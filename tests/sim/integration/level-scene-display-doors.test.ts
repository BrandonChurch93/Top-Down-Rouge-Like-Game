// Three optional words of the scene's contract for the player's Display settings that reached no code of
// the field (src/contracts/level-scene.ts: LevelScene.setScreenShake, setBrightness, setBlood;
// game-plan/GAME-PLAN-settings.md, the rows `screen_shake_pct`, `vfx_brightness_pct`, `blood_effects`; the
// scene's builder's words of Dec 5, 2026, 3:42 PM MT, the lead's ruling of 3:17 PM MT: "setScreenShake(pct
// or null), the brightness door and the blood door, each when the scene builder asks, red first"). The form
// alone is held here: tsc holds each name and its shape and that a scene with none is a whole scene still;
// each sentence is held by its bounds, with the plan's row named and each start read from the data. What
// the scene does with a word is the scene's, who tells it the app's, and the ONE test that sets each in
// Settings and reads it on the field is the three builders' together.
// No number of the game is typed here.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber, settingWord } from '../../../src/data/index';
import type { LevelScene } from '../../../src/contracts/level-scene';
import { readLimit } from './limits';

readLimit();

type Words = Pick<LevelScene, 'setScreenShake' | 'setBrightness' | 'setBlood'>;

const ROOT = path.resolve(__dirname, '../../..');
const SHAKE = 'screen_shake_pct';
const BRIGHT = 'vfx_brightness_pct';
const BLOOD = 'blood_effects';
/** Each setting's start, as the data holds it. */
const SHAKE_START = settingNumber(SHAKE);
const BRIGHT_START = settingNumber(BRIGHT);
const BLOOD_START = settingWord(BLOOD);
const NONE = SHAKE_START - SHAKE_START;

/** The cells of the plan's own row of a setting, and the number of its line. */
function planRow(key: string): { line: number; cells: string[] } {
  const lines = fs.readFileSync(path.join(ROOT, 'game-plan/GAME-PLAN-settings.md'), 'utf8').split('\n');
  const found = lines.map((text, i) => ({ text, line: i + 1 })).filter((row) => row.text.includes(`| \`${key}\` |`));
  expect(found.length, `the rows of game-plan/GAME-PLAN-settings.md that name ${key}`).toBe(1);
  const cells = found[0]!.text.split('|').map((cell) => cell.trim());
  return { line: found[0]!.line, cells: cells.slice(cells.indexOf(`\`${key}\``)) };
}

/** The sentence beside a line, as one run of words: the comment's stars and line ends taken out. */
function sentence(line: string): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/level-scene.ts'), 'utf8');
  const at = text.indexOf(`  ${line}`);
  expect(at, `the line ${line} in src/contracts/level-scene.ts`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
}

/** A text with its code marks taken out. */
const bare = (text: string): string => text.replace(/`/g, '');

describe("the scene's contract: the three optional words of the player's Display settings", () => {
  it('a scene that says none of them is whole: its caller tells each through the optional call and nothing happens', () => {
    const none: Words = {};
    expect(none.setScreenShake?.(SHAKE_START)).toBeUndefined();
    expect(none.setBrightness?.(BRIGHT_START)).toBeUndefined();
    expect(none.setBlood?.(true)).toBeUndefined();
    expect(none.setScreenShake?.(null)).toBeUndefined();
    expect(none.setBrightness?.(null)).toBeUndefined();
    expect(none.setBlood?.(null)).toBeUndefined();
  });

  it('Screen shake: told the setting\'s number or null; null is the start; under nought, over the whole or no number throws', () => {
    let stands = SHAKE_START;
    const says: Required<Pick<Words, 'setScreenShake'>> = {
      setScreenShake: (pct) => {
        if (pct !== null && !(pct >= NONE && pct <= SHAKE_START)) throw new Error(`${String(pct)} is no value of ${SHAKE}`);
        stands = pct ?? SHAKE_START;
      },
    };
    const scene: Words = says;
    scene.setScreenShake?.(NONE);
    expect(stands).toBe(NONE);
    scene.setScreenShake?.(null);
    expect(stands).toBe(SHAKE_START);
    for (const bad of [NONE - SHAKE_START, SHAKE_START + SHAKE_START, Number.NaN]) expect(() => scene.setScreenShake?.(bad), String(bad)).toThrow(SHAKE);
    expect(stands).toBe(SHAKE_START);
    const row = planRow(SHAKE);
    expect(Number(row.cells[1]), 'the start of the plan\'s row').toBe(SHAKE_START);
    const said = sentence('setScreenShake?(pct: number | null): void;');
    expect(said).toContain(`game-plan/GAME-PLAN-settings.md l.${row.line}`);
    expect(said).toContain(`\`${SHAKE}\``);
    // The plan's own sentence of the row is quoted whole.
    expect(bare(said)).toContain(bare(row.cells[4]!).replace(/\.$/, ''));
    for (const bound of [
      'from 0 to the setting\'s whole',
      'Called once before the first picture and again at each change; null takes it back to the setting\'s start.',
      'It scales the move and the roll of each picture from the next; under Reduce motion the plan\'s own share stands whatever is handed.',
      'A value under 0, over the whole or no number throws.',
      'stands through `reset()`',
      'Absent on a scene that reads no such word',
    ]) expect(said, bound).toContain(bound);
  });

  it('Effect brightness: told the setting\'s number or null; null is the start; a value under nought throws; the painters get it by the sink', () => {
    let stands = BRIGHT_START;
    const says: Required<Pick<Words, 'setBrightness'>> = {
      setBrightness: (pct) => {
        if (pct !== null && !(pct >= NONE)) throw new Error(`${String(pct)} is no value of ${BRIGHT}`);
        stands = pct ?? BRIGHT_START;
      },
    };
    const scene: Words = says;
    scene.setBrightness?.(NONE);
    expect(stands).toBe(NONE);
    scene.setBrightness?.(null);
    expect(stands).toBe(BRIGHT_START);
    expect(() => scene.setBrightness?.(NONE - BRIGHT_START)).toThrow(BRIGHT);
    const row = planRow(BRIGHT);
    expect(Number(row.cells[1]), 'the start of the plan\'s row').toBe(BRIGHT_START);
    const said = sentence('setBrightness?(pct: number | null): void;');
    expect(said).toContain(`game-plan/GAME-PLAN-settings.md l.${row.line}`);
    expect(said).toContain(`\`${BRIGHT}\``);
    for (const bound of [
      'the scene hands it to its painters (src/contracts/world.ts, `PictureSink.brightnessPct`)',
      'null takes it back to the setting\'s start',
      'A value under 0 or no number throws.',
      'stands through `reset()`',
      'Absent on a scene that reads no such word',
    ]) expect(said, bound).toContain(bound);
  });

  it('Blood: told on, off or null; null is the start; the painters get it by the sink', () => {
    const start = BLOOD_START === 'on';
    const row = planRow(BLOOD);
    expect(row.cells[1], 'the start of the plan\'s row').toBe(BLOOD_START);
    expect([...row.cells[2]!.matchAll(/`([^`]+)`/g)].map((m) => m[1])).toContain(BLOOD_START);
    let stands = start;
    const says: Required<Pick<Words, 'setBlood'>> = { setBlood: (on) => { stands = on ?? start; } };
    const scene: Words = says;
    scene.setBlood?.(!start);
    expect(stands).toBe(!start);
    scene.setBlood?.(null);
    expect(stands).toBe(start);
    const said = sentence('setBlood?(on: boolean | null): void;');
    expect(said).toContain(`game-plan/GAME-PLAN-settings.md l.${row.line}`);
    expect(said).toContain(`\`${BLOOD}\``);
    for (const bound of [
      'the scene hands it to its painters (src/contracts/world.ts, `PictureSink.blood`)',
      'null takes it back to the setting\'s start',
      'stands through `reset()`',
      'Absent on a scene that reads no such word',
    ]) expect(said, bound).toContain(bound);
  });
});
