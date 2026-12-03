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
