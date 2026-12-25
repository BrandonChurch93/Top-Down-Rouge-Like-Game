// THE MARKS OF ONE BODY IN THE LAST PICTURE, AS PAINTED (ROW A of the lead's mail of Dec 6, 2026, 6:34 PM MT,
// asked by the apps builder for the edge marker that gives way: "ONE WORD OF THE SCENE, read only: for the id
// of a body, the apex of its live mark AS PAINTED, in window pixels (or none), and whether its mark touches a
// given box; today markOver(list, box) names no owner. Your pick of the name and the shape, red first, one
// test of yours holds it").
// THE WORD (src/scenes/level/view.ts): `LevelView.ownMarks(id, x0?, y0?, x1?, y1?)`: the danger marks of the
// last picture that the body `id` laid, each `{ hazard, phase, x, y, over }`.
// WHAT IS HELD, in every window of Phase 1, on the view itself:
//  - the OWNER: a mark is named for the body that laid it (the rules' Hazard.ownerId), an enemy's and a
//    boss's alike; a body that laid none, a mark of the field and a body that is no maker have an empty list;
//  - the APEX AS PAINTED: `x`, `y` are where the drawn picture itself has the mark's own place (a fan's apex,
//    a round mark's middle), read back from the drawn container (its own scale, place and roll), with the
//    picture standing and with the picture shaken;
//  - the PHASE: `tell` and then `live`, as the mark stood in that picture; a spent mark is not listed;
//  - the BOX: `over` says whether the box of the window touches THAT mark as painted: a box about the apex
//    does, a box clear of the grown mark does not, and a box on another body's mark is `over` for that body's
//    mark alone; no box given: false;
//  - a mark is listed once though the scene lists it twice (its line: kinds.ts, DrawItem.line);
//  - after reset() nothing is answered of the last picture.
// RED before the row: the view has no such word.
// Not a test of the view's zoom: the bed is laid at a view of 1 by name (ZOOM_NONE). No number of the game is
// typed: every length is the plan's ring, a body's own size, the data's outset or a share of the test's own.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, addHazard } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, HazardShape, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { markOutsetL } from '../../../src/scenes/level/in-mark';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from './run';

/** This file's own time limit, in milliseconds: it builds the scene's view (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
}, TEST_MS);

/** A length of the plan to size the test's marks by: a boss's ring. */
const R = settingNumber('boss_arena_radius_L');
const OUTSET = markOutsetL();
/** The test's own shares: a mark's size of the ring, a fan's half angle, a box's half side of the mark's size. */
const SIZE = R / 6;
const HALF_ANGLE = Math.PI / 6;
const SMALL = SIZE / 8;
/** How near two places of the window must lie to be one, in pixels: a rounding, no length of the game. */
const PX_DIGITS = 6;

type Owner = Hazard['owner'];
function mark(state: State, shape: HazardShape, ownerId: number, owner: Owner = 'enemies'): Hazard {
  const tick = state.clock.tick;
  return addHazard(state, {
    ownerId, owner, attack: 'a test mark', class: 'Hit', phase: 'tell',
    shape: shape as unknown as Hazard['shape'], liveAt: tick + 2, endAt: tick + 4, once: false, raw: R, own: {},
  });
}

interface Bed {
  name: string; state: State; scene: InstanceType<ViewModule['LevelView']>; a: Enemy; b: Enemy; c: Enemy;
  /** Where the drawn picture has a place of the ground, in the window's pixels: read from the drawn container. */
  painted(x: number, y: number): { x: number; y: number };
  /** A box of the window about a place of the ground, `half` L to each side as the picture stands. */
  boxAbout(x: number, y: number, half: number): [number, number, number, number];
  draw(events?: readonly SimEvent[]): void;
}

