// A DEAD BOSS'S TOLD ATTACK IS NOT LISTED ON (row O2706; the lead's sc176 of Dec 10, 2026, 10:13 AM MT: "the
// band of a told attack is gone by the first death key of its boss").
// THE FAULT AS SEEN (the giants' painter's eye on one clip, STATED): the dead Powder Badger's warning band
// stays on the floor through his whole death and goes on filling. THE READING SENT WITH THE ROW (not
// measured): model.ts keeps a shape that left the rules' list a short time (keptAfter), and at a boss's
// death the world stands on that tick.
// WHAT THIS FILE MEASURES on the stored ride of the row, by the real rules and the scene's model, typed
// nowhere: the step of the boss's death is the first step state.boss is null after it was not; the
// hazards of his are those of owner `boss` the rules held on the step before.
//  1. From the step of his death on, no hazard of his is listed, at no step, while the world stands and after.
//  2. From that step on the scene lists no hazard the rules do not hold at that step: none is kept.
//  3. A band that IS listed while he dies is another's: a hazard the rules bear after his death, not of
//     owner `boss`. (On the main of Dec 10, 2026 it is the Crow Sweep of src/sim/enemies/crow.ts, born on
//     the tick after his death: the rules' own, a danger that hurts, so the scene shows it. Whether a
//     level's event may begin while a boss dies is the rules' to say; the day it may not, 3 holds on nothing.)
// Followed to the end of the first hazard born after his death, or of the ride.
// A HOLDING TEST: green on the scene as it stands; it holds the scene to the finder's rule.
import { describe, expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { storedRide } from './stored-ride';

const RIDE = 'replays/la1-5-all-seed-0.json';
/** A test of this file rides a stored ride to its boss's death: its own limit, in milliseconds. */
const RIDE_MS = 600_000;

describe('a dead boss and the bands on the floor', () => {
  it('lists no hazard of a dead boss, keeps none the rules have dropped, and shows another body\'s band alone', { timeout: RIDE_MS }, () => {
    const { file, sim, inputsAt } = storedRide(RIDE);
    const model = new SceneModel();
    let had = false;
    let dead = -1;
    let his = new Set<number>();
    let before = new Set<number>();
    let follow = -1;
    let steps = 0;
    const ofHisListed: string[] = [];
    const keptListed: string[] = [];
    const hisBornAfter: string[] = [];
    for (let step = 0; step < file.steps; step++) {
      const report = sim.step(inputsAt(sim.state.run.gateTick));
      model.tick(sim.state, report.events);
      const s = sim.state;
      const alive = s.boss !== null && s.boss !== undefined;
      if (alive) had = true;
      if (had && !alive && dead < 0) { dead = step; his = before; }
      if (dead < 0) {
        before = new Set(s.hazards.filter((h) => h.owner === 'boss').map((h) => h.id));
        continue;
      }
      steps++;
      const held = new Set(s.hazards.map((h) => h.id));
      for (const it of model.list(s, 0)) {
        if (it.kind !== 'hazard') continue;
        if (his.has(it.id)) ofHisListed.push(`step ${step}: hazard ${it.id}`);
        if (!held.has(it.id)) keptListed.push(`step ${step}: hazard ${it.id}`);
      }
      for (const h of s.hazards) {
        if (his.has(h.id)) continue;
        if (follow < 0) follow = h.id;
        if (h.owner === 'boss') hisBornAfter.push(`step ${step}: hazard ${h.id} (${h.attack})`);
      }
      if (follow >= 0 && !held.has(follow)) break;
    }
    // The bed: the ride has a boss, he dies in a tell of his own, and the steps after are followed.
    expect(dead).toBeGreaterThan(0);
    expect(his.size).toBeGreaterThan(0);
    expect(steps).toBeGreaterThan(0);
    expect(ofHisListed).toEqual([]);
    expect(keptListed).toEqual([]);
    expect(hisBornAfter).toEqual([]);
  });
});
