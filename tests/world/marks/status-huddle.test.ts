// MARKS 163, dev: AN OFFER, THE ROWS OF A HUDDLE AS ONE ROW (src/world/marks/dev/status-huddle.ts; the lead's
// order of Dec 8, 2026, 6:57 AM MT). Rows that would lie on each other are laid as one row with each word
// once. No file of the game reads it; the game's row (src/world/marks/status.ts) is not touched.
import { describe, expect, it, vi } from 'vitest';
import { STATUS_MARK_LOOKS, statusRowOf } from '../../../src/world/marks/status';
import { huddleRowSpan, statusHuddles, type HuddleRow } from '../../../src/world/marks/dev/status-huddle';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The size of a mark in these clauses, in L: the clauses' own, no number of the game. */
const SIZE = 1;
const row = (id: number, shown: readonly string[], x: number, foot = 0, stacks?: Record<string, number>): HuddleRow => ({ id, shown, x, foot, ...(stacks ? { stacks } : {}) });
/** How broad the row of these words is laid. */
const broad = (shown: readonly string[]): number => { const s = huddleRowSpan(shown, 0, SIZE)!; return s.x1 - s.x0; };

describe('dev: the rows of a huddle as one row, an offer (MARKS 163)', () => {
  it('a row is laid from the left edge of its first mark to the right edge of its last, its middle over its body; a row of no mark is laid nowhere', () => {
    for (const shown of [['burn'], ['burn', 'shock'], ['bleed', 'burn', 'shock'], [...STATUS_MARK_LOOKS]]) {
      const span = huddleRowSpan(shown, 3, SIZE)!;
      expect(span.x1).toBeGreaterThan(span.x0);
      expect((span.x0 + span.x1) / 2).toBeCloseTo(3, 9);
    }
    expect(broad(['burn', 'shock'])).toBeGreaterThan(broad(['burn']));
    expect(huddleRowSpan([], 0, SIZE)).toBeNull();
    expect(huddleRowSpan(['frozen'], 0, SIZE)).toBeNull();
  });

  it('rows that touch no other stand each alone, as they are: their words, their place, their stacks, and each its own bearer', () => {
    const far = broad(['burn', 'shock']) * 2;
    const rows = [row(7, ['burn', 'shock'], 0), row(8, ['chill'], far, 0, { chill: 2 }), row(9, ['shock', 'burn'], far * 2, 5)];
    const huddles = statusHuddles(rows, SIZE);
    expect(huddles.map((h) => h.ids)).toEqual([[7], [8], [9]]);
    huddles.forEach((h, i) => {
      expect(h.shown).toEqual(statusRowOf(rows[i]!.shown));
      expect(h.x).toBe(rows[i]!.x);
      expect(h.foot).toBe(rows[i]!.foot);
      expect(h.stacks).toEqual(rows[i]!.stacks ?? {});
      expect(h.bearer).toBe(rows[i]!.id);
    });
    // A body that shows no word of the five is in no huddle.
    expect(statusHuddles([row(1, [], 0), row(2, ['frozen'], 0)], SIZE)).toEqual([]);
  });

  it('two rows that lie on each other are one row: each word once in the row\'s order, over the middle of the two bodies, at the higher foot, with the most stacks, borne by the lower body (of two as low, the later)', () => {
    const near = broad(['burn', 'shock']) / 2;
    const one = statusHuddles([row(1, ['burn', 'shock'], 0), row(2, ['shock', 'bleed', 'burn'], near)], SIZE);
    expect(one.length).toBe(1);
    expect(one[0]!.ids).toEqual([1, 2]);
    expect(one[0]!.shown).toEqual(['bleed', 'burn', 'shock']);
    expect(one[0]!.x).toBeCloseTo(near / 2, 9);
    expect(one[0]!.bearer).toBe(2);
    const stepped = statusHuddles([row(1, ['chill'], 0, 0.5, { chill: 1 }), row(2, ['chill', 'burn'], near / 2, 0.25, { chill: 3, burn: 9 }), row(3, ['burn'], near, 0.25, { chill: 4 })], SIZE);
    expect(stepped.length).toBe(1);
    expect(stepped[0]!.shown).toEqual(['burn', 'chill']);
    expect(stepped[0]!.foot).toBe(0.25);
    expect(stepped[0]!.bearer).toBe(1);
    // The most stacks a body bears of a word it shows; a count of a word its body does not show is not said.
    expect(stepped[0]!.stacks).toEqual({ chill: 3, burn: 9 });
  });

  it('a huddle goes from one row to the next: the first and the last of three need not touch; and the order of the list does not change who is in it', () => {
    const step = broad(['burn', 'shock']) * 0.75;
    const rows = [row(1, ['burn', 'shock'], 0), row(2, ['burn', 'shock'], step), row(3, ['burn', 'shock'], step * 2), row(4, ['burn', 'shock'], step * 6)];
    expect(statusHuddles([rows[0]!, rows[2]!], SIZE).length).toBe(2);
    const huddles = statusHuddles(rows, SIZE);
    expect(huddles.map((h) => h.ids)).toEqual([[1, 2, 3], [4]]);
    expect(huddles[0]!.shown).toEqual(['burn', 'shock']);
    expect(huddles[0]!.x).toBeCloseTo(step, 9);
    expect(huddles[0]!.bearer).toBe(3);
    const turned = statusHuddles([rows[3]!, rows[2]!, rows[0]!, rows[1]!], SIZE);
    expect(turned.map((h) => [...h.ids].sort())).toEqual([[4], [1, 2, 3]]);
    expect(turned[1]!.bearer).toBe(2);
  });

  it('rows that only meet at an edge, or stand a mark and more over one another, are not one row', () => {
    const b = broad(['burn', 'shock']);
    expect(statusHuddles([row(1, ['burn', 'shock'], 0), row(2, ['burn', 'shock'], b)], SIZE).length).toBe(2);
    expect(statusHuddles([row(1, ['burn', 'shock'], 0), row(2, ['burn', 'shock'], b * 0.999)], SIZE).length).toBe(1);
    expect(statusHuddles([row(1, ['burn', 'shock'], 0, 0), row(2, ['burn', 'shock'], 0, SIZE)], SIZE).length).toBe(2);
    expect(statusHuddles([row(1, ['burn', 'shock'], 0, 0), row(2, ['burn', 'shock'], 0, SIZE * 0.999)], SIZE).length).toBe(1);
  });
});
