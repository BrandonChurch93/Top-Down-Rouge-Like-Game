// The app's memory of the elites that withdrew at a warning (src/app/elite-cue.ts), through the core: the event
// eliteWithdrawn and the body's record of that tick go in on a step of the rules, the place is held from the
// view's middle while the warning stands, and it is gone with the warning and with the run.
// The withdrawal is laid in a step as the director lays it (src/sim/director/index.ts, withdrawElites: the event,
// then the body taken off with its record); the cue reads the id and the place, nothing else.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { addEnemy, noteDeparture } from '../../src/sim/contract/index';
import type { Ctx, Enemy, State } from '../../src/sim/contract/index';
import { stubDirector } from '../../src/sim/index';
import { fightsOf } from '../../src/ui/binders/boss_warning';
import { warn } from '../ui/binders/boss_helpers';
import { makeCore, quietField, SEED } from './helpers';

const FIRST = 0; // the first fight of the level; the first of a list
const HALF = 2;
const WHOLE = 1; // a body at its whole health, at its own pace: read by nothing here

/** A core whose director does, once, in its own step of the rules, what the test hands it. */
function coreWith() {
  let next: ((state: State, ctx: Ctx) => void) | null = null;
  const core = makeCore('wide', SEED, () => ({
    ...quietField(),
    director: { ...stubDirector, spawn(state, ctx) { const run = next; next = null; run?.(state, ctx); } },
  }));
  core.act('menu.title.ride');
  core.step();
  return { core, inStep: (run: (state: State, ctx: Ctx) => void): void => { next = run; core.step(); } };
}

/** An elite standing at an offset from the view's middle, withdrawn: the event, the record, the body gone. */
function withdraw(state: State, ctx: Ctx, rx: number, ry: number, record = true): Enemy {
  const pos = { x: state.view.x + rx, y: state.view.y + ry };
  const e = addEnemy(state, {
    body: fightsOf(state)[FIRST]!.card, role: '', hpClass: '', form: 'elite', owner: 'enemies',
    pos, prev: { ...pos }, vel: { x: 0, y: 0 }, radius: 0, hurtRadius: 0,
    hp: WHOLE, maxHp: WHOLE, spawnTick: state.clock.tick, onScreenTick: state.clock.tick, targetable: true, contact: false, contactClass: 'Graze',
    slowMult: WHOLE, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
  ctx.emit({ type: 'eliteWithdrawn', id: e.id, body: e.body, hp: e.hp });
  if (record) noteDeparture(state, e, false, null);
  e.gone = true;
  return e;
}

describe('the elites that withdrew, as the app remembers them', () => {
  it('nothing is remembered before a withdrawal; one in a warning is held with its place from the view\'s middle, past the tick its record lives', () => {
    const { core, inStep } = coreWith();
    expect(core.leaving()).toEqual([]);
    let id = -1;
    let off = { rx: 0, ry: 0 };
    inStep((state, ctx) => {
      warn(state, FIRST);
     
      off = { rx: state.view.w / HALF, ry: -state.view.h / (HALF * HALF) };
      id = withdraw(state, ctx, off.rx, off.ry).id;
    });
    const state = core.state()!;
    expect(state.boss?.stage).toBe('warning');
    expect(core.leaving().map((l) => l.id)).toEqual([id]);
    // The side it went out by, and its place on the screen as shares of the view, as on that tick.
    expect(core.leaving()[FIRST]!.side).toBe('right');
    expect(core.leaving()[FIRST]!.fx).toBeCloseTo(off.rx / state.view.w);
    expect(core.leaving()[FIRST]!.fy).toBeCloseTo(off.ry / state.view.h);
    // The record is the rules' for one tick; the cue stands on.
    const kept = structuredClone(core.leaving());
    for (const _ of [FIRST, HALF]) core.step();
    expect(state.departed.some((d) => d.enemyId === id)).toBe(false);
    // The view moves on and the zoom changes it: what is kept is as it was (nothing is tracked).
    state.view.x += state.view.w;
    state.view.w *= HALF;
    core.step();
    expect(core.leaving()).toEqual(kept);
    // A second one joins it, in the order they left.
    let second = -1;
    inStep((s, ctx) => { second = withdraw(s, ctx, -off.rx, off.ry).id; });
    expect(core.leaving().map((l) => l.id)).toEqual([id, second]);
  });

  it('the warning over, the cue is gone at once and is not back with a later warning; a withdrawal with no record or outside a warning leaves none', () => {
    const { core, inStep } = coreWith();
    inStep((state, ctx) => { warn(state, FIRST); withdraw(state, ctx, state.view.w, 0); });
    const state = core.state()!;
    expect(core.leaving().length).toBe(WHOLE);
    // The fight begins: asked before another step, it is gone already.
    state.boss!.stage = 'fight';
    expect(core.leaving()).toEqual([]);
    core.step();
    state.boss!.stage = 'warning';
    expect(core.leaving()).toEqual([]);
    // No record of the body on this tick: no place to show.
    inStep((s, ctx) => { withdraw(s, ctx, s.view.w, 0, false); });
    expect(core.leaving()).toEqual([]);
    // No warning stands: none.
    state.boss = null;
    inStep((s, ctx) => { withdraw(s, ctx, s.view.w, 0); });
    expect(core.leaving()).toEqual([]);
  });

  it('one that comes back while the warning stands: the oldest square ends on that tick, the others stand; one with no square holds its turn', () => {
    const { core, inStep } = coreWith();
    const ids: number[] = [];
    inStep((state, ctx) => {
      warn(state, FIRST);
      ids.push(withdraw(state, ctx, state.view.w / HALF, 0).id, withdraw(state, ctx, -state.view.w / HALF, 0).id);
    });
    // A third leaves with no record of its place: no square, and its turn in the rules' order.
    inStep((state, ctx) => { withdraw(state, ctx, 0, state.view.h / HALF, false); });
    inStep((state, ctx) => { ids.push(withdraw(state, ctx, 0, -state.view.h / HALF).id); });
    expect(core.leaving().map((l) => l.id)).toEqual(ids);
    const state = core.state()!;
    // The rules hand the held ones back in the order they left, each a new body (src/sim/director/index.ts).
    const back = (): void => inStep((s, ctx) => { ctx.emit({ type: 'eliteReturned', id: s.enemies.length, body: fightsOf(s)[FIRST]!.card, hp: WHOLE }); });
    back();
    expect(state.boss?.stage).toBe('warning');
    expect(core.leaving().map((l) => l.id)).toEqual(ids.slice(WHOLE));
    back();
    expect(core.leaving().map((l) => l.id)).toEqual(ids.slice(HALF));
    // The third's turn: it had no square, and the last one's stands.
    back();
    expect(core.leaving().map((l) => l.id)).toEqual(ids.slice(HALF));
    back();
    expect(core.leaving()).toEqual([]);
    // One more than left: nothing to end, nothing breaks.
    back();
    expect(core.leaving()).toEqual([]);
  });

  it('a new run remembers nothing of the run before', () => {
    const { core, inStep } = coreWith();
    inStep((state, ctx) => { warn(state, FIRST); withdraw(state, ctx, state.view.w, 0); });
    expect(core.leaving().length).toBe(WHOLE);
    const before = core.state()!;
    core.startRun(before.meta.start, SEED, core.capRow());
    expect(core.state()).not.toBe(before);
    expect(core.leaving()).toEqual([]);
    core.step();
    // A warning of the new run shows none of the old.
    warn(core.state()!, FIRST);
    expect(core.leaving()).toEqual([]);
  });
});
