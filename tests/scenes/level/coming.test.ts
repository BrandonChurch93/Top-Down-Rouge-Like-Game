// The gold cue of an elite that comes on through an edge of the view (kinds.ts, RING_COMING; model.ts,
// comingWay; kit/REQUESTS.md R67): an item of its own on the kind `ring`, the look `coming`, for a first
// arrival, a re-entry from far behind and a return after a middle boss alike (game-plan/ENEMIES-elites.md
// l.18; game-plan/ENEMIES-bosses.md l.71), read from the body as the rules write it (Enemy.onScreenTick).
// Every expected number is read from the data or worked out here from the state.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, InputEvent, State } from '../../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart, viewOf } from '../../../src/sim/index';
import type { WorldItem } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, FORMS_WITH_HEALTH, RING_COMING, RING_GOING, eliteComingFromL, eliteComingS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { STANDS_AT, SceneModel, shareOf } from '../../../src/scenes/level/model';
import { COLOUR, healthBarTop } from '../../../src/scenes/level/standin-style';
import { layItem, rowOf } from '../../../src/scenes/level/table';
import { hudSafe } from '../../../src/ui/edge-marker';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** The slack of a sum of floats, no number of the game. */
const SLACK = 1e-9;
/** Shares of the way between two ticks a picture is asked at: no number of the game. */
const SHARES = [0, 0.25, 0.5, 0.75] as const;
/** How long the test on the real rules may take, in milliseconds of the machine: no number of the game. */
const LONG_TEST_MS = 240_000;

const EDGES = ['left', 'right', 'up', 'down'] as const;
type Edge = (typeof EDGES)[number];
/** The way into the view through each edge. */
const INTO: Record<Edge, { dx: number; dy: number }> = { left: { dx: 1, dy: 0 }, right: { dx: -1, dy: 0 }, up: { dx: 0, dy: 1 }, down: { dx: 0, dy: -1 } };

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number): number => Math.min(Math.max(v, lo), hi);

/**
 * How far inside the edge of the view he comes through the plan's border lies (game-plan/BALANCE-feel.md
 * l.405; the lead's ruling of Dec 9, 2026, 4:55 AM MT: along his way the second place lies on that border):
 * the other markers' own read (src/ui/edge-marker.ts, hudSafe), no inset typed.
 */
function borderIn(view: State['view'], edge: Edge): number {
  const s = hudSafe(view);
  return edge === 'left' ? s.left - (view.x - view.w / 2) : edge === 'right' ? view.x + view.w / 2 - s.right : edge === 'up' ? s.top - (view.y - view.h / 2) : view.y + view.h / 2 - s.bottom;
}

/** How far outside an edge the rules bring an elite on: the spawn margin and his radius (src/sim/director/index.ts). */
const outBy = (e: Enemy): number => settingNumber('spawn_ring_margin_L') + e.radius;

/** Put a body outside one edge of the view, as far as the rules bring one on, not yet on screen. */
function putOut(state: State, e: Enemy, edge: Edge, more = 0): void {
  const v = state.view;
  const out = outBy(e) + more;
  const x = edge === 'left' ? v.x - v.w / 2 - out : edge === 'right' ? v.x + v.w / 2 + out : v.x;
  const y = edge === 'up' ? v.y - v.h / 2 - out : edge === 'down' ? v.y + v.h / 2 + out : v.y;
  e.pos = { x, y };
  e.prev = { x, y };
  e.vel = { x: 0, y: 0 };
  e.onScreenTick = -1;
}

/** Not the whole of his box outside the view: the rules' own word for "on screen" (game-plan/BALANCE-feel.md l.404). */
function onScreen(state: State, e: Enemy): boolean {
  const v = state.view;
  return Math.max(Math.abs(e.pos.x - v.x) - v.w / 2 - e.radius, Math.abs(e.pos.y - v.y) - v.h / 2 - e.radius) < 0;
}

/**
 * His place is in the field, the view less the top strip the rules hold (the lead's YES of Dec 9, 2026, 7:56
 * AM MT: "the time counted from the first step his PLACE is in the field"; game-plan/BALANCE-feel.md l.405).
 */
