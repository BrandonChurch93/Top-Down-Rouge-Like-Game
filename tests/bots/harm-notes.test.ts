// The lines on harm a table of the riders carries (bots/table.ts, harmNotes): the lead's rulings of Dec 6,
// 2026, 3:56 PM MT ("every table of yours that counts harm says in one line that the test rider is blind to
// a wind-up with no mark") and 5:29 PM MT ("every table with a Marksman (LA1.2, 1.4, 1.6, 1.8) carries one
// line that it counts harm of his steering"). Which levels hold such a fight, and when, is read here from the
// plan's own table of land 1 and laid beside what the note reads in the data; nothing is typed.
import { describe, expect, it } from 'vitest';
import { levelId } from '../../src/sim/contract/index';
import { BLIND_NOTE, STEERING_ROLE, harmNotes, steeringNote } from '../../bots/table';
import { data, read } from './files';
import { PACK_MS } from './limits';

const PLAN = 'game-plan/ENEMIES-bosses.md';
const BEHAVIOURS = 'game-plan/ENEMIES-behaviours.md';
const land = data.tables.levels[0]!;
const levelsOf = (ids: readonly string[]) => ids.map((id) => ({ id, fights: data.level(id as ReturnType<typeof levelId>).fights }));

/** The plan's rows of the land's order: its level and each cell that names the role, as the clock it gives. */
function planFights(): Map<string, string[]> {
  const lines = read(PLAN).split('\n');
  // The heading of the land's order: the one of its headings whose table has a column of the first boss.
  const head = lines.findIndex((l, i) => l.startsWith('### ') && l.includes(`(land ${land.number})`) && lines.slice(i + 1, lines.findIndex((m, j) => j > i && m.startsWith('#'))).some((m) => m.includes('| First boss |')));
  expect(head, `the heading of land ${land.number}'s order in ${PLAN}`).toBeGreaterThanOrEqual(0);
  const rows = new Map<string, string[]>();
  for (let i = head + 1; i < lines.length && !lines[i]!.startsWith('#'); i++) {
    const cells = lines[i]!.split('|').map((c) => c.trim());
    if (!/^\d+$/.test(cells[1] ?? '')) continue;
    const clocks = cells.flatMap((c) => {
      const m = new RegExp(`^(\\d+:\\d\\d) ${STEERING_ROLE}\\+?$`).exec(c);
      return m ? [m[1]!] : [];
    });
    rows.set(levelId({ land: land.number, level: Number(cells[1]) }), clocks);
  }
  return rows;
}

describe('the lines on harm under a table\'s head', () => {
  it('says first, for every level, that the test rider is blind to a wind-up with no mark, in the plan\'s own words', () => {
    const quoted = /\\?"([^"\\]+)\\?"/.exec(BLIND_NOTE.slice(BLIND_NOTE.indexOf(BEHAVIOURS)));
    const line = /ENEMIES-behaviours\.md l\.(\d+)/.exec(BLIND_NOTE);
    expect(quoted).not.toBeNull();
    expect(line).not.toBeNull();
    expect(read(BEHAVIOURS).split('\n')[Number(line![1]) - 1]).toContain(quoted![1]!);
    expect(BLIND_NOTE).toContain('blind to a wind-up with no mark');
    for (const l of land.levels) {
      const id = levelId({ land: land.number, level: l.level });
      expect(harmNotes(levelsOf([id]))[0]).toBe(BLIND_NOTE);
    }
  }, PACK_MS);

  it('says the harm of his steering for each level whose row of the plan names the role, with the clock of the plan, and for no other', () => {
    const plan = planFights();
    expect(plan.size).toBe(land.levels.length);
    expect([...plan.values()].some((clocks) => clocks.length > 0)).toBe(true);
    expect([...plan.values()].some((clocks) => clocks.length === 0)).toBe(true);
    for (const [id, clocks] of plan) {
      const note = steeringNote(levelsOf([id]));
      if (clocks.length === 0) {
        expect(note, id).toBeNull();
        expect(harmNotes(levelsOf([id]))).toEqual([BLIND_NOTE]);
        continue;
      }
      for (const clock of clocks) expect(note, id).toContain(`${id} at ${clock} (`);
      expect(harmNotes(levelsOf([id]))).toEqual([BLIND_NOTE, note]);
    }
  }, PACK_MS);

  it('names every such fight of a land in the one line of a table of the whole land', () => {
    const plan = planFights();
    const note = steeringNote(levelsOf([...plan.keys()]));
    for (const [id, clocks] of plan) {
      for (const clock of clocks) expect(note).toContain(`${id} at ${clock} (`);
      if (clocks.length === 0) expect(note).not.toContain(`${id} at `);
    }
  }, PACK_MS);
});
