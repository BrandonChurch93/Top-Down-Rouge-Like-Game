// The seven groups of priority, and the list's twelve groups under them (game-plan/SOUND.md 5.4: "7 groups of
// priority, highest first: 1 warnings and hurt; 2 rewards (chest, level up, evolution); 3 the knight's weapons;
// 4 elites, bosses and lords; 5 regular enemy families; 6 pickups; 7 ambience. A lower group never takes a voice
// from a higher one").
//
// src/sound/budget.ts types the seven by their words (PRIORITY_GROUPS), and a table from the letter of a group of
// the list to its group of the seven (GROUP_OF_LIST). tests/sound/budget.test.ts reads a cue's place from that
// same list, so the list in another order, or a letter under another group, stayed green. Here the seven and
// their order are read from the plan's own line, and each letter is held to the group its section of the plan's
// part 6 is read as, the section's title read from the plan beside it.
//
// No number of the game is typed here: the plan's count of the groups and their numbers are read from its line.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { soundCues } from '../../src/data/index';
import { CUE_IDS, PRIORITY_GROUPS, factsOf, isLoop, pairing } from '../../src/sound/index';
import type { PriorityGroup, TriggerName } from '../../src/sound/index';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const plan = readFileSync(new URL('../../game-plan/SOUND.md', import.meta.url), 'utf8').split('\n');

/** The words the plan's line of the groups is found by; its count of them stands just before. */
const THE_LINE = 'groups of priority, highest first:';

/** The plan numbers its groups from one: the number of its first, no number of the game. */
const FIRST_NO = 1;

/** The plan's line of the groups: the count it says, and each group's number and name, as written. */
function planned(): { count: number; groups: { no: number; name: string }[] } {
  const lines = plan.filter((line) => line.includes(THE_LINE));
  if (lines.length !== 1) throw new Error(`game-plan/SOUND.md holds ${lines.length} lines of "${THE_LINE}"`);
  const line = lines[0]!;
  const at = line.indexOf(THE_LINE);
  const count = Number(/(\d+)\s*$/.exec(line.slice(0, at))?.[1]);
  const said = line.slice(at + THE_LINE.length);
  const groups = said.slice(0, said.indexOf('.')).split(';').map((item) => {
    // A group's number, its name, and where the plan adds them, its examples in brackets.
    const found = /^\s*(\d+)\s+([^(]+?)\s*(?:\(.*\))?\s*$/.exec(item);
    if (!found) throw new Error(`game-plan/SOUND.md, the line of the groups: "${item}" is no group with a number`);
    return { no: Number(found[1]), name: found[2]! };
  });
  return { count, groups };
}

/**
 * The sections of the plan's list (part 6: "### 6.1 Knight and mount (M)" and the eleven after it), each letter
 * with the title the plan gives it and the group of the seven it is read as.
 *
 * Nine follow from the words of the two: the weapons; the regular enemies; the elites, the bosses, the lords; the
 * pickups; the ambience; the rewards; the boss warning. Three are named by none of the seven and are the PICK of
 * src/sound/budget.ts at GROUP_OF_LIST, held here as it is written there: "the knight's own sounds and the
 * effects on him stand with the knight's weapons, and a press of the interface with the rewards". To undo the
 * PICK: its three lines there and the three marked here.
 */
const SECTIONS: Readonly<Record<string, { title: string; group: PriorityGroup }>> = {
  M: { title: 'Knight and mount', group: 'the knight\'s weapons' }, // PICK of src/sound/budget.ts
  W: { title: 'Weapons', group: 'the knight\'s weapons' },
  X: { title: 'Mutations, relics and other effects on the rider', group: 'the knight\'s weapons' }, // PICK of src/sound/budget.ts
  E: { title: 'Regular enemies', group: 'regular enemy families' },
  L: { title: 'Elites', group: 'elites, bosses and lords' },
  B: { title: 'Bosses and giants', group: 'elites, bosses and lords' },
  D: { title: 'Lords', group: 'elites, bosses and lords' },
  P: { title: 'Pickups', group: 'pickups' },
  U: { title: 'Interface', group: 'rewards' }, // PICK of src/sound/budget.ts
  R: { title: 'Cards, chests, rewards and milestones', group: 'rewards' },
  A: { title: 'Ambience of a place', group: 'ambience' },
  S: { title: 'The boss warning: war horns and drum', group: 'warnings and hurt' },
};

/** The section of the knight and his mount, whose cues played once are the mount effects (src/sound/budget.ts, factsOf). */
const MOUNT_TITLE = 'Knight and mount';

/** The trigger of a hit on the knight: a cue with a line of it is the hurt sound (src/sound/budget.ts, factsOf). */
const HURT: TriggerName = 'riderHit';

const letterOf = (cue: string): string => String((soundCues as Readonly<Record<string, Record<string, string | number | null>>>)[cue]!.group);
const isHurt = (cue: string): boolean => pairing[cue]!.some((pair) => pair.trigger === HURT);

/** The titles of the plan's part 6, by the letter each ends in. */
function titles(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of plan) {
    const found = /^### 6\.\d+ (.+) \(([A-Z])\)$/.exec(line);
    if (found) out[found[2]!] = found[1]!;
  }
  return out;
}

