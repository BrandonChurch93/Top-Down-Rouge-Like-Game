// THE SLIVER'S SHARE ON A STORED RIDE (O1264; the lead's sc168 of Dec 10, 2026, 5:43 AM MT, point 1: "say in
// your record how often a solid gives way at 0.45 against 0 on the stored rides (a count, STATED until a test
// holds it)"; his sc170 of 6:46 AM MT: "if a test can hold it cheaply it is yours to add, by your own pick").
// The count itself (work/reports/scene_builder.md, the entry of 6:44 AM MT) is of rides that are recorded anew
// at every round: no count, no tick and no id of a ride is typed. WHAT A TEST CAN HOLD of it, on the whole
// game's rules (createSim with every module, the stored ride's own taps) and the floors' own solids:
//   - the share only ADDS: at every step of the ride, a standing solid that gives way with the share at
//     nothing (the rule as it was: a body counts as hidden when none of its box shows) gives way with the
//     named share too (src/scenes/level/give-way.ts, BODY_SLIVER_SHARE).
// NOT HELD HERE: that on some step a solid gives way by the named share alone. It is a fact of one ride,
// which is recorded anew at every round, and no rule: the ride this file played at the fifth round had none.
// The rule itself, that a share counts a sliver as hidden and nothing does not, is held on hand-laid states
// (sliver-hidden.test.ts, 'over the painted top' and 'beside the solid').
// A GUARD against a green for nothing: the ride plays as it was stored (every checkpoint's hash the
// file's), and on it solids do give way with the share at nothing.
// PICK (the lead's "cheaply"; his lb279 of Dec 14, 2026): the shortest stored ride on which that guard held when picked, alone, not the six. To undo: a list.
// Not a test of the view: the ride is played at the view it was recorded at (stored-ride.ts).
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import * as giveWay from '../../../src/scenes/level/give-way';
import { SceneModel } from '../../../src/scenes/level/model';
import { registerSolids, unregisterSolids } from '../../../src/world/floors/solids';
import { drop, hold } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';
import { storedRide } from './stored-ride';

/** The limit of a test that rides the real loop, in milliseconds (the lead's rule: at least 240,000). */
const RIDE_MS = 600_000;
const RIDE = 'replays/la1-1-all-seed-0.json';
/** The packs the ride's land is painted from: the solids' frames say what stands and how high. */
const PACKS = ['la1', 'common'].map((name) => JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson);

describe('the stored ride of the first level by the all-upgrades rider: the sliver\'s share only adds solids that give way (O1264)', () => {
  beforeAll(() => {
    for (const p of PACKS) hold(p);
    registerSolids();
  }, RIDE_MS);
  afterAll(() => {
    unregisterSolids();
    for (const p of PACKS) drop(p);
  });

  it('at every step a standing solid that gives way with the share at nothing gives way with the named share', () => {
    const ride = storedRide(RIDE);
    const { sim, file } = ride;
    expect(giveWay.BODY_SLIVER_SHARE).toBeGreaterThan(0);
    const rows = [0, giveWay.BODY_SLIVER_SHARE].map((share) => {
      const model = new SceneModel();
      model.bodySliverShare = share;
      return { model, gives: new Set<number>() };
    });
    const [none, named] = rows as [typeof rows[number], typeof rows[number]];
    const faults: string[] = [];
    const seen = { atNothing: 0, steps: 0 };
    // Bound: the file's own steps.
    for (let step = 0; step < file.steps && sim.state.run.phase !== 'ended'; step++) {
      const report = sim.step(ride.inputsAt(sim.state.run.gateTick));
      seen.steps++;
      for (const row of rows) {
        row.model.tick(sim.state, report.events);
        row.gives.clear();
        // The solid in its own place (its other item, laid over the bodies, says the same).
        for (const it of row.model.list(sim.state, 0)) if (it.kind === 'solid' && it.givePart !== 'over' && it.gives?.gives === true) row.gives.add(it.id);
      }
      seen.atNothing += none.gives.size;
      for (const id of none.gives) if (!named.gives.has(id)) faults.push(`step ${step}: solid ${id} gives way with the share at nothing and not with the named share`);
    }
    // The guard: the ride is the stored one, whole, and solids give way on it.
    expect(ride.asStored).toBe(true);
    expect(seen.steps).toBe(file.steps);
    const played = sim.state.log.checkpoints;
    expect(file.checkpoints.length).toBeGreaterThan(1);
    for (const [k, want] of file.checkpoints.entries()) expect(played[k]?.hash, `checkpoint ${k}`).toBe(want.hash);
    expect(seen.atNothing).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, RIDE_MS);
});
