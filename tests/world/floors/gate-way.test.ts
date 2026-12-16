// THE GATES' WAYS OF THE REAL WALLED COURTYARD (the sandbox prober's sheet of Dec 10, 2026, 6:10 AM MT, his
// d41ebcc4, fault 5; the lead's fb21 of 6:19 AM MT: "a stone pillar stands in the line of the upper opening
// beyond it"; row O2668 of work/OWED.md; the lead's fb22: "taken as mended red first; the way as wide as the
// gate and no wider stands"). tests/world/floors/walls.test.ts holds the mend on the test's own grounds, where
// the gate's middle is the painter's own reckoning (the middle between the legal ground's corners). THIS file
// holds it against THE RULES: a run of the real rules at EVERY Walled Courtyard of the first land (the plan's table of map shapes), the walls
// and the gates as THE SCENE lists them (no item built here), the things of the land at the sizes the floor's
// own frames have (src/world/floors/frames.json). So it is red if the rules ever stand a gate off the middle
// of its wall, or if a frame grows broader than the way left for it.
// No number of the game is typed: the gate's width is the plan's by name, the ground is the state's own.
// The count of the things it prints is a MEASURE (a line "GATE WAYS"), pinned nowhere.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { levels, planTable, settingNumber, type SettingName } from '../../../src/data/index';
import { MAP_GATE, MAP_WALL } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { levelId } from '../../../src/sim/contract/data';
import meta from '../../../src/world/floors/frames.json';
import { WALL_LOOK } from '../../../src/world/floors/look';
import { WALLS_PART, groundOf, sideOf, wallPainter, type WallSide } from '../../../src/world/floors/walls';
import { drop, hold } from '../../../src/world/sheets/pack';
import { RIDE_MS } from './limits';

/** The plan's word for the walled square (GAME-PLAN-systems.md l.441, l.450). */
const COURTYARD = 'Walled Courtyard';
const GATE_WIDTH = 'escape_gate_width_L' as SettingName;
const SEED = 1;   // the test's own; no ride is ridden and nothing of the list below reads it
const SIDES: readonly WallSide[] = ['y0', 'y1', 'x0', 'x1'];

interface Laid { what: string; x: number; y: number; sx: number; sy: number }

/** Every level of a land that the plan's table makes a Walled Courtyard (GAME-PLAN-systems.md, the table "Map shape"). */
function courtyards(): number[] {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return table.rows.filter((r) => r[table.header.indexOf('Map shape')] === COURTYARD).map((r) => Number(r[table.header.indexOf('Level')]));
}

describe('the gates\' ways of the real Walled Courtyard', () => {
  it('the plan\'s table holds a Walled Courtyard', { timeout: RIDE_MS }, () => {
    expect(courtyards().length).toBeGreaterThan(0);
  });

  it.each(courtyards())('level %i of the first land: past no wall of the Courtyard does a thing of the land reach into the way of that wall\'s gate, the gate where the RULES stand it and the walls as the SCENE lists them', { timeout: RIDE_MS }, (number) => {
    const level = levelId({ land: levels[0]!.number, level: number });
    const sim = createSim({ ...firstRideStart(), level }, SEED, 'computer', buildModules());
    const state = sim.state;
    const ground = state.field.bounds!;
    const gate = settingNumber(GATE_WIDTH);
    // The things of the land at their own sizes: the floor's frames, under the floor's own part (frames.json, `part`), as the walls' painter asks for them.
    const names = [...new Set<string>(WALL_LOOK.past.frames)];
    const frames = meta.frames as unknown as Record<string, { wL: number; hL: number }>;
    const pack = { packer: 1, pack: 'gate-way-test', frames: Object.fromEntries(names.map((n) => {
      expect(frames[n], `the floor's frames hold ${n}`).toBeDefined();
      return [`${meta.part}/${n}`, { sheet: 0, x: 0, y: 0, w: 8, h: 8, wL: frames[n]!.wL, hL: frames[n]!.hL, ax: 0.5, ay: 0.5, from: [] }];
    })) };
    const things = new Set(names.map((n) => `${meta.part}/${n}`));
    // THE SCENE'S OWN LIST, the view put on two opposite corners in turn so that all four walls and their
    // gates are in it (the scene lists what the view holds). The view is this test's own run's; no tick is run.
    const walls = new Map<WallSide, WorldItem>();
    const gates = new Map<WallSide, WorldItem>();
    const model = new SceneModel();
    for (const [x, y] of [[ground.x0!, ground.y0!], [ground.x1!, ground.y1!], [0, ground.y0!], [0, ground.y1!], [ground.x0!, 0], [ground.x1!, 0]] as const) {
      state.view.x = x; state.view.y = y;
      model.tick(state, []);
      for (const it of model.list(state, 0)) {
        if (it.kind !== 'solid') continue;
        const item = { ...it } as unknown as WorldItem;
        if (it.look === MAP_WALL && it.form === '') { const side = sideOf(item); if (side !== null) walls.set(side, item); }
        if (it.look === MAP_GATE) {
          // A gate's wall: the edge of the legal ground it lies past.
          const side: WallSide = it.x2 > 0 ? (it.y < ground.y0! ? 'y0' : 'y1') : it.x < ground.x0! ? 'x0' : 'x1';
          gates.set(side, item);
        }
      }
    }
    expect([...walls.keys()].sort(), 'the scene lists the four walls').toEqual([...SIDES].sort());
    expect([...gates.keys()].sort(), 'the scene lists a gate in each wall (BALANCE-feel.md l.305: "centred on its four walls")').toEqual([...SIDES].sort());
    const said: string[] = [];
    const inTheWay: string[] = [];
    let all = 0;
    hold(pack as never);
    try {
      for (const side of SIDES) {
        const along = side === 'y0' || side === 'y1';
        const w = walls.get(side)!, g = gates.get(side)!;
        expect(groundOf(w), `the wall ${side} carries the legal ground`).toEqual(ground);
        const laid: Laid[] = [];
        const sink = {
          add: () => undefined,
          picture: (what: string, x: number, y: number, sx: number, sy: number) => { laid.push({ what, x, y, sx, sy }); },
          now: 0,
        } as unknown as WorldSink;
        wallPainter(WALLS_PART, { side: sideOf })(w, sink);
        const stood = laid.filter((p) => things.has(p.what));
        expect(stood.length, `things of the land stand past the wall ${side}`).toBeGreaterThan(0);
        all += stood.length;
        // The gate's middle along the wall, as the rules hold it.
        const mid = along ? g.x : g.y;
        let nearest = Infinity;
        for (const p of stood) {
          const at = along ? p.x : p.y;
          const half = (along ? Math.abs(p.sx) : Math.abs(p.sy)) / 2;
          const clear = Math.abs(at - mid) - half - gate / 2;
          nearest = Math.min(nearest, clear);
          if (clear < -1e-9) inTheWay.push(`${side}: ${p.what} at ${at.toFixed(2)} along the wall, the gate's middle at ${mid.toFixed(2)}`);
        }
        said.push(`${side} ${stood.length} things, the nearest ${nearest.toFixed(2)} L clear of the way`);
      }
    } finally { drop(pack as never); }
    console.log(`GATE WAYS ${level} (${COURTYARD}), the way ${gate} L wide: ${all} things past the four walls; ${said.join('; ')}`);
    expect(inTheWay, `${inTheWay.length} things in a gate's way`).toEqual([]);
  });
});
