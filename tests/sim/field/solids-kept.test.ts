// R125 (the lead's row of Dec 4, 2026, 5:38 PM MT): "THE SOLIDS OF A MAP ARE BUILT ONCE A LEVEL AND KEPT. The
// map's walls and a Courtyard's pillars are built when the level's field is made and read from then on;
// solidsNear and every other reader take the kept list, never a fresh build. A PURE SPEED-UP: no result may
// move." Its tests, as the row names them:
//  (1) "the builders of the walls and of the pillars are called once a level and not again over a ride (a
//      counter)": src/sim/field/solids.ts, BUILDS;
//  (2) "on every level of land 1, the kept reading and a fresh build answer the same for the same asks
//      (freePlace and solidsNear over a grid of places and radii)": the fresh build is the same level asked
//      after forgetSolids, before every ask;
//  (3) "the stored rides stand equal step for step (the replay proofs as they are)": no test here; the
//      stored rides' own proofs hold it, unchanged;
//  (4) "If a solid can change inside a level (a lord's ring clearing props, a prop broken, a gate barred), say
//      which and keep them right": no wall, gate or pillar changes inside a level; a ring's clearing and a
//      live barrier are laid on the kept list at each ask, as they were laid on a fresh build; the kept list
//      is made anew where the level or the data it was built from is another, and there alone.
// No number of the game is typed: every length is a setting's.
import { describe, expect, it, vi } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import { SimCtx, buildModules, createSim, levelId, solidCircle, ticksOf } from '../../../src/sim/index';
import type { Ctx, InputBody, Modules, RunStart, SimData, Solid, State, Vec } from '../../../src/sim/index';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { BRIDGE, OPEN_FIELD, WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { BUILDS, cellSide, forgetSolids, mapShape } from '../../../src/sim/field/solids';
import { BED_SEEDS, start } from '../integration/bed';
import { RIDE_LIMIT_MS } from '../rider/ride-limit';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';

// The file rides the real loop: its time limit is its own named number (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const TWO = 1 + 1;
const HALF = settingNumber('courtyard_size_L') / TWO;
const DEPTH = settingNumber('camera_wall_overscan_L');
const BODY = settingNumber('rider_body_radius_L');
const PILLARS = settingNumber('courtyard_pillar_count');
const CLEAR = settingNumber('way_out_clear_L');
/** The land the row names. */
const LAND = 1;

/** The plan's levels and their map shapes (GAME-PLAN-systems.md, How the ten levels differ). */
const SHAPE_OF: ReadonlyMap<number, string> = ((): Map<number, string> => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return new Map(table.rows.map((row) => [Number(row[table.header.indexOf('Level')]), row[table.header.indexOf('Map shape')] as string]));
})();
const LEVELS = [...SHAPE_OF.keys()];
const levelsOf = (shape: string): number[] => LEVELS.filter((l) => SHAPE_OF.get(l) === shape);
const COURTS = levelsOf(WALLED_COURTYARD);
const fixture = (level: number, seed: number = BED_SEEDS[0]): FieldFixture => fieldFixture({ level: levelId({ land: LAND, level }) }, {}, seed);

/** How many times the builders ran while `run` ran. */
function built(run: () => void): { pillars: number; walls: number } {
  const before = { ...BUILDS };
  run();
  return { pillars: BUILDS.pillars - before.pillars, walls: BUILDS.walls - before.walls };
}
const ONCE = { pillars: 1, walls: 1 };
const NEVER = { pillars: 0, walls: 0 };

// ---------------------------------------------------------------------------------------------------
// The asks: a grid of places over the yard and past its walls, and radii from a mark's to a lord's

/** The places of a row of the grid each way from the start: twice the pillars' count. */
const EACH_WAY = PILLARS + PILLARS;
/** The grid reaches past the walls' far side by the wall's depth. */
const SPAN = HALF + DEPTH + DEPTH;
const PLACES: Vec[] = ((): Vec[] => {
  const out: Vec[] = [];
  for (let j = -EACH_WAY; j <= EACH_WAY; j++) {
    for (let i = -EACH_WAY; i <= EACH_WAY; i++) {
      // Off the lines of the yard's own symmetry by the knight's radius, so no place is a wall's or a pillar's middle alone.
      out.push({ x: (i * SPAN) / EACH_WAY + BODY, y: (j * SPAN) / EACH_WAY - BODY / TWO });
    }
  }
  return out;
})();
/** The radii of the things placed: a mark's (none), the knight's, an elite's, a giant's, a lord's. */
const RADII = [0, BODY, settingNumber('enemy_elite_body_radius_L'), settingNumber('enemy_giant_body_radius_L'), settingNumber('enemy_lord_body_radius_L')];
/** The reaches of who asks what is near: a touch, the knight's way, a cell's side, a view's width. */
const reaches = (ctx: Ctx): number[] => [0, BODY, CLEAR, cellSide(ctx), start.view.w];

