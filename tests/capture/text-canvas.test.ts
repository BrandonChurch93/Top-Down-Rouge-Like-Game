// The canvases pixi.js draws its texts on are handed out in their first state (src/core/text-canvas.ts;
// the lead's ruling of Dec 8, 2026, 5:20 AM MT: "where a context has no reset the wrap does nothing and the
// game draws as today; no throw on an older browser").
// Here, on a stand-in pool with no browser: the reset comes before the caller holds the canvas, once for each
// hand-out; what was asked for and what is handed out pass through untouched; a context with no `reset` is
// handed out as it is; the wrap is laid once for a pool. That the picture of a text no longer hangs on what
// its canvas drew before is a real browser's to show: `node tests/capture/text-canvas-page-check.mjs`.
// No number of the game is typed here: the sizes below are a stand-in's own.
import { describe, expect, it, vi } from 'vitest';
import type { TextCanvasPool } from '../../src/core/text-canvas';

// pixi.js asks the browser who it is as it loads; under Node 20 there is no `navigator`, so one is laid that
// says nothing (as tests/app/level-up-show.test.ts lays it), and the two are loaded after it.
if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
const { CanvasPool } = await import('pixi.js');
const { freshTextCanvases } = await import('../../src/core/text-canvas');

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: it loads pixi.js once and draws nothing (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000,
 * none on the runner's own limit).
 */
const POOL_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: POOL_LIMIT_MS, hookTimeout: POOL_LIMIT_MS });

interface Handed { canvas: { width: number; height: number }; context: Record<string, unknown> }

/** A pool that hands out the one canvas it holds, and writes down each asking. */
function standIn(context: Record<string, unknown>) {
  const asked: number[][] = [];
  const handed: Handed = { canvas: { width: 0, height: 0 }, context };
  const pool = {
    asked,
    handed,
    name: 'the stand-in',
    getOptimalCanvasAndContext(this: { name: string }, width: number, height: number, resolution?: number): Handed {
      asked.push(resolution === undefined ? [width, height] : [width, height, resolution]);
      // The pool's own `this` must reach its call: pixi.js's reads its buckets from it.
      if (this.name !== 'the stand-in') throw new Error('the pool was called without itself');
      return handed;
    },
  };
  return pool;
}
const asPool = (pool: unknown): TextCanvasPool => pool as TextCanvasPool;

describe('the canvases of the texts, handed out in their first state', () => {
  it('resets the context before the caller holds it, once for each hand-out', () => {
    const order: string[] = [];
    const pool = standIn({ reset() { order.push('reset'); } });
    freshTextCanvases(asPool(pool));
    const first = pool.getOptimalCanvasAndContext(300, 70);
    order.push('held');
    const second = pool.getOptimalCanvasAndContext(300, 70, 2);
    order.push('held');
    expect(order).toEqual(['reset', 'held', 'reset', 'held']);
    expect(first).toBe(pool.handed);
    expect(second).toBe(pool.handed);
    expect(pool.asked).toEqual([[300, 70], [300, 70, 2]]);
  });

  it('calls the reset on its own context', () => {
    const seen: unknown[] = [];
    const context: Record<string, unknown> = { reset(this: unknown) { seen.push(this); } };
    const pool = standIn(context);
    freshTextCanvases(asPool(pool));
    pool.getOptimalCanvasAndContext(8, 8);
    expect(seen).toEqual([context]);
    expect(seen[0]).toBe(context);
  });

  it('hands out as before where the context has no reset, and throws nothing', () => {
    for (const context of [{}, { reset: undefined }, { reset: 'not a call' }]) {
      const pool = standIn(context as Record<string, unknown>);
      freshTextCanvases(asPool(pool));
      expect(pool.getOptimalCanvasAndContext(16, 16)).toBe(pool.handed);
      expect(pool.asked).toEqual([[16, 16]]);
    }
    const none = standIn({});
    (none.handed as { context: unknown }).context = null;
    freshTextCanvases(asPool(none));
    expect(none.getOptimalCanvasAndContext(16, 16)).toBe(none.handed);
  });

  it('is laid once for a pool: a second call wraps nothing more', () => {
    let resets = 0;
    const pool = standIn({ reset() { resets += 1; } });
    freshTextCanvases(asPool(pool));
    const once = pool.getOptimalCanvasAndContext;
    freshTextCanvases(asPool(pool));
    expect(pool.getOptimalCanvasAndContext).toBe(once);
    pool.getOptimalCanvasAndContext(4, 4);
    expect(resets).toBe(1);
  });

  it('with no pool named, wraps the pool pixi.js draws its texts on', () => {
    const before = CanvasPool.getOptimalCanvasAndContext;
    freshTextCanvases();
    expect(CanvasPool.getOptimalCanvasAndContext).not.toBe(before);
    const once = CanvasPool.getOptimalCanvasAndContext;
    freshTextCanvases();
    expect(CanvasPool.getOptimalCanvasAndContext).toBe(once);
  });
});
