// AN ENEMY'S ITEM SAYS THE WAY IT MOVES ON THE GROUND IN THIS STEP (the lead's sc181 of Dec 10, 2026, 2:14 PM
// MT, a working pick for row O2633, the Runner that rides up through the upper gate with the boar's head turned
// down: "an enemys item says the way it moves on the ground this tick as one optional word of the world
// contract (radians as angle is; absent while it stands), written by the scene from the same step it reckons
// facing from").
// The step the scene reckons facing from (src/scenes/level/bodies.ts, tick): a body moves where the rules'
// velocity of it is not nought (Enemy.vel), and then it faces the way of that velocity.
// What is held here, on made states:
//  - a living body that moves: the word is the angle of its velocity, as `angle` is said (Math.atan2 of y
//    and x; up the screen is under nought), of every form of the demo scene and in eight ways;
//  - a living body that stands: the item says no such word;
//  - the word is the way it MOVES: a body told to face another way (Enemy.facing) says the same word;
//  - the word is one at every share of the way between two steps, and in a state the scene was never
//    ticked with;
//  - an item used again for a body that stands says none; no item of another kind says one; a dead body
//    says the way it moved on its last step alive (the lead's sc192 of Dec 10, 2026, 7:20 PM MT; held whole
//    in ./dead-way.test.ts);
//  - a body that leaves through a gate (gate-leaving.ts) says the way out, by each of the four sides: the
//    row's own case is the side up the screen;
//  - an elite going off (eliteWithdrawn): none while he stands for the halt, then the way he goes.
// THE WORD'S NAME is read here by one name (WORD): the contract's head may name it otherwise.
// No number of the game is typed: the speeds are made from a body's own radius, the rest is read from the data.
import { describe, expect, it } from 'vitest';
import type { WorldPainter } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import type { Bounds, Enemy, SimEvent, Solid, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, MAP_GATE } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The name of the word on the item. */
const WORD = 'moveAngle';
/** The eight ways a made body moves: across and down, each -1, 0 or 1, never both nought. */
const WAYS: readonly (readonly [across: number, down: number])[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
/** Shares of the way between two steps a picture is asked at: no number of the game. */
const SHARES = [0, 1 / 4, 1 / 2, 3 / 4] as const;
/** More steps than a made going is followed for: this file's own guard, no number of the game. */
const STEPS_MOST = 2_000;
/** The slack of an angle worked out from two places of floats: no number of the game. */
const SLACK = 1e-6;

/** The word an item says, or undefined. */
const said = (it: DrawItem): unknown => (it as unknown as Record<string, unknown>)[WORD];
const window0 = (): State => demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
const living = (state: State): Enemy[] => state.enemies.filter((e) => !e.gone && e.hp > 0);
const itemOf = (list: readonly DrawItem[], id: number): DrawItem | undefined => list.find((it) => it.kind === 'enemy' && it.id === id && it.deadAt === undefined);

/** The forms of the demo scene's living bodies, each once. */
function forms(): string[] {
  return [...new Set(living(window0()).map((e) => e.form))];
}

/** The first living body of the form, set beside the knight, standing; the others as they are. */
function bodyOf(state: State, form: string): Enemy {
  const e = living(state).find((o) => o.form === form)!;
  const r = state.rider.pos;
  const at = { x: r.x + e.radius + e.radius, y: r.y };
  e.pos = { ...at };
  e.prev = { ...at };
  e.vel = { x: 0, y: 0 };
  delete e.act;
  delete e.pose;
  return e;
}

/** A velocity of the way, as long as the body's own radius in a second: a made speed. */
const velOf = (e: Enemy, across: number, down: number): { x: number; y: number } => ({ x: across * e.radius, y: down * e.radius });

describe('a living body\'s item says the way it moves on the ground in this step', () => {
  it('the demo scene holds a regular and a form that is none', () => {
    expect(forms()).toContain('regular');
    expect(forms().length).toBeGreaterThan(1);
  }, TEST_MS);

  for (const form of forms()) {
    it(`${form}: moving, the word is the angle of its velocity, in each of the eight ways; up the screen it is under nought`, () => {
      for (const [across, down] of WAYS) {
        const state = window0();
        const e = bodyOf(state, form);
        e.vel = velOf(e, across, down);
        const model = new SceneModel();
        model.tick(state, []);
        const it = itemOf(model.list(state, 0), e.id);
        expect(it, `${across},${down}`).toBeDefined();
        expect(said(it!), `${across},${down}`).toBe(Math.atan2(e.vel.y, e.vel.x));
        if (down < 0) expect(said(it!) as number).toBeLessThan(0);
        if (down > 0) expect(said(it!) as number).toBeGreaterThan(0);
      }
    }, TEST_MS);

    it(`${form}: standing, the item says no such word`, () => {
      const state = window0();
      const e = bodyOf(state, form);
      const model = new SceneModel();
      model.tick(state, []);
      const it = itemOf(model.list(state, 0), e.id);
      expect(it).toBeDefined();
      expect(said(it!)).toBeUndefined();
    }, TEST_MS);
  }

  it('it is the way the body MOVES: told to face the other way, it says the same word', () => {
    for (const [across, down] of WAYS) {
      const state = window0();
      const e = bodyOf(state, 'regular');
      e.vel = velOf(e, across, down);
      e.facing = { x: -across, y: -down };
      const model = new SceneModel();
      model.tick(state, []);
      expect(said(itemOf(model.list(state, 0), e.id)!), `${across},${down}`).toBe(Math.atan2(e.vel.y, e.vel.x));
    }
  }, TEST_MS);

  it('the word is one at every share of the way between two steps, and in a state the scene was never ticked with', () => {
    const [across, down] = WAYS[WAYS.length - 1]!;
    const state = window0();
    const e = bodyOf(state, 'regular');
    e.vel = velOf(e, across, down);
    const want = Math.atan2(e.vel.y, e.vel.x);
    // Never ticked with: looked at as it stands.
    expect(said(itemOf(new SceneModel().list(state, 0), e.id)!)).toBe(want);
    const model = new SceneModel();
    model.tick(state, []);
    for (const share of SHARES) expect(said(itemOf(model.list(state, share), e.id)!), String(share)).toBe(want);
  }, TEST_MS);

  it('a body that moved and stands in the next step says none; no item of another kind says one', () => {
    const state = window0();
    const e = bodyOf(state, 'regular');
    e.vel = velOf(e, 0, -1);
    const model = new SceneModel();
    model.tick(state, []);
    const moving = model.list(state, 0);
    expect(said(itemOf(moving, e.id)!)).toBe(Math.atan2(e.vel.y, e.vel.x));
    for (const it of moving) if (it.kind !== 'enemy') expect(said(it), it.kind).toBeUndefined();
    // Every living body of the picture says its own: the word where it moves, none where it stands.
    for (const o of living(state)) {
      const it = itemOf(moving, o.id);
      if (!it) continue;
      if (o.vel.x !== 0 || o.vel.y !== 0) expect(said(it), String(o.id)).toBe(Math.atan2(o.vel.y, o.vel.x));
      else expect(said(it), String(o.id)).toBeUndefined();
    }
    state.clock.tick++;
    e.vel = { x: 0, y: 0 };
    model.tick(state, []);
    const standing = model.list(state, 0);
    expect(said(itemOf(standing, e.id)!)).toBeUndefined();
    for (const it of standing) if (it.kind !== 'enemy') expect(said(it), it.kind).toBeUndefined();
  }, TEST_MS);

  it('a dead body\'s item says the way it moved on its last step alive (./dead-way.test.ts)', () => {
    const state = window0();
    const e = bodyOf(state, 'regular');
    e.vel = velOf(e, 0, -1);
    const model = new SceneModel();
    model.tick(state, []);
    state.clock.tick++;
    const killed: SimEvent = { type: 'enemyKilled', tick: state.clock.tick, id: e.id, body: e.body, form: e.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...e.pos } };
    state.enemies = state.enemies.filter((o) => o.id !== e.id);
    model.tick(state, [killed]);
    const want = Math.atan2(e.vel.y, e.vel.x);
    // The dead are listed for a painter alone (model.ts, the bodies that died): one stands in for every body.
    const nothing: WorldPainter = () => undefined;
    register('enemy', ANY, ANY, nothing);
    try {
      const dead = model.list(state, 0).filter((it) => it.kind === 'enemy' && it.deadAt !== undefined && it.id === e.id);
      expect(dead.length).toBe(1);
      expect(said(dead[0]!)).toBe(want);
      expect(itemOf(model.list(state, 0), e.id)).toBeUndefined();
    } finally {
      unregister('enemy', ANY, ANY);
    }
  }, TEST_MS);
});

