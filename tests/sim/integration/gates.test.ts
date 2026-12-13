// THE GATE'S REV on the bed (the lead's order of Dec 4, 2026, 12:18 AM MT; src/sim/contract/README.md, "The
// gate"). What is held here:
//  1. the reading itself (gates.ts), on a gate made by hand in the Courtyard's north wall as the contract
//     words it (FieldGate of types.ts): no fault, and the walls' own reading has none beside it; and
//     controls that are wrong, each named a fault;
//  2. every level of the first land on the real field: an Open Field hands no gate on; a walled level whose
//     field hands gates on has them as the contract words them.
// THE OWED LIST IS CLOSED (Dec 11, 2026): the field's rev has landed, and every walled level of the first land
// hands gates on (game-plan/BALANCE-feel.md l.307, LR71: "Walled Courtyard and Bridge place permanent NPC-only
// barred perimeter gates"). A walled level that hands none on is a fault here.
// No number of the game is typed: every length is a setting or is read from the state.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { GATE_PASSER, gatesNear, levelId, solidsOf } from '../../../src/sim/contract/index';
import type { Bounds, FieldGate, LevelId, Solid, SolidShape } from '../../../src/sim/contract/index';
import { BED_SEEDS, data, start } from './bed';
import { gateFaults } from './gates';
import { wallFaults } from './walls';
import { rideLimit } from './limits';

rideLimit();

const BODY = settingNumber('rider_body_radius_L');
const HALF = settingNumber('courtyard_size_L') / 2;
const WIDTH = settingNumber('escape_gate_width_L');
/** The depth of a wall made by hand here: the test's own, the plan names none (the field picks its own). */
const DEPTH = settingNumber('camera_wall_overscan_L');
const R = DEPTH / 2;
/** The places asked: only a count of the test. */
const SAMPLES = 33;

const YARD: Bounds = { x0: 0 - HALF, y0: 0 - HALF, x1: HALF, y1: HALF };
const alongX = (face: number, out: number, xa: number, xb: number): SolidShape => ({ kind: 'capsule', x: (xa + xb) / 2, y: face + out * R, hx: (xb - xa) / 2, hy: 0, r: R });
const alongY = (face: number, out: number, ya: number, yb: number): SolidShape => ({ kind: 'capsule', x: face + out * R, y: (ya + yb) / 2, hx: 0, hy: (yb - ya) / 2, r: R });

/**
 * The Courtyard with ONE gate in the middle of its north wall (y0), as the contract words it: the wall's two
 * pieces end their own radius short of the opening, and the gate's spine runs that far past it on each side.
 */
function yard(): { solids: Solid[]; gate: FieldGate } {
  const lo = 0 - HALF - DEPTH;
  const hi = HALF + DEPTH;
  const edge = WIDTH / 2;
  const solids: Solid[] = [
    { id: 0, class: 'wall', shape: alongX(YARD.y1!, 1, lo, hi) },
    { id: 1, class: 'wall', shape: alongY(YARD.x0!, -1, lo, hi) },
    { id: 2, class: 'wall', shape: alongY(YARD.x1!, 1, lo, hi) },
    { id: 3, class: 'wall', shape: alongX(YARD.y0!, -1, lo, 0 - edge - R) },
    { id: 4, class: 'wall', shape: alongX(YARD.y0!, -1, edge + R, hi) },
    { id: 5, class: 'gate', shape: alongX(YARD.y0!, -1, 0 - edge - R, edge + R), passableBy: GATE_PASSER },
  ];
  return { solids, gate: { id: 'north', solid: 5, x: 0, y: YARD.y0!, along: 'x', width: WIDTH } };
}
const ask = (solids: readonly Solid[], gates: readonly FieldGate[]) => ({ bounds: YARD, gates, near: () => solids, width: WIDTH, body: BODY, samples: SAMPLES });
const swap = (solids: readonly Solid[], id: number, to: Partial<Solid>): Solid[] => solids.map((s) => (s.id === id ? { ...s, ...to } : s));

