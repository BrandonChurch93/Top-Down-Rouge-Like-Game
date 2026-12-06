// The Cinder Hatchets at a map's wall (src/sim/weapons/cinder_hatchets.ts, its call of frame.ts's wallStop).
//
// THE RULING (the lead's, Dec 6, 2026, 9:58 AM MT, the plan silent: game-plan/BALANCE-weapons.md gives a
// hatchet its range and no word of a map's wall): "arrows and hatchets end at the face". FOUND by the helper's
// list of that morning (work/reports/weapons_helper.md): a hatchet flew its whole range through a map's wall
// and out of the level. The face is the wall's inner face in the field's own word (state.field.bounds; a gate
// lies on it and is the wall to a hatchet). PICK (frame.ts, wallStop): the hatchet ends where its MIDDLE
// meets the face, so a foe that stands on the face is hit.
//
// RED FIRST on the src whose hatchet read no wall: there a hatchet's middle lay past the face (every case but
// the keep). THE KEEP: a volley thrown away from the wall flies step for step as on a field with none.
// The bed and its words: wall_bed.ts. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import { checkRows, rowSetting, runWhile } from './helper';
import { LOOP_MS } from './made_loop';
import { GATE, corners, fixtureOn, flown, hitsOn, inCorner, inside, rideAtWall, spanOf, stand, stillAt, walledLevels, walls, watch } from './wall_bed';
import type { WallFixture } from './wall_bed';

vi.setConfig({ testTimeout: LOOP_MS });

const ID = 'cinder_hatchets';
const KIND = 'capsule';
/** The first rank and the evolved row of the plan's check. */
const ROWS = [checkRows(ID)[0]!, checkRows(ID).at(-1)!];
const RANGE = settingNumber('w_hatchets_range_L');
interface Thrown { dx: number; dy: number }
const flying = (fx: WallFixture): Thrown[] => (fx.slot.own['hatchets'] ?? []) as unknown as Thrown[];

/** Where the first hatchet of a volley thrown from `at` along `way` meets a wall's face: read from a volley of a field with no wall. */
function firstMeets(r: (typeof ROWS)[number], level: Parameters<typeof fixtureOn>[2], at: Vec, way: Vec, face: (p: Vec) => number): Vec {
  const twin = fixtureOn(ID, r, level, false);
  stand(twin, at, way);
  runWhile(twin, () => flying(twin).length === 0);
  const h = flying(twin)[0]!;
  // The stretch of its line from his place to the face: the face's distance over the line's share along the way to it.
  const t = face(at) / (h.dx * way.x + h.dy * way.y);
  return { x: at.x + h.dx * t, y: at.y + h.dy * t };
}

for (const w of walledLevels()) {
  describe(`cinder_hatchets: a hatchet ends at a wall of the ${w.shape} (${w.level})`, () => {
    for (const r of ROWS) {
      it(`${r.label}: a gate's width off each wall, facing it, a foe on the face on the first hatchet's line, and in each corner facing the corner: every hatchet ends on a face, none's middle past one on any step, and the foe is hit`, () => {
        // The case is the one named: a hatchet has the range to fly on past the face, the whole fan of it.
        expect(RANGE).toBeGreaterThan(Math.hypot(GATE, GATE));
        const b = fixtureOn(ID, r, w.level).bounds;
        const lay = (at: Vec, way: Vec, foeAt: Vec | null): void => {
          const fx = fixtureOn(ID, r, w.level);
          stand(fx, at, way);
          const foe = foeAt === null ? null : stillAt(fx, foeAt);
          const seen = watch(fx, spanOf((s) => fx.ctx.ticks(s)));
          const f = flown(seen.shapes, fx.bounds, ID, KIND);
          expect(f.shots).toBeGreaterThan(rowSetting('w_hatchets_count', r));
          expect(f.past).toBe(0);
          // Every hatchet that is no more in flight ended on a face.
          expect(f.onFace).toBe(f.shots - flying(fx).length);
          expect(f.onFace).toBeGreaterThan(0);
          if (foe !== null) expect(hitsOn(fx, foe)).toBeGreaterThan(0);
        };
        for (const side of walls(b)) {
          const at = inside(b, side, GATE);
          lay(at, side.way, firstMeets(r, w.level, at, side.way, () => GATE));
        }
        // In a corner the fan meets both faces: no foe is laid (a fan of an even count has no hatchet on the facing).
        for (const c of corners(b)) lay(inCorner(b, c, GATE), { x: c[0].way.x, y: c[1].way.y }, null);
      });

      it(`${r.label}: THE KEEP: a gate's width off each wall, his back to it, a foe farther in: the hatchets fly step for step as on a field with no wall`, () => {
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

    it(`${ROWS[0]!.label}, THE REAL LOOP: he rides from the start to a gate's width off the first wall and faces it, a Swarmer of the land held against it before him: the hatchets end on the face, none's middle past it on any step`, () => {
      const r = ROWS[0]!;
      const b = fixtureOn(ID, r, w.level).bounds;
      const ride = rideAtWall(w.level, walls(b)[0]!, { id: ID, rank: r.rank, form: r.form }, KIND);
      expect(ride.off).toBeLessThanOrEqual(GATE);
      expect(RANGE).toBeGreaterThan(ride.off);
      expect(ride.shots).toBeGreaterThan(1);
      expect(ride.onFace).toBeGreaterThan(0);
      expect(ride.past).toBe(0);
      // A row with a hatchet on the facing itself (an odd count: the fan's middle) hits the body before him.
      if (rowSetting('w_hatchets_count', r) % 2 === 1) expect(ride.hits).toBeGreaterThan(0);
    });
  });
}
