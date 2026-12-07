// The bed's watch of a hazard that will be a solid (solid-to-be.ts; R74, the lead's order of Dec 3, 2026,
// 12:16 PM MT): every ride holds a live hazard of effect solid to a barrier of the field under it, and
// prints what it met. The red control stands here as a test: a ride whose maker writes the hazard and raises
// nothing is red by that fault. No number is typed: each is read from the data, the state or what was laid.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { HAZARD_EFFECTS, addHazard, makeFixture, shapeBox, shapeHoled, solidCircle, solidsOf, stubModules, wholeOf } from '../../../src/sim/index';
import type { AnyShape, Ctx, Hazard, HazardEffect, HazardShape, Modules, State } from '../../../src/sim/index';
import { BED_SEEDS, bedRun, factLines, realModules } from './bed';
import { isWallOf, newSolidFacts, newSolidWatch, solidFaults, solidLine } from './solid-to-be';
import { rideLimit } from './limits';

rideLimit();

/** His body's radius: the size of a wall that is only a wall here. */
const BODY = settingNumber('rider_body_radius_L');
/** The calls of a short ride: the words of a hazard's effect, counted. */
const CALLS = HAZARD_EFFECTS.length + HAZARD_EFFECTS.length;

/** A place beside the rider where his body touches nothing of the size above. */
function beside(state: State): { x: number; y: number } {
  return { x: state.rider.pos.x + BODY + BODY + BODY, y: state.rider.pos.y };
}

/** The shapes a wall is asked in: a circle, a capsule along x, a box along x, each about the place given. */
function shapes(at: { x: number; y: number }): AnyShape[] {
  return [
    { kind: 'circle', x: at.x, y: at.y, r: BODY },
    { kind: 'capsule', x0: at.x - BODY, y0: at.y, x1: at.x + BODY, y1: at.y, r: BODY },
    { kind: 'box', x: at.x, y: at.y, hx: BODY, hy: at.y - at.y, w: BODY },
  ];
}

/** A hazard of the effect given (or none), live from this tick for `ticks`, of the shape given. */
function lay(state: State, shape: AnyShape, ticks: number, effect?: HazardEffect, phase: Hazard['phase'] = 'live'): Hazard {
  const tick = state.clock.tick;
  const h = addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'r74', class: 'Hit', phase, shape, liveAt: tick, endAt: tick + ticks, once: false, own: {} });
  if (effect !== undefined) h.effect = effect;
  return h;
}

/** The barrier a maker owes the hazard: a circle about the shape's own (x, y) or a capsule's middle, until the hazard's end. */
function raise(state: State, ctx: Ctx, modules: Modules, h: Hazard, until = h.endAt): number {
  const s = wholeOf(h.shape);
  const at = s.kind === 'capsule' ? { x: (s.x0 + s.x1) / 2, y: (s.y0 + s.y1) / 2 } : { x: s.x, y: s.y };
  return modules.field.raise!(state, ctx, { shape: solidCircle(at.x, at.y, BODY), until, owner: 'enemies' });
}

/** The contract's stubs, with a director that lays one live solid to be at its first call, with its barrier or without. */
function layingModules(walled: boolean): Modules {
  const stubs = stubModules();
  let laid = false;
  return {
    ...stubs,
    director: {
      ...stubs.director,
      spawn(state, ctx) {
        if (!laid) {
          const h = lay(state, shapes(beside(state))[0]!, CALLS + CALLS, 'solid');
          if (walled) raise(state, ctx, stubs, h);
        }
        laid = true;
        stubs.director.spawn(state, ctx);
      },
    },
  };
}

