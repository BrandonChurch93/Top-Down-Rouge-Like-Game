// The fixture helper for the tests of every module: a state at tick 0, a context and a registry in which the
// module under test is real and every other is a stub.
import { catalogue, levels } from '../../data/index';
import { SimCtx } from './ctx';
import { buildData, levelId } from './data';
import type { SimData } from './data';
import { MODULE_NAMES } from './modules';
import type { Modules } from './modules';
import { capRowOf, makeState, newSaveStart } from './state';
import { stubModules } from './stubs';
import type { CapRowName, RunStart, State, ViewSize } from './types';

/**
 * The logical camera rectangle of a window, in L: every window shows view_area_L2 of ground
 * (game-plan/BALANCE-feel.md, section 1), so the width is the root of the area times the aspect.
 */
export function viewOf(aspect: number, data: SimData = buildData(), hudTopShare = 0): ViewSize {
  const w = Math.sqrt(data.number('view_area_L2') * aspect);
  const h = w / aspect;
  // The camera at a ring (work/CAMERA.md): the top HUD strip is a share of the window's height. PICK
  // (work/CAMERA.md, The contract's lines, "absent is 0"): no share gives no hudTop, so a view made before
  // the camera's lines is the same thing as one made after them.
  return hudTopShare === 0 ? { w, h } : { w, h, hudTop: hudTopShare * h };
}

/**
 * The start of a first Ride on a new save, read from the data: the first level of the first land, the first
 * weapon of the armoury and the first mount of the stable (GAME-PLAN-systems.md l.21: the Greatsword and the
 * horse). The view is a square of view_area_L2: no window of the game, a neutral ground for a test.
 */
export function firstRideStart(data: SimData = buildData()): RunStart {
  const land = levels[0]!;
  const starter = catalogue['Armoury and build IDs']!.order[0]!;
  const mount = catalogue['Stable']!.order[0]!;
  return newSaveStart(levelId({ land: land.number, level: land.levels[0]!.level }), { starter, mount }, viewOf(1, data));
}

export interface FixtureOptions {
  /** Fields of the start laid over firstRideStart(). */
  start?: Partial<RunStart>;
  /** The seed; 1 when not given (any whole number: a fixture's seed is no number of the game). */
  seed?: number;
  /** The cap row; 'computer' when not given (the row the plan's model holds). */
  capRow?: CapRowName;
  /** The real modules of this test; every other is a stub. */
  modules?: Partial<Modules>;
  /** Run every module's init, in the order of MODULE_NAMES. True when not given. */
  init?: boolean;
  data?: SimData;
}

export interface Fixture {
  state: State;
  ctx: SimCtx;
  data: SimData;
  modules: Modules;
}

/** A state at tick 0 with its context. The same call gives the same fixture, every time. */
export function makeFixture(options: FixtureOptions = {}): Fixture {
  const data = options.data ?? buildData();
  const modules: Modules = { ...stubModules(), ...options.modules };
  const start: RunStart = { ...firstRideStart(data), ...options.start };
  const state = makeState(start, options.seed ?? 1, capRowOf(options.capRow ?? 'computer', data), { data });
  const ctx = new SimCtx(state, data, modules);
  if (options.init !== false) for (const name of MODULE_NAMES) modules[name].init(state, ctx);
  return { state, ctx, data, modules };
}