interface Answers { near: Solid[][]; free: Vec[]; along: Vec[]; window: Solid[][] }
/** Every answer of the field to the asks, in order; `before` runs before each ask. */
function answers(f: FieldFixture, before: (state: State) => void = () => {}): Answers {
  const out: Answers = { near: [], free: [], along: [], window: [] };
  for (const pos of PLACES) {
    for (const reach of reaches(f.ctx)) {
      before(f.state);
      out.near.push(field.solidsNear(f.state, f.ctx, pos, reach));
    }
    for (const radius of RADII) {
      before(f.state);
      out.free.push(field.freePlace(f.state, f.ctx, pos, radius));
      before(f.state);
      out.along.push(field.freePlaceAlong(f.state, f.ctx, pos, radius, 0, -1));
    }
  }
  // The list near the view (state.field.solids), with the view at one place in every EACH_WAY + 1 of the grid.
  for (const pos of PLACES.filter((_p, n) => n % (EACH_WAY + 1) === 0)) {
    f.state.view.x = pos.x;
    f.state.view.y = pos.y;
    before(f.state);
    field.solidsWindow(f.state, f.ctx);
    out.window.push(structuredClone(f.state.field.solids ?? []));
  }
  return out;
}
const classesOf = (a: Answers): Set<string> => new Set(a.near.flat().map((s) => s.class));

// ---------------------------------------------------------------------------------------------------
// (1) Built once a level

/** The seconds a knight needs from the start to a wall of the yard, from the settings. */
const TO_WALL_S = HALF / settingNumber('knight_ride_speed_L_s') + settingNumber('rider_accel_s');
/** A ride to the top wall and as long again by it. */
const RIDE = ticksOf(TO_WALL_S) * TWO;

/** The real modules, with every ask of the field's three readers counted. */
function counted(): { modules: Modules; asks: { n: number } } {
  const modules = buildModules();
  const asks = { n: 0 };
  const real = modules.field;
  modules.field = {
    ...real,
    solidsNear: (state, ctx, pos, reach) => { asks.n += 1; return real.solidsNear!(state, ctx, pos, reach); },
    freePlace: (state, ctx, pos, radius) => { asks.n += 1; return real.freePlace!(state, ctx, pos, radius); },
    solidsWindow: (state, ctx) => { asks.n += 1; real.solidsWindow!(state, ctx); },
  };
  return { modules, asks };
}
/** What a rider answers to a prompt that stands open, so that the world goes on: the first card, the first choice. */
function answer(state: State): InputBody[] {
  const o = state.run.overlay;
  if (o === null || state.run.gateTick < o.inputFrom) return [];
  if (o.kind === 'hand') return o.banishAsk !== null ? [{ type: 'cancel' }] : o.cards.length === 0 ? [{ type: 'skip' }] : [{ type: 'pick', position: 0 }];
  if (o.kind === 'chest') return o.stage === 'choice' ? [{ type: 'prompt', prompt: 'chestChoice', choice: o.choices[0] ?? null }] : [{ type: 'prompt', prompt: 'chestCollect' }];
  return [{ type: 'prompt', prompt: 'revive', rise: true }];
}
/** A ride of a level on the real loop, steered straight up from its first step: its steps, its world ticks and where he ended. */
function ride(level: number, seed: number, modules: Modules): { steps: number; ticks: number; y: number } {
  const sim = createSim({ ...start, level: levelId({ land: LAND, level }), keptAlive: true } as RunStart, seed, 'computer', modules);
  const up: InputBody[] = [{ type: 'steer', x: 0, y: -STEER_GRID }];
  let steps = 0;
  while (sim.state.run.end === null && steps < RIDE) {
    sim.step(steps === 0 ? up : answer(sim.state));
    steps += 1;
  }
  return { steps, ticks: sim.state.clock.tick, y: sim.state.rider.pos.y };
}