function bed(name: (typeof PHASE_1_WINDOWS)[number]): Bed {
  const px = windowPx(name);
  const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
  const state = dev.state;
  state.hazards.length = 0;
  const living = state.enemies.filter((e) => !e.gone);
  const [a, b, c] = living;
  if (!a || !b || !c) throw new Error(`${name}: the demo state holds fewer than three bodies`);
  const scene = new viewModule.LevelView();
  scene.resize(px.width, px.height);
  scene.tick(state, dev.events);
  const box = (): Container => scene.root.children[0] as Container;
  const painted = (x: number, y: number): { x: number; y: number } => {
    const p = box().toGlobal({ x, y });
    return { x: p.x, y: p.y };
  };
  return {
    name, state, scene, a, b, c, painted,
    boxAbout: (x, y, half) => {
      const p = painted(x, y);
      const h = half / scene.pixelL();
      return [p.x - h, p.y - h, p.x + h, p.y + h];
    },
    draw: (events = []) => {
      if (events.length > 0) scene.tick(state, events);
      scene.draw(state, 1);
    },
  };
}

describe("LevelView.ownMarks: the marks of one body in the last picture, as painted", () => {
  it('names the owner, the apex as painted and the phase; a box is over the mark it touches and no other', () => {
    for (const name of PHASE_1_WINDOWS) {
      const t = bed(name);
      const { state, scene, a, b, c } = t;
      // A's fan from its own place, away from B; B's round mark about its own place; one of the field.
      const way = Math.atan2(a.pos.y - b.pos.y, a.pos.x - b.pos.x);
      const fan = mark(state, { kind: 'sector', x: a.pos.x, y: a.pos.y, rInner: 0, rOuter: SIZE, dir: way, halfAngle: HALF_ANGLE }, a.id);
      const round = mark(state, { kind: 'circle', x: b.pos.x, y: b.pos.y, r: SIZE }, b.id);
      mark(state, { kind: 'circle', x: c.pos.x, y: c.pos.y, r: SIZE }, -1);
      t.draw();

      // THE OWNER and THE APEX AS PAINTED.
      const ofA = scene.ownMarks(a.id);
      expect(ofA.map((m) => ({ hazard: m.hazard, phase: m.phase, over: m.over })), `${name}: A's marks`).toEqual([{ hazard: fan.id, phase: 'tell', over: false }]);
      const apex = t.painted(a.pos.x, a.pos.y);
      expect(ofA[0]!.x, `${name}: the apex, x`).toBeCloseTo(apex.x, PX_DIGITS);
      expect(ofA[0]!.y, `${name}: the apex, y`).toBeCloseTo(apex.y, PX_DIGITS);
      // The apex lies in the window where the body does: a guard that the pixels are the window's.
      const px = windowPx(name);
      const inWindow = apex.x >= 0 && apex.x <= px.width && apex.y >= 0 && apex.y <= px.height;
      expect(inWindow, `${name}: the bed's body A stands in the window`).toBe(true);
      const ofB = [...scene.ownMarks(b.id)].map((m) => ({ ...m }));
      expect(ofB.map((m) => m.hazard), `${name}: B's marks`).toEqual([round.id]);
      const middle = t.painted(b.pos.x, b.pos.y);
      expect(ofB[0]!.x, `${name}: B's middle, x`).toBeCloseTo(middle.x, PX_DIGITS);
      expect(ofB[0]!.y, `${name}: B's middle, y`).toBeCloseTo(middle.y, PX_DIGITS);
      // A body that laid none; the field's mark has no body; an id that is no body's.
      expect(scene.ownMarks(c.id), `${name}: C laid none`).toEqual([]);
      expect(scene.ownMarks(-1), `${name}: the field's mark is nobody's`).toEqual([]);

      // THE BOX. About A's apex: over A's mark. About B's middle: over B's mark and not over A's.
      expect(scene.ownMarks(a.id, ...t.boxAbout(a.pos.x, a.pos.y, SMALL))[0]!.over, `${name}: a box about A's apex`).toBe(true);
      const onB = t.boxAbout(b.pos.x, b.pos.y, SMALL);
      expect(scene.ownMarks(a.id, ...onB)[0]!.over, `${name}: a box on B's mark is not over A's`).toBe(false);
      expect(scene.ownMarks(b.id, ...onB)[0]!.over, `${name}: a box on B's mark is over B's`).toBe(true);
      // The corners said the other way round: the same answer.
      expect(scene.ownMarks(b.id, onB[2], onB[3], onB[0], onB[1])[0]!.over, `${name}: the corners the other way`).toBe(true);
      // Clear of A's grown fan, behind its apex (the fan opens away from there): not over.
      const behind = SIZE + OUTSET + SMALL;
      const clear = t.boxAbout(a.pos.x - Math.cos(way) * behind, a.pos.y - Math.sin(way) * behind, SMALL);
      expect(scene.ownMarks(a.id, ...clear)[0]!.over, `${name}: a box clear of A's grown mark`).toBe(false);
      // Inside the fan, ahead of the apex: over.
      const ahead = t.boxAbout(a.pos.x + Math.cos(way) * (SIZE / 2), a.pos.y + Math.sin(way) * (SIZE / 2), SMALL);
      expect(scene.ownMarks(a.id, ...ahead)[0]!.over, `${name}: a box in A's fan`).toBe(true);

      // THE PHASE: the mark goes live; spent, it is listed no more.
      fan.phase = 'live';
      state.clock.tick = fan.liveAt;
      t.draw();
      expect(scene.ownMarks(a.id).map((m) => m.phase), `${name}: live`).toEqual(['live']);
      fan.phase = 'spent';
      t.draw();
      expect(scene.ownMarks(a.id), `${name}: spent`).toEqual([]);
      scene.destroy();
    }
  }, TEST_MS);

  it("a boss's mark is its body's; a mark the scene lists twice is one; the picture shaken, the apex is where the picture has it", () => {
    for (const name of PHASE_1_WINDOWS) {
      const t = bed(name);
      const { state, scene, a } = t;
      const fight = state.boss;
      if (!fight) throw new Error(`${name}: the demo state holds no fight`);
      const boss = state.enemies.find((e) => e.id === fight.enemyId);
      if (!boss) throw new Error(`${name}: the fight's body is not of the state`);
      const slam = mark(state, { kind: 'circle', x: boss.pos.x, y: boss.pos.y, r: SIZE }, boss.id, 'boss');
      // An enemy's mark with its line on: the scene lists it twice (kinds.ts, DrawItem.line).
      scene.markLine = true;
      const lined = mark(state, { kind: 'circle', x: a.pos.x, y: a.pos.y, r: SIZE }, a.id);
      t.draw();
      expect(scene.ownMarks(boss.id).map((m) => m.hazard), `${name}: the boss's mark`).toEqual([slam.id]);
      expect(scene.ownMarks(a.id).map((m) => m.hazard), `${name}: a lined mark, once`).toEqual([lined.id]);
      const still = { ...scene.ownMarks(a.id)[0]! };

      // The knight is hit: the picture shakes (the plan's shake, the drawing's own).
      state.run.gateTick++;
      state.clock.tick++;
      t.draw([{ type: 'riderHit', tick: state.clock.tick, class: 'Hit', raw: 1, taken: 1, attack: 'a test hit', from: -1 }]);
      expect(scene.shake().amplitudeL, `${name}: the bed shakes`).toBeGreaterThan(0);
      const got = scene.ownMarks(a.id, ...t.boxAbout(a.pos.x, a.pos.y, SMALL))[0]!;
      const at = t.painted(a.pos.x, a.pos.y);
      expect(got.x, `${name}: shaken, x`).toBeCloseTo(at.x, PX_DIGITS);
      expect(got.y, `${name}: shaken, y`).toBeCloseTo(at.y, PX_DIGITS);
      expect(got.over, `${name}: shaken, a box about the painted middle`).toBe(true);
      // RED CONTROL of the shake: the place moved in the window.
      expect(Math.hypot(got.x - still.x, got.y - still.y), `${name}: the shaken place is another`).toBeGreaterThan(0);
      // A level's end (reset): no picture stands, nothing is answered of the last.
      scene.reset();
      expect(scene.ownMarks(a.id), `${name}: after reset`).toEqual([]);
      scene.destroy();
    }
  }, TEST_MS);
});
