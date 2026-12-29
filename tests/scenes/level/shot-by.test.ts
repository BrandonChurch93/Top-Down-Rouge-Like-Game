// WHOSE MISSILE A SHOT IS (src/contracts/world.ts, WorldItem.by; the lead's ct86 of Dec 10, 2026, 10:04 PM MT,
// on the effects' painter's ask; the lead's sc201 of 10:39 PM MT): the item of the kind `shot` says in `by`
// the word its shooter's own item of the kind enemy says in `look`. The shooter is the body the rules name
// (makerOf of src/sim/contract/maker.ts). Held here, on the scene's demo state with missiles laid by hand:
//  - the word is the shooter's look, the same on every tick and in every picture of the flight;
//  - it stays when the shooter is gone from the state while its missile flies, and it is there for a
//    missile first seen on the tick its shooter went, where the scene saw him the tick before;
//  - it is absent, never '', where the rules name no shooter and where the scene never saw a body of that
//    id; and no item of another kind says one.
// The rule reads no view: the bed is laid at no view by name.
// No number of the game is typed: every length is the knight's radius, the ticks are the test's own.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, addHazard, solidCircle } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';
import { resumeSim } from '../../../src/sim/loop/sim';
import { made, standOutStart, step } from '../../sim/weapons/made_loop';
import { shotPainter, SPIT } from '../../../src/world/effects/shots';
import pack from '../../../public/assets/common/pack.json';

it('restores all three painted acid globs from a paused snapshot after the Toad dies', () => {
  const run = made('LA3.6', null);
  standOutStart(run);
  const { state, ctx } = run.sim;
  const { x, y } = state.rider.pos;
  const toad = run.modules.enemies.spawn(state, ctx, {
    body: 'enemy_la3_venom_toad', form: 'elite', pos: { x: x - 3.5, y },
    hpMult: 1, hp: null, slot: -1,
  });
  const volley = () => state.hazards.filter(h => h.ownerId === toad.id &&
    h.own['hand'] === 'skirmisher.shot' && h.phase === 'live');
  for (let i = 0; i < ctx.ticks(5) && !volley().length; i++) step(run);
  expect(volley()).toHaveLength(3);
  const side = volley()[2]!;
  if (side.shape.kind !== 'capsule') throw Error('Expected fan ray');
  const dx = side.shape.x1 - side.shape.x0, dy = side.shape.y1 - side.shape.y0;
  run.modules.field.raise!(state, ctx, { owner: 'field', stopsShots: true, until: state.clock.tick + ctx.ticks(3),
    shape: solidCircle(side.shape.x1 + 14*dx, side.shape.y1 + 14*dy, .14) });
  run.modules.enemies.kill(state, ctx, toad.id, null);
  for (let n = 0; n < 18 && !side.own['stopped']; n++) step(run);
  expect(side.own['stopped']).toBe(true);
  step(run, [{ type: 'pause' }]);
  const resumed = resumeSim(run.sim.saved(), run.modules);
  const s = resumed.state;
  expect(s.enemies.some(e => e.id === toad.id)).toBe(false);
  const scene = new SceneModel();
  // Render the held snapshot before another tick can retire the blocked ray.
  const shots = scene.list(s, 1).filter(q => q.kind === 'shot');
  expect(shots).toHaveLength(3);
  const paint = shotPainter(k => pack.frames[k as keyof typeof pack.frames]);
  for (const q of shots) {
    const h = s.hazards.find(h => h.id === q.id)!;
    if (h.shape.kind !== 'capsule') throw Error('Expected airborne glob');
    expect(q).toMatchObject({ by: toad.body, x: h.shape.x1, y: h.shape.y1 });
    if (q.id === side.id) expect(q.lineEnd).toEqual({ x: h.shape.x1, y: h.shape.y1 });
    const rec = recorder();
    paint(q, { ...rec.sink, now: s.clock.tick });
    expect(rec.pictures.some(p => p.frame === SPIT && p.alpha > 0)).toBe(true);
  }
  scene.tick(s, resumed.step([{ type: 'resume' }]).events);
  if (s.clock.tick === state.clock.tick) scene.tick(s, resumed.step([]).events);
  const rest = scene.list(s, 1).filter(q => q.kind === 'shot');
  expect(rest).toHaveLength(2);
  expect(rest.every(q => q.by === toad.body && q.id !== side.id)).toBe(true);
});

/** A test's own limit: a demo state and a list, nothing rides the loop. */
const TEST_MS = 60_000;
const R = riderRadius();
/** The made flight: the step of a tick in the knight's radii, the ticks flown, the ticks a made shot lives. */
const AT = { step: 0.5, ticks: 5, span: 60 } as const;
const ALPHAS = [0, 0.5, 1] as const;
const STEP = R * AT.step;

function bed(): { state: State; model: SceneModel; events: ReturnType<typeof demoScene>['events'] } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  dev.state.hazards = [];
  return { state: dev.state, model: new SceneModel(), events: dev.events };
}