describe('R125 (1): the builders of a yard\'s walls and pillars are called once a level', () => {
  it('the land has a Walled Courtyard level, a Bridge level and an Open Field level', () => {
    expect(COURTS.length).toBeGreaterThan(0);
    expect(levelsOf(BRIDGE).length).toBeGreaterThan(0);
    expect(levelsOf(OPEN_FIELD).length).toBeGreaterThan(0);
  });

  for (const level of COURTS) {
    it(`level ${level}: built when the level's field is made, and not again over a ride on the real loop to the top wall and along it`, () => {
      const { modules, asks } = counted();
      // When the field is made: the start of the run, before any step.
      expect(built(() => { createSim({ ...start, level: levelId({ land: LAND, level }) } as RunStart, BED_SEEDS[0], 'computer', buildModules()); })).toEqual(ONCE);
      let rode = { steps: 0, ticks: 0, y: 0 };
      const over = built(() => { rode = ride(level, BED_SEEDS[0], modules); });
      // The world went on past his way to the wall, and he stands at the top wall (the state's -y), his edge on its face.
      expect(rode.ticks).toBeGreaterThan(ticksOf(TO_WALL_S));
      expect(rode.y).toBe(BODY - HALF);
      // The ride asked the field for its solids more often than it has steps: the count is no empty one.
      expect(asks.n).toBeGreaterThan(rode.steps);
      expect(over).toEqual(ONCE);
    });
  }

  it('each level builds its own once: a second level of the same shape, and the same level a second time', () => {
    for (const level of [...COURTS, ...COURTS]) {
      const f = { made: null as FieldFixture | null };
      expect(built(() => { f.made = fixture(level); }), `level ${level}, made`).toEqual(ONCE);
      expect(built(() => { answers(f.made!); }), `level ${level}, asked`).toEqual(NEVER);
    }
  });

  it('a level with no yard builds none: the builders are the yard\'s', () => {
    for (const level of [...levelsOf(BRIDGE), ...levelsOf(OPEN_FIELD)]) {
      expect(built(() => { answers(fixture(level)); }), `level ${level}`).toEqual(NEVER);
    }
  });
});

// ---------------------------------------------------------------------------------------------------
// (2) The kept reading and a fresh build answer the same

describe('R125 (2): on every level of the land the kept reading and a fresh build answer the same', () => {
  for (const level of LEVELS) {
    it(`level ${level} (${SHAPE_OF.get(level)}): solidsNear, freePlace, freePlaceAlong and the list near the view, over the grid`, () => {
      for (const seed of BED_SEEDS) {
        const kept = answers(fixture(level, seed));
        const fresh = answers(fixture(level, seed), forgetSolids);
        expect(kept.free).toEqual(fresh.free);
        expect(kept.along).toEqual(fresh.along);
        // The same bytes, key for key and in the same order: what a hash of the state reads.
        expect(JSON.stringify(kept.near) === JSON.stringify(fresh.near), `seed ${seed}: solidsNear`).toBe(true);
        expect(JSON.stringify(kept.window) === JSON.stringify(fresh.window), `seed ${seed}: the list near the view`).toBe(true);
        expect(kept.near.length).toBe(PLACES.length * reaches(fixture(level, seed).ctx).length);
      }
    });
  }

  it('the asks are no empty ones: on a yard they meet walls, gates and pillars, and move a thing off them', () => {
    const f = fixture(COURTS[0]!);
    const a = answers(f);
    expect(mapShape(f.state)).toBe(WALLED_COURTYARD);
    expect([...classesOf(a)].sort()).toEqual(['gate', 'pillar', 'wall']);
    expect(a.free.some((to, n) => to.x !== PLACES[Math.floor(n / RADII.length)]!.x || to.y !== PLACES[Math.floor(n / RADII.length)]!.y)).toBe(true);
    expect(a.window.every((list) => list.length > 0)).toBe(true);
  });

  it('the kept lists are handed out as a build laid them: the pillars and then the walls and gates, each in id order, on every yard', () => {
    for (const level of COURTS) {
      const f = fixture(level);
      const whole = field.solidsNear(f.state, f.ctx, { x: 0, y: 0 }, SPAN + SPAN);
      const pillars = whole.filter((s) => s.class === 'pillar');
      const edges = whole.filter((s) => s.class !== 'pillar');
      expect(whole, `level ${level}`).toEqual([...pillars, ...edges]);
      expect(pillars.map((s) => s.id)).toEqual(Array.from({ length: PILLARS }, (_v, n) => n));
      expect(edges.map((s) => s.id)).toEqual(edges.map((s) => s.id).sort((p, q) => p - q));
      expect(new Set(whole.map((s) => s.id)).size).toBe(whole.length);
      // The list near the view is in the same order as far as it reaches.
      f.state.view.x = 0;
      f.state.view.y = BODY - HALF;
      field.solidsWindow(f.state, f.ctx);
      const ids = whole.map((s) => s.id);
      const seen = (f.state.field.solids ?? []).map((s) => ids.indexOf(s.id));
      expect(seen.length).toBeGreaterThan(0);
      expect(seen).toEqual([...seen].sort((p, q) => p - q));
      expect(seen).not.toContain(-1);
    }
  });

  it('a fresh build is a fresh build: after forgetSolids the builders run again, once, at the next ask', () => {
    const f = fixture(COURTS[0]!);
    expect(built(() => { field.solidsNear(f.state, f.ctx, PLACES[0]!, HALF); field.solidsNear(f.state, f.ctx, PLACES[0]!, HALF); })).toEqual(NEVER);
    forgetSolids(f.state);
    expect(built(() => { field.solidsNear(f.state, f.ctx, PLACES[0]!, HALF); field.solidsNear(f.state, f.ctx, PLACES[0]!, HALF); })).toEqual(ONCE);
  });

  it('what a reader is handed is its own: writing on it moves nothing that is kept', () => {
    const f = fixture(COURTS[0]!);
    const whole = (): Solid[] => field.solidsNear(f.state, f.ctx, { x: 0, y: 0 }, SPAN + SPAN);
    const first = structuredClone(whole());
    for (const s of whole()) {
      s.shape.x += HALF;
      s.shape.r += HALF;
      s.clearedAt = f.state.clock.tick;
      s.class = 'small';
    }
    field.solidsWindow(f.state, f.ctx);
    for (const s of f.state.field.solids ?? []) s.shape.y -= HALF;
    expect(whole()).toEqual(first);
    forgetSolids(f.state);
    expect(whole()).toEqual(first);
  });
});

