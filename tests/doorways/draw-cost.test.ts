// What the drawing of a ride costs, before the packs ride (kit/addenda/028-the-largest-side-of-a-shipped-picture.md,
// rule 4: "the draw calls a frame and the frame's time at the 95th of 100 on the iPad's window in the densest
// stored ride, beside today's. Worse by more than a tenth: the numbers come to the lead and no pack lands.").
// The check (tests/doorways/draw-cost-check.mjs) rides it on the built page; this file holds the count it
// lays under the page and the judging of what it reads (tests/doorways/draw-cost.mjs), on made numbers.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { COUNT_SCRIPT, DRAW_CALLS, RULE, costOf, fullest, hundredFrom, middle, worse } from './draw-cost.mjs';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on
// the runner's default).
const OWN_MS = 60_000;

const picture = (step: number, calls: number, stepMs: number, drawMs: number, bodies = 0) => ({ step, calls, stepMs, drawMs, bodies });

describe('the cost of the drawing before the packs ride (addendum 028, rule 4)', () => {
  it('the rule\'s numbers and its window are the addendum\'s own words', () => {
    const rule = readFileSync(resolve(__dirname, '../../archive/pre-mvp/kit/addenda/028-the-largest-side-of-a-shipped-picture.md'), 'utf8').split('\n').find((l) => l.startsWith('4. '));
    expect(rule).toContain(`the frame's time at the 95th of ${RULE.hundred} on the iPad's window in the densest stored ride, beside today's`);
    expect(rule).toContain('Worse by more than a tenth');
    expect(RULE.tenth * 10).toBe(1);
    expect(RULE.window.toLowerCase()).toBe('ipad');
    expect(RULE.where).toContain('028');
  }, OWN_MS);

  it('the count laid under the page counts each call that draws once, by name, makes it as asked, and counts no other call', () => {
    const made: string[] = [];
    class Card {
      drawArrays(...given: number[]) { made.push(`drawArrays ${given.join(' ')}`); return 'a'; }
      drawElements(...given: number[]) { made.push(`drawElements ${given.join(' ')}`); return 'e'; }
      drawArraysInstanced() { made.push('drawArraysInstanced'); }
      drawElementsInstanced() { made.push('drawElementsInstanced'); }
      drawRangeElements() { made.push('drawRangeElements'); }
      clear() { made.push('clear'); }
    }
    const window: { __drawCost?: { calls: number; byName: Record<string, number> } } = {};
    runInNewContext(COUNT_SCRIPT, { window, WebGL2RenderingContext: Card });
    const card = new Card();
    expect(window.__drawCost).toEqual({ calls: 0, byName: {} });
    expect(card.drawElements(4, 6, 5123, 0)).toBe('e');
    expect(card.drawArrays(4, 0, 3)).toBe('a');
    card.clear();
    card.drawElements(4, 12, 5123, 0);
    for (const name of DRAW_CALLS) (card as unknown as Record<string, () => void>)[name]();
    expect(made.slice(0, 4)).toEqual(['drawElements 4 6 5123 0', 'drawArrays 4 0 3', 'clear', 'drawElements 4 12 5123 0']);
    expect(window.__drawCost!.calls).toBe(3 + DRAW_CALLS.length);
    expect(window.__drawCost!.byName).toEqual({ drawElements: 3, drawArrays: 2, drawArraysInstanced: 1, drawElementsInstanced: 1, drawRangeElements: 1 });
  }, OWN_MS);

  it('the densest stored ride is the one with the most bodies at one step, the first of equals', () => {
    const rides = [{ path: 'a', bodies: 40, step: 9 }, { path: 'b', bodies: 61, step: 300 }, { path: 'c', bodies: 61, step: 7 }, { path: 'd', bodies: 12, step: 1 }];
    expect(fullest(rides)).toEqual({ path: 'b', bodies: 61, step: 300 });
    expect(() => fullest([])).toThrow(/no densest/);
  }, OWN_MS);

  it('of the stored rides those recorded in the window\'s own shape come first: the densest of them is ridden, and the densest of all where none is', () => {
    const rides = [{ path: 'a', bodies: 40, step: 9, own: false }, { path: 'b', bodies: 61, step: 300, own: false }, { path: 'c', bodies: 55, step: 7, own: true }, { path: 'd', bodies: 12, step: 1, own: true }];
    expect(fullest(rides).path).toBe('c');
    expect(fullest(rides.map((r) => ({ ...r, own: false }))).path).toBe('b');
    // Asked for by name: the densest of all, whatever its window.
    expect(fullest(rides, true).path).toBe('b');
  }, OWN_MS);

  it('the hundred pictures hold the densest step in their middle, and lie within the ride at its start and at its end', () => {
    const half = RULE.hundred / 2;
    expect(hundredFrom(1000, 5000)).toBe(1000 - half);
    expect(hundredFrom(3, 5000)).toBe(1);
    expect(hundredFrom(4990, 5000)).toBe(5000 - RULE.hundred + 1);
    expect(hundredFrom(4990, 5000) + RULE.hundred - 1).toBe(5000);
    expect(() => hundredFrom(5, RULE.hundred - 1)).toThrow(/no 100 pictures/);
  }, OWN_MS);

  it('a hundred pictures\' cost: the draw calls a frame, and the frame\'s time (its step and its drawing) at the 95th of 100 by the nearest rank', () => {
    // A hundred pictures: the k-th draws 10 + (k mod 3) times, steps 1 ms and draws k ms.
    const pictures = Array.from({ length: RULE.hundred }, (_, i) => picture(500 + i, 10 + (i % 3), 1, i + 1, 20 + i));
    const cost = costOf(pictures);
    expect(cost.pictures).toBe(RULE.hundred);
    expect([cost.firstStep, cost.lastStep]).toEqual([500, 599]);
    expect(cost.calls).toEqual({ mean: (34 * 10 + 33 * 11 + 33 * 12) / RULE.hundred, median: 11, least: 10, most: 12 });
    expect(cost.drawMs.p95).toBe(95);
    expect(cost.stepMs.p95).toBe(1);
    expect(cost.frameMs.p95).toBe(96);
    expect(cost.frameMs.slowest).toBe(101);
    expect(cost.bodies).toEqual({ least: 20, most: 119 });
    expect(() => costOf([])).toThrow(/no cost/);
  }, OWN_MS);

  it('of more runs than one the middle one is read', () => {
    expect(middle([31.5, 29, 40])).toBe(31.5);
    expect(middle([30, 20])).toBe(25);
    expect(() => middle([])).toThrow(/no middle/);
  }, OWN_MS);

  it('worse by more than a tenth is a fault by name, in the draw calls or in the frame\'s time; a tenth itself and less cost are none', () => {
    const today = { calls: 40, frameMs: 30 };
    expect(worse(today, { calls: 40, frameMs: 30 })).toEqual([]);
    expect(worse(today, { calls: 44, frameMs: 33 })).toEqual([]);
    expect(worse(today, { calls: 30, frameMs: 12 })).toEqual([]);
    const calls = worse(today, { calls: 44.01, frameMs: 30 });
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatch(/^the draw calls a frame: 44\.01 against 40\.00 today, worse by 10\.0 in a hundred, more than a tenth/);
    const time = worse(today, { calls: 40, frameMs: 36 });
    expect(time).toHaveLength(1);
    expect(time[0]).toMatch(/^the frame's time at the 95th of 100: 36\.00 ms against 30\.00 ms today, worse by 20\.0 in a hundred, more than a tenth/);
    expect(worse(today, { calls: 80, frameMs: 60 })).toHaveLength(2);
    // What was not measured is no pass.
    expect(worse({ calls: 0, frameMs: 30 }, { calls: 44, frameMs: 30 })[0]).toMatch(/not measured/);
    expect(worse(today, { calls: Number.NaN, frameMs: 30 })[0]).toMatch(/not measured/);
  }, OWN_MS);
});