function placeIn(state: State, e: Enemy): boolean {
  const v = state.view;
  return Math.abs(e.pos.x - v.x) < v.w / 2 && e.pos.y > v.y - v.h / 2 + v.base.hudTop * v.zoom && e.pos.y < v.y + v.h / 2;
}
/**
 * The tick the cue's time runs from, asked once at every tick after the scene's: the first tick the rules
 * have him on screen and his place is in the field (the rules' own tick, where that is the first tick they
 * have him); -1 until then.
 */
function timer(): (state: State, e: Enemy) => number {
  let from = -1;
  let waited = false;
  return (state, e) => {
    if (from >= 0 || e.onScreenTick < 0) return from;
    if (placeIn(state, e)) from = waited ? state.clock.tick : e.onScreenTick;
    else waited = true;
    return from;
  };
}

/** One tick as the rules run a body: the tick, where it was, its first tick on screen, then its move. */
function walk(state: State, e: Enemy, dx: number, dy: number): void {
  state.clock.tick++;
  e.prev = { x: e.pos.x, y: e.pos.y };
  if (e.onScreenTick < 0 && onScreen(state, e)) e.onScreenTick = state.clock.tick;
  e.pos = { x: e.pos.x + dx, y: e.pos.y + dy };
}

/** The cues of the list at `alpha`, as copies (the list's items are the model's own, used again). */
const cues = (model: SceneModel, state: State, alpha = 0): DrawItem[] => copy(model.list(state, alpha).filter((o) => o.kind === 'ring' && o.look === RING_COMING));
const parts = (it: DrawItem) => { const rec = recorder(); rowOf(it.kind).parts(it, rec.sink); return rec.parts; };
const eliteOf = (state: State, form: string = ELITE_FORMS[0]!): Enemy => state.enemies.find((o) => o.form === form)!;

