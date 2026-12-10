// The Longbow at a map's wall (src/sim/weapons/longbow.ts, its call of frame.ts's wallStop).
//
// THE RULING (the lead's, Dec 6, 2026, 9:58 AM MT, the plan silent: game-plan/BALANCE-weapons.md gives an
// arrow its range and no word of a map's wall): "arrows and hatchets end at the face". FOUND by the helper's
// list of that morning (work/reports/weapons_helper.md): an arrow flew its whole range through a map's wall
// and out of the level. The face is the wall's inner face in the field's own word (state.field.bounds; a gate
// lies on it and is the wall to an arrow). PICK (frame.ts, wallStop): the arrow ends where its MIDDLE meets
// the face, so a foe that stands on the face, where a body's middle may come to in a gate's mouth, is hit.
//
// RED FIRST on the src whose arrow read no wall: there an arrow's middle lay past the face (every case but
// the keep). THE KEEP: an arrow loosed away from the wall flies step for step as on a field with none.
// The bed and its words: wall_bed.ts. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { checkRows } from './helper';
import { LOOP_MS } from './made_loop';
import { GATE, corners, fixtureOn, flown, hitsOn, inCorner, inside, rideAtWall, spanOf, stand, stillAt, walledLevels, walls, watch } from './wall_bed';
import type { WallFixture } from './wall_bed';

vi.setConfig({ testTimeout: LOOP_MS });

const ID = 'longbow';
const KIND = 'capsule';
/** The first rank and the evolved row of the plan's check. */
const ROWS = [checkRows(ID)[0]!, checkRows(ID).at(-1)!];
const RANGE = settingNumber('w_longbow_range_L');
const open = (fx: WallFixture): number => (fx.slot.own['arrows'] as unknown[]).length;

for (const w of walledLevels()) {
  describe(`longbow: an arrow ends at a wall of the ${w.shape} (${w.level})`, () => {
    for (const r of ROWS) {
      it(`${r.label}: a gate's width off each wall, at a foe on the face straight before him and at one a gate's width along the wall to either hand, and in each corner at a foe in the corner: every arrow hits the foe and ends on the face, none's middle past it on any step`, () => {
        // The case is the one named: an arrow has the range to fly on past the face.
        expect(RANGE).toBeGreaterThan(Math.hypot(GATE, GATE));
        const beds: WallFixture[] = [];
        const lay = (at: { x: number; y: number }, way: { x: number; y: number }, foeAt: { x: number; y: number }): void => {
          const fx = fixtureOn(ID, r, w.level);
          stand(fx, at, way);
          const foe = stillAt(fx, foeAt);
          const seen = watch(fx, spanOf((s) => fx.ctx.ticks(s)));
          const f = flown(seen.shapes, fx.bounds, ID, KIND);
          expect(f.shots).toBeGreaterThan(1);
          expect(f.past).toBe(0);
          // Every arrow that is no more in flight ended on the face, and hit the foe there.
          expect(f.onFace).toBe(f.shots - open(fx));
          expect(f.onFace).toBeGreaterThan(0);
          expect(hitsOn(fx, foe)).toBe(f.onFace);
          beds.push(fx);
        };
        const b = fixtureOn(ID, r, w.level).bounds;
        for (const side of walls(b)) for (const along of [0, GATE, -GATE]) lay(inside(b, side, GATE), side.way, inside(b, side, 0, along));
        for (const c of corners(b)) lay(inCorner(b, c, GATE), { x: c[0].way.x, y: c[1].way.y }, inCorner(b, c, 0));
        expect(beds.length).toBeGreaterThan(0);
      });

      it(`${r.label}: THE KEEP: a gate's width off each wall, his back to it, at a foe farther in: the arrows fly step for step as on a field with no wall`, () => {
        const b = fixtureOn(ID, r, w.level).bounds;
        for (const side of walls(b)) {
          const run = (walled: boolean) => {
            const fx = fixtureOn(ID, r, w.level, walled);
            stand(fx, inside(b, side, GATE), { x: -side.way.x, y: -side.way.y });
            const foe = stillAt(fx, inside(b, side, GATE + GATE));
            const seen = watch(fx, spanOf((s) => fx.ctx.ticks(s)));
            return { seen, hits: fx.hits.filter((h) => h.enemyId === foe.id).map((h) => [h.tick, h.amount]), f: flown(seen.shapes, b, ID, KIND) };
          };
          const walled = run(true);
          const twin = run(false);
          expect(walled.f.shots).toBeGreaterThan(1);
          expect(walled.f.past).toBeLessThan(0);
          expect(walled.seen.shapes).toEqual(twin.seen.shapes);
          expect(walled.hits).toEqual(twin.hits);
        }
      });
    }

    it(`${ROWS[0]!.label}, THE REAL LOOP: he rides from the start to a gate's width off the first wall, a Swarmer of the land held against it before him: the arrows hit it and end on the face, none's middle past it on any step`, () => {
      const r = ROWS[0]!;
      const made = fixtureOn(ID, r, w.level);
      const ride = rideAtWall(w.level, walls(made.bounds)[0]!, { id: ID, rank: r.rank, form: r.form }, KIND);
      expect(ride.off).toBeLessThanOrEqual(GATE);
      expect(RANGE).toBeGreaterThan(ride.off);
      expect(ride.shots).toBeGreaterThan(1);
      expect(ride.hits).toBeGreaterThan(0);
      expect(ride.onFace).toBeGreaterThan(0);
      expect(ride.past).toBe(0);
    });
  });
}
