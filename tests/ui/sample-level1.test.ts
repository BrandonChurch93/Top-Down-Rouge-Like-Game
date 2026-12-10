// THE LOOK SAMPLE, BORDERLAND KEEP LEVEL 1: WHAT OF THE BOSS'S BAR A PLAYER OF THE FIRST LEVEL CAN MEET (the lead's order of Dec 9, 2026, 1:51 PM MT: "FOR EACH ID THAT IS
// YOURS: if a player of level 1 still meets a stand-in, build it before any other row"; the keeper's of 1:58 PM: "does a player of Borderland Keep level 1 still meet what
// the line names as standing in (which window, which moment)?").
// Two lines of the boss's bar name a piece that stands in (research/round7/compose/STAND-INS.md, Part 2: "boss_bar 132", the floor under the Dread frame's well; "boss_bar
// 133", the paused gate clock's steel). WHAT IS HELD HERE: the first level of the first land holds no fight whose bar is another than the plain one (no stronger form, no
// Runner, no pair, no lord), so of the screen's carried files a player of that level can be shown only the plain bar's moments and the level's clear; and no carried file
// of those moments lays the Dread frame's floor or the steel fill. The two pieces are named by the carried files that lay them, found by what they are (the piece under
// the well of the frame only a stronger form's bar lays; the fill only a Runner's paused clock lays): no word and no number of the game is typed.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { levels } from '../../src/data/index';
import { buildData, levelId } from '../../src/sim/contract/index';
import { BAR_KINDS, barKindOf, barMomentsOf, type BarKind } from '../../src/ui/hud-top';
import { everyElement, layoutsOf } from './fit/walk';

/** The limit of the test, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): the carried files of one screen are read. */
const SAMPLE_MS = 60_000;
const SCREEN = 'boss_bar';
/** The moment of the cleared level (src/ui/flow.ts `LEVEL_CLEAR`: the emptied bar with the name of the level's last fight). */
const CLEAR = 'bar_level_clear';
/** The plain bar: the kind of a fight that is no lord's, no pair's, no Runner's and no stronger form's (src/ui/hud-top.ts `barKindOf`). */
const PLAIN: BarKind = 'bar';

const held = layoutsOf(SCREEN);
/** The moment of a carried file: its name before the window's. */
const momentOf = (name: string): string => name.replace(/_(computer|ipad|upright_phone|sideways_phone)(_t\d+)?(\.json)?$/, '');
/** The pieces every file of a set of moments lays, by their name. */
const partsOf = (moments: ReadonlySet<string>): Set<string> => new Set(held.filter((h) => moments.has(momentOf(h.name))).flatMap((h) => everyElement(h.file).map(({ el }) => el.part).filter((part): part is string => part !== undefined)));

describe('the look sample: the boss\'s bar on the first level of the first land', () => {
  const first = levels[0]!;
  const id = levelId({ land: first.number, level: first.levels[0]!.level });
  const fights = buildData().level(id).fights;
  const kinds = new Set(fights.map((fight) => barKindOf(fight)));
  const met = new Set<string>([...[...kinds].flatMap((kind) => [...barMomentsOf(kind)]), CLEAR]);
  const other = new Set<string>(BAR_KINDS.filter((kind) => !kinds.has(kind)).flatMap((kind) => [...barMomentsOf(kind)]));

  it('every fight of the level has the plain bar: no stronger form, no Runner, no pair, no lord', () => {
    console.log(`sample-level1: ${id}: ${fights.length} fights, the kinds of their bars: ${[...kinds].join(', ')}; the moments a player of it can be shown: ${[...met].sort().join(', ')}`);
    expect(fights.length).toBeGreaterThan(0);
    expect([...kinds]).toEqual([PLAIN]);
  }, SAMPLE_MS);

  it('the pieces that only the other kinds of bar lay (the Dread frame and the floor under its well; the paused gate clock\'s steel fill) are laid by no file of a moment the level shows', () => {
    const [mine, theirs] = [partsOf(met), partsOf(other)];
    const only = [...theirs].filter((part) => !mine.has(part)).sort();
    console.log(`sample-level1: ${held.length} carried files of ${SCREEN}; ${held.filter((h) => met.has(momentOf(h.name))).length} of the level's moments; pieces laid only by the other kinds' moments: ${only.join(', ')}`);
    // Every carried file is of a moment told above or of a Runner's leaving (src/ui/binders/boss_bar.ts `GOT_AWAY`), which no fight of the level opens.
    expect(held.filter((h) => met.has(momentOf(h.name))).length).toBeGreaterThan(0);
    const floor = only.filter((part) => /\.floor$/.test(part));
    const steel = only.filter((part) => /^bar\.fill\./.test(part));
    expect(floor.length, `the floor under the well of a stronger form's frame: ${floor.join(', ')}`).toBe(1);
    expect(steel.length, `the fills only another kind's clock lays: ${steel.join(', ')}`).toBeGreaterThan(0);
    for (const part of [...floor, ...steel]) expect(mine.has(part), part).toBe(false);
  }, SAMPLE_MS);
});
