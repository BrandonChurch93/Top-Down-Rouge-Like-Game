// The gate's rev of the field (the lead's order of Dec 4, 2026, 12:18 AM MT; the contract's words of 12:38 AM
// MT, FieldGate of src/sim/contract/types.ts; game-plan/BALANCE-feel.md l.307, "Authored NPC escape gates
// (LR71)"; ENEMIES-behaviours.md l.488). On a walled map the field cuts the wall at each gate, lays ONE solid
// of class 'gate' in its line, passable by the escaping Plunderer alone, and hands the gates on by
// field.gatesNear. Every expected number is a setting, a number computed from settings, or what the field's
// own bounds give; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import { GATE_PASSER, clipsMark, gatesNear, levelId, solidsOf, stopsGround } from '../../../src/sim/contract/index';
import type { Bounds, FieldGate, Solid, SolidShape } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import * as maps from '../../../src/sim/field/maps';
import { BRIDGE, WALLED_COURTYARD, boundsOf, gatesOf, heldIn, wallsOf } from '../../../src/sim/field/maps';
import { OPEN_FIELD, freePlace, solidsNear } from '../../../src/sim/field/solids';
import { gateFaults } from '../integration/gates';
import { wallFaults } from '../integration/walls';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const HALF = settingNumber('courtyard_size_L') / TWO;
const SPACING = settingNumber('bridge_escape_gate_spacing_L');
const WIDTH = settingNumber('escape_gate_width_L');
const DEPTH = settingNumber('camera_wall_overscan_L');
const R = DEPTH / TWO;
const BODY = settingNumber('rider_body_radius_L');
const GATES = settingNumber('courtyard_escape_gate_count');
/** How many stretches of a parapet a test looks at each way. */
const OUT = TWO + TWO;
/** The places the bed's readings ask: only a count of the test. */
const SAMPLES = (TWO + TWO) * (TWO + TWO) * TWO + 1;

const SHAPE_OF: ReadonlyMap<number, string> = ((): Map<number, string> => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return new Map(table.rows.map((row) => [Number(row[table.header.indexOf('Level')]), row[table.header.indexOf('Map shape')] as string]));
})();
const levelsOf = (shape: string): number[] => [...SHAPE_OF].filter(([, s]) => s === shape).map(([l]) => l);
const fixture = (level: number, land = 1, seed?: number): FieldFixture => fieldFixture({ level: levelId({ land, level }) }, {}, seed);
const court = (): FieldFixture => fixture(levelsOf(WALLED_COURTYARD)[0]!);
const bridge = (): FieldFixture => fixture(levelsOf(BRIDGE)[0]!);
const open = (): FieldFixture => fixture(levelsOf(OPEN_FIELD)[0]!);

/** A reach from the yard's middle that holds every gate of it. */
const YARD = HALF + HALF;
const START = { x: 0, y: 0 };
const near = (f: FieldFixture, pos = START, reach = YARD): readonly FieldGate[] => field.gatesNear!(f.state, f.ctx, pos, reach);
const far = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

type Capsule = Extract<SolidShape, { kind: 'capsule' }>;
const capsule = (s: Solid): Capsule => {
  if (s.shape.kind !== 'capsule') throw new Error(`the solid ${s.id} is no capsule`);
  return s.shape;
};
/** The two ends of a capsule's spine along its own line, the lesser first. */
function span(s: Solid): [number, number] {
  const c = capsule(s);
  const along = c.hx === 0 ? c.y : c.x;
  const half = Math.abs(c.hx === 0 ? c.hy : c.hx);
  return [along - half, along + half];
}
/** A gate's own solid, by solidsNear at its middle: the one whose id the gate names. */
function solidOf(f: FieldFixture, g: FieldGate): Solid {
  const found = solidsNear(f.state, f.ctx, { x: g.x, y: g.y }, BODY).filter((s) => s.id === g.solid);
  expect(found.length, `gate ${g.id}: its solid ${g.solid} at its middle`).toBe(1);
  return found[0]!;
}
/** The bound a gate stands in, by its way and its place. */
function boundOf(b: Bounds, g: FieldGate): number {
  if (g.along === 'x') return (Math.abs(g.y - b.y0!) <= Math.abs(g.y - b.y1!) ? b.y0 : b.y1)!;
  return (Math.abs(g.x - b.x0!) <= Math.abs(g.x - b.x1!) ? b.x0 : b.x1)!;
}
/** The walls of the side a gate stands in, near it: by their spine's way and their place past the bound. */
function wallsBeside(f: FieldFixture, g: FieldGate): Solid[] {
  const own = capsule(solidOf(f, g));
  return solidsNear(f.state, f.ctx, { x: g.x, y: g.y }, WIDTH + DEPTH)
    .filter((s) => s.class === 'wall' && (g.along === 'x' ? capsule(s).hy === 0 && capsule(s).y === own.y : capsule(s).hx === 0 && capsule(s).x === own.x));
}
/** What the bed's reading of the gates asks, on the real field. */
const bedAsk = (f: FieldFixture, gates: readonly FieldGate[]) => ({
  bounds: f.state.field.bounds!, gates, width: WIDTH, body: BODY, samples: SAMPLES,
  near: (x: number, y: number, reach: number): readonly Solid[] => solidsNear(f.state, f.ctx, { x, y }, reach),
});

