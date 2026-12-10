// FROM WHICH MINUTE OF A LEVEL THE TOUGHER FORMS ARE SHOWN (views.tougherTierStart).
//
// THE PLAN: game-plan/ENEMIES-behaviours.md, under "First meetings in the ten levels of each land", the bullet
// "**Level 6**": "From minute 3, show the tougher version of one previously learned role at a time."
// The director reads that minute today by a marked pick of its own (src/sim/director/tier.ts, "a number the
// data holds nowhere ... To undo: a number of the data in the place of this read"). This is that number.
//
// WHAT IS ASKED:
//   1. the view's minute and words stand on the plan's own line, in the bullet of the level the setting
//      `tier2_from_level` gives;
//   2. its second of the wave clock is the start of the minute pattern's own row of that minute;
//   3. the reader gives that second, and the beat it names is a setting of the data on the same line.
// No number and no word of the game is typed here: all are read from the plan's file and the made data.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber, tougherTierFromS, views } from '../../src/data/index';
import provenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and
// one file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

interface Prov { file: string; line: number; headingLine: number; rowLine: number }
const prov = (provenance as unknown as { tougherTierStart: Prov }).tougherTierStart;
const view = views.tougherTierStart;

describe('from which minute of a level the tougher forms are shown (views.tougherTierStart)', () => {
  it('stands on the plan\'s own line: the bullet of the level of tier2_from_level, its minute and its words', () => {
    const plan = readFileSync(prov.file, 'utf8').split('\n');
    const line = plan[prov.line - 1]!;
    expect(line.startsWith(`- **Level ${view.level}**: `), line.slice(0, 40)).toBe(true);
    expect(line).toContain(`From minute ${view.fromMinute}, ${view.words}.`);
    expect(view.words.length).toBeGreaterThan(0);
    // one line of the file alone says "From minute <n>,"
    expect(plan.filter((l) => /\bFrom minute \d+, /.test(l)).length).toBe(1);
    // the level is the setting's
    expect(view.level).toBe(settingNumber(view.ofSetting));
    // the line stands under the heading the provenance names, before the next heading
    expect(plan[prov.headingLine - 1]!.startsWith('#')).toBe(true);
    expect(prov.line).toBeGreaterThan(prov.headingLine);
    expect(plan.slice(prov.headingLine, prov.line - 1).some((l) => l.startsWith('#'))).toBe(false);
  }, READS_MADE_DATA_MS);

  it('gives the second of the wave clock by the minute pattern\'s own row of that minute', () => {
    const rows = views.minutePattern.rows.filter((r) => r.clock === view.clock);
    expect(rows.length).toBe(1);
    expect(view.clock.startsWith(`${view.fromMinute}:`)).toBe(true);
    expect(view.fromS).toBe(rows[0]!.startS);
    expect(tougherTierFromS()).toBe(view.fromS);
    // the row's own line of the plan opens with that second and that clock
    const plan = readFileSync(prov.file, 'utf8').split('\n');
    expect(plan[prov.rowLine - 1]!.startsWith(`| ${view.fromS} s (${view.clock}) |`), plan[prov.rowLine - 1]!.slice(0, 30)).toBe(true);
    // the level is one of the run the row is read in: the column of the levels that hold it
    const col = views.minutePattern.columns.find((c) => c.levels.from <= view.level && view.level <= c.levels.to);
    expect(col).toBeDefined();
    expect(view.fromS).toBeLessThan(col!.lengthS);
  }, READS_MADE_DATA_MS);

  it('names the beat between two first showings: a setting of the data, in code marks on the same line', () => {
    const plan = readFileSync(prov.file, 'utf8').split('\n');
    expect(plan[prov.line - 1]).toContain(`\`${view.beatSetting}\``);
    expect(plan[prov.line - 1]).toContain(`\`${view.beatSetting}\` ${settingNumber(view.beatSetting)} s`);
  }, READS_MADE_DATA_MS);
});
