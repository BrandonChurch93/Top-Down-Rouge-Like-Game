// THE WAR CHEST IS NOT MET ON LEVEL 1, A MEASURE AND NO LOOK (the look sample's line chest.283; the lead's word of
// Dec 10, 2026, 10:44 AM MT, sm31: "Go on with the sample lines").
//
// THE PICK (mine, rule 24, inside the keeping of the sample; no line of the plan): the sample says of the war
// chest line's pill (research/round7/compose/STAND-INS.md, the row `chest 283`) that it is NOT MET on level 1,
// on the word of the screens' second helper, who READ it and did not play it: "a war chest is dropped only by a
// boss of the role Runner (`src/sim/boss/index.ts`), and `src/data/levels.json` holds no Runner on level 1 of
// the first land". The pill itself is held by his test (tests/ui/binders/chest-war-pill.test.ts, under main; run
// alone by me beside this file, not taken again here). What is measured here is the "not met", needing no eye:
//   1. THE DATA: no fight of the first level of the first land is of the role Runner; a later level of that land
//      holds one, so the read is a live one.
//   2. THE CODE, read as text by this file (no ride): of the lines of src/sim that drop a chest, one alone can
//      name the war chest as its source, and it names it for the role Runner alone.
// What is NOT held: a ride of level 1 (none is ridden here: the two reads above are of the data and of the
// code's text); the look of the pill.
//
// No number of the game is typed: the land, its level and its fights are read by name from the data. The role's
// name is the data's own word, typed here once as the code types it (src/sim/boss/index.ts `RUNNER`).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';

/** The test's own patience, not a number of the game: the files of src/sim are read once. */
const READS_MS = 60_000;
/** The look sample's line measured here. */
const LINE = 'chest.283';
/** The role whose boss drops a war chest, as the code names it (src/sim/boss/index.ts `RUNNER`; the data's word of a fight's `role`). */
const RUNNER = 'Runner';
/** The contract's name of the war chest as a chest's source (src/sim/contract/types.ts `ChestSource`). */
const WAR = "'war'";
/** A line of the code that drops a chest (the chests' module's `drop`). */
const DROPS = /\.chests\.drop\(/;
const SIM = 'src/sim/';
/** A count of nothing. */
const NONE = 0;
const here = (path: string): URL => new URL(`../../../${path}`, import.meta.url);

/** Every TypeScript file under a folder of the repo. */
function filesUnder(folder: string): string[] {
  return readdirSync(here(folder)).flatMap((name) => {
    const path = `${folder}${name}`;
    return statSync(here(path)).isDirectory() ? filesUnder(`${path}/`) : name.endsWith('.ts') ? [path] : [];
  });
}

describe(`the war chest is not met on level 1 (the look sample's line ${LINE})`, () => {
  it('the data: no fight of the first level of the first land is of the role Runner, and a later level of that land holds one', () => {
    const land = levels.find((l) => l.code !== undefined)!;
    const [first, ...later] = land.levels;
    expect(first!.fights.length).toBeGreaterThan(NONE);
    expect(first!.fights.filter((fight) => fight.role === RUNNER || fight.who === RUNNER).map((fight) => fight.raw)).toEqual([]);
    expect(later.some((level) => level.fights.some((fight) => fight.role === RUNNER)), 'a later level holds a Runner').toBe(true);
    console.log(`THE LOOK SAMPLE, ${LINE}, MEASURED: the first level of ${land.code} holds ${first!.fights.length} fights (${first!.fights.map((fight) => fight.raw).join('; ')}), none of the role ${RUNNER}; the first level of that land that holds one is level ${later.find((level) => level.fights.some((fight) => fight.role === RUNNER))!.level}.`);
  }, READS_MS);

  it('the code, read as text: of the lines of src/sim that drop a chest, one alone can name the war chest as its source, and it names it for the role Runner alone', () => {
    const lines = filesUnder(SIM).flatMap((path) => readFileSync(here(path), 'utf8').split('\n').filter((line) => DROPS.test(line)).map((line) => ({ path, line: line.trim() })));
    expect(lines.length).toBeGreaterThan(NONE);
    const war = lines.filter(({ line }) => line.includes(WAR));
    expect(war.map(({ path }) => path)).toEqual([`${SIM}boss/index.ts`]);
    expect(war[NONE]!.line).toContain(`role?.role === RUNNER ? ${WAR} :`);
    expect(readFileSync(here(war[NONE]!.path), 'utf8')).toContain(`const RUNNER: RoleName = '${RUNNER}';`);
  }, READS_MS);
});
