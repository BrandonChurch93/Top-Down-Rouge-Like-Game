// THE BED'S RIDER READS THE NARROWER SIDE OF THE VIEW (the lead's finding of Dec 6, 2026, 1:55 AM MT from the
// boss builder's probe, and its ruling of 1:58 AM MT on the contract builder's reading: "the bed's rider reads
// the NARROWER side of the view as it stands after the zoom, one function read by the three lines that hold
// the share"). The rider of every tick turns from the bodies that come near "as a player who reads the screen
// would", and near was a quarter of the view's WIDTH. On the bed's own start the view is a square, where
// that is a quarter of either side. On a borrowed window wider than tall it was a slip: on a sideways phone
// in a ring a quarter of the width is more than half the height, so he turned from bodies the screen does
// not show above and below him, and stood off a boss beyond his own reach.
// Held here: the one function (lookOf of bed.ts), the kiter's turning and the look round a solid on a view
// wider than tall, and that nothing moves on a square view or on one taller than wide.
// This test is about the view: the views are the bed's own start, turned by a count of this file, and the
// closer start is a row of the data's list; no figure of a view is typed.
import { describe, expect, it } from 'vitest';
import { buildModules, createSim, solidCircle } from '../../../src/sim/index';
import type { Enemy, RunStart, Solid, State } from '../../../src/sim/index';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import { CLOSER } from '../contract/field-zoom-data';
import { BED_SEEDS, BODY_L, EveryTickRider, clearSteer, data, lookOf, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

const SEED = BED_SEEDS[0];
/** How many times as wide, and as many times less tall, a turned view of this file is than the bed's own: the same ground. */
const TURN = 2;
/** The bed's own view turned on its side, and stood upright: wider than tall, and taller than wide. */
const SIDEWAYS: RunStart = { ...start, view: { ...start.view, w: start.view.w * TURN, h: start.view.h / TURN } };
const UPRIGHT: RunStart = { ...start, view: { ...start.view, w: start.view.w / TURN, h: start.view.h * TURN } };

function stateOf(st: RunStart): State {
  return createSim(st, SEED, 'computer', buildModules()).state;
}

/** A body as the kiter reads one (a place and a radius), its middle `dy` L under the knight (over him where `dy` is less than nought). */
function body(state: State, dy: number): Enemy {
  return { id: 1, pos: { x: state.rider.pos.x, y: state.rider.pos.y + dy }, radius: BODY_L } as unknown as Enemy;
}

/** The kiter's first input in a state, by the bed's first seed: the same draw of his stream in every asking. */
function steerIn(state: State): { x: number; y: number } {
  const input = new EveryTickRider(SEED).inputs(state)[0];
  if (input === undefined || input.type !== 'steer') throw new Error('the kiter of the bed gave no steer');
  return { x: input.x, y: input.y };
}

describe('the bed\'s rider reads the narrower side of the view', () => {
  it('the bed\'s own start is a square: its look is a quarter of either side, so no ride on it moves', () => {
    const state = stateOf(start);
    expect(state.view.w).toBe(state.view.h);
    expect(lookOf(state)).toBe(state.view.w / 4);
    expect(lookOf(state)).toBe(state.view.h / 4);
  });

  it('on a view taller than wide the look is a quarter of the width, as it was; on one wider than tall, a quarter of the height', () => {
    const upright = stateOf(UPRIGHT);
    expect(upright.view.h).toBeGreaterThan(upright.view.w);
    expect(lookOf(upright)).toBe(upright.view.w / 4);
    const sideways = stateOf(SIDEWAYS);
    expect(sideways.view.w).toBeGreaterThan(sideways.view.h);
    expect(lookOf(sideways)).toBe(sideways.view.h / 4);
    // The two are one ground turned: a rider sees as far on either.
    expect(lookOf(sideways)).toBe(lookOf(upright));
  });

  it('RED FIRST: on a view wider than tall a body wholly off the screen\'s top does not turn him', () => {
    const empty = stateOf(SIDEWAYS);
    const state = stateOf(SIDEWAYS);
    // Its nearest edge a body's breadth above the screen's top edge.
    const off = body(state, -(state.view.h / 2 + BODY_L + BODY_L));
    expect(state.rider.pos.y - off.pos.y - off.radius).toBeGreaterThan(state.view.h / 2);
    // It lies within a quarter of the WIDTH, which is what turned him before.
    expect(state.rider.pos.y - off.pos.y).toBeLessThan(state.view.w / 4);
    state.enemies = [off];
    expect(steerIn(state)).toEqual(steerIn(empty));
  });

  it('on the same view a body on the screen within the look still turns him, away from it', () => {
    const empty = stateOf(SIDEWAYS);
    const state = stateOf(SIDEWAYS);
    const over = body(state, -lookOf(state));
    expect(state.rider.pos.y - over.pos.y + over.radius).toBeLessThan(state.view.h / 2);
    state.enemies = [over];
    const steer = steerIn(state);
    expect(steer).not.toEqual(steerIn(empty));
    // The body is over him: he rides down the screen.
    expect(steer.y).toBeGreaterThan(0);
  });

  it('RED FIRST: the look round a solid is the same look: a solid ahead beyond a quarter of the height is left alone on a view wider than tall', () => {
    const state = stateOf(SIDEWAYS);
    const r = data.number('prop_medium_radius_L');
    // Its edge a look and a body's breadth from the knight's body: clearly beyond the look, well inside a quarter of the width.
    const d = BODY_L + lookOf(state) + BODY_L + r;
    expect(d - r - BODY_L).toBeLessThan(state.view.w / 4);
    const solid: Solid = { id: 1, class: 'medium', shape: solidCircle(state.rider.pos.x + d, state.rider.pos.y, r) };
    state.field.solids = [solid];
    expect(clearSteer(state, 1, 0)).toBe(null);
  });

  it('the look reads the view after the zoom: at the closest start of the data\'s list he sees that share of what he sees at the window itself', () => {
    // THE WINDOW ITSELF, BY NAME (row O3204; red first): the bed's own start carries the data's stored start value,
    // a row of the same list the closest is read from, so `stateOf(SIDEWAYS)` is that row and no window; with the
    // closest row stored the two were one view (red at the `toBeLessThan` below on the file as it stood, the data's
    // start laid at the list's closest row, the bed's first seed). The wide view is laid at ZOOM_NONE, as the
    // title says, whatever the data stores.
    const wide = stateOf({ ...SIDEWAYS, fieldZoomStart: ZOOM_NONE });
    expect(wide.view.zoom).toBe(ZOOM_NONE);
    const close = stateOf({ ...SIDEWAYS, fieldZoomStart: CLOSER });
    expect(close.view.zoom).toBe(CLOSER);
    expect(close.view.h).toBeLessThan(wide.view.h);
    expect(lookOf(close)).toBeLessThan(lookOf(wide));
    expect(lookOf(close)).toBeCloseTo(lookOf(wide) * (close.view.h / wide.view.h));
    // A body off the closer screen's top turns him no more than it does at the window itself.
    const empty = stateOf({ ...SIDEWAYS, fieldZoomStart: CLOSER });
    const off = body(close, -(close.view.h / 2 + BODY_L + BODY_L));
    expect(close.rider.pos.y - off.pos.y).toBeLessThan(close.view.w / 4);
    close.enemies = [off];
    expect(steerIn(close)).toEqual(steerIn(empty));
  });
});
