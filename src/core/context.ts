// The stage's watch of its graphics context, and the wait for a drawn frame. Apart from renderer.ts so that
// it loads where no browser is (pixi.js asks for one when it is loaded).
//
// A LOST GRAPHICS CONTEXT IS NOTICED AND SURVIVED (game-plan/STORES.md l.174, seam 7): "the pictures load
// again and the run goes on". A phone can end the page's graphics process when memory is tight; the canvas
// then says so, and gives the context back only to a page that answered the loss.
//
// What is here: the stage itself answers the loss, knows whether its context is gone now and how often it
// went, and tells who asked when it goes and when it is back. What is not here: the run. The rules are
// stepped apart from the drawing (STORES.md l.173), so a run needs nothing of this to go on; and the
// pictures of a stage are given to the graphics card again by pixi.js on the return, from what the page
// still holds of them. A listener of 'restored' is told after that, so what it draws is drawn.
//
// PICK (STORES.md l.174 names no way to notice): the canvas's own two events, and no clock: a page that
// asks every so often whether its context is still there would need a time the plan does not name.

/** The two things a canvas says of its graphics context. */
export type ContextEvent = 'lost' | 'restored';

/** What the watch needs of a canvas: its events. */
export interface ContextTarget {
  addEventListener(type: string, listener: (event: { preventDefault(): void }) => void): void;
  removeEventListener(type: string, listener: (event: { preventDefault(): void }) => void): void;
}

export interface ContextWatch {
  /** Whether the context is gone now: nothing can be drawn until it is back. */
  lost(): boolean;
  /** How often the context went since the watch began. */
  losses(): number;
  /** Tells the listener of every loss and every return, until the function answered is called. */
  onChange(listener: (event: ContextEvent) => void): () => void;
  /** Ends the watch: the canvas is heard no more. */
  stop(): void;
}

// The browser's names of the two events of a WebGL canvas.
const CONTEXT_LOST = 'webglcontextlost';
const CONTEXT_RESTORED = 'webglcontextrestored';

export function watchContext(canvas: ContextTarget): ContextWatch {
  let gone = false;
  let count = 0;
  const listeners = new Set<(event: ContextEvent) => void>();
  const tell = (event: ContextEvent): void => {
    // One listener's fault does not keep the others from hearing; it is thrown once all were told.
    const faults: unknown[] = [];
    for (const listener of [...listeners]) {
      try { listener(event); } catch (fault) { faults.push(fault); }
    }
    if (faults.length > 0) throw faults[0];
  };
  const onLost = (event: { preventDefault(): void }): void => {
    // The answer: without it the browser never gives the context back.
    event.preventDefault();
    if (gone) return;
    gone = true;
    count += 1;
    tell('lost');
  };
  const onRestored = (): void => {
    if (!gone) return;
    gone = false;
    tell('restored');
  };
  canvas.addEventListener(CONTEXT_LOST, onLost);
  canvas.addEventListener(CONTEXT_RESTORED, onRestored);
  return {
    lost: () => gone,
    losses: () => count,
    onChange(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    stop() {
      canvas.removeEventListener(CONTEXT_LOST, onLost);
      canvas.removeEventListener(CONTEXT_RESTORED, onRestored);
      listeners.clear();
    },
  };
}

/** What the wait needs of a graphics context. */
export interface DrawnContext {
  readonly RGBA: number;
  readonly UNSIGNED_BYTE: number;
  isContextLost(): boolean;
  finish(): void;
  readPixels(x: number, y: number, width: number, height: number, format: number, type: number, pixels: Uint8Array): void;
}

/** Blocks until what was asked of the graphics card is drawn. With the context gone it asks nothing. */
export function waitDrawn(gl: DrawnContext, context: Pick<ContextWatch, 'lost'>): void {
  // With the context gone nothing was drawn and nothing can be read: there is nothing to wait for.
  if (context.lost() || gl.isContextLost()) return;
  gl.finish();
  // A read of one pixel cannot return before the drawing is done, whatever the driver makes of finish().
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
}
