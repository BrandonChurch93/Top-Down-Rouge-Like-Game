// A RAISED SOLID THAT IS GONE stays on the scene's list for a short named time, for a painter alone, with
// the tick it went (`brokenAt`), the share of its show that is spent (`t`) and the word of how it went in
// `state`: `shattered` where its owner ended it before its time (the Gargoyle's crash into its fallen
// block, game-plan/boss-cards/LA1-borderland-keep.md l.122), `spent` where its life ran out (l.121) (the
// floors' painter's ask of Dec 5, 2026, 5:00 AM and 5:20 AM MT; src/scenes/level/gone-barriers.ts).
// The rules drop a barrier from state.field.barriers and send no event, so the scene reads the end from
// the list of two ticks that follow each other.
// No number of the game is typed: every length is the knight's radius, every time the scene's own named
// length or the barrier's own `until`.
import { afterEach, describe, expect, it } from 'vitest';
import type { Barrier, Ctx, State } from '../../../src/sim/contract/index';
import { barriersStep, lowerBarrier } from '../../../src/sim/field/barriers';
import * as data from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { BARRIER_END, BARRIER_GONE_TICKS } from '../../../src/scenes/level/gone-barriers';
import { BARRIER, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { CLEARED_SHOW_TICKS } from '../../../src/scenes/level/standin-style';
import { register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test's own limit: a demo state and a list, nothing rides the loop. */
const TEST_MS = 60_000;
const R = riderRadius();
/** The ticks a made barrier lives, in shows of a gone one: longer than a show, so that an early end is early. */
const LIFE_SHOWS = 3;

function bed(): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const model = new SceneModel();
  model.tick(dev.state, dev.events);
  return { state: dev.state, model };
}

const ctxOf = (_state: State): Ctx => ({ data: { number: data.settingNumber } }) as unknown as Ctx;

function raise(state: State, shape: Barrier['shape']): Barrier {
  const id = -1 - (state.field.barriers?.length ?? 0);
  const b: Barrier = { id, class: 'barrier', shape, until: state.clock.tick + BARRIER_GONE_TICKS * LIFE_SHOWS, owner: 'boss' };
  state.field.barriers = [b, ...(state.field.barriers ?? [])];
  return b;
}

function step(model: SceneModel, state: State, ticks = 1): void {
  state.clock.tick += ticks;
  model.tick(state, []);
}

const itemOf = (model: SceneModel, state: State, id: number, alpha = 0): DrawItem | undefined =>
  copy(model.list(state, alpha)).find((it) => it.kind === 'solid' && it.id === id);

let painted = false;
function paint(): void {
  register('solid', BARRIER, '', () => {});
  painted = true;
}
afterEach(() => {
  if (painted) unregister('solid', BARRIER, '');
  painted = false;
});

describe('a raised solid that is gone (the Gargoyle\'s fallen block\'s end)', () => {
  it('the show is the build\'s one length for a solid leaving the picture', () => {
    expect(BARRIER_GONE_TICKS).toBe(CLEARED_SHOW_TICKS);
    expect(BARRIER_GONE_TICKS).toBeGreaterThan(1);
  }, TEST_MS);

  it('ended early by its owner: listed where it stood as `shattered`, with the tick it went and the share of the show, under every mark and body, until the show is spent', () => {
    paint();
    const { state, model } = bed();
    const { x, y } = state.rider.pos;
    const round = raise(state, { kind: 'circle', x: x + R * 4, y, r: R });
    const long = raise(state, { kind: 'capsule', x: x - R * 4, y: y - R, hx: R * 2, hy: R, r: R / 2 });
    step(model, state);
    for (const b of [round, long]) {
      const live = itemOf(model, state, b.id)!;
      expect(live).toBeDefined();
      expect(live.brokenAt).toBeUndefined();
      expect(live.state).toBeUndefined();
    }
    expect(lowerBarrier(state, round.id)).toBe(true);
    expect(lowerBarrier(state, long.id)).toBe(true);
    step(model, state);
    const at = state.clock.tick;
    expect(at).toBeLessThan(round.until);
    const a = itemOf(model, state, round.id)!;
    expect(a).toMatchObject({ look: BARRIER, x: x + R * 4, y, size: R, x2: 0, y2: 0, brokenAt: at, t: 0, state: BARRIER_END.shattered });
    const b = itemOf(model, state, long.id)!;
    expect(b).toMatchObject({ look: BARRIER, x: x - R * 4, y: y - R, size: R / 2, x2: R * 2, y2: R, brokenAt: at, t: 0, state: BARRIER_END.shattered });
    // The round one flat on the floor: before every mark, every body and the knight. (The row sinks among the
    // bodies where it stood, for its own ticks: shattered-row.test.ts.)
    const list = copy(model.list(state, 0));
    const first = list.findIndex((it) => it.kind === 'hazard' || it.kind === 'warning' || it.kind === 'enemy' || it.kind === 'rider');
    expect(first).toBeGreaterThan(0);
    expect(list.findIndex((it) => it.kind === 'solid' && it.id === round.id)).toBeLessThan(first);
    expect(list.findIndex((it) => it.kind === 'solid' && it.id === long.id)).toBeGreaterThan(first);
    // Between two ticks the share runs on; half the show in, half is spent.
    expect(itemOf(model, state, round.id, 0.5)!.t).toBeCloseTo(0.5 / BARRIER_GONE_TICKS, 12);
    const half = Math.floor(BARRIER_GONE_TICKS / 2);
    step(model, state, half);
    expect(itemOf(model, state, round.id)).toMatchObject({ brokenAt: at, t: half / BARRIER_GONE_TICKS, state: BARRIER_END.shattered });
    // The show spent: listed no more.
    step(model, state, BARRIER_GONE_TICKS - half);
    expect(itemOf(model, state, round.id)).toBeUndefined();
    expect(itemOf(model, state, long.id)).toBeUndefined();
  }, TEST_MS);

  it('its life run out by the field\'s own step: listed as `spent` from the tick the rules hold it no more', () => {
    paint();
    const { state, model } = bed();
    const { x, y } = state.rider.pos;
    const timed = raise(state, { kind: 'circle', x: x + R * 4, y, r: R });
    step(model, state);
    while (state.field.barriers !== undefined && state.field.barriers.includes(timed)) {
      expect(itemOf(model, state, timed.id)!.state).toBeUndefined();
      barriersStep(state, ctxOf(state));
      step(model, state);
      expect(state.clock.tick).toBeLessThanOrEqual(timed.until + 1);
    }
    const at = state.clock.tick;
    expect(at).toBeGreaterThanOrEqual(timed.until);
    expect(itemOf(model, state, timed.id)).toMatchObject({ look: BARRIER, x: x + R * 4, y, size: R, brokenAt: at, t: 0, state: BARRIER_END.spent });
  }, TEST_MS);

  it('with no painter of the look nothing is listed for one that is gone, as before; and nothing over a jump of the state or after reset()', () => {
    const { state, model } = bed();
    const { x, y } = state.rider.pos;
    const b = raise(state, { kind: 'circle', x: x + R * 4, y, r: R });
    step(model, state);
    expect(lowerBarrier(state, b.id)).toBe(true);
    step(model, state);
    // RED CONTROL of the painter's part: no painter, no item.
    expect(itemOf(model, state, b.id)).toBeUndefined();
    paint();
    expect(itemOf(model, state, b.id)).toMatchObject({ state: BARRIER_END.shattered });
    // reset() forgets it.
    model.reset();
    model.tick(state, []);
    expect(itemOf(model, state, b.id)).toBeUndefined();
    // A jump of the state (two ticks that do not follow each other): nothing is taken as gone.
    const c = raise(state, { kind: 'circle', x: x - R * 4, y, r: R });
    step(model, state);
    expect(lowerBarrier(state, c.id)).toBe(true);
    step(model, state, 2);
    expect(itemOf(model, state, c.id)).toBeUndefined();
  }, TEST_MS);
});
