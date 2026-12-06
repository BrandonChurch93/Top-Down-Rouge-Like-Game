// A RAISED ROW THAT WAS ENDED BEFORE ITS TIME (a lord's pike row; the lead's ruling of Dec 5, 2026, 9:29 AM
// MT, (4): the early end and the sinking are the scene's for T49; the floors' painter lays the clumps
// sinking "after an early end, from the tick it went (the scene's kept item, `brokenAt`, `state`
// shattered)", src/world/floors/raised.ts). Clumps that sink are upright things: the kept item of a
// SHATTERED ROW (a barrier with a spine) STANDS AMONG THE BODIES by its ground anchor, where it stood while
// it blocked, for the ticks of the sinking and no longer. A round block that shattered and every barrier
// whose life ran out stay flat on the floor, as before (barrier-end.test.ts).
// No number of the game is typed: every length is the knight's radius, every time the scene's own named
// length or the barrier's own `until`.
import { afterEach, describe, expect, it } from 'vitest';
import type { Barrier, Ctx, State } from '../../../src/sim/contract/index';
import { barriersStep, lowerBarrier } from '../../../src/sim/field/barriers';
import * as data from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { BARRIER_END, BARRIER_GONE_TICKS, BARRIER_SINK_TICKS } from '../../../src/scenes/level/gone-barriers';
import { PIKE_SINK_TICKS } from '../../../src/world/floors/index';
import { BARRIER, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { BARRIER_FOOT_FORM } from '../../../src/scenes/level/wall-foot';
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

function raise(state: State, shape: Barrier['shape'], life = BARRIER_GONE_TICKS * LIFE_SHOWS): Barrier {
  const id = -1 - (state.field.barriers?.length ?? 0);
  const b: Barrier = { id, class: 'barrier', shape, until: state.clock.tick + life, owner: 'boss' };
  state.field.barriers = [b, ...(state.field.barriers ?? [])];
  return b;
}

function step(model: SceneModel, state: State, ticks = 1): void {
  state.clock.tick += ticks;
  model.tick(state, []);
}

/** The barrier's own item (not its foot) in a list. */
const at = (list: readonly DrawItem[], id: number): number => list.findIndex((it) => it.kind === 'solid' && it.id === id && it.form === '');
const itemOf = (model: SceneModel, state: State, id: number, alpha = 0): DrawItem | undefined => {
  const list = copy(model.list(state, alpha));
  return list[at(list, id)];
};
/** The first mark or body of a list: what lies before it is the floor's. */
const firstBody = (list: readonly DrawItem[]): number => list.findIndex((it) => it.kind === 'hazard' || it.kind === 'warning' || it.kind === 'enemy' || it.kind === 'rider');
/** The nearest body, knight or other solid before and after the place `k` of a list, each by kind and id. */
function neighbours(list: readonly DrawItem[], k: number): string {
  const body = (it: DrawItem): boolean => (it.kind === 'enemy' && it.windPart !== true) || it.kind === 'rider' || (it.kind === 'solid' && it.form === '');
  let before = k - 1;
  while (before >= 0 && !body(list[before]!)) before--;
  let after = k + 1;
  while (after < list.length && !body(list[after]!)) after++;
  const name = (i: number): string => (i < 0 || i >= list.length ? 'none' : `${list[i]!.kind} ${list[i]!.id}`);
  return `${name(before)} | ${name(after)}`;
}

let painted: string[] = [];
function paint(form = ''): void {
  // Two painters that are not the same one: the foot's own is told from the look's (model.ts lists a foot only then).
  register('solid', BARRIER, form, form === '' ? () => {} : () => {});
  painted.push(form);
}
afterEach(() => {
  for (const form of painted) unregister('solid', BARRIER, form);
  painted = [];
});

/** A row across the knight's place, a little under him: bodies of the demo stand over it and under it. */
function row(state: State): Barrier {
  const { x, y } = state.rider.pos;
  return raise(state, { kind: 'capsule', x, y: y + R * 2, hx: R * 6, hy: 0, r: R / 2 });
}

describe('a raised row that was ended before its time sinks where it stood, among the bodies', () => {
  it('the sinking is a named length of its own, no longer than the show of a barrier that is gone', () => {
    expect(BARRIER_SINK_TICKS).toBeGreaterThan(1);
    expect(BARRIER_SINK_TICKS).toBeLessThanOrEqual(BARRIER_GONE_TICKS);
    // The floors' own word (src/world/floors/raised.ts, PIKE_SINK_TICKS: the rise's keys, last to first): the
    // scene lists the row for exactly the ticks its painter sinks it in, and types none of its own.
    expect(BARRIER_SINK_TICKS).toBe(PIKE_SINK_TICKS);
  }, TEST_MS);

  it('SHATTERED ROW: listed in the very place of the order it stood in while it blocked, with the tick it went, the word `shattered` and the share of the sinking; no ticks of a standing one, no foot; a round block that shattered with it lies flat (RED CONTROL)', () => {
    paint();
    paint(BARRIER_FOOT_FORM);
    const { state, model } = bed();
    const { x, y } = state.rider.pos;
    const long = row(state);
    const round = raise(state, { kind: 'circle', x: x + R * 4, y: y - R * 3, r: R });
    step(model, state);
    const before = copy(model.list(state, 0));
    const stood = at(before, long.id);
    expect(stood).toBeGreaterThan(firstBody(before));
    expect(before[stood]!.brokenAt).toBeUndefined();
    // While it blocks its foot is listed too, once.
    expect(before.filter((it) => it.kind === 'solid' && it.id === long.id && it.form === BARRIER_FOOT_FORM).length).toBe(1);
    const order = neighbours(before, stood);
    expect(order).not.toBe('none | none');

    expect(lowerBarrier(state, long.id)).toBe(true);
    expect(lowerBarrier(state, round.id)).toBe(true);
    step(model, state);
    const went = state.clock.tick;
    expect(went).toBeLessThan(long.until);
    const list = copy(model.list(state, 0));
    const k = at(list, long.id);
    expect(k).toBeGreaterThanOrEqual(0);
    expect(list[k]).toMatchObject({ look: BARRIER, x, y: y + R * 2, size: R / 2, x2: R * 6, y2: 0, brokenAt: went, t: 0, state: BARRIER_END.shattered });
    for (const word of ['since', 'until', 'stateSince', 'hole', 'gives'] as const) expect(list[k]![word], word).toBeUndefined();
    // Once, and with no foot.
    expect(list.filter((it) => it.kind === 'solid' && it.id === long.id).length).toBe(1);
    // Among the bodies, where it stood.
    expect(k).toBeGreaterThan(firstBody(list));
    expect(neighbours(list, k)).toBe(order);
    // RED CONTROL: the round block that shattered at the same tick lies flat, under every mark and body, by the show's own length.
    const flat = at(list, round.id);
    expect(flat).toBeGreaterThanOrEqual(0);
    expect(flat).toBeLessThan(firstBody(list));
    expect(list[flat]).toMatchObject({ brokenAt: went, t: 0, state: BARRIER_END.shattered });
    expect(itemOf(model, state, round.id, 1 / 2)!.t).toBeCloseTo(1 / 2 / BARRIER_GONE_TICKS, 12);
    // Between two ticks the share of the sinking runs on.
    expect(itemOf(model, state, long.id, 1 / 2)!.t).toBeCloseTo(1 / 2 / BARRIER_SINK_TICKS, 12);
    const half = Math.floor(BARRIER_SINK_TICKS / 2);
    step(model, state, half);
    expect(itemOf(model, state, long.id)).toMatchObject({ brokenAt: went, t: half / BARRIER_SINK_TICKS, state: BARRIER_END.shattered });
    // The last picture of the sinking, and then no more; the round block's show runs on.
    step(model, state, BARRIER_SINK_TICKS - half - 1);
    expect(itemOf(model, state, long.id, 1 / 2)).toBeDefined();
    step(model, state);
    expect(itemOf(model, state, long.id)).toBeUndefined();
    if (BARRIER_SINK_TICKS < BARRIER_GONE_TICKS) expect(itemOf(model, state, round.id)).toBeDefined();
  }, TEST_MS);

  it('A ROW WHOSE LIFE RAN OUT has sunk already: its kept item lies flat as `spent`, as before (RED CONTROL)', () => {
    paint();
    const { state, model } = bed();
    const timed = row(state);
    step(model, state);
    while (state.field.barriers !== undefined && state.field.barriers.includes(timed)) {
      barriersStep(state, ctxOf(state));
      step(model, state);
      expect(state.clock.tick).toBeLessThanOrEqual(timed.until + 1);
    }
    const list = copy(model.list(state, 0));
    const k = at(list, timed.id);
    expect(k).toBeGreaterThanOrEqual(0);
    expect(list[k]).toMatchObject({ brokenAt: state.clock.tick, t: 0, state: BARRIER_END.spent });
    expect(k).toBeLessThan(firstBody(list));
  }, TEST_MS);

  it('with no painter of the look nothing is listed for a shattered row: the stand-in has no end of a barrier', () => {
    const { state, model } = bed();
    const long = row(state);
    step(model, state);
    expect(lowerBarrier(state, long.id)).toBe(true);
    step(model, state);
    expect(itemOf(model, state, long.id)).toBeUndefined();
    paint();
    expect(itemOf(model, state, long.id)).toMatchObject({ state: BARRIER_END.shattered });
  }, TEST_MS);
});
