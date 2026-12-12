// The going of an elite at a boss's warning, in the scene alone (kinds.ts, eliteGoing; model.ts, startGoing):
// the rules take him off the field at the warning's first tick and say so by the event eliteWithdrawn; the
// scene draws him from where he stood the way of the nearest edge of the rules' view, and off the view as
// it stands at each tick, so that no going ends in sight (the manager's bound of Dec 2, 2026, 11:38 PM MT).
// Every expected number is read from the data or worked out here from the state, apart from the model's own sums.
import { describe, expect, it } from 'vitest';
import config from 'virtual:showcase-config';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, FLAG, FORMS_WITH_HEALTH, RING_COMING, RING_GOING, eliteGoing } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { COLOUR, healthBarTop } from '../../../src/scenes/level/standin-style';
import { layItem, rowOf, standInIdsLeft } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { leavingOf } from '../../../src/ui/edge-marker';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** The slack of a sum of floats, no number of the game. */
const SLACK = 1e-9;
/** How many times a tick is halved to find the last picture that lists a going elite. */
const HALVINGS = 24;
/**
 * How long one of the long tests of this file may take, in milliseconds of the machine: no number of the game.
 * Why it is named: such a test steps every tick of a warning for every edge, form, ride and taking of a window
 * (about a second alone), and the whole `npm test` runs it beside every other file, where the same work took
 * more than vitest's own 5,000 ms once (the lead's mail of Dec 3, 2026, 1:53 AM MT). The time a test takes is
 * the machine's and judges nothing of the scene; this bound is only where a test that hangs is given up.
 */
const LONG_TEST_MS = 240_000;
/** The four judged windows (config/showcase.json, windows, note), by name. */
const WINDOW_SHAPES: Record<string, true> = { wide: true, ipad: true, phoneUpright: true, phoneSideways: true };

/** The stand-in of an elite's going, by its id of the list (standins.ts). */
const GOING_STAND_IN = 'level.elite.going';
/** Shares of the way between two ticks a picture is asked at: no number of the game. */
const SHARES = [0, 0.25, 0.5, 0.75] as const;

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

