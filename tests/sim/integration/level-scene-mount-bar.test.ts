// The optional word of the scene's contract for the player's Health bar under mount
// (src/contracts/level-scene.ts, LevelScene.setMountHealthBar; game-plan/GAME-PLAN-settings.md, the row
// `show_mount_health_bar`; the scene's builder's words of Dec 5, 2026, 4:43 PM MT, the lead's ruling of
// 4:23 PM MT: "the health bar under the mount, wired"). The form alone is held here: tsc holds the name and
// its shape and that a scene without it is a whole scene still; the sentence beside the line is held by its
// bounds, its plan line found in the plan and its start read from the data. Whether the bar is listed is
// the scene's; who tells the word is the app's.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingWord } from '../../../src/data/index';
import type { LevelScene } from '../../../src/contracts/level-scene';
import { readLimit } from './limits';

readLimit();

type Words = Pick<LevelScene, 'setMountHealthBar'>;

const ROOT = path.resolve(__dirname, '../../..');
const KEY = 'show_mount_health_bar';
const LINE = 'setMountHealthBar?(on: boolean | null): void;';
/** The setting's start, as the data holds it. */
const START = settingWord(KEY);

/** The cells of the plan's own row of the setting, and the number of its line. */
function planRow(): { line: number; cells: string[] } {
  const lines = fs.readFileSync(path.join(ROOT, 'game-plan/GAME-PLAN-settings.md'), 'utf8').split('\n');
  const found = lines.map((text, i) => ({ text, line: i + 1 })).filter((row) => row.text.includes(`| \`${KEY}\` |`));
  expect(found.length, `the rows of game-plan/GAME-PLAN-settings.md that name ${KEY}`).toBe(1);
  const cells = found[0]!.text.split('|').map((cell) => cell.trim());
  return { line: found[0]!.line, cells: cells.slice(cells.indexOf(`\`${KEY}\``)) };
}

/** The sentence beside the line, as one run of words: the comment's stars and line ends taken out. */
function sentence(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/level-scene.ts'), 'utf8');
  const at = text.indexOf(`  ${LINE}`);
  expect(at, `the line ${LINE} in src/contracts/level-scene.ts`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
}

describe('the scene\'s contract: the optional word of the player\'s Health bar under mount', () => {
  it('a scene that does not say it is whole: its caller tells it through the optional call and nothing happens', () => {
    const silent: Words = {};
    expect(silent.setMountHealthBar).toBeUndefined();
    expect(silent.setMountHealthBar?.(true)).toBeUndefined();
    expect(silent.setMountHealthBar?.(null)).toBeUndefined();
  });

  it('a scene that says it is told on, off or null: null is the setting\'s start', () => {
    const start = START === 'on';
    const row = planRow();
    expect(row.cells[1], 'the start of the plan\'s row').toBe(START);
    expect([...row.cells[2]!.matchAll(/`([^`]+)`/g)].map((m) => m[1])).toContain(START);
    let stands = start;
    const says: Required<Words> = { setMountHealthBar: (on) => { stands = on ?? start; } };
    const scene: Words = says;
    scene.setMountHealthBar?.(!start);
    expect(stands).toBe(!start);
    scene.setMountHealthBar?.(null);
    expect(stands).toBe(start);
  });

  it('the sentence beside the line names the plan\'s row by its line, what on and off list, what null is, that it stands through a reset, who calls it and what its absence means', () => {
    const said = sentence();
    expect(said).toContain(`game-plan/GAME-PLAN-settings.md l.${planRow().line}`);
    expect(said).toContain(`\`${KEY}\``);
    for (const bound of [
      'true, the scene lists the bar; false, none; from its next picture on',
      'Called once before the first picture and again at each change',
      'null takes it back to the setting\'s start',
      'It is the player\'s word and stands through `reset()`',
      'Its caller is the screens\' app (src/app/), with the stored setting',
      'Absent on a scene that reads no such word',
    ]) expect(said, bound).toContain(bound);
  });
});
