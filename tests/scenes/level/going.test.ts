// The going of an elite at a boss's warning, in the scene alone (kinds.ts, eliteGoing; model.ts, startGoing):
// the rules take him off the field at the warning's first tick and say so by the event eliteWithdrawn; the
// scene draws him from where he stood to the nearest edge of the rules' view. Every expected number is read
// from the data or worked out here from the state, apart from the model's own sums.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, FLAG, eliteGoing } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { COLOUR } from '../../../src/scenes/level/standin-style';
import { rowOf } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

const EDGES = ['left', 'right', 'up', 'down'] as const;
type Edge = (typeof EDGES)[number];
const WAY: Record<Edge, { dx: number; dy: number }> = { left: { dx: -1, dy: 0 }, right: { dx: 1, dy: 0 }, up: { dx: 0, dy: -1 }, down: { dx: 0, dy: 1 } };

/** How far a place lies inside each edge of the rules' view. */
function inside(state: State, x: number, y: number): Record<Edge, number> {
  const v = state.view;
  return { left: x - (v.x - v.w / 2), right: v.x + v.w / 2 - x, up: y - (v.y - v.h / 2), down: v.y + v.h / 2 - y };
}

/** Put a body a little inside one edge of the view, and well inside the three others. */
function putNear(state: State, e: Enemy, edge: Edge): void {
  const v = state.view;
  const near = e.radius;
  const x = edge === 'left' ? v.x - v.w / 2 + near : edge === 'right' ? v.x + v.w / 2 - near : v.x;
  const y = edge === 'up' ? v.y - v.h / 2 + near : edge === 'down' ? v.y + v.h / 2 - near : v.y;
  e.pos = { x, y };
  e.prev = { x, y };
  e.vel = { x: 0, y: 0 };
}

/** The rules take a body off and say so: the event, and the body out of the list. */
function withdraw(state: State, e: Enemy): SimEvent {
  state.enemies = state.enemies.filter((o) => o.id !== e.id);
  return { type: 'eliteWithdrawn', tick: state.clock.tick, id: e.id, body: e.body, hp: e.hp };
}

function shown(model: SceneModel, state: State, id: number, alpha = 0): DrawItem | undefined {
  return copy(model.list(state, alpha)).find((it) => it.kind === 'enemy' && it.id === id);
}

