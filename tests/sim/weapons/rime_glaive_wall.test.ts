// The Rime Glaive at a map's wall (src/sim/weapons/rime_glaive.ts, its call of frame.ts's wallStop).
//
// THE RULING (the lead's, Dec 6, 2026, 9:58 AM MT, the plan silent: game-plan/BALANCE-weapons.md l.527 gives
// the glaive its throw out and its way back and no word of a map's wall): "the glaive turns back at it".
// FOUND by the helper's list of that morning (work/reports/weapons_helper.md): a glaive flew its whole throw
// through a map's wall and came back through it. The face is the wall's inner face in the field's own word
// (state.field.bounds; a gate lies on it and is the wall to a glaive). PICK (frame.ts, wallStop): the glaive
// turns where its MIDDLE meets the face, so a foe that stands on the face is hit, once on each leg (l.527).
// It is caught as any glaive (the beat `catch`); a wall ends none (no beat `end`: that is a barrier's).
//
// RED FIRST on the src whose glaive read no wall: there a glaive's middle lay past the face. THE KEEP: a
// glaive whose throw meets no wall flies step for step as on a field with none.
// The bed and its words: wall_bed.ts. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { checkRows, rowSetting } from './helper';
import type { CheckRow } from './helper';
import { LOOP_MS } from './made_loop';
import { GATE, beats, corners, fixtureOn, flown, inCorner, inside, rideAtWall, spanOf, stand, stillAt, walledLevels, walls, watch } from './wall_bed';

vi.setConfig({ testTimeout: LOOP_MS });

const ID = 'rime_glaive';
const KIND = 'circle';
/** The first rank and the evolved row of the plan's check. */
const ROWS = [checkRows(ID)[0]!, checkRows(ID).at(-1)!];
/** The two legs of a throw (BALANCE-weapons.md l.527, "once per leg"). */
const LEGS = ['out', 'back'];
/** The glaive's flight of one tick (the row's speed; the bed's build has no flight speed of its own). */
const stride = (r: CheckRow): number => rowSetting('w_glaive_speed_L_s', r) * stepSeconds();
/** The throw of the row's second glaive, the opposite way (the evolved row's); none on a row of one glaive. */
const second = (r: CheckRow): number | null => (r.form === 'evolved' ? rowSetting('w_glaive_second_throw_L', r) : null);

