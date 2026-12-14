// The Wild Hunt at a map's wall (src/sim/weapons/the_wild_hunt.ts, `fly`, its call of frame.ts's wallStop).
//
// THE RULING (the lead's, Dec 6, 2026, 9:58 AM MT, the plan silent: game-plan/BALANCE-weapons.md l.1121 gives
// the Hunt the Longbow's arrows and no word of a map's wall): "arrows and hatchets end at the face"; "(c)
// beams, swings and falcons: the rules stay". FOUND by the helper's list of that morning
// (work/reports/weapons_helper.md): a Hunt's arrow flew its whole range through a map's wall and out of the
// level. The face is the wall's inner face in the field's own word (state.field.bounds; a gate lies on it and
// is the wall to an arrow). PICK (frame.ts, wallStop): the arrow ends where its MIDDLE meets the face, so a
// foe that stands on the face is hit.
//
// RED FIRST on the src whose arrow read no wall: there an arrow's middle lay past the face. THE KEEP: the
// falcons read no wall: what the Hunt says besides its arrows in flight, and every hit, is step for step what
// it is on a field with no wall; and a volley loosed away from the wall flies as on a field with none.
// The bed and its words: wall_bed.ts. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import { fusionRow } from './helper';
import { LOOP_MS } from './made_loop';
import { GATE, corners, fixtureOn, flown, hitsOn, inCorner, inside, others, rideAtWall, spanOf, stand, stillAt, walledLevels, walls, watch } from './wall_bed';
import type { WallFixture } from './wall_bed';

vi.setConfig({ testTimeout: LOOP_MS });

const ID = 'the_wild_hunt';
const KIND = 'capsule';
const R = fusionRow(ID);
/** The Hunt's arrows are the Longbow's (BALANCE-weapons.md l.1121): their range is its. */
const RANGE = settingNumber('w_longbow_range_L');
/** Row O3726: the Hunt's own pierce count; with it at 1 or more each arrow's hit says `pierces`, a falcon's dive none (the_wild_hunt.ts, `fly`). */
const PIERCE = settingNumber('f_wildhunt_pierce');
const open = (fx: WallFixture): number => (fx.slot.own['arrows'] as unknown[]).length;

for (const w of walledLevels()) {
  describe(`the_wild_hunt: an arrow ends at a wall of the ${w.shape} (${w.level}), a falcon reads none`, () => {
    /** The knight at a place facing a way, a foe at a place, for the span: with the level's walls, or (the twin) with none. */
    const run = (walled: boolean, at: Vec, way: Vec, foeAt: Vec) => {
      const fx = fixtureOn(ID, R, w.level, walled);
      stand(fx, at, way);
      const foe = stillAt(fx, foeAt);
      const seen = watch(fx, spanOf((s) => fx.ctx.ticks(s)));
      return { fx, foe, seen, f: flown(seen.shapes, fx.bounds, ID, KIND), hits: fx.hits.filter((h) => h.enemyId === foe.id).map((h) => [h.tick, h.amount, h.kind]) };
    };

    it(`${R.label}: a gate's width off each wall, at a foe on the face straight before him and at one a gate's width along the wall to either hand, and in each corner at a foe in the corner: every arrow ends on the face, none's middle past it on any step; the falcons and every hit are a field's with no wall`, () => {
      // The case is the one named: an arrow has the range to fly on past the face.
      expect(RANGE).toBeGreaterThan(Math.hypot(GATE, GATE));
      const b = fixtureOn(ID, R, w.level).bounds;
      const lay = (at: Vec, way: Vec, foeAt: Vec): void => {
        const walled = run(true, at, way, foeAt);
        const twin = run(false, at, way, foeAt);
        expect(walled.f.shots).toBeGreaterThan(1);
        expect(walled.f.past).toBe(0);
        // Every arrow that is no more in flight ended on the face, having hit the foe there.
        expect(walled.f.onFace).toBe(walled.f.shots - open(walled.fx));
        expect(walled.f.onFace).toBeGreaterThan(0);
        expect(hitsOn(walled.fx, walled.foe)).toBeGreaterThanOrEqual(walled.f.onFace);
        // The twin is the case named: with no wall its arrows fly on past where the face stands.
        expect(twin.f.past).toBeGreaterThan(0);
        // The falcons (and all the Hunt says besides an arrow in flight) and every hit: as with no wall.
        const rest = others(walled.seen.shapes, ID, KIND);
        expect(rest.flat().length).toBeGreaterThan(0);
        expect(rest).toEqual(others(twin.seen.shapes, ID, KIND));
        expect(walled.hits).toEqual(twin.hits);
      };
      for (const side of walls(b)) for (const along of [0, GATE, -GATE]) lay(inside(b, side, GATE), side.way, inside(b, side, 0, along));
      for (const c of corners(b)) lay(inCorner(b, c, GATE), { x: c[0].way.x, y: c[1].way.y }, inCorner(b, c, 0));
    });

    it(`${R.label}: THE KEEP: a gate's width off each wall, his back to it, at a foe farther in: the Hunt is step for step a field's with no wall`, () => {
      const b = fixtureOn(ID, R, w.level).bounds;
      for (const side of walls(b)) {
        const back = { x: -side.way.x, y: -side.way.y };
        const walled = run(true, inside(b, side, GATE), back, inside(b, side, GATE + GATE));
        const twin = run(false, inside(b, side, GATE), back, inside(b, side, GATE + GATE));
        expect(walled.f.shots).toBeGreaterThan(1);
        expect(walled.f.past).toBeLessThan(0);
        expect(walled.seen.shapes).toEqual(twin.seen.shapes);
        expect(walled.hits).toEqual(twin.hits);
      }
    });

    it(`${R.label}, THE REAL LOOP: he rides from the start to a gate's width off the first wall, a Swarmer of the land held against it before him: the arrows hit it and end on the face, none's middle past it on any step`, () => {
      const b = fixtureOn(ID, R, w.level).bounds;
      const ride = rideAtWall(w.level, walls(b)[0]!, { id: ID, rank: R.rank, form: R.form }, KIND);
      expect(ride.off).toBeLessThanOrEqual(GATE);
      expect(RANGE).toBeGreaterThan(ride.off);
      expect(ride.shots).toBeGreaterThan(1);
      expect(ride.hits).toBeGreaterThan(0);
      // Row O3726: the count above takes the falcons' dives too. Only the hits that pierce are the arrows' own.
      expect(PIERCE).toBeGreaterThan(0);
      expect(ride.pierced).toBeGreaterThan(0);
      expect(ride.onFace).toBeGreaterThan(0);
      expect(ride.past).toBe(0);
    });
  });
}