describe('the going of an elite at a boss\'s warning', () => {
  const by = eliteGoing();
  const halt = ticksOf(by.haltS);
  const lasts = ticksOf(by.lastS);

  it('reads its three numbers from the data: the arrival\'s grace, the Run class, the warning\'s length', () => {
    expect(by.haltS).toBe(settingNumber('arrival_grace_s'));
    expect(by.speedLs).toBe(settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s'));
    expect(by.lastS).toBe(settingNumber('boss_warning_s'));
    expect(by.haltS).toBeGreaterThan(0);
    expect(by.lastS).toBeGreaterThan(by.haltS);
    expect(halt).toBeGreaterThan(1);
    expect(lasts).toBeGreaterThan(halt + 1);
  });

  it('stands for the halt, then goes straight to the edge that was nearest, and is off by the warning\'s end, in every window of Phase 1', () => {
    for (const n of PHASE_1_WINDOWS) {
      for (const edge of EDGES) {
        for (const form of ELITE_FORMS) {
          const dev = demoScene(aspectOf(n));
          const state = dev.state;
          const e = state.enemies.find((o) => o.form === form)!;
          expect(e, `the demo state has a body of the form ${form}`).toBeDefined();
          putNear(state, e, edge);
          const model = new SceneModel();
          model.tick(state, []);
          const before = shown(model, state, e.id)!;
          expect(before.flags & FLAG.leaving).toBe(0);
          // The way he faced where he stood at the tick's end (alpha 1): kept where he goes up or down.
          const facedAtPos = shown(model, state, e.id, 1)!.facing;
          const at = { x: e.pos.x, y: e.pos.y };
          const least = inside(state, at.x, at.y);
          for (const other of EDGES) if (other !== edge) expect(least[edge], `${edge} is the nearest in ${n}`).toBeLessThan(least[other]);
          const far = least[edge] + e.radius + e.radius;
          const speed = Math.max(by.speedLs, far / (by.lastS - by.haltS));
          const born = ++state.clock.tick;
          model.tick(state, [withdraw(state, e)]);
          // The tick he is taken off, and every tick of the halt: where he stood, the same body and form,
          // no share of health, the flag of his going, the way he goes.
          const first = shown(model, state, e.id)!;
          expect(first).toMatchObject({ x: at.x, y: at.y, size: e.radius, look: before.look, form, value: 0, flags: FLAG.leaving });
          expect(Math.cos(first.angle)).toBeCloseTo(WAY[edge].dx, 12);
          expect(Math.sin(first.angle)).toBeCloseTo(WAY[edge].dy, 12);
          if (WAY[edge].dx !== 0) expect(first.facing).toBe(WAY[edge].dx);
          else expect(first.facing).toBe(facedAtPos);
          state.clock.tick = born + halt;
          model.tick(state, []);
          expect(shown(model, state, e.id)).toMatchObject({ x: at.x, y: at.y });
          // After the halt: so far as his speed brings him, tick by tick and between two ticks, never back.
          let last = 0;
          let seenMoving = 0;
          for (let k = halt + 1; k < lasts; k++) {
            state.clock.tick = born + k;
            model.tick(state, []);
            for (const alpha of [0, 0.5]) {
              const moved = ((k + alpha) * stepSeconds() - by.haltS) * speed;
              const it = shown(model, state, e.id, alpha);
              if (moved >= far) { expect(it, `off the view at tick ${k} in ${n}`).toBeUndefined(); continue; }
              // The model leaves out what lies far outside the view; what it lists is where the sum says.
              if (!it) continue;
              expect(it.x).toBeCloseTo(at.x + WAY[edge].dx * moved, 9);
              expect(it.y).toBeCloseTo(at.y + WAY[edge].dy * moved, 9);
              expect(moved).toBeGreaterThanOrEqual(last);
              last = moved;
              seenMoving++;
            }
          }
          expect(seenMoving, `he is seen going in ${n}`).toBeGreaterThan(0);
          // Off by the end of the warning, at the latest: the way is done within its length.
          expect(far / speed + by.haltS).toBeLessThanOrEqual(by.lastS + 1e-9);
          state.clock.tick = born + lasts;
          model.tick(state, []);
          expect(shown(model, state, e.id)).toBeUndefined();
        }
      }
    }
  });

  it('goes faster than Run where Run would not bring him off by the warning\'s end, and never slower', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const e = state.enemies.find((o) => ELITE_FORMS.includes(o.form))!;
    // A view so wide and tall that its middle is farther from every edge than Run goes in the warning.
    const reach = by.speedLs * by.lastS;
    state.view.w = reach * 4;
    state.view.h = reach * 4;
    e.pos = { x: state.view.x, y: state.view.y };
    e.prev = { ...e.pos };
    const model = new SceneModel();
    model.tick(state, []);
    const least = inside(state, e.pos.x, e.pos.y);
    const far = Math.min(least.left, least.right, least.up, least.down) + e.radius + e.radius;
    expect(far / by.speedLs).toBeGreaterThan(by.lastS - by.haltS);
    const born = ++state.clock.tick;
    const at = { x: e.pos.x, y: e.pos.y };
    model.tick(state, [withdraw(state, e)]);
    state.clock.tick = born + lasts - 1;
    model.tick(state, []);
    const it = shown(model, state, e.id)!;
    const speed = far / (by.lastS - by.haltS);
    expect(speed).toBeGreaterThan(by.speedLs);
    // Of four equal edges the first stands: the left.
    expect(it.x).toBeCloseTo(at.x - ((lasts - 1) * stepSeconds() - by.haltS) * speed, 9);
    expect(it.y).toBe(at.y);
    state.clock.tick = born + lasts;
    model.tick(state, []);
    expect(shown(model, state, e.id)).toBeUndefined();
  });

  it('keeps the edge of the tick he was taken off: the camera\'s move after does not turn or move him', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const e = state.enemies.find((o) => ELITE_FORMS.includes(o.form))!;
    putNear(state, e, 'up');
    const model = new SceneModel();
    model.tick(state, []);
    const at = { x: e.pos.x, y: e.pos.y };
    const born = ++state.clock.tick;
    model.tick(state, [withdraw(state, e)]);
    // The view goes down and to the right, so that he is nearer its left edge than its top.
    state.clock.tick = born + halt + 1;
    state.view.x += e.radius;
    state.view.y -= e.radius;
    model.tick(state, []);
    const it = shown(model, state, e.id)!;
    expect(it.x).toBe(at.x);
    expect(it.y).toBeLessThan(at.y);
    expect(Math.sin(it.angle)).toBeCloseTo(WAY.up.dy, 12);
  });

  it('draws him with no health mark and with the gold cue of his going, two points ahead of him', () => {
    for (const form of ELITE_FORMS) {
      const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
      const state = dev.state;
      const e = state.enemies.find((o) => o.form === form)!;
      putNear(state, e, 'right');
      // He moves to the right already, so that he faces the way he will go and his form mark lies as it will.
      e.vel = { x: WAY.right.dx, y: 0 };
      const model = new SceneModel();
      model.tick(state, []);
      const alive = shown(model, state, e.id)!;
      state.clock.tick++;
      model.tick(state, [withdraw(state, e)]);
      const going = shown(model, state, e.id)!;
      const parts = (it: DrawItem) => { const rec = recorder(); rowOf('enemy').parts(it, rec.sink); return rec.parts; };
      const was = parts(alive);
      const now = parts(going);
      const health = (list: typeof was) => list.filter((p) => p.colour === COLOUR.hpBack || p.colour === COLOUR.hpFill).length;
      const goldPoints = (list: typeof was) => list.filter((p) => p.shape === 'tri' && p.colour === COLOUR.elite);
      expect(health(was)).toBeGreaterThan(0);
      expect(health(now)).toBe(0);
      const cue = goldPoints(now).filter((p) => !goldPoints(was).some((q) => q.x === p.x && q.y === p.y));
      expect(cue.length).toBe(goldPoints(now).length - goldPoints(was).length);
      expect(cue.length).toBeGreaterThan(1);
      // Ahead of him, the way he goes, outside his body, pointing that way.
      for (const p of cue) {
        expect(p.x - going.x).toBeGreaterThan(going.size);
        expect(p.y).toBeCloseTo(going.y, 12);
        expect(Math.cos(p.rot)).toBeCloseTo(WAY.right.dx, 12);
      }
      // The rest of him is as he was: every part of the living body that is no health mark is there still.
      expect(now.length).toBe(was.length - health(was) + cue.length);
    }
  });

  it('is the same under Reduce motion, starts none for a body it never saw, and is forgotten at reset()', () => {
    const run = (reduce: boolean): DrawItem[] => {
      const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
      const state = dev.state;
      const e = state.enemies.find((o) => ELITE_FORMS.includes(o.form))!;
      putNear(state, e, 'down');
      const model = new SceneModel();
      model.setReduceMotion(reduce);
      model.tick(state, []);
      const born = ++state.clock.tick;
      model.tick(state, [withdraw(state, e)]);
      state.clock.tick = born + halt + 1;
      model.tick(state, []);
      return [shown(model, state, e.id)!];
    };
    expect(run(true)).toEqual(run(false));
    expect(run(false)[0]!.flags).toBe(FLAG.leaving);

    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const e = state.enemies.find((o) => ELITE_FORMS.includes(o.form))!;
    const model = new SceneModel();
    // Taken off at the first tick the scene is shown: it has no place of his, and draws nothing of him.
    const gone = withdraw(state, e);
    expect(() => model.tick(state, [gone])).not.toThrow();
    expect(shown(model, state, e.id)).toBeUndefined();
    // A going under way is forgotten at reset().
    const other = state.enemies.find((o) => ELITE_FORMS.includes(o.form))!;
    expect(other).toBeDefined();
    state.clock.tick++;
    model.tick(state, []);
    state.clock.tick++;
    model.tick(state, [withdraw(state, other)]);
    expect(shown(model, state, other.id)).toBeDefined();
    model.reset();
    expect(shown(model, state, other.id)).toBeUndefined();
  });
});