describe("the gate: the reading of a level's gates (gates.ts)", () => {
  it('a gate made as the contract words it has no fault, and the side it stands in is covered whole', () => {
    const { solids, gate } = yard();
    expect(gateFaults(ask(solids, [gate]))).toEqual([]);
    expect(wallFaults({ bounds: YARD, near: () => solids, step: BODY, span: HALF, mid: { x: 0, y: 0 }, samples: SAMPLES + SAMPLES + SAMPLES })).toEqual([]);
    expect(gateFaults(ask(solids, []))).toEqual([]);
  });

  it('CONTROLS, each a fault that names the gate', () => {
    const { solids, gate } = yard();
    const faults = (s: readonly Solid[], g: readonly FieldGate[]): string => gateFaults(ask(s, g)).join('\n');
    // Its middle off the bound's line; its way named across the wall; its width not the plan's.
    expect(faults(solids, [{ ...gate, y: gate.y + BODY }])).toContain("on no bound's line");
    expect(faults(solids, [{ ...gate, along: 'y' }])).toContain("on no bound's line");
    expect(faults(solids, [{ ...gate, width: WIDTH + BODY }])).toContain("the plan's");
    // Its solid not there; of the wall's class; with no passer named.
    expect(faults(solids, [{ ...gate, solid: solids.length }])).toContain('is not among the solids');
    expect(faults(swap(solids, gate.solid, { class: 'wall' }), [gate])).toContain('of class wall');
    expect(faults(swap(solids, gate.solid, { passableBy: undefined }), [gate])).toContain('does not let the passer through');
    // Two gates of one id and one solid.
    expect(faults(solids, [gate, gate])).toContain('is said twice');
    expect(faults(solids, [gate, gate])).toContain("another gate's too");
    // Its face behind the line; its face short of the opening's width.
    expect(faults(swap(solids, gate.solid, { shape: alongX(YARD.y0! - BODY, -1, 0 - WIDTH, WIDTH) }), [gate])).toContain("off the bound's line");
    expect(faults(swap(solids, gate.solid, { shape: alongX(YARD.y0!, -1, 0 - WIDTH / 2 + BODY, WIDTH / 2) }), [gate])).toContain("off the bound's line");
    // A wall that runs whole through the gate's place, and a wall whose round end reaches into the opening.
    expect(faults(swap(solids, 3, { shape: alongX(YARD.y0!, -1, 0 - HALF - DEPTH, HALF + DEPTH) }), [gate])).toContain('(wall) stands');
    expect(faults(swap(solids, 3, { shape: alongX(YARD.y0!, -1, 0 - HALF - DEPTH, 0 - WIDTH / 2) }), [gate])).toContain('(wall) stands');
  });
});

describe('the gate: the real field, every level of the first land', () => {
  const land = data.level(start.level).land;
  const ids: LevelId[] = data.tables.levels.find((l) => l.number === land)!.levels.map((l) => levelId({ land, level: l.level }));
  const handed: LevelId[] = [];
  const walled: LevelId[] = [];

  it('an Open Field hands no gate on; a level whose field hands gates on has them as the contract words them; no gate is laid unsaid', () => {
    expect(ids.length).toBeGreaterThan(1);
    for (const id of ids) {
      const { state, ctx } = createSim({ ...start, level: id }, BED_SEEDS[0], 'computer', buildModules());
      const field = ctx.modules.field;
      const view = state.meta.start.view;
      const span = view.w + view.w;
      const near = (x: number, y: number, reach: number): readonly Solid[] => field.solidsNear?.(state, ctx, { x, y }, reach) ?? solidsOf(state);
      const gates = gatesNear(state, ctx, state.rider.pos, span);
      const b = state.field.bounds;
      const laid = [...solidsOf(state), ...near(state.rider.pos.x, state.rider.pos.y, span)].filter((s) => s.class === 'gate');
      if (b === undefined) {
        expect([gates.length, laid.length], `${id}, an Open Field`).toEqual([0, 0]);
        continue;
      }
      walled.push(id);
      // Asked again, the same list: the key is pure.
      expect(gatesNear(state, ctx, state.rider.pos, span), id).toEqual(gates);
      if (gates.length === 0) {
        // No gate handed on: a fault of the clause below, which names the level; here, that none is laid unsaid.
        expect(laid.map((s) => s.id), `${id}: a solid of class gate with no gate handed on`).toEqual([]);
        continue;
      }
      handed.push(id);
      expect(gateFaults({ bounds: b, gates, near, width: WIDTH, body: BODY, samples: SAMPLES }), id).toEqual([]);
      // No gate is laid unsaid. A solid is found by its nearest part and a gate by its middle (B's finding of
      // Dec 4, 2026, 2:05 AM MT, on the Bridge: 7 solids of class gate within the span, 5 gates' middles), so
      // the field is asked again as far as a found solid's gate may lie: the span, and a gate's own length
      // with the solid's own radius past each end (B's measure of 2:09 AM MT: its spine ends half the gate's
      // width and its radius from the middle, its round end a radius further). Every solid of class gate
      // found is the solid of a gate named so.
      const named = (s: Solid): boolean => gatesNear(state, ctx, state.rider.pos, span + WIDTH + s.shape.r + s.shape.r).some((g) => g.solid === s.id);
      expect(laid.filter((s) => !named(s)).map((s) => s.id), `${id}: a solid of class gate that no gate names`).toEqual([]);
    }
    console.log(`GATES: handed on by the field on ${handed.length === 0 ? 'no level' : handed.join(' ')} | walled ${walled.join(' ')}`);
  });

  it('the owed list is closed: a walled level that hands no gate on is a fault, and the first land has walled levels', () => {
    // Read after the clause above, which fills the two lists from the real field of each level.
    expect(walled.length).toBeGreaterThan(0);
    expect(walled.filter((id) => !handed.includes(id)), 'walled levels whose field hands no gate on').toEqual([]);
  });
});