// ---------------------------------------------------------------------------------------------------
// (4) What changes inside a level, and what does not

describe('R125 (4): the kept list inside a level', () => {
  it('a lord\'s ring clears no wall, gate or pillar of a yard: nothing is built anew and the answers stand', () => {
    const f = fixture(COURTS[0]!);
    const before = answers(f);
    const over = built(() => {
      expect(field.clearSolids(f.state, f.ctx, 0, 0, SPAN + SPAN)).toEqual([]);
    });
    expect(over).toEqual(NEVER);
    expect(built(() => { expect(answers(f)).toEqual(before); })).toEqual(NEVER);
  });

  it('a ring\'s clearing on a level whose solids are made from the place is laid on at once, as before', () => {
    for (const level of [levelsOf(OPEN_FIELD)[0]!, levelsOf(BRIDGE)[0]!]) {
      const f = fixture(level);
      const reach = cellSide(f.ctx) * TWO;
      const props = field.solidsNear(f.state, f.ctx, { x: 0, y: 0 }, reach).filter((s) => s.class !== 'wall' && s.class !== 'gate');
      expect(props.length, `level ${level}`).toBeGreaterThan(0);
      const one = props[0]!;
      const cleared = field.clearSolids(f.state, f.ctx, one.shape.x, one.shape.y, one.shape.r);
      expect(cleared.map((s) => s.id)).toContain(one.id);
      expect(field.solidsNear(f.state, f.ctx, { x: 0, y: 0 }, reach).map((s) => s.id)).not.toContain(one.id);
      expect((f.state.field.solids ?? []).find((s) => s.id === one.id)?.clearedAt).toBe(f.state.clock.tick);
    }
  });

  it('a barrier raised and lowered inside a level is given and gone at once, with nothing built anew', () => {
    const f = fixture(COURTS[0]!);
    const at = PLACES[0]!;
    const near = (): number[] => field.solidsNear(f.state, f.ctx, at, BODY).map((s) => s.id);
    const before = near();
    const over = built(() => {
      const id = field.raise(f.state, f.ctx, { shape: solidCircle(at.x, at.y, BODY), until: f.state.clock.tick + ticksOf(TO_WALL_S), owner: 'boss' });
      expect(near()).toEqual([...before, id]);
      expect(field.lower(f.state, f.ctx, id)).toBe(true);
      expect(near()).toEqual(before);
    });
    expect(over).toEqual(NEVER);
  });

  it('made anew where the data it was built from is another, and there alone: the answers are that data\'s own', () => {
    const f = fixture(COURTS[0]!);
    // A data whose walls are twice as deep; every other number is the made data's.
    const deep: SimData = { ...f.ctx.data, number: (name) => f.ctx.data.number(name) * ((name as string) === 'camera_wall_overscan_L' ? TWO : 1) };
    const other: Ctx = new SimCtx(f.state, deep, f.modules);
    const whole = (ctx: Ctx): Solid[] => field.solidsNear(f.state, ctx, { x: 0, y: 0 }, SPAN + SPAN);
    const made = structuredClone(whole(f.ctx));
    let deeper: Solid[] = [];
    expect(built(() => { deeper = whole(other); whole(other); })).toEqual(ONCE);
    expect(deeper).not.toEqual(made);
    const wallOf = (list: Solid[]): Solid => list.find((s) => s.class === 'wall')!;
    expect(wallOf(deeper).shape.r).toBe(wallOf(made).shape.r * TWO);
    // The same data on a level made fresh answers the same.
    const g = fixture(COURTS[0]!);
    forgetSolids(g.state);
    expect(deeper).toEqual(field.solidsNear(g.state, new SimCtx(g.state, deep, g.modules), { x: 0, y: 0 }, SPAN + SPAN));
    // Back on the made data: built once more, and the first answers again.
    expect(built(() => { expect(whole(f.ctx)).toEqual(made); whole(f.ctx); })).toEqual(ONCE);
  });
});
