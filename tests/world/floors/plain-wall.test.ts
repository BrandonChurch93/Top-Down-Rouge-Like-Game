// NO PLAIN WALL AT A MAP'S EDGE IN LAND 1 (row O1158 of work/OWED.md: "A fallback that is no picture:
// `plainWall` (src/world/floors/solids.ts), a flat of grey for a wall that carries no legal ground ... UNKNOWN
// whether any level of land 1 lists such a wall"; answered by me on stills on Dec 4: "land 1 lists a plain
// wall for every map wall until the scene's fill lands, and for none after"). A still is no hold: THIS file
// holds it. At the start of every level of the first land, by the real rules and with the walls as THE SCENE
// lists them (no item built here), every wall of the map's edge carries the legal ground, so the painter of
// the walls' class (solids.ts, painters) hands it to the map wall's painter and never to the plain flat.
// It is red if the scene ever lists a map wall without its ground, or a walled level with no wall.
// No number of the game is typed: the levels are the data's own, the map shapes the plan's table's.
// What it prints (a line "MAP WALLS") is a MEASURE, pinned nowhere. A raised barrier of a card (raised.ts)
// is another item and another painter; this file says nothing of it.
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { levels, planTable } from '../../../src/data/index';
import { MAP_GATE, MAP_WALL } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { levelId } from '../../../src/sim/contract/data';
import { groundOf, sideOf } from '../../../src/world/floors/walls';
import { RIDE_MS } from './limits';

const SEED = 1;   // the test's own; no ride is ridden
/** The plan's words for the map shapes (GAME-PLAN-systems.md, the table "Map shape"). */
const OPEN = 'Open Field';

function shapes(): { number: number; shape: string }[] {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return table.rows.map((r) => ({ number: Number(r[table.header.indexOf('Level')]), shape: r[table.header.indexOf('Map shape')]! }));
}

describe('no plain wall at a map\'s edge in the first land', () => {
  it('the plan\'s table of map shapes holds levels', () => {
    expect(shapes().length).toBeGreaterThan(0);
  });

  it.each(shapes())('level $number ($shape): every wall of the map\'s edge that the scene lists carries the legal ground, and a map with a legal ground lists a wall or a gate', { timeout: RIDE_MS }, ({ number, shape }) => {
    const level = levelId({ land: levels[0]!.number, level: number });
    const sim = createSim({ ...firstRideStart(), level }, SEED, 'computer', buildModules());
    const state = sim.state;
    const ground = state.field.bounds ?? null;
    const model = new SceneModel();
    // The view put where the walls are: the start, and each end and corner of the legal ground that is closed.
    const xs = [state.view.x, ...(ground ? [ground.x0, ground.x1].filter((v): v is number => v !== null) : [])];
    const ys = [state.view.y, ...(ground ? [ground.y0, ground.y1].filter((v): v is number => v !== null) : [])];
    const walls = new Map<number, WorldItem>();
    const gates = new Map<number, WorldItem>();
    for (const x of xs) for (const y of ys) {
      state.view.x = x; state.view.y = y;
      model.tick(state, []);
      for (const it of model.list(state, 0)) {
        if (it.kind !== 'solid') continue;
        if (it.look === MAP_WALL) walls.set(it.id, { ...it } as unknown as WorldItem);
        if (it.look === MAP_GATE) gates.set(it.id, { ...it } as unknown as WorldItem);
      }
    }
    const plain = [...walls.values()].filter((w) => groundOf(w) === null);
    const sided = [...walls.values()].filter((w) => sideOf(w) !== null);
    console.log(`MAP WALLS ${level} (${shape}): the legal ground ${ground ? `x ${ground.x0} to ${ground.x1}, y ${ground.y0} to ${ground.y1}` : 'none'}; ${walls.size} walls listed, ${sided.length} with a side of the ground, ${plain.length} with no ground (plain); ${gates.size} gates listed`);
    expect(plain.map((w) => `wall ${w.id} at ${w.x}, ${w.y}`), 'walls that would be laid as the plain flat').toEqual([]);
    for (const w of walls.values()) expect(groundOf(w), `wall ${w.id} carries the state's own legal ground`).toEqual(ground);
    if (shape === OPEN) return;
    expect(ground, `${shape} has a legal ground`).not.toBeNull();
    expect(walls.size + gates.size, `${shape} lists a wall or a gate of its edge`).toBeGreaterThan(0);
  });
});
