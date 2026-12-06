// `ViewSize.hudOver` (R82; the manager's BUILD-44, 2 and the lead's ruling of Dec 4, 2026, 3:35 AM MT; the
// enemies' question Q1 on game-plan/ENEMIES-behaviours.md l.37, "Attack attempts blocked by walls, obscured
// by UI, or denied room do not enter wind-up"): the rectangles of the HUD's parts that lie over the field,
// per window, handed by the contract on hudTop's own road (RunStart.view, the input `view`,
// state.view.base), so that a guard asks them and types no number of its own. The word and its one reader
// are held here; the screens fill it and the enemies' guard reads it. No number of the game is typed: the
// lengths are settings.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, hashState, hudOverGround, makeFixture, setViewBase, viewOf } from '../../../src/sim/contract/index';
import type { HudRect, ViewSize } from '../../../src/sim/contract/index';
import { CLOSE, atViewOfOne, withFieldZoom } from './field-zoom-data';
import { readLimit } from '../integration/limits';

readLimit();

/** A length of the plan, and a zoom of the plan that is not 1.00x. */
const U = settingNumber('rider_body_radius_L');
const ZOOM = settingNumber('boss_camera_max_zoom_out');

/** Two parts over the field as the screens name them (G's line of Dec 4, 2026, 3:41 AM MT), in L at 1.00x. */
function parts(): HudRect[] {
  return [
    { part: 'weapons', x: U, y: U * 3, w: U * 9, h: U },
    { part: 'relics', x: U, y: U * 4, w: U * 7, h: U },
  ];
}

/** The fixture's own window with the parts over it. */
function viewWith(over: HudRect[] | undefined, hudTop?: number): ViewSize {
  const plain = makeFixture().state.view;
  const view: ViewSize = viewOf(plain.w / plain.h);
  if (hudTop !== undefined) view.hudTop = hudTop;
  if (over !== undefined) view.hudOver = over;
  return view;
}