/** A missile at its release beside the knight, loosed by the body `by` (the rules' word: Hazard.ownerId). */
function release(state: State, by: number): Hazard {
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  return addHazard(state, {
    ownerId: by, owner: 'enemies', attack: 'a missile of the test', class: 'Hit', phase: 'live',
    shape: { kind: 'capsule', x0: x + R * 3, y0: y - R * 3, x1: x + R * 3 + STEP, y1: y - R * 3, r: R / 4 },
    liveAt: tick, endAt: tick + AT.span, once: true, own: {}, tellAt: tick,
  });
}

/** One tick of its flight on. */
function fly(h: Hazard): void {
  const s = h.shape;
  if (s.kind !== 'capsule') throw new Error('the made missile is a capsule');
  h.shape = { kind: 'capsule', x0: s.x1, y0: s.y1, x1: s.x1 + STEP, y1: s.y1, r: s.r };
}

const shotOf = (list: readonly DrawItem[], h: Hazard): DrawItem => list.find((o) => o.kind === 'shot' && o.id === h.id)!;
/** The bodies of the demo state that the scene lists, one of each look, with the look each says. */
function shooters(state: State, model: SceneModel): { body: Enemy; look: string }[] {
  const list = copy(model.list(state, 0));
  const out: { body: Enemy; look: string }[] = [];
  for (const e of state.enemies) {
    const own = list.find((o) => o.kind === 'enemy' && o.id === e.id && o.windPart !== true);
    if (own !== undefined && own.look !== '' && !out.some((s) => s.look === own.look)) out.push({ body: e, look: own.look });
  }
  return out;
}

describe('a shot says whose missile it is: the look of the body that loosed it (WorldItem.by)', () => {
  it('the word is its shooter\'s look, the same on every tick and in every picture of the flight; two shooters, two words', () => {
    const { state, model, events } = bed();
    model.tick(state, events);
    const two = shooters(state, model).slice(0, 2);
    expect(two.length).toBe(2);
    expect(two[0]!.look).not.toBe(two[1]!.look);
    state.clock.tick++;
    const shots = two.map((s) => release(state, s.body.id));
    model.tick(state, []);
    for (let i = 0; i < AT.ticks; i++) {
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        for (const [k, h] of shots.entries()) expect(shotOf(list, h).by, `tick ${i}, picture ${alpha}, shooter ${k}`).toBe(two[k]!.look);
      }
      state.clock.tick++;
      for (const h of shots) fly(h);
      model.tick(state, []);
    }
  }, TEST_MS);

  it('the shooter goes while its missile flies: the word stays', () => {
    const { state, model, events } = bed();
    model.tick(state, events);
    const [one] = shooters(state, model);
    expect(one).toBeDefined();
    state.clock.tick++;
    const h = release(state, one!.body.id);
    model.tick(state, []);
    expect(shotOf(copy(model.list(state, 0)), h).by).toBe(one!.look);
    state.enemies = state.enemies.filter((e) => e.id !== one!.body.id);
    for (let i = 0; i < AT.ticks; i++) {
      state.clock.tick++;
      fly(h);
      model.tick(state, []);
      expect(shotOf(copy(model.list(state, 0)), h).by, `tick ${i} after he went`).toBe(one!.look);
    }
  }, TEST_MS);

  it('a missile first seen on the tick its shooter went says the word, where the scene saw him the tick before', () => {
    const { state, model, events } = bed();
    model.tick(state, events);
    const [one] = shooters(state, model);
    expect(one).toBeDefined();
    state.clock.tick++;
    state.enemies = state.enemies.filter((e) => e.id !== one!.body.id);
    const h = release(state, one!.body.id);
    model.tick(state, []);
    expect(shotOf(copy(model.list(state, 0)), h).by).toBe(one!.look);
  }, TEST_MS);

  it('absent, never the empty word: no shooter named by the rules, and a body the scene never saw; no other kind says one', () => {
    const { state, model, events } = bed();
    model.tick(state, events);
    const [one] = shooters(state, model);
    expect(one).toBeDefined();
    state.clock.tick++;
    const told = release(state, one!.body.id);
    const none = release(state, -1);
    // An id the state gives no body yet (state.nextId.enemy: the ids only rise).
    const never = release(state, state.nextId.enemy);
    model.tick(state, []);
    const list = copy(model.list(state, 0));
    // CONTROL: the missile of a body the scene saw says its word in this very list.
    expect(shotOf(list, told).by).toBe(one!.look);
    expect(shotOf(list, none)).toBeDefined();
    expect(shotOf(list, none).by).toBeUndefined();
    expect(shotOf(list, never)).toBeDefined();
    expect(shotOf(list, never).by).toBeUndefined();
    const others = list.filter((o) => o.kind !== 'shot');
    expect(others.length).toBeGreaterThan(0);
    for (const o of others) expect(o.by, `${o.kind} ${o.id}`).toBeUndefined();
  }, TEST_MS);
});