describe('the plan\'s groups of priority', () => {
  it('the seven of the code are the plan\'s line, name for name, in the plan\'s order, highest first', () => {
    const { count, groups } = planned();
    // HOLDS THE PLAN (the lead's ruling cm265 (f) of Dec 13, 2026, 2:34 PM MT; the map's row O3805): the next two
    // lines hold ONE line of the plan (game-plan/SOUND.md, read by planned) to itself: the count it says against the
    // groups it lists, and the numbers it writes before them against their places. Its subject is the plan itself,
    // not src and not a helper. Kept; counted apart, a class of its own.
    expect(groups.length).toBe(count);
    expect(groups.map((group) => group.no)).toEqual(groups.map((_, place) => place + FIRST_NO));
    expect([...PRIORITY_GROUPS]).toEqual(groups.map((group) => group.name));
  });

  it('a cue\'s place is its group\'s place in the plan\'s line, and the hurt sound stands in the plan\'s first', () => {
    const names = planned().groups.map((group) => group.name);
    for (const cue of CUE_IDS) expect(factsOf(cue).place, cue).toBe(names.indexOf(factsOf(cue).group));
    const hurts = CUE_IDS.filter(isHurt);
    expect(hurts.length).toBeGreaterThan(0);
    for (const cue of hurts) expect(factsOf(cue).group, cue).toBe(names[0]);
  });
});

describe('the groups of the list under the seven', () => {
  it('the sections of the plan\'s list are these twelve, title for title, and every cue is a row of one', () => {
    // HOLDS THE PLAN (the lead's ruling cm265 (f) of Dec 13, 2026, 2:34 PM MT; the map's row O3805): the next line
    // holds the titles of the plan's list against the test's own table SECTIONS. Its subject is the plan itself, not
    // src and not a helper. Kept; counted apart, a class of its own.
    expect(titles()).toEqual(Object.fromEntries(Object.entries(SECTIONS).map(([letter, of]) => [letter, of.title])));
    expect([...new Set(CUE_IDS.map(letterOf))].sort()).toEqual(Object.keys(SECTIONS).sort());
  });

  it('every cue that is no hurt sound stands in the group its section is read as', () => {
    const names = planned().groups.map((group) => group.name);
    // HOLDS THE PLAN (the lead's ruling cm265 (f) of Dec 13, 2026, 2:34 PM MT; the map's row O3805): the next line
    // holds the plan's names of the groups against the groups the test's own table SECTIONS names. Its subject is the
    // plan itself, not src and not a helper. Kept; counted apart, a class of its own.
    for (const of of Object.values(SECTIONS)) expect(names, of.title).toContain(of.group);
    for (const cue of CUE_IDS) if (!isHurt(cue)) expect(factsOf(cue).group, cue).toBe(SECTIONS[letterOf(cue)]!.group);
  });

  it('a mount effect is a cue of the section of the knight and his mount that is played once and is no hurt sound, and no other cue is', () => {
    const [letter] = Object.keys(SECTIONS).filter((of) => titles()[of] === MOUNT_TITLE);
    const mounts = CUE_IDS.filter((cue) => letterOf(cue) === letter && !isLoop(cue) && !isHurt(cue));
    expect(mounts.length).toBeGreaterThan(0);
    expect(CUE_IDS.filter((cue) => factsOf(cue).mount)).toEqual(mounts);
    // The control: the section has a loop and a hurt sound of its own, so the two clauses each leave a cue out.
    expect(CUE_IDS.filter((cue) => letterOf(cue) === letter && isLoop(cue)).length).toBeGreaterThan(0);
    expect(CUE_IDS.filter((cue) => letterOf(cue) === letter && isHurt(cue)).length).toBeGreaterThan(0);
  });
});
