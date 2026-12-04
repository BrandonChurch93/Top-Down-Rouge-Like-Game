// The dev page's measure of the ground effects (src/world/effects/dev/measure.ts): its rule, with the red
// control the lead ordered on Dec 3, 2026, 2:51 PM MT: "a place with another light on it is not counted as
// floor". The readings of the control are the ones MEASURED at the wide pixel 1046,594 of
// replays/la1-1-none-seed-3.json, tick 6420 (agent/world-effects e94bc65e on main 470a8a74).
import { describe, expect, it, vi } from 'vitest';
import { CHANNEL_FULL, laidOnBareFloor } from '../../../src/world/effects/dev/measure';
import { settingNumber } from '../../../src/data/index';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

/** The tool's first rule, kept here only as the control: a place counts where the floor shows by half. */
function firstRule(whiteWith: number, blackWith: number, whiteWithout: number, blackWithout: number): number | null {
  const den = whiteWithout - blackWithout;
  if (den < CHANNEL_FULL / 2) return null;
  return 1 - (whiteWith - blackWith) / den;
}

const mean = (v: (number | null)[]): number | null => (v.some((a) => a === null) ? null : (v as number[]).reduce((s, a) => s + a, 0) / v.length);

describe('the measure of the ground effects: the bare floor', () => {
  const cap = settingNumber('weapon_ground_alpha_max');
  // red, green, blue of the four pictures at that place
  const whiteWith = [255, 255, 255], blackWith = [213, 199, 162], whiteWithout = [255, 255, 255], blackWithout = [125, 113, 89];

  it('THE CONTROL: the first rule reads that place over the cap, though the effects lay no more than the cap there', () => {
    const read = mean(whiteWith.map((_, c) => firstRule(whiteWith[c]!, blackWith[c]!, whiteWithout[c]!, blackWithout[c]!)));
    expect(read).not.toBeNull();
    expect(read!).toBeGreaterThan(cap);
    expect(read!).toBeCloseTo(0.574, 3);
    // what the effects add over black there, of the whole
    const added = Math.max(...blackWith.map((b, c) => (b - blackWithout[c]!) / CHANNEL_FULL));
    expect(added).toBeLessThanOrEqual(cap);
  });

  it('a place with another light on it is not counted as floor', () => {
    for (let c = 0; c < whiteWith.length; c++) expect(laidOnBareFloor(whiteWith[c]!, blackWith[c]!, whiteWithout[c]!, blackWithout[c]!)).toBeNull();
  });

  it('a place under a shadow or a body is not counted either', () => {
    expect(laidOnBareFloor(200, 0, 200, 0)).toBeNull();
    expect(laidOnBareFloor(90, 90, 90, 90)).toBeNull();
  });

  it('on bare floor paint reads as its opacity, whatever its colour', () => {
    const a = 0.25;
    for (const colour of [0, 100, CHANNEL_FULL]) {
      const onWhite = (1 - a) * CHANNEL_FULL + a * colour, onBlack = a * colour;
      expect(laidOnBareFloor(onWhite, onBlack, CHANNEL_FULL, 0)).toBeCloseTo(a, 9);
    }
  });

  it('on bare floor added light reads as what it adds over black', () => {
    const light = 51;
    expect(laidOnBareFloor(CHANNEL_FULL, light, CHANNEL_FULL, 0)).toBeCloseTo(light / CHANNEL_FULL, 9);
  });

  it('bare floor with nothing laid reads none', () => {
    expect(laidOnBareFloor(CHANNEL_FULL, 0, CHANNEL_FULL, 0)).toBe(0);
  });
});