describe('the gold cue of an elite coming on through an edge of the view', () => {
  const grace = ticksOf(eliteComingS());

  it('reads its length and its reach from the data: the arrival\'s grace, the spawn margin', () => {
    expect(eliteComingS()).toBe(settingNumber('arrival_grace_s'));
    expect(eliteComingFromL()).toBe(settingNumber('spawn_ring_margin_L'));
    expect(grace).toBeGreaterThan(1);
  });

  it('lists none in the scene as it stands, none for an elite it first sees on screen, none for a body of another form outside', () => {
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const model = new SceneModel();
    model.tick(state, []);
    expect(state.enemies.filter((o) => ELITE_FORMS.includes(o.form)).length).toBeGreaterThan(0);
    expect(cues(model, state)).toEqual([]);
    // An elite first seen in his arrival's grace, on screen already: no cue (no edge he came through is known).
    const e = eliteOf(state);
    e.onScreenTick = state.clock.tick;
    state.clock.tick++;
    model.tick(state, []);
    expect(cues(model, state)).toEqual([]);
    // A body of another form, outside and not yet on screen.
    const other = state.enemies.find((o) => !ELITE_FORMS.includes(o.form))!;
    putOut(state, other, 'left');
    state.clock.tick++;
    model.tick(state, []);
    expect(cues(model, state)).toEqual([]);
  });

  it('lists one outside each edge, in every window of Phase 1 and for each form: his id, form, place, radius, the way into the view, his place held to the view, among the scene\'s own marks', () => {
    for (const n of PHASE_1_WINDOWS) {
      for (const edge of EDGES) {
        for (const form of ELITE_FORMS) {
          const state = demoScene(aspectOf(n)).state;
          const e = eliteOf(state, form);
          expect(e, `the demo state has a body of the form ${form}`).toBeDefined();
          putOut(state, e, edge);
          const model = new SceneModel();
          model.tick(state, []);
          const [cue, ...more] = cues(model, state);
          expect(more).toEqual([]);
          expect([cue!.id, cue!.form, cue!.x, cue!.y, cue!.size, cue!.flags, cue!.t]).toEqual([e.id, form, e.pos.x, e.pos.y, e.radius, 0, 0]);
          expect(Math.cos(cue!.angle)).toBeCloseTo(INTO[edge].dx, 12);
          expect(Math.sin(cue!.angle)).toBeCloseTo(INTO[edge].dy, 12);
          // His place held to the plan's border: inside the edge he comes through, at his own place along it.
          const v = state.view;
          const safe = hudSafe(v);
          expect([cue!.x2, cue!.y2]).toEqual([clamp(e.pos.x, safe.left, safe.right), clamp(e.pos.y, safe.top, safe.bottom)]);
          expect(Math.hypot(cue!.x2 - cue!.x, cue!.y2 - cue!.y)).toBeCloseTo(outBy(e) + borderIn(v, edge), 9);
          // Among the scene's own marks: over every body, mark of health, the knight, shot and weapon's shape,
          // and over the numbers, which lie under the shots (the lead's ruling of Dec 12, 2026, 10:37 PM MT,
          // scene231; shot-over-shapes.test.ts) while a gold cue stays over them.
          const list = model.list(state, 0);
          const at = list.findIndex((o) => o.kind === 'ring' && o.look === RING_COMING);
          for (const [i, o] of list.entries()) {
            if (['enemy', 'health', 'rider', 'shot', 'shape', 'number'].includes(o.kind) || (o.kind === 'ring' && o.look === RING_GOING)) expect(i, o.kind).toBeLessThan(at);
          }
          // Left behind farther out than the rules brought him on by more than his body's own allowance, he is not
          // the scene's to point at. He goes there by a step of his own (where he was is said, as the rules say
          // it of a move): set there by the rules he would be laid anew, and a cue is owed from where they lay
          // him (tests/scenes/level/coming-laid-far.test.ts).
          const off = Math.max(v.w, v.h);
          walk(state, e, -INTO[edge].dx * off, -INTO[edge].dy * off);
          model.tick(state, []);
          expect(e.onScreenTick).toBeLessThan(0);
          expect(cues(model, state)).toEqual([]);
          // And listed again where he is back at the margin.
          putOut(state, e, edge);
          state.clock.tick++;
          model.tick(state, []);
          expect(cues(model, state).map((c) => c.id)).toEqual([e.id]);
        }
      }
    }
  });

  it('holds t at 0 until the rules have him on screen and his place is in the field, then runs it over the arrival\'s grace between two ticks too, holds his second place to the view, and is gone at the grace\'s end', () => {
    for (const edge of EDGES) {
      const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
      const e = eliteOf(state);
      putOut(state, e, edge);
      const model = new SceneModel();
      model.tick(state, []);
      // His step: a Run-class body's of one tick (any step would do; this one is read).
      const step = settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s') * stepSeconds();
      const waited = Math.ceil(outBy(e) / step);
      let risen = 0;
      let outside = 0;
      let ended = false;
      const fromOf = timer();
      let from = -1;
      for (let i = 0; i < waited + grace + grace && !ended; i++) {
        walk(state, e, INTO[edge].dx * step, INTO[edge].dy * step);
        model.tick(state, []);
        const now = state.clock.tick;
        const v = state.view;
        from = fromOf(state, e);
        for (const alpha of SHARES) {
          const spent = from < 0 ? 0 : (now + alpha - from) / grace;
          const got = cues(model, state, alpha);
          if (spent >= 1) {
            expect(got, `tick ${now} share ${alpha}`).toEqual([]);
            ended = true;
            continue;
          }
          expect(got.length, `tick ${now} share ${alpha}`).toBe(1);
          const c = got[0]!;
          const x = lerp(e.prev.x, e.pos.x, alpha);
          const y = lerp(e.prev.y, e.pos.y, alpha);
          expect([c.x, c.y]).toEqual([x, y]);
          expect(c.t).toBeCloseTo(spent, 12);
          const safe = hudSafe(v);
          expect([c.x2, c.y2]).toEqual([clamp(x, safe.left, safe.right), clamp(y, safe.top, safe.bottom)]);
          expect(Math.cos(c.angle)).toBeCloseTo(INTO[edge].dx, 12);
          expect(Math.sin(c.angle)).toBeCloseTo(INTO[edge].dy, 12);
          if (c.x2 !== c.x || c.y2 !== c.y) outside++;
          if (spent > 0) risen++;
          // The side he is drawn with is his body's, where his body is listed.
          const body = model.list(state, alpha).find((o) => o.kind === 'enemy' && o.id === e.id);
          if (body) expect(c.facing).toBe(body.facing);
        }
      }
      // The test bites: he was seen outside, seen with his arrival under way, and seen done.
      expect(outside).toBeGreaterThan(0);
      expect(risen).toBeGreaterThan(SHARES.length);
      expect(ended).toBe(true);
      // Done: at the first tick past his grace and after it, no cue. The time began his radius after the
      // rules' tick, where his place crossed the edge.
      expect(from).toBeGreaterThan(e.onScreenTick);
      expect(from - e.onScreenTick).toBeLessThanOrEqual(Math.ceil(e.radius / step) + 1);
      expect(state.clock.tick).toBeGreaterThanOrEqual(from + grace - 1);
      state.clock.tick = from + grace;
      model.tick(state, []);
      for (const alpha of SHARES) expect(cues(model, state, alpha)).toEqual([]);
    }
  }, LONG_TEST_MS);

  it('keeps the way of his last tick outside: set anew while he waits outside, whatever edge is nearest then, and kept once he is on screen', () => {
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const e = eliteOf(state);
    const model = new SceneModel();
    const way = (): [number, number] => { const c = cues(model, state)[0]!; return [Math.round(Math.cos(c.angle)), Math.round(Math.sin(c.angle))]; };
    for (const edge of EDGES) {
      putOut(state, e, edge);
      state.clock.tick++;
      model.tick(state, []);
      expect(way(), edge).toEqual([INTO[edge].dx, INTO[edge].dy]);
    }
    // The view moves under him while he waits: outside its left edge now, where he was outside its lower one.
    const last = EDGES[EDGES.length - 1]!;
    expect(last).toBe('down');
    state.view.x = e.pos.x + state.view.w / 2 + outBy(e);
    state.view.y = e.pos.y;
    state.clock.tick++;
    model.tick(state, []);
    expect(way()).toEqual([INTO.left.dx, INTO.left.dy]);
    // On screen: the way stands, though another edge is nearer now.
    walk(state, e, outBy(e), 0);
    walk(state, e, 0, 0);
    expect(e.onScreenTick).toBeGreaterThanOrEqual(0);
    e.pos = { x: state.view.x, y: state.view.y - state.view.h / 2 + e.radius };
    e.prev = { x: e.pos.x, y: e.pos.y };
    model.tick(state, []);
    expect(cues(model, state).length).toBe(1);
    expect(way()).toEqual([INTO.left.dx, INTO.left.dy]);
  });

  it('begins anew at a re-entry (the rules set his first tick on screen back to none), in his grace or after it', () => {
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const e = eliteOf(state);
    const model = new SceneModel();
    putOut(state, e, 'right');
    model.tick(state, []);
    // On screen, his grace under way.
    walk(state, e, -outBy(e) - e.radius, 0);
    walk(state, e, 0, 0);
    walk(state, e, 0, 0);
    model.tick(state, []);
    const under = cues(model, state)[0]!;
    expect(under.t).toBeGreaterThan(0);
    // Taken back outside in his grace (src/sim/enemies/index.ts: the far-behind recovery writes -1 again).
    putOut(state, e, 'up');
    state.clock.tick++;
    model.tick(state, []);
    let c = cues(model, state)[0]!;
    expect(c.t).toBe(0);
    expect([Math.round(Math.cos(c.angle)), Math.round(Math.sin(c.angle))]).toEqual([INTO.up.dx, INTO.up.dy]);
    // In, and his grace spent: no cue. Then outside again: a fresh one.
    walk(state, e, 0, outBy(e) + e.radius);
    walk(state, e, 0, 0);
    state.clock.tick = e.onScreenTick + grace;
    model.tick(state, []);
    expect(cues(model, state)).toEqual([]);
    putOut(state, e, 'down');
    state.clock.tick++;
    model.tick(state, []);
    c = cues(model, state)[0]!;
    expect(c.t).toBe(0);
    expect([Math.round(Math.cos(c.angle)), Math.round(Math.sin(c.angle))]).toEqual([INTO.down.dx, INTO.down.dy]);
  });

  it('is gone with him: marked gone, off the rules\' list, and forgotten at reset()', () => {
    const begun = (): { model: SceneModel; state: State; e: Enemy } => {
      const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
      const e = eliteOf(state);
      putOut(state, e, 'left');
      const model = new SceneModel();
      model.tick(state, []);
      expect(cues(model, state).map((c) => c.id)).toEqual([e.id]);
      return { model, state, e };
    };
    const gone = begun();
    gone.e.gone = true;
    expect(cues(gone.model, gone.state)).toEqual([]);
    gone.state.clock.tick++;
    gone.model.tick(gone.state, []);
    expect(cues(gone.model, gone.state)).toEqual([]);
    const off = begun();
    off.state.enemies = off.state.enemies.filter((o) => o.id !== off.e.id);
    expect(cues(off.model, off.state)).toEqual([]);
    off.state.clock.tick++;
    off.model.tick(off.state, []);
    expect(cues(off.model, off.state)).toEqual([]);
    // reset(): he stands on screen in his grace, and the model that forgot him sees him there first.
    const again = begun();
    walk(again.state, again.e, outBy(again.e) + again.e.radius, 0);
    walk(again.state, again.e, 0, 0);
    again.model.tick(again.state, []);
    expect(cues(again.model, again.state).length).toBe(1);
    again.model.reset();
    again.state.clock.tick++;
    again.model.tick(again.state, []);
    expect(cues(again.model, again.state)).toEqual([]);
  });

  it('is drawn by the going\'s stand-in: gold points the way he comes, inside the view while he is outside it, ahead of his body as the going\'s once he is in, with no leap between; a painter named for the look takes it whole', () => {
    for (const edge of EDGES) {
      const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
      const e = eliteOf(state);
      putOut(state, e, edge);
      const model = new SceneModel();
      model.tick(state, []);
      const v = state.view;
      const into = INTO[edge];
      // How far inside the edge he comes through a place lies.
      const inside = (x: number, y: number): number => (edge === 'left' ? x - (v.x - v.w / 2) : edge === 'right' ? v.x + v.w / 2 - x : edge === 'up' ? y - (v.y - v.h / 2) : v.y + v.h / 2 - y);
      const step = outBy(e) / grace;
      let before: { x: number; y: number }[] | null = null;
      let outside = 0;
      let within = 0;
      for (let i = 0; i < grace + grace; i++) {
        const cue = cues(model, state)[0];
        if (!cue) break;
        const laid = parts(cue);
        expect(laid.length).toBeGreaterThan(1);
        for (const p of laid) {
          expect([p.shape, p.colour, p.alpha]).toEqual(['tri', COLOUR.elite, 1]);
          expect(Math.cos(p.rot)).toBeCloseTo(into.dx, 12);
          expect(Math.sin(p.rot)).toBeCloseTo(into.dy, 12);
          // Inside the view by its own size at the least, and ahead of his body.
          expect(inside(p.x, p.y)).toBeGreaterThanOrEqual(p.sx - SLACK);
          expect((p.x - cue.x) * into.dx + (p.y - cue.y) * into.dy).toBeGreaterThan(cue.size);
        }
        const going = parts({ ...cue, look: RING_GOING });
        if (cue.x2 !== cue.x || cue.y2 !== cue.y) {
          outside++;
          // Outside by the whole margin, the going's own points would lie nearer the edge or outside it: these do not.
          if (i === 0) expect(inside(laid[0]!.x, laid[0]!.y)).toBeGreaterThan(inside(going[0]!.x, going[0]!.y));
        } else {
          within++;
          // Once the edge lies behind the going's own places, he is drawn as the going is.
          if (inside(going[0]!.x, going[0]!.y) >= going[0]!.sx) expect(laid).toEqual(going);
        }
        // No leap: between two ticks no point moves farther than he does.
        if (before) for (const [k, p] of laid.entries()) expect(Math.hypot(p.x - before[k]!.x, p.y - before[k]!.y)).toBeLessThanOrEqual(step + SLACK);
        before = laid.map((p) => ({ x: p.x, y: p.y }));
        walk(state, e, into.dx * step, into.dy * step);
        model.tick(state, []);
      }
      expect(outside).toBeGreaterThan(0);
      expect(within).toBeGreaterThan(0);
    }
    // A painter named for the look takes the cue whole, with his place held to the view on the item.
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const e = eliteOf(state);
    putOut(state, e, 'right');
    const model = new SceneModel();
    model.tick(state, []);
    const cue = cues(model, state)[0]!;
    const got: WorldItem[] = [];
    register('ring', RING_COMING, ANY, (it) => { got.push({ ...it }); });
    try {
      const rec = recorder();
      expect(layItem(cue, rec.sink)).toBe(true);
      expect(rec.parts).toEqual([]);
      expect(got.map((it) => [it.kind, it.look, it.form, it.id, it.x, it.y, it.x2, it.y2, it.size, it.angle, it.t])).toEqual([['ring', RING_COMING, e.form, e.id, cue.x, cue.y, cue.x2, cue.y2, e.radius, cue.angle, 0]]);
    } finally {
      unregister('ring', RING_COMING, ANY);
    }
  });

  it('is listed on a run of the real rules at the first elite\'s arrival: from the tick the rules say he arrived, t 0 while his place is outside, then over his grace, and gone at its end', () => {
    const sim = createSim({ ...firstRideStart(), view: viewOf(aspectOf(PHASE_1_WINDOWS[0])), keptAlive: true }, 1, 'computer', buildModules());
    const model = new SceneModel();
    // The length of the test's ride at the most, standing still and taking the first card of each hand: a
    // length of the test, no number of the game.
    const RIDE_TICKS = ticksOf(settingNumber('arrival_grace_s')) * 1024;
    let arrived = -1;
    let id = -1;
    let outside = 0;
    let risen = 0;
    let done = false;
    const fromOf = timer();
    for (let i = 0; i < RIDE_TICKS && !done; i++) {
      const overlay = sim.state.run.overlay;
      const inputs: InputEvent[] = overlay !== null && overlay.kind === 'hand' && sim.state.run.gateTick >= overlay.inputFrom ? [{ type: 'pick', position: 0, tick: sim.state.run.gateTick }] : [];
      const report = sim.step(inputs);
      model.tick(sim.state, report.events);
      const state = sim.state;
      const now = state.clock.tick;
      for (const ev of report.events) {
        if (ev.type !== 'eliteArrived' || arrived >= 0) continue;
        arrived = now;
        id = ev.id;
      }
      const got = cues(model, state);
      if (arrived < 0) {
        expect(got).toEqual([]);
        continue;
      }
      const e = state.enemies.find((o) => o.id === id);
      expect(e, `the elite ${id} stands at tick ${now}`).toBeDefined();
      const own = got.filter((c) => c.id === id);
      // The picture's own moment: the tick's start while the world runs, the tick itself while it stands under a
      // hand (model.ts, shareOf: a world that stands is drawn at alpha 1).
      const at = shareOf(state, 0);
      const from = fromOf(state, e!);
      const spent = from < 0 ? 0 : (now + at - from) / grace;
      if (spent >= 1) {
        expect(own).toEqual([]);
        done = true;
        continue;
      }
      expect(own.length, `tick ${now}`).toBe(1);
      const c = own[0]!;
      const v = state.view;
      expect([c.form, c.size, c.flags]).toEqual([e!.form, e!.radius, 0]);
      // His place at the picture's own moment.
      const drawn = at === STANDS_AT ? e!.pos : e!.prev;
      expect([c.x, c.y]).toEqual([drawn.x, drawn.y]);
      expect(c.t).toBeCloseTo(spent, 12);
      // Held to the plan's border in the view of THIS picture (the model's camera at the picture's own moment:
      // a field that starts closer drifts between two ticks), under the top strip the rules hold.
      const cam = model.camera;
      const safe = hudSafe({ ...v, x: cam.x, y: cam.y, w: cam.w, h: cam.h });
      expect([c.x2, c.y2]).toEqual([clamp(c.x, safe.left, safe.right), clamp(c.y, safe.top, safe.bottom)]);
      // The way he comes is into the view, along one of its two axes.
      expect(Math.abs(Math.cos(c.angle)) + Math.abs(Math.sin(c.angle))).toBeCloseTo(1, 12);
      // The stand-in's points lie inside the view at every tick of the cue.
      for (const p of parts(c)) {
        expect(Math.abs(p.x - v.x)).toBeLessThan(v.w / 2);
        expect(Math.abs(p.y - v.y)).toBeLessThan(v.h / 2);
      }
      if (e!.onScreenTick < 0) {
        outside++;
        expect((v.x - c.x) * Math.cos(c.angle) + (v.y - c.y) * Math.sin(c.angle)).toBeGreaterThan(0);
        expect(Math.hypot(c.x2 - c.x, c.y2 - c.y)).toBeGreaterThan(0);
      } else risen++;
    }
    // The test bites: an elite arrived, was seen outside the view with his cue, then in his grace, then done.
    expect(arrived).toBeGreaterThan(0);
    expect(outside).toBeGreaterThan(0);
    expect(risen).toBeGreaterThan(1);
    expect(done).toBe(true);
  }, LONG_TEST_MS);

  it('counts the cue\'s time from the first tick his place is in the field: t 0 while the rules have him on screen and his place is behind the top HUD strip or outside an edge, then his grace whole', () => {
    // A strip to try: a share of the test's own, no number of the game.
    const STRIP_SHARE = 0.125;
    const step = settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s') * stepSeconds();
    for (const strip of [true, false]) {
      for (const edge of EDGES) {
        const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
        const e = eliteOf(state);
        const base = state.view.base;
        expect(base.hudTop).toBe(0);
        if (strip) base.hudTop = base.h * STRIP_SHARE;
        const v = state.view;
        const under = v.y - v.h / 2 + base.hudTop * v.zoom;
        putOut(state, e, edge);
        const model = new SceneModel();
        model.tick(state, []);
        // The first tick his place is in the field (the view less the strip), with the rules' word for him.
        let from = -1;
        let hidden = 0;
        let ended = false;
        const most = Math.ceil((outBy(e) + base.hudTop * v.zoom + e.radius + e.radius) / step) + grace + grace;
        for (let i = 0; i < most && !ended; i++) {
          walk(state, e, INTO[edge].dx * step, INTO[edge].dy * step);
          model.tick(state, []);
          const now = state.clock.tick;
          if (from < 0 && e.onScreenTick >= 0 && placeIn(state, e)) from = now;
          if (e.onScreenTick >= 0 && from < 0) hidden++;
          for (const alpha of SHARES) {
            const spent = from < 0 ? 0 : (now + alpha - from) / grace;
            const got = cues(model, state, alpha);
            if (spent >= 1) {
              expect(got, `${edge} tick ${now} share ${alpha}`).toEqual([]);
              ended = true;
              continue;
            }
            expect(got.length, `${edge} tick ${now} share ${alpha}`).toBe(1);
            expect(got[0]!.t, `${edge} tick ${now} share ${alpha}`).toBeCloseTo(spent, 12);
          }
        }
        expect(ended, edge).toBe(true);
        // The rules had him on screen for ticks in which his place was not in the field, and the cue stood
        // at 0 through them; its time began after the rules' tick and ran whole. Through every edge: as many
        // ticks as his radius is deep at his step; from above behind a strip, as the strip and his radius.
        expect(hidden, `${edge}, a strip: ${strip}`).toBeGreaterThan(0);
        expect(from, `${edge}, a strip: ${strip}`).toBe(e.onScreenTick + hidden);
        const deep = e.radius + (strip && edge === 'up' ? under - (v.y - v.h / 2) : 0);
        expect(hidden, `${edge}, a strip: ${strip}`).toBeGreaterThanOrEqual(Math.floor(deep / step) - 1);
        expect(hidden, `${edge}, a strip: ${strip}`).toBeLessThanOrEqual(Math.ceil(deep / step) + 1);
      }
    }
  }, LONG_TEST_MS);

  it('holds the cue clear of the top HUD strip the rules hold (State.view.base.hudTop times the zoom), and says how far over him the top of his health mark is', () => {
    // A strip and a zoom to try: shares of the test's own, no numbers of the game.
    const STRIP_SHARE = 0.125;
    const ZOOMS = [1, 1.5] as const;
    for (const n of PHASE_1_WINDOWS) {
      for (const zoom of ZOOMS) {
        for (const form of ELITE_FORMS) {
          const state = demoScene(aspectOf(n)).state;
          const e = eliteOf(state, form);
          const base = state.view.base;
          // RED CONTROL: with no strip the cue of one that comes from above lies on the plan's border under the view's own top edge.
          putOut(state, e, 'up');
          let model = new SceneModel();
          model.tick(state, []);
          expect(base.hudTop).toBe(0);
          expect(cues(model, state)[0]!.y2).toBe(hudSafe(state.view).top);
          const bare = borderIn(state.view, 'up');
          // The window at 1.00x with a strip, and a zoom that stands: w and h as the loop writes them.
          base.hudTop = base.h * STRIP_SHARE;
          state.view.zoom = zoom;
          state.view.w = base.w * zoom;
          state.view.h = base.h * zoom;
          const v = state.view;
          for (const edge of EDGES) {
            putOut(state, e, edge);
            model = new SceneModel();
            model.tick(state, []);
            const [cue] = cues(model, state);
            expect([cue!.x, cue!.y]).toEqual([e.pos.x, e.pos.y]);
            const safe = hudSafe(v);
            expect([cue!.x2, cue!.y2], `${n} ${form} ${edge} x${zoom}`).toEqual([clamp(e.pos.x, safe.left, safe.right), clamp(e.pos.y, safe.top, safe.bottom)]);
            // From above: under the strip, a strip's height in L of the view shown below the view's top, and
            // under its foot by what the border lies under a top with no strip.
            if (edge === 'up') expect(cue!.y2 - (v.y - v.h / 2)).toBeCloseTo(base.hudTop * zoom + bare, 12);
            // The top of his health mark, over his place: the stand-in's where no painter stands, and over the
            // middle of the mark the list holds for him.
            expect(FORMS_WITH_HEALTH).toContain(form);
            expect(cue!.size2).toBe(healthBarTop(form === 'namedElite', e.radius));
          }
          // Inside the view and behind the strip: held under it, on the border; inside and clear of both: his own place.
          for (const [dy, y2] of [[base.hudTop * zoom / 2, hudSafe(v).top], [base.hudTop * zoom * 2, v.y - v.h / 2 + base.hudTop * zoom * 2]] as const) {
            putOut(state, e, 'up');
            e.pos = { x: v.x, y: v.y - v.h / 2 + dy };
            e.prev = { ...e.pos };
            model = new SceneModel();
            model.tick(state, []);
            const list = copy(model.list(state, 0));
            const cue = list.find((o) => o.kind === 'ring' && o.look === RING_COMING)!;
            expect([cue.x2, cue.y2]).toEqual([e.pos.x, y2]);
            const health = list.find((o) => o.kind === 'health' && o.id === e.id);
            if (health) expect(cue.size2).toBeGreaterThan(cue.y - health.y);
          }
        }
      }
    }
  });
});
