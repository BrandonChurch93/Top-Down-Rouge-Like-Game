// The stage's watch of its graphics context (src/core/context.ts; game-plan/STORES.md l.174, seam 7).
// What a test in Node can hold: the watch on a canvas that is a stand-in. The loss forced in the middle of
// a run, on the built page in a real browser, is `node tests/doorways/lost-context-check.mjs`.
import { describe, expect, it, vi } from 'vitest';
import { waitDrawn, watchContext, type ContextEvent, type ContextTarget, type DrawnContext } from '../../src/core/context';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests read the save's own parts, well under a second the file on a quiet machine, and a whole run on two cores under load
// has made quick files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** What a canvas hands its listeners, as far as the watch reads it. */
interface Said { defaultPrevented: boolean; preventDefault(): void }

/** A canvas that is a stand-in: the two events of a real one, said by the test, each listener called in turn. */
function standIn(): { canvas: ContextTarget; lose(): Said; restore(): Said; heard(): number } {
  const listeners = new Map<string, Set<(event: Said) => void>>();
  const canvas: ContextTarget = {
    addEventListener(type, listener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(listener);
    },
    removeEventListener(type, listener) { listeners.get(type)?.delete(listener); },
  };
  const say = (type: string): Said => {
    const event: Said = { defaultPrevented: false, preventDefault() { event.defaultPrevented = true; } };
    for (const listener of [...(listeners.get(type) ?? [])]) listener(event);
    return event;
  };
  return {
    canvas,
    lose: () => say('webglcontextlost'),
    restore: () => say('webglcontextrestored'),
    heard: () => [...listeners.values()].reduce((sum, set) => sum + set.size, 0),
  };
}

/** A graphics context that is a stand-in: it counts what is asked of it. */
function standInGl(lost: () => boolean): { gl: DrawnContext; asked: string[] } {
  const asked: string[] = [];
  const gl: DrawnContext = {
    RGBA: 0, UNSIGNED_BYTE: 0,
    isContextLost: () => lost(),
    finish: () => { asked.push('finish'); },
    readPixels: () => { asked.push('readPixels'); },
  };
  return { gl, asked };
}

describe('M12.7: a lost graphics context is noticed and survived (game-plan/STORES.md l.174)', () => {
  it('a stage whose context was never lost says so', () => {
    const { canvas } = standIn();
    const watch = watchContext(canvas);
    expect(watch.lost()).toBe(false);
    expect(watch.losses()).toBe(0);
  });

  it('the loss is noticed and answered: the page asks for the context back', () => {
    const { canvas, lose } = standIn();
    const watch = watchContext(canvas);
    const events: ContextEvent[] = [];
    watch.onChange((event) => events.push(event));
    const event = lose();
    // A browser gives the context back only to a page that answered the loss.
    expect(event.defaultPrevented).toBe(true);
    expect(watch.lost()).toBe(true);
    expect(watch.losses()).toBe(1);
    expect(events).toEqual(['lost']);
  });

  it('the return is noticed: the stage draws again, and the listener is told once', () => {
    const { canvas, lose, restore } = standIn();
    const watch = watchContext(canvas);
    const events: ContextEvent[] = [];
    watch.onChange((event) => events.push(event));
    lose();
    restore();
    expect(watch.lost()).toBe(false);
    expect(watch.losses()).toBe(1);
    expect(events).toEqual(['lost', 'restored']);
  });

  it('a second loss after a return is noticed like the first', () => {
    const { canvas, lose, restore } = standIn();
    const watch = watchContext(canvas);
    const events: ContextEvent[] = [];
    watch.onChange((event) => events.push(event));
    lose(); restore();
    const second = lose();
    expect(second.defaultPrevented).toBe(true);
    expect(watch.lost()).toBe(true);
    expect(watch.losses()).toBe(2);
    restore();
    expect(watch.lost()).toBe(false);
    expect(events).toEqual(['lost', 'restored', 'lost', 'restored']);
  });

  it('a loss said twice is one loss, and still answered; a return with no loss before it is nothing', () => {
    const { canvas, lose, restore } = standIn();
    const watch = watchContext(canvas);
    const events: ContextEvent[] = [];
    watch.onChange((event) => events.push(event));
    restore();
    expect(events).toEqual([]);
    lose();
    const again = lose();
    expect(again.defaultPrevented).toBe(true);
    expect(watch.losses()).toBe(1);
    expect(events).toEqual(['lost']);
  });

  it('a listener that left hears no more, and the others still hear', () => {
    const { canvas, lose, restore } = standIn();
    const watch = watchContext(canvas);
    const first: ContextEvent[] = [];
    const second: ContextEvent[] = [];
    const leave = watch.onChange((event) => first.push(event));
    watch.onChange((event) => second.push(event));
    lose();
    leave();
    restore();
    expect(first).toEqual(['lost']);
    expect(second).toEqual(['lost', 'restored']);
  });

  it('a listener that throws does not keep the others from hearing, and its fault is not swallowed', () => {
    const { canvas, lose } = standIn();
    const watch = watchContext(canvas);
    const heard: ContextEvent[] = [];
    watch.onChange(() => { throw new Error('the first listener failed'); });
    watch.onChange((event) => heard.push(event));
    expect(() => lose()).toThrow('the first listener failed');
    expect(heard).toEqual(['lost']);
    expect(watch.lost()).toBe(true);
  });

  it('a watch that was stopped hears the canvas no more', () => {
    const { canvas, lose, heard } = standIn();
    const watch = watchContext(canvas);
    const events: ContextEvent[] = [];
    watch.onChange((event) => events.push(event));
    expect(heard()).toBe(2);
    watch.stop();
    expect(heard()).toBe(0);
    const event = lose();
    expect(event.defaultPrevented).toBe(false);
    expect(watch.lost()).toBe(false);
    expect(events).toEqual([]);
  });

  it('with the context gone, the wait for the drawing asks nothing of the graphics card; with it back, it waits again', () => {
    const { canvas, lose, restore } = standIn();
    const context = watchContext(canvas);
    const { gl, asked } = standInGl(() => false);
    waitDrawn(gl, context);
    expect(asked).toEqual(['finish', 'readPixels']);
    lose();
    waitDrawn(gl, context);
    expect(asked).toEqual(['finish', 'readPixels']);
    restore();
    waitDrawn(gl, context);
    expect(asked).toEqual(['finish', 'readPixels', 'finish', 'readPixels']);
  });

  it('a context that says it is lost before the canvas said so is not asked either', () => {
    const { canvas } = standIn();
    const context = watchContext(canvas);
    let lost = true;
    const { gl, asked } = standInGl(() => lost);
    waitDrawn(gl, context);
    expect(asked).toEqual([]);
    lost = false;
    waitDrawn(gl, context);
    expect(asked).toEqual(['finish', 'readPixels']);
  });
});