describe('the gates the field hands on (field.gatesNear)', () => {
  it('an Open Field hands none on, near the start or far, and lays no solid of class gate', () => {
    const f = open();
    for (const at of [START, { x: HALF, y: -HALF }, { x: -SPACING * OUT, y: SPACING }]) {
      expect(near(f, at, SPACING * OUT)).toEqual([]);
      expect(solidsNear(f.state, f.ctx, at, SPACING).filter((s) => s.class === 'gate')).toEqual([]);
    }
    expect(solidsOf(f.state).filter((s) => s.class === 'gate')).toEqual([]);
  });

  it('the Courtyard: the plan\'s count of gates, in the plan\'s order and by the plan\'s IDs, each of the plan\'s width', () => {
    const f = court();
    const gates = near(f);
    expect(gates.length).toBe(GATES);
    expect(gates.map((g) => g.id)).toEqual(gatesOf(f.state, f.ctx).map((g) => g.id));
    for (const g of gates) expect(g.width).toBe(WIDTH);
  });

  it('the Courtyard: each gate\'s middle lies exactly on the line of the bound it stands in, at the plan\'s place, and `along` is that wall\'s way', () => {
    const f = court();
    const b = boundsOf(f.state, f.ctx)!;
    const plan = gatesOf(f.state, f.ctx);
    const gates = near(f);
    expect(gates.length).toBe(plan.length);
    gates.forEach((g, i) => {
      expect({ x: g.x, y: g.y, along: g.along }).toEqual({ x: plan[i]!.x, y: plan[i]!.y, along: plan[i]!.along });
      if (g.along === 'x') expect([b.y0, b.y1]).toContain(g.y);
      else expect([b.x0, b.x1]).toContain(g.x);
    });
    // One on each of the four sides.
    expect(new Set(gates.map((g) => `${g.along} ${boundOf(b as Bounds, g)}`)).size).toBe(gates.length);
  });

  it('the Bridge: the gates of both parapets about a place, the north wall\'s before the south wall\'s at one place along it, each on its bound\'s line along x', () => {
    const f = bridge();
    const b = boundsOf(f.state, f.ctx)!;
    const reach = SPACING * OUT;
    const gates = near(f, START, reach);
    const plan = gatesOf(f.state, f.ctx, -reach, reach).filter((g) => far(g, START) <= reach);
    expect(gates.length).toBeGreaterThanOrEqual(OUT);
    expect(gates.map((g) => ({ id: g.id, x: g.x, y: g.y, along: g.along, width: g.width }))).toEqual(plan.map((g) => ({ id: g.id, x: g.x, y: g.y, along: g.along, width: WIDTH })));
    for (const g of gates) {
      expect(g.along).toBe('x');
      expect([b.y0, b.y1]).toContain(g.y);
    }
    expect(new Set(gates.map((g) => g.y)).size).toBe(TWO);
  });

  it('only the gates whose middle lies within the reach of the place, in the same order as the whole list', () => {
    for (const f of [court(), bridge()]) {
      const all = near(f, START, SPACING * OUT);
      expect(all.length).toBeGreaterThan(1);
      // The gates of a reach so wide that it holds every gate asked for below, from each of the places.
      const whole = near(f, START, SPACING * OUT * (TWO + TWO));
      for (const at of [START, { x: all[0]!.x, y: all[0]!.y }, { x: all[1]!.x + BODY, y: all[1]!.y - BODY }]) {
        for (const g of all) {
          const way = far(g, at);
          expect(far(at, START) + way).toBeLessThan(SPACING * OUT * (TWO + TWO));
          // The reach that just holds this gate, and the reach that just does not.
          const held = near(f, at, way);
          expect(held).toEqual(whole.filter((o) => far(o, at) <= way));
          expect(held).toContainEqual(g);
          if (way > 0) expect(near(f, at, way - BODY / TWO).map((o) => o.id)).not.toContain(g.id);
        }
      }
    }
  });

  it('the key is pure: asked again it gives the same list, the state is as it was and no random number is drawn', () => {
    for (const f of [court(), bridge(), open()]) {
      f.ctx.syncStreams();
      const before = JSON.stringify(f.state);
      const first = near(f, START, SPACING * OUT);
      expect(near(f, START, SPACING * OUT)).toEqual(first);
      f.ctx.syncStreams();
      expect(JSON.stringify(f.state)).toBe(before);
    }
  });

  it('the contract\'s reader (gatesNear of ground.ts) gives the field\'s list', () => {
    for (const f of [court(), bridge(), open()]) {
      expect(gatesNear(f.state, f.ctx, START, SPACING * OUT)).toEqual(near(f, START, SPACING * OUT));
    }
  });
});

