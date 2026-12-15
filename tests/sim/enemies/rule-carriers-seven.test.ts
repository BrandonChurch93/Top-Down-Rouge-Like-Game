// THE SEVEN LISTS OF THE BODIES THAT CARRY A LAND'S RULE, HELD TOGETHER TO THE PLAN'S ONE TABLE (the keeper's
// row O2704: "seven typed lists of the bodies that carry a land's rule stand under src/sim/enemies and no test
// holds them to the plan: one test that holds the seven to the plan's table landLessons, or the lists read from
// the data").
//
// The plan: game-plan/ENEMIES-behaviours.md l.506 to l.515, the land rule table: each land's row names its rule
// and, as the lessons of its levels 1, 2 and 3, the three bodies that carry it (l.509 Briar Snags, l.510
// Lingering Bile, l.511 Sand Ridges, l.512 Shatter Shards, l.513 Cinder Fall, l.514 Fae Glamour, l.515 Geometric
// Formation; l.508, Land 1, "No local modifier"); l.517: "Other regular bodies of that role and arena helpers
// keep the plain attack". The data gives the table whole as `landLessons` (src/data, made from the plan).
//
// WHAT STOOD BEFORE THIS FILE (read on main 02dfdff035c829feb1a1b9021385ca3a125d15e6): four of the seven are
// typed and held to the table by tests/sim/enemies/rule-carriers-lessons.test.ts (ridges.ts, shards.ts,
// glamour.ts, formation.ts); three are asked of the data's reading of the same table and held to THAT reading by
// tests/sim/enemies/carriers-by-name.test.ts (lands/la2.ts, lands/la3.ts, lands/la6.ts). No one test held the
// seven to the table itself, and none held that the seven are ALL the table's rules.
//
// WHAT IS HELD HERE, a clause a test:
//  1. the bed: the table gives a lesson for each of three levels; the seven lists are of seven rules;
//  2. each list's rule names one row of the table, and the list is that row's lessons in the levels' order.
//     The Bile's list is the row's less the one body that reserves in its own hand (l.550: "at its glob's first
//     legal impact"; "others claim on starting their authored parent attack"), the word `ownHandBody` of the
//     Bile's own card, and that body is one of the row's three;
//  3. the seven are the table's every rule: a row whose three lessons are each a body of its own land has a
//     list, and a row with a list is such a row. The row that is left names roles and no body (l.508).
// WHAT IS NOT HELD: the giants, the named elite and the fight's hounds beside the lists (other lines of the
// plan); that a carrier lays its rule on a ride (tests/sim/enemies/land-rules-ride.test.ts and the lands' rides).
// No land, no body and no rule is typed here: each rule's name is the word its own file reads from its card.
import { describe, expect, it } from 'vitest';
import { dataTable, landRuleAttackWord, rosters, views } from '../../../src/data/index';
import type { LandRuleWordCard } from '../../../src/data/index';
import { FORMATION_CARRIERS, FORMATION_RULE } from '../../../src/sim/enemies/formation';
import { GLAMOUR_CARRIERS, GLAMOUR_RULE } from '../../../src/sim/enemies/glamour';
import { SNAG_CARRIERS, SNAG_RULE } from '../../../src/sim/enemies/lands/la2';
import { BILE_CARRIERS, BILE_RULE } from '../../../src/sim/enemies/lands/la3';
import { CINDER_CARRIERS, CINDER_RULE } from '../../../src/sim/enemies/lands/la6';
import { RIDGE_CARRIERS, RIDGE_RULE } from '../../../src/sim/enemies/ridges';
import { SHARD_CARRIERS, SHARD_RULE } from '../../../src/sim/enemies/shards';

/** The time limit of a test of this file, in the machine's milliseconds: it reads the data's carried table; no number of the game. */
const READS_FILES_MS = 60_000;
/** A count of this file's own, no number of the game. */
const ONE = 1;

const table = dataTable('landLessons');
type Row = { name: string; cells: Record<string, { raw: string }> };
const rowOf = (id: string): Row => (table.rows as Record<string, Row>)[id]!;
/** The lessons' columns in the plan's own order: the header's cells that name a level's lesson. */
const LESSON_COLUMNS = table.header.filter((column) => column.endsWith('lesson'));
/** The rule a row names after its land's code ("LA4: Sand Ridges"). */
const ruleOf = (id: string): string => {
  const name = rowOf(id).name;
  return name.slice(name.indexOf(':') + ONE).trim();
};
/** The three lessons of a row, in the levels' order. */
const lessonsOf = (id: string): string[] => LESSON_COLUMNS.map((column) => rowOf(id).cells[column]!.raw);
/** The rows of the table that name this rule. */
const rowsOf = (rule: string): string[] => table.order.filter((id) => ruleOf(id) === rule);
/** True for a row whose every lesson is a body of the row's own land (the row's id is the land's code). */
const namesBodies = (id: string): boolean => {
  const land = rosters.find((l) => l.code === id);
  return land !== undefined && lessonsOf(id).every((lesson) => land.bodies.some((b) => b.name === lesson));
};

