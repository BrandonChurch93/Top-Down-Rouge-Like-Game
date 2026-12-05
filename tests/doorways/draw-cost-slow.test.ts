// THE STEP OF THE RULES ON A SLOWED PAGE, AND THE FRAME BY THE BODY (the lead's orders of Dec 5, 2026, 8:13 AM
// MT: "beside the plain figure print the frame BY THE BODY (the 95th over the bodies at that step) and the mean
// of the measures on each side, so that a fuller field and a dearer body are told apart", and 8:40 AM MT:
// "make the slowed measure a kept tool (a flag of tests/doorways/draw-cost-check.mjs, committed, no gate) so
// that the next reading is not a probe"; his naming of 7:59 AM MT: "the machine slowed fourfold (the browsers
// own CPU throttle, Emulation.setCPUThrottlingRate 4 ...), the STEP alone read against the 16.67 ms a step has
// at play: mean, 95th, worst, and how many of the 300 steps go over").
// The check (tests/doorways/draw-cost-check.mjs --slow <rate>) rides it on the built page; this file holds, on
// made numbers, what tests/doorways/draw-cost.mjs reckons of it. No number of the game is typed: the steps of
// a second are read by name where the check reads them, and are made-up here.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { PLAIN, SLOW_CALL, byTheBody, meanOf, ridePictures, slowRate, startOf, stepsOf } from './draw-cost.mjs';

// The file's own patience (the lead's rule of T37: a test that reads a carried file has 60,000 ms at least).
const OWN_MS = 60_000;

const picture = (step: number, stepMs: number, bodies = 0) => ({ step, calls: 1, stepMs, drawMs: 0, bodies });

describe('the slowed measure of the drawing\'s cost: the step against the time a step has at play', () => {
  it('the rate of --slow is a number of one or more; without the word the page is not slowed; anything else is refused by name', () => {
    expect(slowRate(undefined)).toBe(PLAIN);
    expect(PLAIN).toBe(1);
    expect(slowRate('4')).toBe(4);
    expect(slowRate(2.5)).toBe(2.5);
    for (const bad of ['0', '0.5', 'four', true, '', Number.NaN]) expect(() => slowRate(bad), String(bad)).toThrow(/--slow/);
  }, OWN_MS);

  it('the check slows the page by the browser\'s own word, named once in the tool\'s file and typed nowhere in the check', () => {
    expect(SLOW_CALL).toMatch(/^Emulation\./);
    const check = readFileSync(resolve(__dirname, 'draw-cost-check.mjs'), 'utf8');
    expect(check).toMatch(/SLOW_CALL/);
    expect(check).toMatch(/slowRate\(/);
    expect(check).not.toMatch(/['"`]Emulation\./);
  }, OWN_MS);

  it('the steps of every run are read against the time a step has at play: the mean, the median, the 95th by the nearest rank, the worst, and how many go over; a step of that time itself is not over', () => {
    // Made-up: 50 steps a second, so a step has 20 ms; two runs of four pictures.
    const runs = [[picture(1, 5), picture(2, 20), picture(3, 20.1), picture(4, 40)], [picture(1, 1), picture(2, 2), picture(3, 3), picture(4, 30)]];
    const read = stepsOf(runs, 50);
    expect(read.budgetMs).toBe(20);
    expect(read.steps).toBe(8);
    expect(read.over).toBe(3);
    expect(read.overOfRuns).toEqual([2, 1]);
    expect(read.meanMs).toBeCloseTo((5 + 20 + 20.1 + 40 + 1 + 2 + 3 + 30) / 8, 9);
    expect(read.meanMsOfRuns[1]).toBeCloseTo(9, 9);
    expect(read.medianMs).toBeCloseTo((5 + 20) / 2, 9);
    expect(read.p95Ms).toBe(40);
    expect(read.worstMs).toBe(40);
    expect(() => stepsOf([], 50)).toThrow(/no step/i);
    expect(() => stepsOf([[]], 50)).toThrow(/no step/i);
    for (const bad of [0, -60, Number.NaN]) expect(() => stepsOf(runs, bad), String(bad)).toThrow(/steps of a second/);
  }, OWN_MS);

  it('the frame by the body is a time over the middle of the bodies that stood, so that a fuller field and a dearer body are told apart', () => {
    expect(byTheBody(300, { least: 90, most: 110 })).toBe(3);
    // A fuller field at the same cost a body is no worse by the body, though its frame is longer.
    expect(byTheBody(330, { least: 100, most: 120 })).toBe(byTheBody(300, { least: 90, most: 110 }));
    expect(() => byTheBody(300, { least: 0, most: 0 })).toThrow(/no body/);
  }, OWN_MS);

  it('the mean of the measures of a side', () => {
    expect(meanOf([1, 2, 6])).toBe(3);
    expect(() => meanOf([])).toThrow(/no mean/);
  }, OWN_MS);

  it('the pictures begin the warming pictures before the first read, and at the ride\'s start where there are fewer steps', () => {
    expect(startOf(500, 20)).toBe(479);
    expect(startOf(5, 20)).toBe(0);
  }, OWN_MS);

  describe('the ride on the page (a made-up page)', () => {
    const own = globalThis as unknown as { window?: unknown };
    afterEach(() => { delete own.window; });
    const page = (stands: number) => {
      const seen = { step: stands, seeks: [] as number[], advanced: 0 };
      own.window = {
        game: { advance: (n: number) => { seen.step += n; seen.advanced += n; }, draw: async () => undefined, state: () => ({ enemies: [1, 2, 3] }) },
        showcase: { toTick: (to: number) => { seen.step = to; seen.seeks.push(to); }, clock: () => ({ step: seen.step }) },
        __drawCost: { calls: 0, byName: {} },
      };
      return seen;
    };

    it('by itself the ride takes the page to the step before the warming pictures, as before', async () => {
      const seen = page(0);
      const read = await ridePictures({ first: 500, count: 10, warm: 20 });
      expect(read.fault).toBeNull();
      expect(seen.seeks).toEqual([startOf(500, 20)]);
      expect(read.pictures.map((p) => p.step)).toEqual(Array.from({ length: 10 }, (_, i) => 500 + i));
      expect(read.pictures.every((p) => p.bodies === 3)).toBe(true);
    }, OWN_MS);

    it('told not to seek (the slowed measure: the page was taken there at the machine\'s pace) it seeks nothing and rides from where the page stands', async () => {
      const seen = page(startOf(500, 20));
      const read = await ridePictures({ first: 500, count: 10, warm: 20, seek: false });
      expect(read.fault).toBeNull();
      expect(seen.seeks).toEqual([]);
      expect(seen.advanced).toBe(20 + 10);
      expect(read.pictures).toHaveLength(10);
    }, OWN_MS);

    it('told not to seek on a page that does not stand there it steps nothing and names both steps', async () => {
      const seen = page(7);
      const read = await ridePictures({ first: 500, count: 10, warm: 20, seek: false });
      expect(read.fault).toMatch(/step 7.*step 479/);
      expect(read.pictures).toEqual([]);
      expect(seen.advanced).toBe(0);
    }, OWN_MS);
  });
});