describe('the bed: a hazard that will be a solid has its barrier', () => {
  it('a state with no hazard, and a hazard of every other effect or of none: no fault, nothing counted', () => {
    const { state } = makeFixture();
    const facts = newSolidFacts();
    expect(solidFaults(state, newSolidWatch(), facts)).toEqual([]);
    lay(state, shapes(beside(state))[0]!, CALLS);
    for (const effect of HAZARD_EFFECTS) if (effect !== 'solid') lay(state, shapes(beside(state))[0]!, CALLS, effect);
    expect(solidFaults(state, newSolidWatch(), facts)).toEqual([]);
    expect(facts).toEqual(newSolidFacts());
  });

  it('in its tell a solid to be owes no barrier: it is seen, not counted as live, and no fault', () => {
    const { state } = makeFixture();
    const facts = newSolidFacts();
    lay(state, shapes(beside(state))[0]!, CALLS, 'solid', 'tell');
    expect(solidFaults(state, newSolidWatch(), facts)).toEqual([]);
    expect(facts).toEqual({ ...newSolidFacts(), seen: state.hazards.length });
  });

  it('live with no barrier under it: a fault that names the hazard, its attack and its ticks, at every tick it stands so; the hazard is counted once', () => {
    for (const shape of shapes(beside(makeFixture().state))) {
      const { state } = makeFixture();
      const h = lay(state, shape, CALLS, 'solid');
      const watch = newSolidWatch();
      const facts = newSolidFacts();
      const first = solidFaults(state, watch, facts);
      expect(first.length).toBe(state.hazards.length);
      expect(first[0]).toContain(`hazard ${h.id} (${h.attack}) is a live solid to be, from tick ${h.liveAt} until ${h.endAt}`);
      expect(solidFaults(state, watch, facts)).toEqual(first);
      expect(facts).toEqual({ seen: first.length, live: first.length, bare: first.length });
    }
  });

  it('live with its barrier raised through the field: no fault in any shape, and solidsOf(state) holds the wall', () => {
    for (const shape of shapes(beside(makeFixture().state))) {
      const f = makeFixture();
      const h = lay(f.state, shape, CALLS, 'solid');
      const id = raise(f.state, f.ctx, f.modules, h);
      const facts = newSolidFacts();
      expect([shape.kind, solidFaults(f.state, newSolidWatch(), facts)]).toEqual([shape.kind, []]);
      expect(facts).toEqual({ seen: f.state.hazards.length, live: f.state.hazards.length, bare: newSolidFacts().bare });
      const wall = solidsOf(f.state).filter((solid) => solid.id === id && solid.class === 'barrier');
      expect(wall.length).toBe(f.state.hazards.length);
      expect(isWallOf(f.state.field.barriers![0]!, h)).toBe(true);
    }
  });

  it('O1300, step one: a solid to be whose shape has a hole is watched by its whole shape, the barrier on the whole\'s middle its wall', () => {
    for (const shape of shapes(beside(makeFixture().state))) {
      const f = makeFixture();
      const at = beside(f.state);
      const h = lay(f.state, shape, CALLS, 'solid');
      /** A strip across the wall, written on the hazard as its maker will write it after the flip (until then by the wider view of the hazard). */
      (h as { shape: HazardShape }).shape = shapeHoled(shape, shapeBox(at.x, at.y - BODY, at.x, at.y + BODY, BODY / CALLS));
      /** A barrier that stands until the hazard's end and lies elsewhere is not its wall: the fault names the hazard. */
      f.modules.field.raise!(f.state, f.ctx, { shape: solidCircle(at.x + CALLS * BODY, at.y, BODY), until: h.endAt, owner: 'enemies' });
      const bare = solidFaults(f.state, newSolidWatch(), newSolidFacts());
      expect([shape.kind, bare.length]).toEqual([shape.kind, f.state.hazards.length]);
      expect(bare[0]).toContain(`hazard ${h.id} `);
      expect(f.state.field.barriers!.map((barrier) => isWallOf(barrier, h))).toEqual(f.state.field.barriers!.map(() => false));
      /** The barrier on the middle of the whole shape is. */
      f.modules.field.raise!(f.state, f.ctx, { shape: solidCircle(at.x, at.y, BODY), until: h.endAt, owner: 'enemies' });
      expect([shape.kind, solidFaults(f.state, newSolidWatch(), newSolidFacts())]).toEqual([shape.kind, []]);
      expect(f.state.field.barriers!.filter((barrier) => isWallOf(barrier, h)).length).toBe(f.state.hazards.length);
    }
  });

  it('a barrier elsewhere, or one that ends on another tick than the hazard, is not its wall', () => {
    const f = makeFixture();
    const h = lay(f.state, shapes(beside(f.state))[0]!, CALLS, 'solid');
    const far = lay(f.state, shapes({ x: beside(f.state).x + CALLS * BODY, y: beside(f.state).y })[0]!, CALLS, 'solid');
    raise(f.state, f.ctx, f.modules, far);
    raise(f.state, f.ctx, f.modules, h, h.endAt + CALLS);
    const faults = solidFaults(f.state, newSolidWatch(), newSolidFacts());
    expect(faults.length).toBe(f.state.hazards.filter((hazard) => hazard.id === h.id).length);
    expect(faults[0]).toContain(`hazard ${h.id} `);
  });

  it('past its end, or spent, a solid to be owes nothing', () => {
    const { state } = makeFixture();
    const h = lay(state, shapes(beside(state))[0]!, CALLS, 'solid');
    h.phase = 'spent';
    expect(solidFaults(state, newSolidWatch(), newSolidFacts())).toEqual([]);
    h.phase = 'live';
    state.clock.tick = h.endAt;
    expect(solidFaults(state, newSolidWatch(), newSolidFacts())).toEqual([]);
  });

  it('the red control: a ride whose maker writes the hazard and raises no barrier is red by that fault, and says so in its line', () => {
    const run = bedRun('a wall that was never raised', BED_SEEDS[0], { inputs: () => [] }, { capSteps: CALLS, modules: layingModules(false) });
    expect(run.faultCount).toBeGreaterThan(0);
    expect(run.faults.length).toBeGreaterThan(0);
    for (const fault of run.faults) expect(fault).toContain('is a live solid to be');
    expect(run.facts.solids).toEqual({ seen: run.faults.length, live: run.faults.length, bare: run.faults.length });
    expect(solidLine(run.facts.solids)).toContain(`live with no barrier under it ${run.facts.solids.bare}`);
  });

  it('the same ride with the barrier raised is green, and counts the wall', () => {
    const run = bedRun('a wall that was raised', BED_SEEDS[0], { inputs: () => [] }, { capSteps: CALLS, modules: layingModules(true) });
    expect([run.faults, run.faultCount]).toEqual([[], run.facts.solids.bare]);
    expect(run.facts.solids.live).toBeGreaterThan(run.facts.solids.bare);
    expect(run.facts.solids.seen).toBe(run.facts.solids.live);
  });

  it('every ride of the bed prints the line', () => {
    const run = bedRun('the solids to be', BED_SEEDS[0], { inputs: () => [] }, { capSteps: CALLS });
    const lines = factLines('the solids to be', realModules(), run.facts).filter((line) => line.startsWith('  the solids to be:'));
    expect(lines).toEqual([solidLine(run.facts.solids)]);
  });
});