/** The body of the Bile's three that reserves in its own hand, by the data's word of the Bile's own card. */
function bileOwnHand(): string {
  const card = views.landRuleWords.order.find((c) => c.startsWith(`${BILE_RULE}, `));
  if (card === undefined) throw new Error(`the data holds no word of the card of ${BILE_RULE}`);
  return landRuleAttackWord(card as LandRuleWordCard, 'ownHandBody');
}

/** The seven lists, each with the rule's name its own file reads from its card, and the bodies of the row it leaves out by the plan. */
const LISTS: readonly { file: string; rule: string; carriers: readonly string[]; less: () => string[] }[] = [
  { file: 'src/sim/enemies/lands/la2.ts', rule: SNAG_RULE, carriers: SNAG_CARRIERS, less: () => [] },
  { file: 'src/sim/enemies/lands/la3.ts', rule: BILE_RULE, carriers: BILE_CARRIERS, less: () => [bileOwnHand()] },
  { file: 'src/sim/enemies/ridges.ts', rule: RIDGE_RULE, carriers: RIDGE_CARRIERS, less: () => [] },
  { file: 'src/sim/enemies/shards.ts', rule: SHARD_RULE, carriers: SHARD_CARRIERS, less: () => [] },
  { file: 'src/sim/enemies/lands/la6.ts', rule: CINDER_RULE, carriers: CINDER_CARRIERS, less: () => [] },
  { file: 'src/sim/enemies/glamour.ts', rule: GLAMOUR_RULE, carriers: GLAMOUR_CARRIERS, less: () => [] },
  { file: 'src/sim/enemies/formation.ts', rule: FORMATION_RULE, carriers: Object.values(FORMATION_CARRIERS), less: () => [] },
];

describe('the seven lists of the bodies that carry a land\'s rule are the lessons of the plan\'s land rule table (ENEMIES-behaviours.md l.506 to l.515; the keeper\'s row O2704)', () => {
  it('1. the bed: the table gives a lesson for each of three levels, each list has a rule\'s name, and no two lists are of one rule', { timeout: READS_FILES_MS }, () => {
    for (const id of table.order) expect(lessonsOf(id).length, `${id}: its lessons`).toBe(LESSON_COLUMNS.length);
    expect(LESSON_COLUMNS.length).toBeGreaterThan(ONE);
    for (const l of LISTS) expect(l.rule.length, `${l.file}: the rule's name`).toBeGreaterThan(0);
    expect(new Set(LISTS.map((l) => l.rule)).size).toBe(LISTS.length);
  });

  for (const l of LISTS) {
    it(`2. ${l.file}: its rule names one row of the table, and its carriers are that row's lessons in the levels' order, less the bodies the plan takes out`, { timeout: READS_FILES_MS }, () => {
      const rows = rowsOf(l.rule);
      expect(rows.length, `the rows of the table named "${l.rule}"`).toBe(ONE);
      const lessons = lessonsOf(rows[0]!);
      const less = l.less();
      // What the plan takes out is of the row: no body is left out that the row does not name, and none twice.
      for (const body of less) expect(lessons.filter((lesson) => lesson === body).length, `${l.file}: "${body}" in the row's lessons`).toBe(ONE);
      expect([...l.carriers], `${l.file}: the carriers of ${l.rule}`).toEqual(lessons.filter((lesson) => !less.includes(lesson)));
      expect(l.carriers.length, `${l.file}: how many carry ${l.rule}`).toBe(lessons.length - less.length);
    });
  }

  it('3. the seven are the table\'s every rule: a row whose three lessons are bodies of its own land has a list, and a row with a list is such a row', { timeout: READS_FILES_MS }, () => {
    const ofBodies = table.order.filter((id) => namesBodies(id));
    const withList = table.order.filter((id) => LISTS.some((l) => l.rule === ruleOf(id)));
    expect(withList.map((id) => `${id}: ${ruleOf(id)}`)).toEqual(ofBodies.map((id) => `${id}: ${ruleOf(id)}`));
    expect(withList.length).toBe(LISTS.length);
    // The witness that the reading tells a row of bodies from a row of roles: the table holds a row of each kind.
    expect(ofBodies.length).toBeGreaterThan(0);
    expect(ofBodies.length).toBeLessThan(table.order.length);
  });
});