// The bed of tests/scenes/level/gate-leaving.test.ts: a walled state with one gate, a body in its opening that runs out.
const WIDTH = settingNumber('escape_gate_width_L');
const R = settingNumber('camera_wall_overscan_L') / 2;
const COURT = settingNumber('courtyard_size_L') / 2;
const RUN = settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s');
const courtyard = (): Bounds => ({ x0: -COURT, y0: -COURT, x1: COURT, y1: COURT });
const SIDES = [
  { name: 'x0, the left', alongX: false, out: -1 }, { name: 'x1, the right', alongX: false, out: 1 },
  { name: 'y0, up the screen', alongX: true, out: -1 }, { name: 'y1, down the screen', alongX: true, out: 1 },
] as const;
type Side = (typeof SIDES)[number];
/** The id of the one gate of a made state: a name, no number of the game. */
const GATE_ID = 1;
function gateAt(side: Side): Solid {
  const off = side.out * (COURT + R);
  const half = WIDTH / 2 + R;
  return { id: GATE_ID, class: MAP_GATE, shape: side.alongX ? { kind: 'capsule', x: 0, y: off, hx: half, hy: 0, r: R } : { kind: 'capsule', x: off, y: 0, hx: 0, hy: half, r: R } };
}

describe('a body that leaves through a gate says the way out', () => {
  for (const side of SIDES) {
    it(`by the side ${side.name}: from the step of the escape beat his item says the way straight out`, () => {
      const state = window0();
      state.field.bounds = courtyard();
      state.field.solids = [gateAt(side)];
      const e = state.enemies[0]!;
      state.enemies = [e];
      const line = side.out * (COURT - e.radius / 2);
      const at = side.alongX ? { x: 0, y: line } : { x: line, y: 0 };
      e.pos = { ...at };
      e.prev = { ...at };
      e.vel = side.alongX ? { x: 0, y: side.out * RUN } : { x: side.out * RUN, y: 0 };
      state.rider.pos = { x: 0, y: 0 };
      state.rider.prev = { x: 0, y: 0 };
      state.view.x = at.x;
      state.view.y = at.y;
      const model = new SceneModel();
      model.tick(state, []);
      const want = Math.atan2(e.vel.y, e.vel.x);
      expect(said(itemOf(model.list(state, 0), e.id)!)).toBe(want);
      state.clock.tick++;
      state.enemies = [];
      const beat: SimEvent = { type: 'enemyBeat', tick: state.clock.tick, id: e.id, body: e.body, beat: 'escape' };
      model.tick(state, [beat]);
      const leaving = itemOf(model.list(state, 0), e.id);
      expect(leaving, 'he is drawn on').toBeDefined();
      expect(said(leaving!)).toBe(want);
      if (side.alongX && side.out < 0) expect(said(leaving!) as number).toBeLessThan(0);
    }, TEST_MS);
  }
});

