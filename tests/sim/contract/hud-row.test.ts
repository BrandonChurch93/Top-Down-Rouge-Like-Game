// `ViewSize.hudRow` (O592; the lead's ruling of Dec 5, 2026, 3:53 AM MT: "the HUD row's height on the state is
// the contract's field (your name for it), the app fills it, the scene reads it for the coming cue's far end";
// the scene's need, work/reports/scene_builder.md l.2743; game-plan/BALANCE-feel.md l.405, "the bottom of the
// top HUD strip"): the foot of the top HUD's row alone, as the strip stands in the field with no boss's block
// under it, handed on hudTop's own road (RunStart.view, the input `view`, state.view.base), and its one reader
// `hudRowFoot`, which reads the base alone. No number of the game is typed: the lengths are settings.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, hudFoot, hudRowFoot, makeFixture, setViewBase, viewOf } from '../../../src/sim/contract/index';
import type { HudRect, ViewSize } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** A length of the plan, and a zoom of the plan that is not 1.00x. */
const U = settingNumber('rider_body_radius_L');
const ZOOM = settingNumber('boss_camera_max_zoom_out');
/** A row's foot, the foot of the boss's block under it and a tray's foot under that, in L at 1.00x. */
const ROW = U * 2;
const STRIP = U * 5;
const TRAY = U * 8;

/** The fixture's own window with a strip, a row and a tray. */
function viewWith(hudTop: number | undefined, hudRow: number | undefined, hudTray?: number, over?: HudRect[]): ViewSize {
  const plain = makeFixture().state.view;
  const view: ViewSize = viewOf(plain.w / plain.h);
  if (hudTop !== undefined) view.hudTop = hudTop;
  if (hudRow !== undefined) view.hudRow = hudRow;
  if (hudTray !== undefined) view.hudTray = hudTray;
  if (over !== undefined) view.hudOver = over;
  return view;
}

describe('ViewSize.hudRow: the foot of the top HUD\'s row where it stands above the foot of the boss\'s block', () => {
  it('the start\'s row stands in the view\'s base', () => {
    const { state } = makeFixture({ start: { view: viewWith(STRIP, ROW) } });
    expect(state.view.base.hudTop).toBe(STRIP);
    expect(state.view.base.hudRow).toBe(ROW);
  });

  it('a start that gives none leaves the base with no such key', () => {
    expect('hudRow' in makeFixture().state.view.base).toBe(false);
    expect('hudRow' in makeFixture({ start: { view: viewWith(STRIP, undefined) } }).state.view.base).toBe(false);
  });

  it('a row whose foot is not above the block\'s foot is no row of its own: the key is left off', () => {
    expect('hudRow' in makeFixture({ start: { view: viewWith(STRIP, STRIP) } }).state.view.base).toBe(false);
    expect('hudRow' in makeFixture({ start: { view: viewWith(STRIP, STRIP + U) } }).state.view.base).toBe(false);
    // with no strip told there is no block for a row to stand above
    expect('hudRow' in makeFixture({ start: { view: viewWith(undefined, ROW) } }).state.view.base).toBe(false);
  });

  it('a row of no height is none: absent is the one way to say none', () => {
    expect('hudRow' in makeFixture({ start: { view: viewWith(STRIP, ROW - ROW) } }).state.view.base).toBe(false);
    expect('hudRow' in makeFixture({ start: { view: viewWith(STRIP, -U) } }).state.view.base).toBe(false);
  });

  it('the loop\'s write of a window sets the row, and a write without one takes it away', () => {
    const { state } = makeFixture();
    const { w, h } = state.view.base;
    setViewBase(state, w, h, STRIP, undefined, undefined, ROW);
    expect(state.view.base).toEqual({ w, h, hudTop: STRIP, hudRow: ROW });
    setViewBase(state, w, h, STRIP);
    expect('hudRow' in state.view.base).toBe(false);
    setViewBase(state, w, h, STRIP, undefined, undefined, STRIP);
    expect('hudRow' in state.view.base).toBe(false);
  });

  it('rides beside the tray and the HUD\'s parts over the field: each keeps its own key', () => {
    const over: HudRect[] = [{ part: 'relics', x: U, y: U * 6, w: U * 7, h: U * 2 }];
    const { state } = makeFixture({ start: { view: viewWith(STRIP, ROW, TRAY, over) } });
    expect(state.view.base.hudRow).toBe(ROW);
    expect(state.view.base.hudTray).toBe(TRAY);
    expect(state.view.base.hudOver).toEqual(over);
  });
});

describe('hudRowFoot: the foot of the top strip as it stands in the field, read from the view\'s base alone', () => {
  it('with no row said it is the strip\'s foot, and 0 where there is no strip', () => {
    expect(hudRowFoot(makeFixture().state)).toBe(makeFixture().state.view.base.hudTop);
    expect(hudRowFoot(makeFixture({ start: { view: viewWith(STRIP, undefined) } }).state)).toBe(STRIP);
  });

  it('with a row it is the row\'s foot, above the block\'s', () => {
    const { state } = makeFixture({ start: { view: viewWith(STRIP, ROW) } });
    expect(hudRowFoot(state)).toBe(ROW);
    expect(hudRowFoot(state)).toBeLessThan(state.view.base.hudTop);
  });

  it('never reads the tray, and the tray\'s reader never reads the row', () => {
    const both = makeFixture({ start: { view: viewWith(STRIP, ROW, TRAY) } }).state;
    expect(hudRowFoot(both)).toBe(ROW);
    expect(hudFoot(both)).toBe(TRAY);
    expect(hudFoot(makeFixture({ start: { view: viewWith(STRIP, ROW) } }).state)).toBe(STRIP);
    expect(hudRowFoot(makeFixture({ start: { view: viewWith(STRIP, undefined, TRAY) } }).state)).toBe(STRIP);
  });

  it('is in L at 1.00x whatever zoom stands and wherever the view lies: it reads the base alone', () => {
    const { state } = makeFixture({ start: { view: viewWith(STRIP, ROW) } });
    expect(ZOOM).not.toBe(state.view.zoom);
    state.view.zoom = ZOOM;
    state.view.w = state.view.base.w * ZOOM;
    state.view.h = state.view.base.h * ZOOM;
    state.view.x = U * 9;
    state.view.y = -U * 4;
    expect(hudRowFoot(state)).toBe(ROW);
  });

  it('moves nothing of the state', () => {
    const { state } = makeFixture({ start: { view: viewWith(STRIP, ROW) } });
    const before = hashState(state);
    hudRowFoot(state);
    expect(hashState(state)).toBe(before);
  });
});

describe('the row in the hash', () => {
  it('is hashed only where it is given: a window with none, and one written with a row that is none, hash as the state did before the word', () => {
    const none = hashState(makeFixture().state);
    const { state } = makeFixture();
    const { w, h, hudTop } = state.view.base;
    setViewBase(state, w, h, hudTop);
    expect(hashState(state)).toBe(none);
    setViewBase(state, w, h, hudTop, undefined, undefined, hudTop);
    expect(hashState(state)).toBe(none);
  });

  it('is hashed where it is given: a row, and a row moved, each give another hash', () => {
    const none = makeFixture().state;
    const { w, h } = none.view.base;
    setViewBase(none, w, h, STRIP);
    const given = makeFixture().state;
    setViewBase(given, w, h, STRIP, undefined, undefined, ROW);
    const moved = makeFixture().state;
    setViewBase(moved, w, h, STRIP, undefined, undefined, ROW + U);
    expect(hashState(given)).not.toBe(hashState(none));
    expect(hashState(moved)).not.toBe(hashState(given));
  });
});
