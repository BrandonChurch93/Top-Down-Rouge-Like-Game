import { describe, expect, it } from 'vitest';
import { filmTime, frameAt } from '../src/core/time';

describe('film time', () => {
  it('is the frame index over the frame rate', () => {
    expect(filmTime(0, 60)).toBe(0);
    expect(filmTime(120, 60)).toBe(2);
    expect(filmTime(1, 24)).toBeCloseTo(1 / 24, 12);
  });
  it('gives each frame back from its own time, at several rates', () => {
    for (const rate of [24, 30, 60, 120]) {
      for (let f = 0; f < 2000; f++) expect(frameAt(filmTime(f, rate), rate)).toBe(f);
    }
  });
  it('refuses a frame that is not a whole number from 0 up, and a rate of 0', () => {
    expect(() => filmTime(-1, 60)).toThrow();
    expect(() => filmTime(0.5, 60)).toThrow();
    expect(() => filmTime(1, 0)).toThrow();
  });
});
