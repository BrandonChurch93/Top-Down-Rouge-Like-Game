// `ViewSize.hudTray` (R96, kit/REQUESTS.md; the lead's order of Dec 4, 2026, 8:58 AM MT: "ONE OPTIONAL NUMBER
// more on the run's start view and on the input view: the tray's foot where it hangs lower than the strip's
// foot"; the name is the screens' pick of 9:02 AM MT, the shape agreed with the rider and field agent and the
// screens' builder by mail, 9:14 and 9:17 AM MT): the foot of the HUD's tray, handed on hudTop's own road
// (RunStart.view, the input `view`, state.view.base), and its one reader `hudFoot`, which reads the base
// alone. No number of the game is typed: the lengths are settings.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, hudFoot, makeFixture, setViewBase, viewOf } from '../../../src/sim/contract/index';
import type { HudRect, ViewSize } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** A length of the plan, and a zoom of the plan that is not 1.00x. */
const U = settingNumber('rider_body_radius_L');
const ZOOM = settingNumber('boss_camera_max_zoom_out');
/** A strip's foot and a tray's foot under it, in L at 1.00x. */
const STRIP = U * 2;
const TRAY = U * 5;

/** The fixture's own window with a strip and a tray. */
function viewWith(hudTop: number | undefined, hudTray: number | undefined, over?: HudRect[]): ViewSize {
  const plain = makeFixture().state.view;
  const view: ViewSize = viewOf(plain.w / plain.h);
  if (hudTop !== undefined) view.hudTop = hudTop;
  if (hudTray !== undefined) view.hudTray = hudTray;
  if (over !== undefined) view.hudOver = over;
  return view;
}

describe('ViewSize.hudTray: the tray\'s foot where it hangs lower than the strip\'s foot', () => {
  it('the start\'s tray stands in the view\'s base', () => {
    const { state } = makeFixture({ start: { view: viewWith(STRIP, TRAY) } });
    expect(state.view.base.hudTop).toBe(STRIP);
    expect(state.view.base.hudTray).toBe(TRAY);
  });

  it('a start that gives none leaves the base with no such key', () => {
    expect('hudTray' in makeFixture().state.view.base).toBe(false);
    expect('hudTray' in makeFixture({ start: { view: viewWith(STRIP, undefined) } }).state.view.base).toBe(false);
  });

  it('a tray that hangs no lower than the strip\'s foot is no tray: the key is left off', () => {
    expect('hudTray' in makeFixture({ start: { view: viewWith(STRIP, STRIP) } }).state.view.base).toBe(false);
    expect('hudTray' in makeFixture({ start: { view: viewWith(STRIP, STRIP - U) } }).state.view.base).toBe(false);
    // with no strip a tray of no height is none either
    expect('hudTray' in makeFixture({ start: { view: viewWith(undefined, STRIP - STRIP) } }).state.view.base).toBe(false);
  });

  it('the loop\'s write of a window sets the tray, and a write without one takes it away', () => {
    const { state } = makeFixture();
    const { w, h } = state.view.base;
    setViewBase(state, w, h, STRIP, undefined, TRAY);
    expect(state.view.base).toEqual({ w, h, hudTop: STRIP, hudTray: TRAY });
    setViewBase(state, w, h, STRIP);
    expect('hudTray' in state.view.base).toBe(false);
    setViewBase(state, w, h, STRIP, undefined, STRIP);
    expect('hudTray' in state.view.base).toBe(false);
  });

  it('rides beside the HUD\'s parts over the field: each keeps its own key', () => {
    const over: HudRect[] = [{ part: 'relics', x: U, y: U * 4, w: U * 7, h: U }];
    const { state } = makeFixture({ start: { view: viewWith(STRIP, TRAY, over) } });
    expect(state.view.base.hudTray).toBe(TRAY);
    expect(state.view.base.hudOver).toEqual(over);
  });
});

describe('hudFoot: the foot of what hangs from the window\'s top, read from the view\'s base alone', () => {
  it('with no tray it is the strip\'s foot, and 0 where there is no strip', () => {
    expect(hudFoot(makeFixture().state)).toBe(makeFixture().state.view.base.hudTop);
    expect(hudFoot(makeFixture({ start: { view: viewWith(STRIP, undefined) } }).state)).toBe(STRIP);
  });

  it('with a tray it is the tray\'s foot', () => {
    expect(hudFoot(makeFixture({ start: { view: viewWith(STRIP, TRAY) } }).state)).toBe(TRAY);
    expect(hudFoot(makeFixture({ start: { view: viewWith(undefined, TRAY) } }).state)).toBe(TRAY);
  });

  it('is in L at 1.00x whatever zoom stands and wherever the view lies: it reads the base alone', () => {
    const { state } = makeFixture({ start: { view: viewWith(STRIP, TRAY) } });
    expect(ZOOM).not.toBe(state.view.zoom);
    state.view.zoom = ZOOM;
    state.view.w = state.view.base.w * ZOOM;
    state.view.h = state.view.base.h * ZOOM;
    state.view.x = U * 9;
    state.view.y = -U * 4;
    expect(hudFoot(state)).toBe(TRAY);
  });

  it('moves nothing of the state', () => {
    const { state } = makeFixture({ start: { view: viewWith(STRIP, TRAY) } });
    const before = hashState(state);
    hudFoot(state);
    expect(hashState(state)).toBe(before);
  });
});

describe('the tray in the hash', () => {
  it('is hashed only where it is given: a window with none, and one written with a tray that is none, hash as the state did before the word', () => {
    const none = hashState(makeFixture().state);
    const { state } = makeFixture();
    const { w, h, hudTop } = state.view.base;
    setViewBase(state, w, h, hudTop);
    expect(hashState(state)).toBe(none);
    setViewBase(state, w, h, hudTop, undefined, hudTop);
    expect(hashState(state)).toBe(none);
  });

  it('is hashed where it is given, with no strip and no part beside it too: a tray, and a tray moved, each give another hash', () => {
    const none = makeFixture().state;
    const { w, h, hudTop } = none.view.base;
    const given = makeFixture().state;
    setViewBase(given, w, h, hudTop, undefined, hudTop + TRAY);
    const moved = makeFixture().state;
    setViewBase(moved, w, h, hudTop, undefined, hudTop + TRAY + U);
    expect(hashState(given)).not.toBe(hashState(none));
    expect(hashState(moved)).not.toBe(hashState(given));
  });
});
