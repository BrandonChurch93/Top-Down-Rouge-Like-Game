// The map's row B1 (work/PHASE-2-MAP.md l.177; OWED O9): "8 lands ride their level 1 with the field's
// solids". A ride of the first level of every land of the plan on the modules the game holds
// (src/sim/index.ts, buildModules), for a minute, with the bed's every-tick rider. Asked at every tick:
//  - no step throws;
//  - the state's solids are of the plan's three classes (BALANCE-feel.md l.321, l.322: Small, Medium, Long),
//    or a solid laid for a time (the Sand Ridges of the land that has them: 'barrier');
//  - the knight's body is in no solid of the level (l.330; a timed solid has its own rule of passing,
//    tests/sim/rider/barriers.test.ts and ridge-ride.test.ts);
//  - every gem, coin and pickup on the ground lies in none of the level's solids the state holds (the free
//    place of a drop: src/sim/field/solids.ts, freePlace). A gem or a coin the knight's reach has pulled lies
//    no more: it flies to him in a straight line (BALANCE-feel.md l.192: "magnet radius at which XP gems and
//    gold coins start flying toward the mount"; l.194), over a rock where one stands between, and is not
//    asked. (MEASURED, Dec 5, 2026, with the field's zoom tried at a closer start: on land 5 the knight came
//    to the far side of the rock the hand had laid its gems beside, and they flew over it at tick 3149.)
// And over the ride: solids were seen, of more than one class, and more of them than at the start (the
// window is his own); drops were seen. The stubbed twins are tests/sim/field/lands.test.ts (the rules of
// where the solids stand) and pickups.test.ts ("on the first level of every land a gem dropped on a solid
// is laid free of it").
// What the measure's hand does, and nothing else: once a second it asks the field to lay a gem of the
// smallest worth at the middle of the level's solid nearest the knight, as a body killed against it would
// (MEASURED, Dec 3, 2026: with the bed's rider and the first weapon alone no body dies within the minute on
// lands 4 to 8, so the ride of itself lays no drop there).
// The minute and the seed are the test's own, no numbers of the game; no number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { PROP_CLASSES, buildModules, createSim, levelId, makeFixture, solidGap, solidsOf, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, Solid, SolidClass, Vec } from '../../../src/sim/index';
import { OPEN_FIELD, mapShape } from '../../../src/sim/field/maps';
import { cellSide } from '../../../src/sim/field/solids';
import { BED_SEEDS, EveryTickRider, realModules, start } from '../integration/bed';
import { RIDE_LIMIT_MS } from '../rider/ride-limit';

// A ride's time limit is the test's own and never the code's (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** The ride's length, in seconds: the test's own. */
const RIDE_S = 60;
/** The most of the machine's time one ride may take: as long as it rides (the test's own, no rule reads it). */
const WALL_MS = Math.max(ticksOf(RIDE_S) * ticksOf(1), RIDE_LIMIT_MS);
const BODY = settingNumber('rider_body_radius_L');
const CLASSES: readonly SolidClass[] = [...PROP_CLASSES, 'barrier'];
/** The rounding of a few sums of places of the size of a cell of the field. */
const SIDE = cellSide(makeFixture({ seed: BED_SEEDS[0] }).ctx);
const SMALL = Number.EPSILON * SIDE * SIDE * SIDE * SIDE;

describe('a ride of the first level of every land on the real modules', () => {
  it('the field and the rider it rides on are the real ones, and the plan has more lands than one', () => {
    expect(realModules()).toContain('field');
    expect(realModules()).toContain('rider');
    expect(levels.length).toBeGreaterThan(1);
  });

  const seed = BED_SEEDS[0];
  for (const land of levels) {
    const first = land.levels[0]!.level;
    it(`land ${land.number}, level ${first}: a minute with no throw; at every tick the solids are of the plan's classes, the knight is in none, and no drop lies in one`, () => {
      const landStart: RunStart = { ...start, level: levelId({ land: land.number, level: first }), firstRun: false };
      const sim = createSim(landStart, seed, 'computer', buildModules());
      const state = sim.state;
      expect(mapShape(state)).toBe(OPEN_FIELD);
      const rider = new EveryTickRider(seed);
      const cap = ticksOf(RIDE_S);
      const seenClasses = new Set<SolidClass>();
      const seenIds = new Set<number>();
      const second = ticksOf(1);
      let steps = 0;
      let drops = 0;
      let laid = 0;
      let atStart = -1;
      // The first few faults are kept, in the order they were met: a ride that is wrong is wrong on every tick.
      const faults: string[] = [];
      const fault = (line: string): void => {
        if (faults.length < CLASSES.length) faults.push(line);
      };
      let thrown: string | null = null;
      while (state.run.end === null && steps < cap) {
        let inputs: InputBody[];
        try {
          if (steps % second === 0 && state.run.overlay === null) {
            const here = state.rider.pos;
            const far = (q: Solid): number => solidGap(q.shape, here.x, here.y);
            const nearest = solidsOf(state).filter((q) => q.class !== 'barrier').sort((p, q) => far(p) - far(q) || p.id - q.id)[0];
            if (nearest !== undefined) {
              sim.modules.field.place(state, sim.ctx, { kind: 'gem', pos: { x: nearest.shape.x, y: nearest.shape.y }, xp: settingNumber('xp_fodder') });
              laid += 1;
            }
          }
          inputs = rider.inputs(state);
          sim.step(inputs);
        } catch (error) {
          thrown = `step ${steps}, tick ${state.clock.tick}: ${(error as Error).message}`;
          break;
        }
        steps += 1;
        const solids = solidsOf(state);
        // What flies is listed by its id in the field's own part (src/sim/field/index.ts, FieldOwn).
        const own = state.field.own as unknown as { flyGems: readonly number[]; flyCoins: readonly number[] };
        const things: readonly { pos: Vec }[] = [
          ...state.field.gems.filter((g) => !own.flyGems.includes(g.id)),
          ...state.field.coins.filter((c) => !own.flyCoins.includes(c.id)),
          ...state.field.pickups,
        ];
        const here = state.rider.pos;
        for (const s of solids) {
          if (!CLASSES.includes(s.class)) fault(`tick ${state.clock.tick}: solid ${s.id} is of the class ${s.class}`);
          seenClasses.add(s.class);
          if (s.class === 'barrier') continue;
          seenIds.add(s.id);
          const gap = solidGap(s.shape, here.x, here.y, BODY);
          if (!(gap >= -SMALL)) fault(`tick ${state.clock.tick}: the knight is ${-gap} L in solid ${s.id}`);
          for (const t of things) {
            const off = solidGap(s.shape, t.pos.x, t.pos.y);
            if (!(off >= -SMALL)) fault(`tick ${state.clock.tick}: a drop lies ${-off} L in solid ${s.id}`);
          }
        }
        drops = Math.max(drops, things.length);
        if (atStart < 0) atStart = seenIds.size;
      }
      expect(thrown).toBeNull();
      expect(faults).toEqual([]);
      // The whole minute was ridden, or the run came to a named end before it.
      expect(steps === cap || state.run.end !== null).toBe(true);
      // Solids were seen, of more than one of the plan's classes, and more of them than the state held
      // after the first tick: the field went with him.
      expect(PROP_CLASSES.filter((c) => seenClasses.has(c)).length).toBeGreaterThan(1);
      expect(atStart).toBeGreaterThan(0);
      expect(seenIds.size).toBeGreaterThan(atStart);
      expect(laid).toBeGreaterThan(0);
      expect(drops).toBeGreaterThan(0);
    }, WALL_MS);
  }
});
