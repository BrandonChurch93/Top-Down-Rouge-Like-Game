// THE FIELD ZOOM'S RATE (kit/addenda/031, rule 5: "The wider wins, slowly. Each tick the field value goes
// toward the wider of the clock's floor and the crowd's ask, by no more than `field_zoom_rate_per_s` a
// second"; its rule 1: in the field the value never falls). The rule is the rider and field builder's
// (src/sim/rider/field-zoom.ts) and its value lives in the camera's own part; what a reader of the state
// meets is the view's zoom. The contract's guard of it is held here: fieldZoomRateStrays(was, now, data),
// which the bed asks of the view's zoom of every world tick before a ride's first fight
// (tests/sim/integration/bed.ts; a ride on the real modules: tests/sim/integration/field-zoom-rate.test.ts).
// This test is about the view: every start value is a row of the data's own list, the rate and the step are
// read from the data, and no figure of a view is typed.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, buildData, fieldZoomRateStrays, stepSeconds } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';
import { CHOICES } from './field-zoom-data';

readLimit();

const data = buildData();
/** The most the field's value moves in one tick, as the rule works it out: the rate times the step. */
const MOST = data.number('field_zoom_rate_per_s') * stepSeconds();
/** Steps of the rule in a row, a count of this file. */
const STEPS = 240;

describe('fieldZoomRateStrays: the view\'s zoom in the field never falls and rises no faster than the rate', () => {
  it('the rate is a rate: above nought, and one tick of it is less than the way from the closest row to the window itself', () => {
    expect(MOST).toBeGreaterThan(0);
    expect(MOST).toBeLessThan(ZOOM_NONE - Math.min(...CHOICES));
  });

  it('from every row of the data\'s list: standing still is no stray, one tick of the rate is none, less than it is none', () => {
    for (const row of CHOICES) {
      expect([row, fieldZoomRateStrays(row, row, data)]).toEqual([row, false]);
      expect([row, fieldZoomRateStrays(row, row + MOST, data)]).toEqual([row, false]);
      expect([row, fieldZoomRateStrays(row, row + MOST / 2, data)]).toEqual([row, false]);
    }
  });

  it('a row of ticks at the rate, summed as the rule sums them, strays at no tick, from every row of the list', () => {
    for (const row of CHOICES) {
      let was = row;
      for (let i = 0; i < STEPS; i++) {
        const now = was + MOST;
        expect([row, i, fieldZoomRateStrays(was, now, data)]).toEqual([row, i, false]);
        was = now;
      }
    }
  });

  it('a fall is a stray, by a tick of the rate and by a hair', () => {
    for (const row of CHOICES) {
      expect([row, fieldZoomRateStrays(row, row - MOST, data)]).toEqual([row, true]);
      expect([row, fieldZoomRateStrays(row + MOST, row, data)]).toEqual([row, true]);
      expect([row, fieldZoomRateStrays(row, row - row * Number.EPSILON, data)]).toEqual([row, true]);
    }
  });

  it('a rise faster than the rate is a stray: two ticks of it in one, and the whole way to the window itself in one', () => {
    for (const row of CHOICES) {
      expect([row, fieldZoomRateStrays(row, row + MOST + MOST, data)]).toEqual([row, true]);
      if (row < ZOOM_NONE) expect([row, fieldZoomRateStrays(row, ZOOM_NONE, data)]).toEqual([row, true]);
    }
  });

  it('a zoom that is no number is a stray', () => {
    expect(fieldZoomRateStrays(ZOOM_NONE, Number.NaN, data)).toBe(true);
    expect(fieldZoomRateStrays(Number.NaN, ZOOM_NONE, data)).toBe(true);
  });
});
