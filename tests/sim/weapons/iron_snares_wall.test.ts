// The Iron Snares at a map's wall (src/sim/weapons/iron_snares.ts, `laid`, read by `drop`).
//
// THE RULING (the lead's, Dec 6, 2026, 9:58 AM MT, the plan silent: game-plan/BALANCE-weapons.md l.134 gives
// the snares their places round the knight and no word of a map's wall): "(a) a snare's jaw past a wall laid
// at the face". FOUND by the helper's list of that morning (work/reports/weapons_helper.md): with the knight
// at a wall the Maw's two jaws on the wall's side, and a rank's line behind a knight whose back is to the
// wall, lay past the wall, where no foe can come. The face is the wall's inner face in the field's own word
// (state.field.bounds; a gate lies on it and is the wall here). PICK (iron_snares.ts, `laid`): the snare's
// trigger circle lies inside the face, its rim on it, along each axis by itself.
//
// RED FIRST on the src that laid every snare at the plan's place: every case but the keep. THE KEEP: where
// no place of a drop comes within the trigger's radius of a face, every snare lies at the plan's place.
// The cases and the bed: wall_bed.ts (snareCases). No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { checkRows } from './helper';
import { LOOP_MS } from './made_loop';
import { BODY, firstDrop, fixtureOn, inside, snareCases, walledLevels, walls } from './wall_bed';

vi.setConfig({ testTimeout: LOOP_MS });

const ID = 'iron_snares';
/** The first rank, the last rank (the longest line) and the evolved row of the plan's check. */
const ROWS = [checkRows(ID)[0]!, checkRows(ID).at(-2)!, checkRows(ID).at(-1)!];

snareCases(ID, ROWS);

for (const w of walledLevels()) {
  describe(`iron_snares: a line straight behind a knight whose back is to a wall of the ${w.shape} (${w.level})`, () => {
    it(`${ROWS[1]!.label}: THE PICK: the snares of the line that pass the face come to one place at it, and are laid there together`, () => {
      const r = ROWS[1]!;
      const b = fixtureOn(ID, r, w.level).bounds;
      for (const side of walls(b)) {
        const back = { x: -side.way.x, y: -side.way.y };
        const walled = firstDrop(ID, r, w.level, true, inside(b, side, BODY), back).jaws;
        const plan = firstDrop(ID, r, w.level, false, inside(b, side, BODY), back).jaws;
        const key = (p: { x: number; y: number }): string => `${p.x},${p.y}`;
        // The case is the one named: the row lays more than one snare, each at its own place on a field with no wall.
        expect(plan.length).toBeGreaterThan(1);
        expect(new Set(plan.map(key)).size).toBe(plan.length);
        expect(walled.length).toBe(plan.length);
        // One place: the same distance off the face, to the digit, and no way along the wall (his line is straight to it).
        const toWall = (p: { x: number; y: number }): number => (side.way.x !== 0 ? p.x : p.y);
        const alongWall = (p: { x: number; y: number }): number => (side.way.x !== 0 ? p.y : p.x);
        expect(new Set(walled.map(toWall)).size).toBe(1);
        for (const jaw of walled) expect(alongWall(jaw)).toBeCloseTo(alongWall(walled[0]!));
      }
    });
  });
}
