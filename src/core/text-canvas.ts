// The canvases pixi.js draws its texts on, each handed out in its first state.
//
// pixi.js draws every text on a 2D canvas of a pool (CanvasPool) and takes the same canvas again for
// a later text. It sets what it knows of the context before it draws, but a browser's 2D context can
// hold more than a page can set or read.
// MEASURED on pixi.js 8.23.0 in Chromium 159 with the 2D canvas drawn in software
// (tests/capture/text-canvas-page-check.mjs): once a fill was drawn with a gradient on a context, the
// soft shadow of every later filled text on that context is up to three levels apart, with every
// readable state equal. So the picture of a text hung on what its canvas had drawn before: the same
// caption, drawn again after the graphics context came back, was not its first picture
// (tests/doorways/lost-context-check.mjs, the wide twin line). `reset()` of the context clears it.
// Where the browser draws the 2D canvas on the graphics card (as the tools launch it) the builder's
// probe saw no such mark, and this wrap moved no picture there (STATED: work/reports/capture_replay_builder.md).
// UNKNOWN: whether another browser's 2D drawing (a real phone's among them) keeps such a mark.
import { CanvasPool } from 'pixi.js';

/** What a pool hands out: its context is the one thing read here. */
interface HandedOut { context: unknown }
/** The one call of pixi.js's pool that is wrapped. */
export interface TextCanvasPool {
  getOptimalCanvasAndContext(...asked: never[]): HandedOut;
}

const laid = new WeakSet<object>();

/**
 * From now on every context this pool hands out is reset first, where the browser can
 * (`CanvasRenderingContext2D.reset()`). Where a context has no `reset` the pool hands out as before and
 * the game draws as it did. Laid once for a pool: a second call does nothing.
 */
export function freshTextCanvases(pool: TextCanvasPool = CanvasPool as unknown as TextCanvasPool): void {
  if (laid.has(pool)) return;
  laid.add(pool);
  const handOut = pool.getOptimalCanvasAndContext;
  pool.getOptimalCanvasAndContext = function freshly(this: TextCanvasPool, ...asked: never[]): HandedOut {
    const got = handOut.apply(this, asked);
    const context = got.context as { reset?: unknown } | null | undefined;
    if (context && typeof context.reset === 'function') (context.reset as () => void).call(context);
    return got;
  };
}
