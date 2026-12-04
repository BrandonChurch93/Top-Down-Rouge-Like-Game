// The values the plan words in prose and in tables with no setting, read through the typed views of
// src/data/ (proseNumber, planTable). Every such read of the director goes through this file.
import { planTable, proseNumber } from '../../data/index';

/** The width of the stampede's lane in L (BALANCE.md, Formations and events, the Size cell). */
export function stampedeLaneWidthL(): number {
  return proseNumber('stampede_lane_wide_L');
}

/** lesson_beat_s (ENEMIES-behaviours.md, Lesson slots). */
export function lessonBeatS(): number {
  return proseNumber('lesson_beat_s');
}

/** A row label of the plan's levels ("1", "3 to 5") holds a level. */
function holds(label: string, level: number): boolean {
  const m = /^(\d+)(?: to (\d+))?$/.exec(label.trim());
  if (!m) return false;
  const from = Number(m[1]);
  const to = m[2] === undefined ? from : Number(m[2]);
  return level >= from && level <= to;
}

/**
 * The body of each elite slot of a level (ENEMIES-behaviours.md, "Body per clock slot"): its name and whether
 * it is a named elite. Two tables of the plan: the letters of the slots by level, and the bodies of the
 * letters by land.
 */
export function eliteSlotBodies(landCode: string, level: number): { name: string; named: boolean }[] {
  const tables = planTable('ENEMIES-behaviours').tables;
  const letters = tables.find((t) => t.header[0] === 'Level' && t.header.some((h) => h.startsWith('Slot ')));
  const bodies = tables.find((t) => t.header[0] === 'Land' && t.header.some((h) => h.startsWith('E1')));
  const row = letters?.rows.find((r) => holds(r[0]!, level));
  const land = bodies?.rows.find((r) => r[0] === landCode);
  if (!bodies || !row || !land) throw new Error(`The plan holds no elite slots for level ${level} of ${landCode}`);
  return row.slice(1).map((letter) => {
    const column = bodies.header.findIndex((h) => h.split(',')[0]!.trim() === letter);
    const name = land[column];
    if (column < 0 || !name) throw new Error(`The plan holds no body for the elite slot letter ${letter} of ${landCode}`);
    // E1 and E2 are the named bodies; A to D are regular silhouettes in their elite form.
    return { name, named: letter.startsWith('E') };
  });
}

/** The plan's word for the map with no wall (GAME-PLAN-systems.md, "How the ten levels differ", the Map shape column). */
const OPEN_FIELD = 'Open Field';

/** The map shape of each level of a land, by the level's number in its land, in the plan's order (GAME-PLAN-systems.md l.437 to l.449). */
export function mapShapes(): { level: number; shape: string }[] {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'));
  if (!table) throw new Error('The plan holds no table of the map shapes (GAME-PLAN-systems.md, How the ten levels differ)');
  const level = table.header.indexOf('Level');
  const shape = table.header.indexOf('Map shape');
  return table.rows.map((row) => ({ level: Number(row[level]), shape: row[shape] as string }));
}

/**
 * True where a level's map lays walls, by the level's number in its land: every shape but the Open Field.
 * The director builds no field and imports no folder of it, so it reads the plan's column itself; the
 * field's own answer is `walledLevel` of src/sim/field/maps.ts and `state.field.bounds`, and
 * tests/sim/director/walled-levels.test.ts holds the three equal on every level of every land (the lead's
 * word of Dec 4, 2026, 12:18 and 12:30 AM MT: "one source ... nothing typed").
 */
export function walledLevel(level: number): boolean {
  const row = mapShapes().find((r) => r.level === level);
  if (!row) throw new Error(`The plan gives level ${level} no map shape`);
  return row.shape !== OPEN_FIELD;
}
