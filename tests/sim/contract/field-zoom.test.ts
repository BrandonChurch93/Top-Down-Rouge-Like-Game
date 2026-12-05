// The field zoom at the start of a ride (Brandon's word of Dec 5, 2026, 11:53 AM MT, by the lead's mail of
// 12:43 PM MT: "start more zoomed in and then slowly zoom out as you progress"; the lead's order of 1:06 PM
// MT, (1) and (2)): the start is made at the field's start value, since the director's spawn of the first
// tick runs before the rider's step 5 and must read the close rectangle; `RunStart.fieldZoomStart` lets a
// ride give a row of the plan's list in the setting's place. ZOOM_NONE, view.base and rule 6 of the hash
// stand as they were. The rule that widens the view is the rider's and is not held here.
import { describe, expect, it } from 'vitest';
import {
  ZOOM_NONE, buildData, capRowOf, fieldZoomChoices, fieldZoomStart, firstRideStart, hashState, makeFixture, makeState, viewAtStart, viewOf,
} from '../../../src/sim/contract/index';
import type { RunStart } from '../../../src/sim/contract/index';
import { CHOICES, CLOSE, CLOSER, OFF_THE_LIST, rowOf, withFieldZoom } from './field-zoom-data';
import { readLimit } from '../integration/limits';

readLimit();

const data = buildData();
const start: RunStart = firstRideStart(data);
const SEED = 1;
const made = (s: RunStart, d = data): ReturnType<typeof makeState> => makeState(s, SEED, capRowOf('computer', d), { data: d });

describe('the field zoom\'s start value: the setting, or the row a ride gives', () => {
  it('a ride that gives none takes the setting, and today\'s view where the data holds no such setting yet', () => {
    const held = rowOf(data, 'field_zoom_start');
    expect(fieldZoomStart(start, data)).toBe(held === undefined ? ZOOM_NONE : held);
    expect(fieldZoomStart(start, withFieldZoom({ start: CLOSE }))).toBe(CLOSE);
    expect(fieldZoomStart(start, withFieldZoom({ start: ZOOM_NONE }))).toBe(ZOOM_NONE);
  });

  it('the list is the data\'s, and no list where the data holds none', () => {
    const held = rowOf(data, 'field_zoom_start_choices');
    expect(fieldZoomChoices(data)).toEqual(held === undefined ? [] : held);
    expect(fieldZoomChoices(withFieldZoom({ choices: CHOICES }))).toEqual(CHOICES);
  });

  it('a ride that gives a row of the list takes it, whatever the setting says', () => {
    const d = withFieldZoom({ start: CLOSE, choices: CHOICES });
    for (const row of CHOICES) expect(fieldZoomStart({ ...start, fieldZoomStart: row }, d), String(row)).toBe(row);
  });

  it('a value off the list is a fault of the start, and so is any value where the data holds no list', () => {
    const d = withFieldZoom({ start: CLOSE, choices: CHOICES });
    expect(() => fieldZoomStart({ ...start, fieldZoomStart: OFF_THE_LIST }, d)).toThrow(/field_zoom_start_choices/);
    expect(() => made({ ...start, fieldZoomStart: OFF_THE_LIST }, d)).toThrow(/field_zoom_start_choices/);
    const noList = withFieldZoom({ start: CLOSE });
    expect(() => fieldZoomStart({ ...start, fieldZoomStart: CLOSE }, noList)).toThrow(/field_zoom_start_choices/);
  });

  it('a value that is no zoom of the field is a fault of the data: not above nought, wider than the window itself, no number, no list of numbers', () => {
    expect(() => fieldZoomStart(start, withFieldZoom({ start: ZOOM_NONE - ZOOM_NONE }))).toThrow(/field_zoom_start/);
    expect(() => fieldZoomStart(start, withFieldZoom({ start: ZOOM_NONE / CLOSE }))).toThrow(/field_zoom_start/);
    expect(() => fieldZoomStart(start, withFieldZoom({ start: 'close' }))).toThrow(/field_zoom_start/);
    expect(() => fieldZoomChoices(withFieldZoom({ choices: ['close'] }))).toThrow(/field_zoom_start_choices/);
    const wide = withFieldZoom({ choices: [ZOOM_NONE / CLOSE] });
    expect(() => fieldZoomStart({ ...start, fieldZoomStart: ZOOM_NONE / CLOSE }, wide)).toThrow(/field_zoom_start/);
  });
});

describe('the state at tick 0 is made at the field\'s start value', () => {
  it('the view\'s zoom is the start value and its sides are the base\'s times it; the base is the window at 1.00x', () => {
    for (const z of [CLOSER, CLOSE, ZOOM_NONE]) {
      const state = made(start, withFieldZoom({ start: z }));
      expect(state.view.zoom, String(z)).toBe(z);
      expect(state.view.base.w).toBe(start.view.w);
      expect(state.view.base.h).toBe(start.view.h);
      expect(state.view.w).toBe(start.view.w * z);
      expect(state.view.h).toBe(start.view.h * z);
      expect({ x: state.view.x, y: state.view.y }).toEqual({ x: 0, y: 0 });
    }
  });

  it('a row given by the ride stands in the state\'s view in the setting\'s place, and in the start the state keeps', () => {
    const d = withFieldZoom({ start: CLOSE, choices: CHOICES });
    const state = made({ ...start, fieldZoomStart: CLOSER }, d);
    expect(state.view.zoom).toBe(CLOSER);
    expect(state.meta.start.fieldZoomStart).toBe(CLOSER);
    expect('fieldZoomStart' in made(start, d).meta.start).toBe(false);
  });

  it('viewAtStart with no zoom is the window itself, as it was; the fixture takes the data\'s value as the game does', () => {
    const view = viewOf(1, data);
    expect(viewAtStart(view)).toEqual(viewAtStart(view, ZOOM_NONE));
    expect(viewAtStart(view).zoom).toBe(ZOOM_NONE);
    expect(makeFixture({ data: withFieldZoom({ start: CLOSE }), init: false }).state.view.zoom).toBe(CLOSE);
    expect(makeFixture({ init: false }).state.view.zoom).toBe(fieldZoomStart(start, data));
  });
});

describe('the hash and the field zoom (rule 6 stands as it was)', () => {
  it('with the setting at the window itself the state hashes as with no setting: the rule alone moves no hash', () => {
    expect(hashState(made(start, withFieldZoom({ start: ZOOM_NONE })))).toBe(hashState(made(start, withFieldZoom({}))));
  });

  it('a closer start is hashed from tick 0, and two start values hash apart', () => {
    const none = hashState(made(start, withFieldZoom({})));
    const close = hashState(made(start, withFieldZoom({ start: CLOSE })));
    const closer = hashState(made(start, withFieldZoom({ start: CLOSER })));
    expect(close).not.toBe(none);
    expect(closer).not.toBe(close);
  });

  it('a ride that gives the setting\'s own value stands as one that gives none, view for view, and its hash says that it gave one', () => {
    const d = withFieldZoom({ start: CLOSE, choices: CHOICES });
    const none = made(start, d);
    const given = made({ ...start, fieldZoomStart: CLOSE }, d);
    expect(given.view).toEqual(none.view);
    expect(hashState(given)).not.toBe(hashState(none));
  });
});