describe('a gate\'s one solid', () => {
  it('is of class gate and names the escaping Plunderer as its one passer: it stops every other ground body, and lets him through', () => {
    for (const f of [court(), bridge()]) {
      for (const g of near(f, START, SPACING * OUT)) {
        const s = solidOf(f, g);
        expect(s.class).toBe('gate');
        expect(s.passableBy).toBe(GATE_PASSER);
        expect(stopsGround(s)).toBe(true);
        expect(stopsGround(s, GATE_PASSER)).toBe(false);
        expect(clipsMark(s)).toBe(true);
      }
    }
  });

  it('is a capsule as deep as the wall, its flat inner face on the bound\'s line, its spine the wall\'s radius past the opening on each side', () => {
    for (const f of [court(), bridge()]) {
      const b = f.state.field.bounds!;
      for (const g of near(f, START, SPACING * OUT)) {
        const c = capsule(solidOf(f, g));
        expect(c.r * TWO).toBe(DEPTH);
        const face = boundOf(b, g);
        const mid = g.along === 'x' ? g.x : g.y;
        // The spine lies its radius behind the line, and runs along the wall.
        expect(Math.abs((g.along === 'x' ? c.y : c.x) - face)).toBe(c.r);
        expect(Math.abs(g.along === 'x' ? c.y : c.x)).toBeGreaterThan(Math.abs(face));
        expect(g.along === 'x' ? c.hy : c.hx).toBe(0);
        expect(span(solidOf(f, g))).toEqual([mid - WIDTH / TWO - c.r, mid + WIDTH / TWO + c.r]);
      }
    }
  });

  it('has the id the gate names, its own among every solid of the level, and the same wherever and whenever it is asked', () => {
    for (const f of [court(), bridge()]) {
      const gates = near(f, START, SPACING * OUT);
      const all = solidsNear(f.state, f.ctx, START, SPACING * OUT + DEPTH);
      expect(new Set(all.map((s) => s.id)).size).toBe(all.length);
      expect(new Set(gates.map((g) => g.solid)).size).toBe(gates.length);
      // A gate is handed on by its middle and its solid is found by its nearest part: every gate near has
      // its solid among the solids near, and every solid of class gate there is a gate's of a reach that
      // holds its whole spine.
      const laid = all.filter((s) => s.class === 'gate').map((s) => s.id);
      for (const g of gates) expect(laid).toContain(g.solid);
      const wider = near(f, START, SPACING * OUT + DEPTH + WIDTH + DEPTH).map((g) => g.solid);
      for (const id of laid) expect(wider).toContain(id);
      for (const g of gates) {
        expect(Number.isInteger(g.solid) && g.solid >= 0).toBe(true);
        // Asked from the gate's own place on a later tick, with the view moved there: the same gate, the same solid.
        f.state.clock.tick += 1;
        f.state.view.x = g.x;
        f.state.view.y = g.y;
        field.solidsWindow(f.state, f.ctx);
        expect(near(f, { x: g.x, y: g.y }, 0)).toEqual([g]);
        expect(solidsOf(f.state).filter((s) => s.class === 'gate' && s.id === g.solid)).toEqual([solidOf(f, g)]);
      }
    }
  });

  it('the gate is the map\'s and the list is the window\'s: far along the Bridge a gate is handed on though its solid is not in the list, and solidsNear gives it', () => {
    const f = bridge();
    const away = { x: SPACING * OUT * OUT, y: 0 };
    const gates = near(f, away, SPACING);
    expect(gates.length).toBeGreaterThan(0);
    const listed = new Set(solidsOf(f.state).map((s) => s.id));
    for (const g of gates) {
      expect(listed.has(g.solid)).toBe(false);
      expect(solidOf(f, g).class).toBe('gate');
    }
  });
});

