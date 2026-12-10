// The states the marks' dev page of the cut shows (dev/cut.ts; MARKS 22, the lead's ruling of Dec 4, 2026,
// 8:53 AM MT: "MARKS 22's sheet: a ring wall, a map wall, and one row more on the upright phone where the
// Cross Swoop's second lane stands"), built with no picture and no window.
//   - `given`: a state the rules made, handed as it was written (dev/cut-ticks.mjs --dump: a step of a stored
//     ride; tests/world/marks/cross-swoop.test.ts with MARKS_CUT_DUMP: the Skylord's fixture at the Cross
//     Swoop's first tell). `view: 'ring'` lays the window's own view about the ring's middle (a fixture's
//     view is a square of no window); `view: 'own'` leaves the state's view as the ride held it;
//     `view: 'at'` lays the window's own view about a place handed with the state (tests/world/marks/
//     ring-fence-wired.test.ts with MARKS_FENCE_DUMP: the Powder-Badger's fixture, the place on the ring
//     wall's face a keg's mark crosses; a STAND-IN for the game's camera, which holds the rider).
//   - `wall`: a map wall. No stored ride has one (the rides are of the data's first level, an Open Field), so
//     the page lays one: the rules' fixture with the Bridge's legal ground about the start
//     (game-plan/BALANCE-feel.md l.306, "walled top and bottom at clear interior width bridge_width_L"; the
//     scene draws the walls from it, src/scenes/level/kinds.ts, MAP_WALL) and its two parapets as the field
//     lays a wall (src/sim/field/solids.ts, edgeOf: "a capsule that lies past the bound's line with its flat
//     face on it", half of camera_wall_overscan_L its radius), and three marks whose paint passes the south
//     wall's face: the pack's ring, the pack's lane and the land's smallest cone turned to the wall
//     (dev/pack-places.ts). A STAND-IN: the marks are no attack's, laid where the sheet wants them.
//     With `clipped` one mark alone stands at that wall: a disc that carries the walls' clip (the key of the
//     director's Ring, src/sim/director/index.ts), so wide that it reaches past the wall's far side, where
//     the walls' shadow alone (the word's `wedges`) ends the paint.
// It reads no clock and types no number of the game: WALL's shares are the page's own layout.
import { settingNumber } from '../../../data/index';
import { addHazard, makeFixture, viewOf } from '../../../sim/contract/index';
import type { DamageClass, Shape, State } from '../../../sim/contract/index';
import { denseCone, packLane, packRing } from './pack-places';

/** The page's own layout of the map wall's still: where each mark stands across the view, and how far of its own reach before the wall's face. */
const WALL = {
  /** The middles across the view, as shares of its width from its middle: the ring, the lane, the cone. */
  across: [-0.31, 0.02, 0.33],
  /** How far before the face a mark's middle stands, as a share of its own radius (or of its half height, the lane). */
  before: 0.55,
  /** The clipped disc: its radius as a share of the wall's thickness, and how far before the face its middle stands, as a share of that radius. */
  disc: { wide: 1.9, before: 0.25 },
  /** The wall solids' ids: under zero, where no solid of the field has one (the scene's own habit, kinds.ts, MAP_WALL_IDS). */
  ids: [-11, -12],
} as const;

export interface CutAsked {
  lay: 'given' | 'wall';
  /** `given`: the state as it was written. */
  state?: State;
  /** `given`: the view. */
  view?: 'own' | 'ring' | 'at';
  /** `given`, the view `at`: the place the window's own view is laid about. */
  at?: { x: number; y: number };
  /** `wall`: the marks in their tell (half run) or in their strike. */
  marks?: 'tell' | 'live';
  /** `wall`: one disc that carries the walls' clip, in place of the three marks. */
  clipped?: boolean;
}

export interface CutState { state: State; tick: number }

/** The state of a still: `aspect` is the window's width over its height. */
export function cutState(asked: CutAsked, aspect: number): CutState {
  if (asked.lay === 'given') {
    if (!asked.state) throw new Error('A given state is asked with the state');
    // A copy: the page lays the same state more than once.
    const state = structuredClone(asked.state);
    if (asked.view === 'ring') {
      const ring = state.boss?.ring;
      if (!ring) throw new Error('The view about the ring is asked of a state with no ring');
      const size = viewOf(aspect);
      Object.assign(state.view, { x: ring.x, y: ring.y, w: size.w, h: size.h, zoom: 1, base: { ...state.view.base, w: size.w, h: size.h } });
    }
    if (asked.view === 'at') {
      if (!asked.at) throw new Error('The view about a place is asked with the place');
      const size = viewOf(aspect);
      Object.assign(state.view, { x: asked.at.x, y: asked.at.y, w: size.w, h: size.h, zoom: 1, base: { ...state.view.base, w: size.w, h: size.h } });
    }
    return { state, tick: state.clock.tick };
  }
  const { state } = makeFixture({ start: { view: viewOf(aspect) } });
  const tick = settingNumber('sim_step_hz');
  const half = settingNumber('bridge_width_L') / 2;
  const past = settingNumber('camera_wall_overscan_L');
  const r = past / 2;
  const v = state.view;
  state.field.bounds = { x0: null, y0: -half, x1: null, y1: half };
  // The camera's hold at a wall (BALANCE-feel.md l.175: "the outer wall stops at camera_wall_overscan_L inside
  // the screen edge"): the south wall where the view is lower than the Bridge is wide, both where it is not.
  v.x = 0;
  v.y = v.h < 2 * (half + past) ? half + past - v.h / 2 : 0;
  state.rider.pos = { x: v.x, y: Math.min(v.y, 0) };
  state.rider.prev = { ...state.rider.pos };
  const solids = state.field.solids ?? (state.field.solids = []);
  for (const [i, side] of [-1, 1].entries()) {
    solids.push({ id: WALL.ids[i]!, class: 'wall', shape: { kind: 'capsule', x: v.x, y: side * (half + r), hx: v.w, hy: 0, r } });
  }
  const live = asked.marks === 'live';
  const lay = (shape: Shape, cls: DamageClass, attack: string, clip = false): void => {
    addHazard(state, { ownerId: -1, owner: 'enemies', attack, class: cls, phase: live ? 'live' : 'tell', shape, liveAt: live ? 0 : tick * 2, endAt: tick * 4, once: false, own: {}, ...(clip ? { clip: 'walls' as const } : {}) });
  };
  if (asked.clipped) {
    const wide = WALL.disc.wide * past;
    lay({ kind: 'circle', x: v.x, y: half - WALL.disc.before * wide, r: wide }, 'Graze', 'wall disc clipped', true);
    return { state, tick };
  }
  const at = WALL.across.map((share) => v.x + share * v.w);
  const ring = packRing(0, 0);
  lay({ kind: 'ring', ...packRing(at[0]!, half - WALL.before * ring.rOuter) }, 'Heavy', 'wall ring');
  const lane = packLane(0, 0);
  lay({ kind: 'capsule', ...packLane(at[1]!, half - WALL.before * Math.abs(lane.y0)) }, 'Hit', 'wall lane');
  const cone = denseCone(0, 0);
  lay({ kind: 'sector', x: at[2]!, y: half - WALL.before * cone.rOuter, rInner: 0, rOuter: cone.rOuter, dir: Math.PI / 2, halfAngle: cone.halfAngle }, 'Graze', 'wall cone');
  return { state, tick };
}
