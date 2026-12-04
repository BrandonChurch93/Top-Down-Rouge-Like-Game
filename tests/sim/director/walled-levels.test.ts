// WHICH LEVELS ARE WALLED: one source (the lead's word of Dec 4, 2026, 12:18 AM MT: "Your read of the made
// data's Map shape column stands if a shared test holds it equal to the field's own answer (field.bounds not
// null, the contract's reading of walled) for every level of the 80; red if one differs. Nothing typed.";
// and of 12:30 AM MT, on the field's `walledLevel`: "hold your read of the Map shape column equal to it").
// The director builds no field: it reads the plan's column (src/sim/director/plan.ts, walledLevel). Here its
// read is held equal, on every level of every land, to the field's own function and to the bounds the real
// field lays on the state. Since THE GATE'S REV no rule of the director asks it (the gold runner is sent on
// a level with walls as on any other): the read is kept, and held, for the tests that name a walled level.
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { buildModules, gatesNear, levelId } from '../../../src/sim/index';
import { goldLessonLevel, goldRunner, mapShapes, walledLevel } from '../../../src/sim/director/index';
import { walledLevel as fieldWalled } from '../../../src/sim/field/maps';
import { makeBed } from './driver';

describe('which levels are walled: the director\'s read of the plan\'s Map shape column', () => {
  it('is the field\'s own answer on every level of every land: its function by the level\'s number, and the bounds it lays on the state', () => {
    let walled = 0;
    let open = 0;
    for (const land of levels) {
      for (const row of land.levels) {
        const what = `land ${land.number} level ${row.level}`;
        const bed = makeBed({ start: { level: levelId({ land: land.number, level: row.level }) }, modules: { field: buildModules().field } });
        const bounds = bed.state.field.bounds;
        const says = walledLevel(row.level);
        expect(fieldWalled(row.level), what).toBe(says);
        expect(bounds !== undefined && bounds !== null, what).toBe(says);
        if (says) walled += 1;
        else open += 1;
      }
    }
    expect(walled).toBeGreaterThan(0);
    expect(open).toBeGreaterThan(0);
    expect(walled + open).toBe(levels.reduce((n, land) => n + land.levels.length, 0));
  });

  it('the plan gives every level of a land one shape, and a level it gives none is an error, not an open field', () => {
    const numbers = mapShapes().map((r) => r.level);
    for (const land of levels) expect(land.levels.map((l) => l.level)).toEqual(numbers);
    expect(new Set(numbers).size).toBe(numbers.length);
    expect(() => walledLevel(Math.min(...numbers) - 1)).toThrow();
  });

  it('where a gold runner\'s lesson falls on a level with walls, the field lays gates for him there (THE GATE\'S REV: the gates ride with him)', () => {
    let lessons = 0;
    let gated = 0;
    for (const land of levels) {
      const all = land.levels.map((l) => makeBed({ start: { level: levelId({ land: land.number, level: l.level }) }, modules: { field: buildModules().field } }));
      const first = all.find((bed) => goldRunner(bed.sim.data, bed.sim.data.level(bed.state.meta.start.level)) !== null);
      if (!first) continue;
      const lesson = goldLessonLevel(first.sim.data, first.sim.data.level(first.state.meta.start.level).landCode);
      expect(lesson).toBe(first.sim.data.level(first.state.meta.start.level).level);
      lessons += 1;
      // Every level that sends him: with walls, a gate within the walls' own span of the rider's start; with none, no gate.
      for (const bed of all) {
        if (goldRunner(bed.sim.data, bed.sim.data.level(bed.state.meta.start.level)) === null) continue;
        const b = bed.state.field.bounds;
        const span = (lo: number | null, hi: number | null): number => (lo === null || hi === null ? bed.sim.data.number('bridge_escape_gate_spacing_L') : hi - lo);
        const reach = b === undefined ? bed.sim.data.number('bridge_escape_gate_spacing_L') : span(b.x0, b.x1) + span(b.y0, b.y1);
        const gates = gatesNear(bed.state, bed.sim.ctx, bed.state.rider.pos, reach);
        if (b === undefined) expect(gates).toEqual([]);
        else {
          expect(gates.length, `level ${bed.state.meta.start.level}`).toBeGreaterThan(0);
          gated += 1;
        }
      }
    }
    expect(lessons).toBeGreaterThan(0);
    expect(gated).toBeGreaterThan(0);
  });
});
