// THE READER OF A WEAPON'S SHAPE, CLAUSE BY CLAUSE (src/sim/weapons/shape_hits.ts; the mapper's row O580;
// src/sim/contract/modules.ts, WeaponsModule.shapeHits).
//
// WHY THIS FILE (Dec 11, 2026; the weapons builder's word of 11:50 AM MT, "take the next of them in that
// order", and of 8:52 PM, "recipes.ts, stats.ts, shape_hits.ts are yours"): 52 hand-written changes of
// shape_hits.ts, one at a time, were run against the four tests that hold the door (shape_hits.test.ts,
// contract3.test.ts and shape_show.test.ts of this folder, tests/sim/contract/weapons-shape-hits.test.ts),
// then against seven other files that ask it or run it (the Hunt's mark and the dive's tell of this folder,
// the Glamour's two, the stub beside the real, the mark on the ground and in the effects). The standing
// tests hold the door well: 44 of the 52 were red by the first four, and none of the other eight by the
// seven. The case below holds the one of the eight that is no same outcome on every shape of the list: it
// is of the door's own PICK, a shape that is NOT of the list. What the file does not hold, and why, stands
// in work/reports/weapons_helper.md.
//
// THE CLAUSE: the door's own PICK (shape_hits.ts l.82 to l.85), "a shape no name is kept for (a test's own,
// a shape of a list long written over) is answered by the word of its phase". shape_hits.test.ts holds it
// for a stranger asked WHILE the list holds shapes. It was not held for a shape asked when the list holds
// NONE: the frame then keeps no names at all (frame.ts, writeShapes: build.own.shapeIds is taken away with
// the last shape), and with the guard of l.70 gone the door THROWS on a weapon that has a picture, where
// it should answer. A rule that kept a shape past the list it stood in would meet that fault (none of the
// game does today: the Glamour asks the shapes of the list as it stands).
//
// No number of the game is typed: every rank, every span and every length is read from the data. The
// test's own numbers (a half, nothing) are named and are no numbers of the game.
import { describe, expect, it, vi } from 'vitest';
import { fusions, settingNumber } from '../../../src/data/index';
import { shapeHits } from '../../../src/sim/contract/index';
import type { WeaponShape } from '../../../src/sim/contract/index';
import { checkRows, forward, fusionRow, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The test's own: a body is laid half the nearest reach ahead, as shape_hits.test.ts lays one. */
const HALF = 2;
/** The test's own: no offset to the side. */
const NOTHING = 0;

/** The weapons that say a picture under their own id (shape_hits.ts, PICTURES): names, no number of the game. */
const WITH_PICTURES = ['blight_curse', 'storm_falcons', 'the_wild_hunt'];

/** The phases of a shape that is not live (WeaponShape.phase): words, no number of the game. */
const NOT_LIVE: readonly WeaponShape['phase'][] = ['tell', 'armed'];

/** The weapon alone at its first row of the plan's check (a fusion at its one row), not yet ridden. */
function carrying(id: string): WeaponFixture {
  const row = fusions[id] !== undefined ? fusionRow(id) : checkRows(id)[0]!;
  return weaponFixture(id, row.rank, row.form);
}

/** A span every weapon starts an attack in (shape_hits.test.ts, `span`): the bound of the ride below. */
const span = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('w_snares_armed_s'));

describe('a shape asked of a state whose list holds no shape (no name is kept at all) is answered by the word of its phase', () => {
  for (const id of WITH_PICTURES) {
    it(`${id}: every shape of a ride, asked of a run not yet ridden, hits when its phase is live and not in its tell or armed, and no fault`, () => {
      // The ride: a still body ahead, and every shape of the list kept with the door's answer on its own state.
      const ridden = carrying(id);
      still(ridden, (settingNumber('aim_reach_nearest_L') / HALF) * forward(ridden).x, NOTHING);
      const seen: { shape: WeaponShape; answer: boolean }[] = [];
      run(ridden, span(ridden), (f) => {
        for (const shape of f.state.shapes) seen.push({ shape: { ...shape }, answer: shapeHits(f.state, f.ctx, shape) });
      });
      // The ride showed a picture: a live shape that hits nothing on its own state. Without one the case would tell nothing.
      expect(seen.some((s) => s.shape.phase === 'live' && !s.answer), 'the ride shows a live picture').toBe(true);

      // The same weapon, not ridden: the list is empty and the frame keeps no names.
      const bare = carrying(id);
      expect(bare.state.shapes).toEqual([]);
      expect(bare.state.build.own['shapeIds']).toBeUndefined();
      for (const s of seen) {
        // As the ride left it, and the same shape in each phase that is not live (a ride need not show both).
        for (const shape of [s.shape, ...NOT_LIVE.map((phase) => ({ ...s.shape, phase }))]) {
          expect(shapeHits(bare.state, bare.ctx, shape), `${id} shape ${shape.id}, ${shape.phase}`).toBe(shape.phase === 'live');
        }
      }
    });
  }
});