describe('an elite going off says none while he stands for the halt, then the way he goes', () => {
  const EDGES = ['left', 'right', 'up', 'down'] as const;
  for (const edge of EDGES) {
    it(`through the edge ${edge}`, () => {
      const state = window0();
      const e = state.enemies.find((o) => ELITE_FORMS.includes(o.form))!;
      const v = state.view;
      const near = e.radius;
      const x = edge === 'left' ? v.x - v.w / 2 + near : edge === 'right' ? v.x + v.w / 2 - near : v.x;
      const y = edge === 'up' ? v.y - v.h / 2 + near : edge === 'down' ? v.y + v.h / 2 - near : v.y;
      e.pos = { x, y };
      e.prev = { x, y };
      e.vel = { x: 0, y: 0 };
      const model = new SceneModel();
      model.tick(state, []);
      state.clock.tick++;
      state.enemies = state.enemies.filter((o) => o.id !== e.id);
      model.tick(state, [{ type: 'eliteWithdrawn', tick: state.clock.tick, id: e.id, body: e.body, hp: e.hp }]);
      expect(itemOf(model.list(state, 0), e.id), 'he is listed at the step he is taken off').toBeDefined();
      let stood = 0;
      let went = 0;
      for (let k = 0; k < STEPS_MOST; k++) {
        state.clock.tick++;
        model.tick(state, []);
        // The list's items are the model's own and are written anew by the next list: what is read of the
        // first is kept before the second is asked.
        const first = itemOf(model.list(state, 0), e.id);
        if (!first) break;
        const now = { x: first.x, y: first.y, word: said(first) };
        // The picture at the step's own end: where he stands after it, against where he stood after the last.
        const end = itemOf(model.list(state, 1), e.id);
        if (!end) break;
        const moved = end.x !== now.x || end.y !== now.y;
        if (!moved) {
          expect(now.word, `step ${k}, standing`).toBeUndefined();
          stood++;
        } else {
          expect(typeof now.word, `step ${k}, going`).toBe('number');
          expect(Math.abs((now.word as number) - Math.atan2(end.y - now.y, end.x - now.x)), `step ${k}`).toBeLessThan(SLACK);
          expect(said(end), `step ${k}, at its end`).toBe(now.word);
          went++;
        }
      }
      expect(stood, 'he stands for the halt first').toBeGreaterThan(0);
      expect(went, 'he goes at some step').toBeGreaterThan(0);
      expect(stood + went).toBeLessThan(STEPS_MOST);
    }, TEST_MS);
  }
});