describe('the wall is cut at each gate', () => {
  it('the wall\'s two pieces beside a gate end their own radius short of the opening, where the gate\'s spine begins', () => {
    for (const f of [court(), bridge()]) {
      for (const g of near(f, START, SPACING * (OUT - 1))) {
        const mid = g.along === 'x' ? g.x : g.y;
        const [a, b] = span(solidOf(f, g));
        const beside = wallsBeside(f, g).map(span).sort((x, y) => x[0] - y[0]);
        expect(beside.length).toBe(TWO);
        expect(beside[0]![1]).toBe(a);
        expect(beside[1]![0]).toBe(b);
        expect(a).toBe(mid - WIDTH / TWO - R);
        expect(b).toBe(mid + WIDTH / TWO + R);
      }
    }
  });

  it('the bed\'s reading of the gates finds no fault on the real field: the face whole across the width, the opening clear through the depth', () => {
    for (const f of [court(), bridge()]) {
      const gates = near(f, START, SPACING * OUT);
      expect(gates.length).toBeGreaterThan(0);
      expect(gateFaults(bedAsk(f, gates))).toEqual([]);
    }
  });

  it('CONTROL of the bed\'s reading on the real field: a gate named with a wall\'s solid, and a gate off its line, are faults', () => {
    const f = court();
    const gates = near(f);
    const wall = wallsBeside(f, gates[0]!)[0]!;
    expect(gateFaults(bedAsk(f, [{ ...gates[0]!, solid: wall.id }])).join('\n')).toContain('of class wall');
    expect(gateFaults(bedAsk(f, [{ ...gates[0]!, x: gates[0]!.x + BODY, y: gates[0]!.y + BODY }])).join('\n')).toContain("on no bound's line");
  });

  it('every side stays covered whole for everybody else: the bed\'s reading of the walls finds no fault with the gates laid', () => {
    for (const f of [court(), bridge()]) {
      const view = f.state.view;
      const faults = wallFaults({
        bounds: f.state.field.bounds!, step: BODY, span: view.w + view.w, mid: START, samples: SAMPLES + SAMPLES + SAMPLES,
        near: (x, y, reach) => solidsNear(f.state, f.ctx, { x, y }, reach),
      });
      expect(faults).toEqual([]);
    }
  });
});

describe('the field\'s own readers leave a gate to the bounds, as a wall', () => {
  it('freePlace lets a thing lie against a gate\'s face, and brings a place past it back to the face, as heldIn gives it', () => {
    for (const f of [court(), bridge()]) {
      const ground = wallsOf(f.state, f.ctx);
      // The gate of the y1 side nearest the start: a thing at its middle, against its face.
      const g = near(f, START, SPACING * OUT).filter((o) => o.along === 'x' && o.y > 0).sort((a, b) => far(a, START) - far(b, START))[0]!;
      for (const r of [0, BODY]) {
        const at = { x: g.x, y: g.y - r };
        expect(freePlace(f.state, f.ctx, at, r)).toEqual(at);
        const past = { x: g.x, y: g.y + DEPTH };
        const held = heldIn(ground, past.x, past.y, r);
        expect(freePlace(f.state, f.ctx, past, r)).toEqual({ x: held.x, y: held.y });
      }
    }
  });
});

describe('no nearest gate of the maps (OWED O2268; the contract, src/sim/contract/modules.ts, gatesNear: "a reader asks through gatesNear of ground.ts and never by the module\'s own files")', () => {
  it('the maps keep no nearest gate that no step of the loop asks; the field hands its gates on by field.gatesNear, and its own call `gates` reads the same list', () => {
    // The maps carried a `nearestGate` that no file under src called (the sweep of Dec 9, 2026; the lead's
    // mail of 6:02 AM MT: "keep or take out"): taken out. The Plunderer picks its gate itself from what
    // gatesNear hands it (src/sim/enemies/plunderer.ts). The field's own call `gates` is KEPT: another
    // owner's test names it beside `walls` as the field's own door that its tests read
    // (tests/sim/integration/stub-beside-real.test.ts, the field's list of doors the stub does not hold).
    expect('nearestGate' in maps).toBe(false);
    expect(typeof field.gatesNear).toBe('function');
    // What both read stands: the plan's gates, by the maps' own list.
    const f = court();
    expect(field.gates(f.state, f.ctx)).toEqual(maps.gatesOf(f.state, f.ctx));
    expect(field.gates(f.state, f.ctx).length).toBeGreaterThan(0);
  });
});