/** His item in the list at `alpha`, as a copy of that one item (the list's items are the model's own, used again). */
function shown(model: SceneModel, state: State, id: number, alpha = 0): DrawItem | undefined {
  const it = model.list(state, alpha).find((o) => o.kind === 'enemy' && o.id === id);
  return it ? { ...it } : undefined;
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
          // His last tick is the one before the warning's length is out: the way is done by its end.
          const speed = Math.max(by.speedLs, far / ((lasts - 1) * stepSeconds() - by.haltS));
          // How far he has gone at a tick's end, in a view that stands still.
          const gone = (k: number): number => Math.min(far, Math.max(0, k * stepSeconds() - by.haltS) * speed);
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
          // After the halt: so far as his speed brings him, tick by tick, and between two ticks between his
          // place of the tick before and his place of this one (as every body is), never back.
          let last = 0;
          let seenMoving = 0;
          for (let k = halt + 1; k < lasts; k++) {
            state.clock.tick = born + k;
            model.tick(state, []);
            for (const alpha of [0, 0.5, 1]) {
              const moved = gone(k - 1) + (gone(k) - gone(k - 1)) * alpha;
              const it = shown(model, state, e.id, alpha);
              if (moved >= far - SLACK) { expect(it, `off the view at tick ${k} in ${n}`).toBeUndefined(); continue; }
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
          // Off by the end of the warning, at the latest: the way is done within its length, and at the end
          // of his last tick nothing of him is listed.
          expect(far / speed + by.haltS).toBeLessThanOrEqual(by.lastS + SLACK);
          expect(shown(model, state, e.id, 1), `off at the end of his last tick in ${n}`).toBeUndefined();
          state.clock.tick = born + lasts;
          model.tick(state, []);
          expect(shown(model, state, e.id)).toBeUndefined();
        }
      }
    }
  }, LONG_TEST_MS);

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
    for (let k = 1; k < lasts - 1; k++) {
      state.clock.tick = born + k;
      model.tick(state, []);
    }
    // The tick before his last: so far as the speed that ends his way at his last tick brings him.
    const it = shown(model, state, e.id, 1)!;
    const speed = far / ((lasts - 1) * stepSeconds() - by.haltS);
    expect(speed).toBeGreaterThan(by.speedLs);
    // Of four equal edges a side one stands, and of the two sides the one the rider faces (the app's cue's rule).
    const side = state.rider.facing > 0 ? WAY.right.dx : WAY.left.dx;
    expect(it.x).toBeCloseTo(at.x + side * ((lasts - 2) * stepSeconds() - by.haltS) * speed, 9);
    expect(it.y).toBe(at.y);
    state.clock.tick = born + lasts - 1;
    model.tick(state, []);
    expect(shown(model, state, e.id, 0)).toMatchObject({ x: it.x, y: it.y });
    expect(shown(model, state, e.id, 1)).toBeUndefined();
    state.clock.tick = born + lasts;
    model.tick(state, []);
    expect(shown(model, state, e.id)).toBeUndefined();
  });

  it('keeps the way of the tick he was taken off: the camera\'s move after does not turn him', () => {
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

  it('leaves by the border the app\'s cue stands on, a tie between two borders too: straight above or below the middle, to the side the rider faces', () => {
    const SIDE_WAY: Record<string, Edge> = { left: 'left', right: 'right', top: 'up', bottom: 'down' };
    const sides = new Set<string>();
    let ties = 0;
    for (const n of Object.keys(config.windows).filter((k) => typeof config.windows[k] === 'object')) {
      for (const facing of [1, -1] as const) {
        // At the view's very middle (every border in a tie with the one across), and a little inside each border.
        for (const where of ['middle', ...EDGES] as const) {
          const dev = demoScene(aspectOf(n));
          const state = dev.state;
          state.rider.facing = facing;
          const e = state.enemies.find((o) => ELITE_FORMS.includes(o.form))!;
          if (where === 'middle') {
            e.pos = { x: state.view.x, y: state.view.y };
            e.prev = { ...e.pos };
            e.vel = { x: 0, y: 0 };
            ties++;
          } else putNear(state, e, where);
          const model = new SceneModel();
          model.tick(state, []);
          state.clock.tick++;
          // What the app keeps of him on this tick (src/app/elite-cue.ts reads it by this one function).
          const cue = leavingOf(state, e.id, e.pos);
          model.tick(state, [withdraw(state, e)]);
          const it = shown(model, state, e.id, 1)!;
          const way = WAY[SIDE_WAY[cue.side]!];
          const what = `${n}, the rider faces ${facing}, the elite ${where}: the cue stands ${cue.side}`;
          expect(Math.cos(it.angle), what).toBeCloseTo(way.dx, 12);
          expect(Math.sin(it.angle), what).toBeCloseTo(way.dy, 12);
          if (where === 'middle') sides.add(cue.side);
        }
      }
    }
    expect(ties).toBeGreaterThan(0);
    // The tie was decided both ways by the rider's facing in some window: the test bites.
    expect(sides.has('left') && sides.has('right')).toBe(true);
  });

  // The judged windows by name, as the config keeps them. The long test below is one test a window: each does
  // a quarter of the work, so none of them leans on how fast the machine is beside the other files.
  const JUDGED = Object.keys(config.windows).filter((k) => typeof config.windows[k] === 'object');

  it('asks its long test of the four judged windows, each by its name', () => {
    expect(JUDGED.length).toBe(Object.keys(WINDOW_SHAPES).length);
    for (const n of JUDGED) expect(WINDOW_SHAPES[n], `the window ${n} is one of the four`).toBeDefined();
  });

  for (const n of JUDGED) it(`ends no going in sight: at the warning's end no going elite is inside the view, taken at the warning's first tick or at its field clear, however the camera eased out and went with the rider, in the window ${n}`, () => {
    const dt = stepSeconds();
    const ease = ticksOf(settingNumber('boss_camera_ease_s'));
    const stride = settingNumber('knight_ride_speed_L_s') * dt;
    // The tick of the warning he is taken off at: its first (the manager's ruling of Dec 2, 2026, 11:57 PM MT,
    // for trial t21), and the tick the field clears, where the rules take him today (src/sim/boss, clearAt).
    const TAKEN = [0, ticksOf(proseNumber('boss_warning_field_clears_at_s'))];
    expect(TAKEN[1]).toBeGreaterThan(0);
    expect(TAKEN[1]! + halt).toBeLessThan(lasts);
    // The rider's way through the warning: none, after the elite, away from him, across his way.
    const RIDES = ['still', 'after', 'away', 'across'] as const;
    let ran = 0;
    let kept = 0;
    let offs = 0;
    const seen = TAKEN.map(() => 0);
    {
      for (const edge of EDGES) {
        for (const form of ELITE_FORMS) {
          for (const ride of RIDES) {
            for (const reduce of [false, true]) {
              for (const [t, taken] of TAKEN.entries()) {
                const what = `${n}, ${edge}, ${form}, ${ride}, reduce ${reduce}, taken at tick ${taken} of the warning`;
                const dev = demoScene(aspectOf(n));
                const state = dev.state;
                const e = state.enemies.find((o) => o.form === form)!;
                putNear(state, e, edge);
                const model = new SceneModel();
                model.setReduceMotion(reduce);
                model.tick(state, []);
                const base = { w: state.view.w, h: state.view.h };
                // The most this window zooms out for a ring (work/CAMERA.md rule 2: the cap by its shape).
                const cap = settingNumber(base.h > base.w ? 'boss_camera_phone_portrait_max_zoom_out' : 'boss_camera_max_zoom_out');
                const first = { x: state.view.x, y: state.view.y };
                const near = WAY[edge];
                const go = ride === 'still' ? { dx: 0, dy: 0 } : ride === 'after' ? near : ride === 'away' ? { dx: -near.dx, dy: -near.dy } : { dx: near.dy, dy: near.dx };
                const radius = e.radius;
                const id = e.id;
                // The warning: from the next tick, for its length, as the rules hold it.
                const starts = state.clock.tick + 1;
                state.boss = { ...state.boss!, stage: 'warning', warningUntil: starts + lasts };
                let way: { dx: number; dy: number } = near;
                let oldEnd = { x: 0, y: 0 };
                let seenGoing = 0;
                let listedBefore = false;
                for (let k = 0; k < lasts; k++) {
                  state.clock.tick = starts + k;
                  // The view of this tick: the zoom eases out to the cap over boss_camera_ease_s, or steps to it
                  // at the warning's first tick under Reduce motion; the centre goes with the rider.
                  const zoom = reduce ? cap : 1 + (cap - 1) * Math.min(1, k / ease);
                  state.view.zoom = zoom;
                  state.view.w = base.w * zoom;
                  state.view.h = base.h * zoom;
                  state.view.x = first.x + go.dx * stride * k;
                  state.view.y = first.y + go.dy * stride * k;
                  if (k < taken) { model.tick(state, []); continue; }
                  if (k === taken) {
                    // The edge nearest as the view stands at this tick, of two equal the first in the order of
                    // EDGES, but for left and right equal: straight above or below the view's middle he goes to
                    // the side the rider faces (src/scenes/level/model.ts, startGoing: "the body and its cue
                    // leave by one border"; the tie's own test stands above, "the tie was decided both ways").
                    // And where a going to that edge as it stands now would end, a body's width past it.
                    // Row O3283: at the start view 0.67 the upright phone's view is narrow enough that an elite
                    // put near its top or bottom edge, taken late in a warning whose view went with the rider,
                    // stands nearer the two sides than either end, and exactly as near to one as the other.
                    const least = inside(state, e.pos.x, e.pos.y);
                    let nearest: Edge = EDGES[0];
                    for (const other of EDGES) if (least[other] < least[nearest]) nearest = other;
                    if (nearest === 'left' && least.right === least.left && state.rider.facing > 0) nearest = 'right';
                    way = WAY[nearest];
                    oldEnd = { x: e.pos.x + way.dx * (least[nearest] + 2 * radius), y: e.pos.y + way.dy * (least[nearest] + 2 * radius) };
                    model.tick(state, [withdraw(state, e)]);
                    const it = shown(model, state, id, 1);
                    if (it) {
                      expect(Math.cos(it.angle), what).toBeCloseTo(way.dx, 12);
                      expect(Math.sin(it.angle), what).toBeCloseTo(way.dy, 12);
                    }
                    // Taken at the warning's first tick he stood a body's half inside the view: he is listed.
                    if (taken === 0) expect(it, what).toBeDefined();
                    listedBefore = it !== undefined;
                    if (listedBefore) seenGoing++;
                    continue;
                  }
                  model.tick(state, []);
                  const listed = shown(model, state, id, 1) !== undefined;
                  if (listed) seenGoing++;
                  else if (listedBefore) {
                    // He went off in this tick. In the last picture of it that lists him (found by halving,
                    // from the tick's start, where he is listed as at the end of the tick before) the whole of
                    // his body is outside the picture: he is not taken away in sight.
                    let lo = 0;
                    let hi = 1;
                    expect(shown(model, state, id, lo), `${what}: listed at the start of tick ${k}`).toBeDefined();
                    for (let i = 0; i < HALVINGS; i++) {
                      const mid = (lo + hi) / 2;
                      if (shown(model, state, id, mid)) lo = mid;
                      else hi = mid;
                    }
                    const it = shown(model, state, id, lo)!;
                    const cam = model.camera;
                    // Past his own edge, or past another the view left him behind at: how far his middle lies
                    // outside the picture, side to side or top to bottom.
                    const past = Math.max(Math.abs(it.x - cam.x) - cam.w / 2, Math.abs(it.y - cam.y) - cam.h / 2);
                    expect(past, `${what}: his body is past the edge when he is taken away, tick ${k}`).toBeGreaterThan(radius);
                    offs++;
                  }
                  listedBefore = listed;
                }
                // The warning's end: the end of the tick before the one the rules hold for it. None is listed,
                // and so none is drawn.
                expect(state.clock.tick).toBe(state.boss.warningUntil - 1);
                expect(listedBefore, `${what}: off at the warning's end`).toBe(false);
                expect(copy(model.list(state, 1)).filter((it) => (it.flags & FLAG.leaving) !== 0), what).toEqual([]);
                if (seenGoing > 0) seen[t]!++;
                // Whether a going to the edge as it stood when he was taken would have left him in the picture at the end.
                const end = inside(state, oldEnd.x, oldEnd.y);
                if (Math.min(end.left, end.right, end.up, end.down) > -radius) kept++;
                // The tick the warning ends at: forgotten.
                state.clock.tick = state.boss.warningUntil;
                model.tick(state, []);
                expect(shown(model, state, id, 0)).toBeUndefined();
                ran++;
              }
            }
          }
        }
      }
    }
    const each = EDGES.length * ELITE_FORMS.length * RIDES.length * [false, true].length;
    expect(ran).toBe(each * TAKEN.length);
    // Taken at the warning's first tick every one is seen going before he is off; taken later, those the
    // view had not left behind already.
    expect(seen[0]).toBe(each);
    expect(seen[1]).toBeGreaterThan(0);
    // The test bites: in some of these a going to the edge as it stood when he was taken would have ended in sight.
    expect(kept).toBeGreaterThan(0);
    // Every one that was seen going went off in sight of the test at least once.
    expect(offs).toBeGreaterThanOrEqual(seen[0]!);
  }, LONG_TEST_MS);

  it('draws him with no health mark, and lists the gold cue of his going as an item of its own (R36): the kind ring, the look going', () => {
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
      const marks = (): number => model.list(state, 0).filter((o) => o.kind === 'health' && o.id === e.id).length;
      const cues = (alpha = 0): DrawItem[] => copy(model.list(state, alpha).filter((o) => o.kind === 'ring' && o.look === RING_GOING));
      const markedAlive = marks();
      // No cue while he lives.
      expect(cues()).toEqual([]);
      state.clock.tick++;
      const born = state.clock.tick;
      model.tick(state, [withdraw(state, e)]);
      const going = shown(model, state, e.id)!;
      const parts = (it: DrawItem) => { const rec = recorder(); rowOf(it.kind).parts(it, rec.sink); return rec.parts; };
      const was = parts(alive);
      const now = parts(going);
      // The health mark is an item of its own (the row `health`, R38): one for him alive, none for him going.
      expect(markedAlive).toBe(1);
      expect(marks()).toBe(0);
      // The body's own row lays no part of a health mark, alive or going, and no part of the cue: every part
      // of the living body is there still, and no other.
      const health = (list: typeof was) => list.filter((p) => p.colour === COLOUR.hpBack || p.colour === COLOUR.hpFill).length;
      expect(health(was)).toBe(0);
      expect(health(now)).toBe(0);
      expect(now.map((p) => p.shape)).toEqual(was.map((p) => p.shape));
      // The cue: one item, his id, his form, his shown place, his radius, his way.
      const [cue, ...more] = cues();
      expect(more).toEqual([]);
      expect([cue!.id, cue!.form, cue!.x, cue!.y, cue!.size, cue!.facing, cue!.flags]).toEqual([e.id, form, going.x, going.y, going.size, going.facing, 0]);
      expect(Math.cos(cue!.angle)).toBeCloseTo(WAY.right.dx, 12);
      expect(Math.sin(cue!.angle)).toBeCloseTo(WAY.right.dy, 12);
      expect(cue!.angle).toBe(going.angle);
      // How far over his place the top of a health mark of his form is, as the coming's cue says it (the
      // lead's YES of Dec 3, 2026, 2:35 PM MT): the stand-in's where no painter stands. He has no mark now.
      expect(FORMS_WITH_HEALTH).toContain(form);
      expect(cue!.size2).toBe(healthBarTop(form === 'namedElite', e.radius));
      expect(cue!.size2).toBeGreaterThan(e.radius);
      // Among the scene's own marks: over every body, mark of health, the knight, shot and weapon's shape.
      const list = model.list(state, 0);
      const at = list.findIndex((o) => o.kind === 'ring' && o.look === RING_GOING);
      for (const [i, o] of list.entries()) {
        if (['enemy', 'health', 'rider', 'shot', 'shape'].includes(o.kind)) expect(i, o.kind).toBeLessThan(at);
        if (o.kind === 'number') expect(i, o.kind).toBeGreaterThan(at);
      }
      // `t`: the share of his going that is spent, by the rules' ticks, between two ticks too.
      const end = born + lasts;
      for (const alpha of SHARES) expect(cues(alpha)[0]!.t).toBeCloseTo(alpha / (end - born), 12);
      // Past his halt he goes, and the cue goes with him between two ticks.
      for (let i = 0; i <= halt; i++) {
        state.clock.tick++;
        model.tick(state, []);
      }
      const spent = state.clock.tick - born;
      const places = new Set<number>();
      for (const alpha of SHARES) {
        const c = cues(alpha)[0]!;
        const body = shown(model, state, e.id, alpha)!;
        expect(c.t).toBeCloseTo((spent + alpha) / (end - born), 12);
        expect([c.x, c.y]).toEqual([body.x, body.y]);
        places.add(c.x);
      }
      expect(places.size).toBe(SHARES.length);
      // The stand-in of the cue: gold points ahead of him, the way he goes, outside his body, pointing that way.
      const laid = parts(cue!);
      expect(laid.length).toBeGreaterThan(1);
      for (const p of laid) {
        expect([p.shape, p.colour]).toEqual(['tri', COLOUR.elite]);
        expect(p.x - going.x).toBeGreaterThan(going.size);
        expect(p.y).toBeCloseTo(going.y, 12);
        expect(Math.cos(p.rot)).toBeCloseTo(WAY.right.dx, 12);
      }
      // A painter named for the look takes the cue whole: the scene lays nothing of its own for it.
      const seen: { look: string; form: string; id: number }[] = [];
      register('ring', RING_GOING, ANY, (it) => { seen.push({ look: it.look, form: it.form, id: it.id }); });
      try {
        const rec = recorder();
        expect(layItem(cue!, rec.sink)).toBe(true);
        expect(rec.parts).toEqual([]);
        expect(seen).toEqual([{ look: RING_GOING, form, id: e.id }]);
        // The going's stand-in stays named while his body's row is not painted whole, and while the cue of
        // an elite coming on, which the same stand-in draws, is not painted; it goes with the three.
        expect(standInIdsLeft().has(GOING_STAND_IN)).toBe(true);
        register('enemy', ANY, ANY, () => {});
        expect(standInIdsLeft().has(GOING_STAND_IN)).toBe(true);
        register('ring', RING_COMING, ANY, () => {});
        expect(standInIdsLeft().has(GOING_STAND_IN)).toBe(false);
        unregister('ring', RING_GOING, ANY);
        expect(standInIdsLeft().has(GOING_STAND_IN)).toBe(true);
      } finally {
        unregister('ring', RING_GOING, ANY);
        unregister('ring', RING_COMING, ANY);
        unregister('enemy', ANY, ANY);
      }
      // Off the list with him: forgotten at the warning's end.
      state.clock.tick = end;
      model.tick(state, []);
      expect(cues()).toEqual([]);
      expect(shown(model, state, e.id)).toBeUndefined();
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
