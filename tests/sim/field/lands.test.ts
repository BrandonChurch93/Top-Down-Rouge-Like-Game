// B1 of work/PHASE-2-MAP.md, 3.1: "the field of lands 2 to 8 (solids and props by land)"; done when "8 lands
// ride their level 1 with the field's solids".
// What the plan gives by land, read for this file: the three footprint classes and their sizes are one
// table for every land (game-plan/BALANCE-feel.md l.312 to l.319: the drawn examples differ by land, the
// collision shapes and sizes do not), the placement rules are one list (l.321 to l.326), and the map shape
// goes by the level's number, the same in every land (GAME-PLAN-systems.md l.437 to l.449). So in the
// rules a land changes one thing: where the solids stand, since the ground's seed takes the land. Which
// drawn prop a solid shows in a land is the scene's, from the land, the solid's class and its id.
// Every expected number is read from the data or computed from it; none of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { levels, planTable, settingNumber } from '../../../src/data/index';
import { levelId, solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { Fixture, Solid, SolidShape, Vec } from '../../../src/sim/contract/index';
import { OPEN_FIELD, cellId, cellSide, mapShape, solidsNear } from '../../../src/sim/field/solids';
import { BED_SEEDS } from '../integration/bed';
import { fieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const GAP = settingNumber('prop_min_gap_L');
const START_CLEAR = settingNumber('prop_start_clear_L');
const SIDE = cellSide(fieldFixture().ctx);
/** How many cells out from the start each land is read: the cells about the start's, and those about them. */
const OUT = 1 + 1 + 1;
const SMALL = Number.EPSILON * OUT * SIDE * OUT * SIDE;
const WAYS: readonly (readonly [number, number])[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

/** The plan's map shape of each level's number (GAME-PLAN-systems.md, How the ten levels differ). */
const SHAPE_OF: ReadonlyMap<number, string> = (() => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return new Map(table.rows.map((row) => [Number(row[table.header.indexOf('Level')]), row[table.header.indexOf('Map shape')] as string]));
})();
/** The plan's classes that are solid: the rows of the prop table with a collision shape, by their first word. */
const CLASSES: readonly string[] = (() => {
  const table = planTable('BALANCE-feel').tables.find((t) => t.header[0] === 'Prop class')!;
  return table.rows.filter((row) => row[table.header.indexOf('Collision shape')] !== 'None').map((row) => (row[0] as string).split(' ')[0]!.toLowerCase());
})();

const fixture = (land: number, level: number, seed?: number): Fixture => fieldFixture({ level: levelId({ land, level }) }, {}, seed);
function wide(f: Fixture): Solid[] {
  const half = (OUT + 1 / (1 + 1)) * SIDE;
  return solidsNear(f.state, f.ctx, { x: 0, y: 0 }, half * Math.SQRT2).filter((s) => Math.abs(s.shape.x) <= half && Math.abs(s.shape.y) <= half);
}
function ends(s: SolidShape): [Vec, Vec] {
  return s.kind === 'circle' ? [{ x: s.x, y: s.y }, { x: s.x, y: s.y }] : [{ x: s.x - s.hx, y: s.y - s.hy }, { x: s.x + s.hx, y: s.y + s.hy }];
}
/** The clear ground between the edges of two solids that do not cross: the least way between their middles less both radii. */
function between(a: SolidShape, b: SolidShape): number {
  const [a0, a1] = ends(a);
  const [b0, b1] = ends(b);
  return Math.min(solidGap(b, a0.x, a0.y, a.r), solidGap(b, a1.x, a1.y, a.r), solidGap(a, b0.x, b0.y, b.r), solidGap(a, b1.x, b1.y, b.r));
}
/** The Open Field levels of a land, by the plan's table. */
const openLevels = (land: (typeof levels)[number]): number[] => land.levels.map((l) => l.level).filter((n) => SHAPE_OF.get(n) === OPEN_FIELD);

describe('the field of every land', () => {
  it('the plan has more lands than the first, each with its first level an Open Field, and three solid classes for all of them', () => {
    expect(levels.length).toBeGreaterThan(1);
    expect(CLASSES.length).toBeGreaterThan(1);
    for (const land of levels) {
      expect(mapShape(fixture(land.number, land.levels[0]!.level).state)).toBe(OPEN_FIELD);
      // The map shape goes by the level's number, the same in every land.
      for (const l of land.levels) expect(mapShape(fixture(land.number, l.level).state)).toBe(SHAPE_OF.get(l.level));
    }
  });

  it('on every Open Field level of every land the solids stand by the plan\'s one list of rules: a solid in every cell but the start\'s, of the plan\'s classes, no two nearer than prop_min_gap_L, none within prop_start_clear_L of the start', () => {
    for (const land of levels) {
      const open = openLevels(land);
      expect(open.length).toBeGreaterThan(0);
      const seen = new Set<string>();
      for (const level of open) {
        const f = fixture(land.number, level, BED_SEEDS[0]);
        const byId = new Map(wide(f).map((s) => [s.id, s]));
        let cells = 0;
        for (let j = -OUT; j <= OUT; j++) {
          for (let i = -OUT; i <= OUT; i++) {
            const s = byId.get(cellId(i, j));
            if (i === 0 && j === 0) {
              expect(s).toBeUndefined();
              continue;
            }
            cells += 1;
            expect(s, `land ${land.number}, level ${level}, cell ${i}, ${j}`).toBeDefined();
            expect(CLASSES).toContain(s!.class);
            seen.add(s!.class);
            expect(solidGap(s!.shape, 0, 0, 0)).toBeGreaterThanOrEqual(START_CLEAR);
            for (const [di, dj] of WAYS) {
              const o = byId.get(cellId(i + di, j + dj));
              if (o) expect(between(s!.shape, o.shape)).toBeGreaterThanOrEqual(GAP - SMALL);
            }
          }
        }
        expect(byId.size).toBe(cells);
        // The state's own list, near the view at the start, is of these.
        for (const s of solidsOf(f.state)) expect(byId.get(s.id) ?? s).toEqual(s);
      }
      // Over its Open Field levels a land shows every class.
      expect([...seen].sort()).toEqual([...CLASSES].sort());
    }
  });

  it('a land changes where they stand and nothing else: on one seed and one level\'s number no two lands have the same field, and a land\'s field is the same again', () => {
    const fields = levels.map((land) => JSON.stringify(wide(fixture(land.number, land.levels[0]!.level, BED_SEEDS[0]))));
    expect(new Set(fields).size).toBe(levels.length);
    levels.forEach((land, i) => expect(JSON.stringify(wide(fixture(land.number, land.levels[0]!.level, BED_SEEDS[0])))).toBe(fields[i]));
  });
});