for (const w of walledLevels()) {
  describe(`rime_glaive: a glaive turns back at a wall of the ${w.shape} (${w.level})`, () => {
    /** The knight at a place facing a way, a foe at a place, for the span: with the level's walls, or (the twin) with none. */
    const run = (r: CheckRow, walled: boolean, at: Vec, way: Vec, foeAt: Vec) => {
      const fx = fixtureOn(ID, r, w.level, walled);
      stand(fx, at, way);
      const foe = stillAt(fx, foeAt);
      const seen = watch(fx, spanOf((s) => fx.ctx.ticks(s)));
      const caught = seen.fired.filter((f) => f.beat === 'catch').map((f) => f.tick);
      // The foe's hits of the weapon's own blows, by tick.
      const hits = fx.hits.filter((h) => h.enemyId === foe.id && h.kind !== 'status').map((h) => h.tick);
      return { fx, foe, seen, caught, hits, f: flown(seen.shapes, fx.bounds, ID, KIND) };
    };

    for (const r of ROWS) {
      it(`${r.label}: a gate's width off each wall, at a foe on the face straight before him and at one a gate's width along the wall to either hand, and in each corner at a foe in the corner: the glaive comes to the face and turns back, its middle past it on no step; the foe is hit once on each leg; it is caught, and sooner than on a field with no wall`, () => {
        // The case is the one named: the throw is longer than the way to the face.
        expect(rowSetting('w_glaive_throw_L', r)).toBeGreaterThan(Math.hypot(GATE, GATE));
        const b = fixtureOn(ID, r, w.level).bounds;
        const lay = (at: Vec, way: Vec, foeAt: Vec): void => {
          const walled = run(r, true, at, way, foeAt);
          const twin = run(r, false, at, way, foeAt);
          expect(walled.f.shots).toBeGreaterThan(1);
          // On no step past the face; and it came to the face: after a step it stood within a stride of it.
          expect(walled.f.past).toBeLessThanOrEqual(0);
          expect(walled.f.past).toBeGreaterThan(-stride(r));
          // The twin is the case named: with no wall its glaive flies on past where the face stands.
          expect(twin.f.past).toBeGreaterThan(0);
          // Caught, and never ended: a wall is no barrier that stops a shot.
          expect(walled.caught.length).toBeGreaterThan(0);
          expect(beats(walled.seen, 'end')).toBe(0);
          expect(walled.caught[0]!).toBeLessThan(twin.caught[0]!);
          // The foe on the face, by the first catch: hit once on the way out and once on the way back (l.527).
          const first = walled.hits.filter((t) => t <= walled.caught[0]!);
          expect(first.length).toBe(LEGS.length);
        };
        for (const side of walls(b)) for (const along of [0, GATE, -GATE]) lay(inside(b, side, GATE), side.way, inside(b, side, 0, along));
        for (const c of corners(b)) lay(inCorner(b, c, GATE), { x: c[0].way.x, y: c[1].way.y }, inCorner(b, c, 0));
      });

      it(`${r.label}: a gate's width off each wall, his back to it, at a foe farther in: a row's second glaive, thrown the opposite way, turns back at the face behind him; a row of one glaive flies step for step as on a field with no wall (THE KEEP)`, () => {
        const b = fixtureOn(ID, r, w.level).bounds;
        for (const side of walls(b)) {
          const back = { x: -side.way.x, y: -side.way.y };
          const walled = run(r, true, inside(b, side, GATE), back, inside(b, side, GATE + GATE));
          const twin = run(r, false, inside(b, side, GATE), back, inside(b, side, GATE + GATE));
          expect(walled.f.shots).toBeGreaterThan(1);
          expect(walled.hits).toEqual(twin.hits);
          const opposite = second(r);
          if (opposite === null) {
            expect(walled.f.past).toBeLessThan(0);
            expect(walled.seen.shapes).toEqual(twin.seen.shapes);
            expect(walled.seen.fired).toEqual(twin.seen.fired);
            continue;
          }
          // The case is the one named: the second throw is longer than the way to the face behind him.
          expect(opposite).toBeGreaterThan(GATE);
          expect(twin.f.past).toBeGreaterThan(0);
          expect(walled.f.past).toBeLessThanOrEqual(0);
          expect(walled.f.past).toBeGreaterThan(-stride(r));
          expect(walled.caught.length).toBeGreaterThan(0);
          expect(beats(walled.seen, 'end')).toBe(0);
        }
      });
    }

    it(`${ROWS[0]!.label}, THE REAL LOOP: he rides from the start to a gate's width off the first wall, a Swarmer of the land held against it before him: the glaive hits it on each leg, turns back at the face, its middle past it on no step, and is caught`, () => {
      const r = ROWS[0]!;
      const b = fixtureOn(ID, r, w.level).bounds;
      const ride = rideAtWall(w.level, walls(b)[0]!, { id: ID, rank: r.rank, form: r.form }, KIND);
      expect(ride.off).toBeLessThanOrEqual(GATE);
      expect(rowSetting('w_glaive_throw_L', r)).toBeGreaterThan(ride.off);
      expect(ride.shots).toBeGreaterThan(1);
      expect(ride.past).toBeLessThanOrEqual(0);
      expect(ride.past).toBeGreaterThan(-stride(r));
      const caught = ride.fired.filter((f) => f.beat === 'catch').length;
      expect(caught).toBeGreaterThan(0);
      expect(ride.fired.filter((f) => f.beat === 'end').length).toBe(0);
      // Each glaive caught hit the body on its way out and on its way back.
      expect(ride.hits).toBeGreaterThanOrEqual(LEGS.length * caught);
    });
  });
}