describe('ViewSize.hudOver: the HUD\'s parts that lie over the field', () => {
  it('the start\'s list stands in the view\'s base, a copy of its own', () => {
    const over = parts();
    const { state } = makeFixture({ start: { view: viewWith(over) } });
    expect(state.view.base.hudOver).toEqual(parts());
    expect(state.view.base.hudOver).not.toBe(over);
    expect(state.view.base.hudOver?.[0]).not.toBe(over[0]);
  });

  it('a start that gives none, or an empty list, leaves the base with no such key', () => {
    expect('hudOver' in makeFixture().state.view.base).toBe(false);
    expect('hudOver' in makeFixture({ start: { view: viewWith([]) } }).state.view.base).toBe(false);
  });

  it('the loop\'s write of a window sets the list, and a write without one takes it away', () => {
    const { state } = makeFixture();
    const { w, h, hudTop } = state.view.base;
    setViewBase(state, w, h, hudTop, parts());
    expect(state.view.base).toEqual({ w, h, hudTop, hudOver: parts() });
    setViewBase(state, w, h, hudTop);
    expect('hudOver' in state.view.base).toBe(false);
    setViewBase(state, w, h, hudTop, []);
    expect('hudOver' in state.view.base).toBe(false);
  });

  it('on the ground at 1.00x each part lies from the upper left corner of the rectangle shown', () => {
    // The bed is laid at a view of 1 by name: the data's start value may be closer.
    const { state } = makeFixture({ data: atViewOfOne(), start: { view: viewWith(parts()) } });
    state.view.x = U * 5;
    state.view.y = -U * 2;
    const left = state.view.x - state.view.w / 2;
    const top = state.view.y - state.view.h / 2;
    expect(state.view.zoom).toBe(ZOOM_NONE);
    expect(hudOverGround(state)).toEqual(parts().map((p) => ({ part: p.part, x: left + p.x, y: top + p.y, w: p.w, h: p.h })));
  });

  it('under a zoom each part keeps its share of the window: its place and its sides times the zoom', () => {
    const { state } = makeFixture({ start: { view: viewWith(parts()) } });
    expect(ZOOM).not.toBe(ZOOM_NONE);
    state.view.zoom = ZOOM;
    setViewBase(state, state.view.base.w, state.view.base.h, state.view.base.hudTop, parts());
    state.view.x = -U;
    state.view.y = U * 7;
    const left = state.view.x - state.view.w / 2;
    const top = state.view.y - state.view.h / 2;
    const ground = hudOverGround(state);
    expect(ground).toEqual(parts().map((p) => ({ part: p.part, x: left + p.x * ZOOM, y: top + p.y * ZOOM, w: p.w * ZOOM, h: p.h * ZOOM })));
    // The share: a part's far side over the window's width is what it was at 1.00x.
    const first = parts()[0]!;
    expect((ground[0]!.x + ground[0]!.w - left) / state.view.w).toBeCloseTo((first.x + first.w) / state.view.base.w);
  });

  it('at a closer start value of the field, with no hand on the zoom, each part lies at its place and its sides times that value', () => {
    // A closer row of the data's own list, laid by name: the same whatever the data's start value is.
    const start = CLOSE;
    expect(start).toBeLessThan(ZOOM_NONE);
    const { state } = makeFixture({ data: withFieldZoom({ start }), start: { view: viewWith(parts()) } });
    expect(state.view.zoom).toBe(start);
    state.view.x = U * 5;
    state.view.y = -U * 2;
    const left = state.view.x - state.view.w / 2;
    const top = state.view.y - state.view.h / 2;
    const ground = hudOverGround(state);
    expect(ground).toEqual(parts().map((p) => ({ part: p.part, x: left + p.x * start, y: top + p.y * start, w: p.w * start, h: p.h * start })));
    // The share of the rectangle shown is the share of the window: no part grows or shrinks on the glass.
    for (const [i, p] of parts().entries()) expect(ground[i]!.w / state.view.w).toBeCloseTo(p.w / state.view.base.w);
  });

  it('gives a list of its own on every asking, and moves nothing of the state', () => {
    const { state } = makeFixture({ start: { view: viewWith(parts()) } });
    const before = hashState(state);
    const one = hudOverGround(state);
    const two = hudOverGround(state);
    expect(one).toEqual(two);
    expect(one).not.toBe(two);
    one[0]!.x += U;
    expect(hudOverGround(state)).toEqual(two);
    expect(state.view.base.hudOver).toEqual(parts());
    expect(hashState(state)).toBe(before);
  });

  it('with no list there is no part on the ground', () => {
    expect(hudOverGround(makeFixture().state)).toEqual([]);
  });

  it('the top strip is no member: hudTop stays the strip\'s one source', () => {
    const { state } = makeFixture({ start: { view: viewWith(undefined, U * 2) } });
    expect(state.view.base.hudTop).toBe(U * 2);
    expect(hudOverGround(state)).toEqual([]);
    const both = makeFixture({ start: { view: viewWith(parts(), U * 2) } }).state;
    expect(both.view.base.hudTop).toBe(U * 2);
    expect(hudOverGround(both).map((p) => p.part)).toEqual(parts().map((p) => p.part));
  });

  it('is hashed only where it is given: a window with none, and one written with an empty list, hash as the state did before the word', () => {
    const none = hashState(makeFixture().state);
    expect(hashState(makeFixture({ start: { view: viewWith(undefined) } }).state)).toBe(none);
    // The loop's write of an empty list leaves no key, so the base says nothing more than it did. (The start
    // itself is hashed as it is handed, state.meta.start: a start that names a list is another start.)
    const { state } = makeFixture();
    setViewBase(state, state.view.base.w, state.view.base.h, state.view.base.hudTop, []);
    expect(hashState(state)).toBe(none);
  });

  it('is hashed where it is given: a list, and a part moved, each give another hash', () => {
    const none = hashState(makeFixture().state);
    const given = hashState(makeFixture({ start: { view: viewWith(parts()) } }).state);
    const moved = parts();
    moved[1]!.x += U;
    expect(given).not.toBe(none);
    expect(hashState(makeFixture({ start: { view: viewWith(moved) } }).state)).not.toBe(given);
  });
});
