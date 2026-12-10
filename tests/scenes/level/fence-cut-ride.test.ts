// NO WARNING IS PAINTED PAST THE LOCKED RING'S FENCE, ON THE STORED RIDE OF LAND 5 (O1797; the lead's yes of
// Dec 6, 2026, 6:34 PM MT: "the test of O1797 after the flash row: YES"; its word of 5:56 PM MT: O1797 is
// "CLOSED as YES by your stills (the figures STATED until a test holds them ...)").
// THE LOOK it stands behind (work/reports/scene_builder.md, the four looks of 5:52 PM MT): on the built page
// the Powder Ring's four warning discs of the stored ride end at the fence's line. A picture's pixels are
// the capture builder's proof; what a test of the scene can hold is THE WORD the cut is made by.
// THE WORD (src/contracts/world.ts, WorldItem.paintCut): "`ring`: the ring wall's inner FACE as the rules
// hold it (src/sim/contract/types.ts, BossRing: its centre `x`, `y` and its radius `r`), while a ring wall
// stands locked and that circle passes the face: the paint lies inside the face. Absent where the whole of
// that circle lies inside the face"; "that circle" is "the circle about the item's `x`, `y` whose radius is
// the grown mark's farthest reach from there".
// WHAT IS HELD HERE, on the WHOLE GAME's rules (createSim with every module, the stored ride's own taps),
// where tests/scenes/level/ring-fence-cut.test.ts holds a bed made by hand and
// tests/world/marks/ring-fence-wired.test.ts (the marks' painter's) the Bombardier's role alone:
//   at every step of the ride a ring wall stands locked, every round mark of the rules that warns or hurts
//   (phase tell or live, shape circle) and is listed has on its item, at each part of a picture asked,
//     - `paintCut.ring`, the fight's own ring, where its circle passes the face;
//     - no `paintCut.ring` where the whole of it lies inside the face.
// A GUARD against a green for nothing: the ride does lay warnings (tell) that pass the face and marks that
// hurt (live) that pass it, and marks wholly inside; and at one step more than one warning passes the face
// at once (the Powder Ring's: game-plan/ENEMIES-bosses.md l.397, "four Landing rings"; on the ride as it is
// stored today three of the four pass it and the fourth lies inside, STATED from the test's own say).
// RED CONTROL, run by hand on Dec 6, 2026: with the model's line that says the fence on a mark taken out
// the test is red (the figure is in work/reports/scene_builder.md).
// The rides of replays/ are recorded anew at every round: no tick and no id of the ride is typed; the
// marks are found by the rule. Not a test of the view: the ride is played at the view it was recorded at
// (stored-ride.ts), as the data stands and with the other start laid over it.
import { describe, expect, it } from 'vitest';
import { markOutsetL } from '../../../src/scenes/level/in-mark';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import type { Hazard } from '../../../src/sim/contract/index';
import { copy } from './run';
import { storedRide } from './stored-ride';

/** The limit of a test that rides the real loop, in milliseconds (the lead's rule: at least 240,000). */
const RIDE_MS = 600_000;
const RIDE = 'replays/la1-5-all-seed-0.json';
/** How far the paint of a mark lies past its card (BALANCE-feel.md l.189, `mark_paint_outset_L`, as the scene reads it). */
const OUTSET = markOutsetL();
/** A hair that is no rounding: a share of the outset, about the face, where neither answer is asked. */
const HAIR = OUTSET / 64;
/** The parts of a picture asked: at the tick and between two. */
const ALPHAS = [0, 0.5] as const;

type Ring = { x: number; y: number; r: number };
type Round = Hazard & { shape: { kind: 'circle'; x: number; y: number; r: number } };

/** How far the item's grown circle reaches past the face (over 0: it passes; under 0: it lies inside). */
const past = (it: DrawItem, ring: Ring): number => Math.hypot(it.x - ring.x, it.y - ring.y) + it.size + OUTSET - ring.r;

describe("the stored ride of land 5: a mark at the locked ring's fence says the fence (O1797)", () => {
  it("at every step a ring stands locked, the item of a round mark that passes the face carries `paintCut.ring`, the fight's own; one wholly inside carries none", () => {
    const ride = storedRide(RIDE);
    const { sim, file } = ride;
    const model = new SceneModel();
    const faults: string[] = [];
    const seen = { tell: 0, live: 0, inside: 0, mostTellsAtOnce: 0, steps: 0 };
    // Bound: the file's own steps.
    for (let step = 0; step < file.steps && sim.state.run.phase !== 'ended'; step++) {
      const report = sim.step(ride.inputsAt(sim.state.run.gateTick));
      model.tick(sim.state, report.events);
      const ring = sim.state.boss?.ring;
      if (!ring || !ring.locked) continue;
      const marks = sim.state.hazards.filter((h): h is Round => (h.phase === 'tell' || h.phase === 'live') && h.shape.kind === 'circle');
      if (marks.length === 0) continue;
      seen.steps++;
      let tells = 0;
      for (const [k, alpha] of ALPHAS.entries()) {
        const items = copy(model.list(sim.state, alpha)).filter((it) => it.kind === 'hazard');
        for (const h of marks) {
          for (const item of items) {
            // A hazard's item says its shape in its look (kinds.ts, hazardLook); the rule's own shape is the circle.
            if (item.id !== h.id) continue;
            const by = past(item, ring);
            if (Math.abs(by) <= HAIR) continue;
            const said = item.paintCut?.ring;
            const where = `gate tick ${sim.state.run.gateTick}, hazard ${h.id} (${h.attack ?? h.class}, ${h.phase}), the picture at ${alpha}`;
            if (by > 0) {
              if (k === 0) {
                if (h.phase === 'tell') { seen.tell++; tells++; } else seen.live++;
              }
              if (!said) faults.push(`${where}: passes the face by ${by} L and says no paintCut.ring`);
              else if (said.x !== ring.x || said.y !== ring.y || said.r !== ring.r) faults.push(`${where}: paintCut.ring ${said.x}, ${said.y}, ${said.r} is not the fight's ${ring.x}, ${ring.y}, ${ring.r}`);
            } else {
              if (k === 0) seen.inside++;
              if (said) faults.push(`${where}: lies ${-by} L inside the face and says paintCut.ring`);
            }
          }
        }
      }
      seen.mostTellsAtOnce = Math.max(seen.mostTellsAtOnce, tells);
    }
    if (process.env['FENCE_SAY'] !== undefined) console.log(JSON.stringify({ view: ride.view, asStored: ride.asStored, gateTick: sim.state.run.gateTick, ...seen }));
    // The guard: the ride lays what the law is about.
    expect(seen.tell, 'warnings that pass the face').toBeGreaterThan(0);
    expect(seen.live, 'marks that hurt and pass the face').toBeGreaterThan(0);
    expect(seen.inside, 'marks wholly inside the face').toBeGreaterThan(0);
    expect(seen.mostTellsAtOnce, 'warnings that pass the face at one step').toBeGreaterThan(1);
    expect({ faults: faults.length, first: faults.slice(0, 3) }).toEqual({ faults: 0, first: [] });
  }, RIDE_MS);
});
