// The lead's ruling of Dec 4, 2026, 1:09 PM MT, on BUILD-57 point 9 (a) for a wall (R99 stands: a map's walls
// and gates are listed after the floor's paint, so a danger mark lies under them): "NO PART OF A MARK THAT
// LIES ON GROUND A BODY CAN STAND ON IS UNDER A WALL'S OR A GATE'S PICTURE, on any side, in any of the four
// windows; the lower wall and the Bridge's lower rail are the place to look ... A keeper of yours on the
// items' bounds". This is the keeper on the ITEMS: the body of every wall's and gate's item the scene lists
// (its spine and its size) lies wholly off the legal ground, so no part of a mark as painted that lies on
// the legal ground is under one. What a painter's picture covers beyond its item's body is the floors'
// measure (src/world/floors/), not this file's. Every place is read from the state's view and the data; no
// number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, solidCapsule } from '../../../src/sim/contract/index';
import type { Bounds, Solid, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { inPaintedMark, markOutsetL } from '../../../src/scenes/level/in-mark';
import { MAP_GATE, MAP_WALL } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { isWallFoot } from '../../../src/scenes/level/wall-foot';
import { SceneModel } from '../../../src/scenes/level/model';
import showcase from '../../../config/showcase.json';
import { aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The four judged windows of config/showcase.json, by their keys. */
const JUDGED = Object.entries(showcase.windows as Record<string, unknown>)
  .filter((e) => typeof e[1] === 'object' && e[1] !== null && 'width' in e[1])
  .map((e) => e[0]);
/** How deep a wall and a gate are as the field lays them (src/sim/field/solids.ts, WALL_DEPTH). */
const DEPTH = settingNumber('camera_wall_overscan_L');
/** The opening of an escape gate along its wall (game-plan/BALANCE-feel.md l.307). */
const GATE_WIDTH = settingNumber('escape_gate_width_L');
/** How many places a mark is asked at across its painted reach, each way: a count of the test's own. */
const STEPS = 48;
/** The rounding of a sum of lengths, in L: a bound of the arithmetic, no number of the game. */
const EPS = 1e-9;
/** The test's own id of a mark's owner: no body of the state. */
const NOBODY = -1;

/** The edge that stands over the floor's paint: a wall's foot (wall-foot.ts, R116) is the same item listed under the marks, and is not it. */
const isEdge = (it: DrawItem): boolean => it.kind === 'solid' && (it.look === MAP_WALL || it.look === MAP_GATE) && !isWallFoot(it);

/** How far a place is from the body of an edge's item (a spine and a radius, its round ends counted): under zero inside it. */
function gap(it: DrawItem, x: number, y: number): number {
  const len = Math.hypot(it.x2, it.y2);
  if (len === 0) return Math.hypot(x - it.x, y - it.y) - it.size;
  const ux = it.x2 / len;
  const uy = it.y2 / len;
  const along = Math.max(-len, Math.min(len, (x - it.x) * ux + (y - it.y) * uy));
  return Math.hypot(x - (it.x + ux * along), y - (it.y + uy * along)) - it.size;
}

/** Whether a place is on the legal ground: a body's middle may be there (its edges counted: the bound's own line is ground). */
const onGround = (b: Bounds, x: number, y: number): boolean =>
  (b.x0 === null || x >= b.x0) && (b.x1 === null || x <= b.x1) && (b.y0 === null || y >= b.y0) && (b.y1 === null || y <= b.y1);

type Side = 'x0' | 'y0' | 'x1' | 'y1';
const SIDES: readonly Side[] = ['x0', 'y0', 'x1', 'y1'];

/** A place on a side's line: `along` is its place along the wall. */
function onLine(b: Bounds, side: Side, along: number): { x: number; y: number } {
  return side === 'x0' || side === 'x1' ? { x: b[side]!, y: along } : { x: along, y: b[side]! };
}

/** A gate in a side's wall as the field lays it: a capsule as deep as the wall, its flat inner face on the bound's line. */
function gateIn(id: number, b: Bounds, side: Side, along: number): Solid {
  const out = side === 'x0' || side === 'y0' ? -1 : 1;
  const at = onLine(b, side, along);
  const upright = side === 'x0' || side === 'x1';
  return {
    id, class: MAP_GATE,
    shape: solidCapsule(at.x + (upright ? (out * DEPTH) / 2 : 0), at.y + (upright ? 0 : (out * DEPTH) / 2), GATE_WIDTH + DEPTH, DEPTH, upright ? Math.PI / 2 : 0),
  };
}

/** A round danger mark of an enemy, live, about (x, y). */
function mark(state: State, x: number, y: number, r: number): void {
  const tick = state.clock.tick;
  addHazard(state, { ownerId: NOBODY, owner: 'enemies', attack: 'a test', class: 'Hit', phase: 'live', shape: { kind: 'circle', x, y, r }, liveAt: tick, endAt: tick + 2, once: true, own: {} });
}

interface Laid { edges: DrawItem[]; marks: DrawItem[]; bounds: Bounds }

/**
 * The demo state of a window with a legal ground that is the middle half of the view each way (so the view
 * shows every wall the ground has), a gate in each wall, and a round mark with its middle ON each wall's
 * line beside the gate, on each gate's line, and on each corner: every mark lies half on the ground and
 * half under the edge.
 */
function laid(window: string, open: boolean): Laid {
  const dev = demoScene(aspectOf(window));
  const state = dev.state;
  const v = state.view;
  state.hazards = [];
  const b: Bounds = { x0: open ? null : v.x - v.w / 4, y0: v.y - v.h / 4, x1: open ? null : v.x + v.w / 4, y1: v.y + v.h / 4 };
  state.field.bounds = b;
  const solids: Solid[] = [];
  const r = DEPTH;
  for (const side of SIDES) {
    if (b[side] === null) continue;
    const mid = side === 'x0' || side === 'x1' ? v.y : v.x;
    solids.push(gateIn(solids.length + 1, b, side, mid));
    // On the gate's line, and on the wall's line beside the gate.
    const g = onLine(b, side, mid);
    mark(state, g.x, g.y, r);
    const w = onLine(b, side, mid + GATE_WIDTH + DEPTH + r);
    mark(state, w.x, w.y, r);
  }
  // The corners, where two walls meet.
  if (!open) for (const x of [b.x0!, b.x1!]) for (const y of [b.y0!, b.y1!]) mark(state, x, y, r);
  state.field.solids = solids;
  const model = new SceneModel();
  model.tick(state, dev.events);
  const list = copy(model.list(state, 0));
  return { bounds: b, edges: list.filter(isEdge), marks: list.filter((it) => it.kind === 'hazard' && it.line !== true) };
}

/**
 * Every place of a mark as painted, on a grid across its painted reach (the outset counted) with the lines
 * of the ground's own edges among its rows and columns: one on the legal ground lies in no edge's body.
 * Gives how many places were on the ground, and how many off it lay in an edge's body.
 */
function asked(l: Laid): { on: number; under: number } {
  let on = 0;
  let under = 0;
  for (const m of l.marks) {
    const reach = m.size + markOutsetL();
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= STEPS; i++) {
      xs.push(m.x - reach + (2 * reach * i) / STEPS);
      ys.push(m.y - reach + (2 * reach * i) / STEPS);
    }
    for (const x of [l.bounds.x0, l.bounds.x1]) if (x !== null) xs.push(x);
    for (const y of [l.bounds.y0, l.bounds.y1]) if (y !== null) ys.push(y);
    for (const x of xs) {
      for (const y of ys) {
        if (!inPaintedMark(m, x, y)) continue;
        if (onGround(l.bounds, x, y)) {
          on++;
          for (const e of l.edges) expect(gap(e, x, y), `(${x}, ${y}) of the mark ${m.id}, on the legal ground, lies under the ${e.look} ${e.id}`).toBeGreaterThanOrEqual(-EPS);
        } else if (l.edges.some((e) => gap(e, x, y) < 0)) under++;
      }
    }
  }
  return { on, under };
}

describe('a danger mark at a walled map\'s edge (BUILD-57, point 9 (a), for a wall and a gate)', () => {
  it('names the four judged windows', () => {
    expect(JUDGED.length).toBe(SIDES.length);
  }, TEST_MS);

  for (const open of [false, true]) {
    const what = open ? 'a Bridge (open along x): its upper and its lower rail' : 'a Walled Courtyard: its four walls, a gate in each, and its corners';
    it(`${what}: in each judged window no part of a mark that lies on the legal ground is under a wall's or a gate's item`, () => {
      for (const window of JUDGED) {
        const l = laid(window, open);
        const closed = SIDES.filter((s) => l.bounds[s] !== null);
        // Every wall the ground has is listed, and a gate in each.
        expect(l.edges.filter((e) => e.look === MAP_WALL).length, window).toBe(closed.length);
        expect(l.edges.filter((e) => e.look === MAP_GATE).length, window).toBe(closed.length);
        expect(l.marks.length, window).toBe(closed.length * 2 + (open ? 0 : SIDES.length));
        // The lower wall (the Bridge's lower rail) is among them: its body begins on the ground's lower edge.
        const lower = l.edges.filter((e) => e.look === MAP_WALL && e.y2 === 0 && e.y > l.bounds.y1!);
        expect(lower.length, window).toBe(1);
        expect(lower[0]!.y - lower[0]!.size, window).toBeCloseTo(l.bounds.y1!, 9);
        const n = asked(l);
        // The marks do lie across the edge: places on the ground, and places past it that the edge covers.
        expect(n.on, window).toBeGreaterThan(l.marks.length * STEPS);
        expect(n.under, window).toBeGreaterThan(l.marks.length * STEPS);
      }
    }, TEST_MS);
  }
});
