// A PICTURE FREED FROM THE CARD AND DRAWN AGAIN IS FREED AGAIN (row O1281, the fault named there as found and
// not proved in the library's source: "a picture so freed and drawn again is not freed a second time, so that
// what a long ride holds climbs again as screens open"; my own cause of Dec 4, 2026, READ AND NOT PROVED: "the
// library marks the picture used before it asks to watch it again, and a picture marked used is not put back on
// the watched list"). This file asks the library itself, as installed: its own texture system for WebGL (the
// game's renderer is the library's WebGLRenderer, src/core/renderer.ts) and its
// own collector, on a made card (a context that counts what is made on it and what is deleted from it) and a
// made clock. The kit's freeing (src/ui/paint.ts `CARD_FREED_AT_RIDE`) is the source's `unload`; the kit's hold
// of what a ride shows is the source's `autoGarbageCollect` set off. Four clauses, a test each:
// (1) the library frees a picture not drawn for its own time, and not a moment before;
// (2) a picture the library freed and that is drawn again is laid again and freed again;
// (3) a picture the kit's call freed and that is drawn again is laid again and freed by the library after;
// (4) THE TOOTH OF THE COUNT, and what the kit's hold stands on: a picture whose source says it is not to be
//     collected is not freed, however long it is not drawn.
// The time is the library's own word, read from it; the picture is made up; no number of the game is typed.
import './fit/limit-files';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

/** The library is loaded once for the file. */
const LIBRARY_LOADS_MS = 60_000;
/** The made picture's side, in pixels, and the unit it is drawn on. */
const SIDE = 4;
const UNIT = 1;

describe('a picture freed from the card and drawn again is freed again', () => {
  let pixi: typeof import('pixi.js');
  beforeAll(async () => {
    // The library asks the browser's name and its kind of context when it is loaded and set up; Node has neither.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    if (typeof WebGLRenderingContext === 'undefined') Object.defineProperty(globalThis, 'WebGLRenderingContext', { value: class {}, configurable: true });
    pixi = await import('pixi.js');
  }, LIBRARY_LOADS_MS);
  afterEach(() => { vi.restoreAllMocks(); });

  /** A made card, the library's own texture system and collector on it, a made clock, and one made picture. */
  function card(collected: boolean) {
    let clock = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => clock);
    const count = { made: 0, deleted: 0 };
    const gl = new Proxy({}, {
      get: (_target, key) => {
        if (key === 'createTexture') return () => { count.made += 1; return {}; };
        if (key === 'deleteTexture') return () => { count.deleted += 1; };
        // A constant of the context is a number; every other call answers nothing that is read here.
        return typeof key === 'string' && key === key.toUpperCase() ? 1 : () => 0;
      },
    });
    const renderer = { uid: 1, tick: 0, scheduler: { repeat: () => 1, cancel: () => undefined }, context: { webGLVersion: 2, extensions: {}, supports: { nonPowOf2mipmaps: true, nonPowOf2wrapping: true } } } as Record<string, unknown>;
    const gc = new pixi.GCSystem(renderer as never);
    renderer.gc = gc;
    gc.init({} as never);
    const textures = new pixi.GlTextureSystem(renderer as never);
    // The library's renderer hands a system its context by this call (its runner of that name); it is not for the outside by its type.
    (textures as unknown as { contextChange(context: unknown): void }).contextChange(gl);
    // The library lays its own empty picture when it takes a context: not counted.
    const [made, deleted] = [count.made, count.deleted];
    const source = new pixi.TextureSource({ width: SIDE, height: SIDE, autoGarbageCollect: collected });
    const picture = new pixi.Texture({ source });
    return {
      source,
      /** The library's own time a picture may stand not drawn. */
      time: gc.maxUnusedTime,
      /** One frame draws the picture: the library binds it, then the unit holds its empty picture again. */
      draw: (): void => { gc.now = clock; textures.bind(picture, UNIT); textures.bind(pixi.Texture.EMPTY, UNIT); },
      /** The clock goes on, and the collector runs once. */
      after: (ms: number): void => { clock += ms; gc.run(); },
      /** THE READER: how often the picture was laid on the card and how often it was deleted from it. */
      said: (): { made: number; deleted: number } => ({ made: count.made - made, deleted: count.deleted - deleted }),
    };
  }

  it('the library frees a picture not drawn for its own time, and not a moment before', () => {
    const c = card(true);
    expect(c.time).toBeGreaterThan(1);
    c.draw();
    expect(c.said()).toEqual({ made: 1, deleted: 0 });
    c.after(c.time - 1);
    expect(c.said()).toEqual({ made: 1, deleted: 0 });
    c.after(1 + 1);
    expect(c.said()).toEqual({ made: 1, deleted: 1 });
  });

  it('a picture the library freed and that is drawn again is laid again, and freed again after its time', () => {
    const c = card(true);
    c.draw();
    c.after(c.time + 1);
    expect(c.said()).toEqual({ made: 1, deleted: 1 });
    c.draw();
    expect(c.said()).toEqual({ made: 1 + 1, deleted: 1 });
    c.after(c.time - 1);
    expect(c.said()).toEqual({ made: 1 + 1, deleted: 1 });
    c.after(1 + 1);
    expect(c.said()).toEqual({ made: 1 + 1, deleted: 1 + 1 });
  });

  it('a picture the kit\'s call freed and that is drawn again is laid again, and freed by the library after its time', () => {
    const c = card(true);
    c.draw();
    c.source.unload();
    expect(c.said()).toEqual({ made: 1, deleted: 1 });
    c.draw();
    expect(c.said()).toEqual({ made: 1 + 1, deleted: 1 });
    c.after(c.time + 1);
    expect(c.said()).toEqual({ made: 1 + 1, deleted: 1 + 1 });
  });

  it('THE TOOTH OF THE COUNT, and the kit\'s hold: a picture whose source says it is not to be collected is not freed, however long it is not drawn; freed by the kit\'s call and drawn again it is held again', () => {
    const c = card(false);
    c.draw();
    c.after(c.time + 1);
    c.after(c.time + 1);
    expect(c.said()).toEqual({ made: 1, deleted: 0 });
    c.source.unload();
    expect(c.said()).toEqual({ made: 1, deleted: 1 });
    c.draw();
    c.after(c.time + 1);
    expect(c.said()).toEqual({ made: 1 + 1, deleted: 1 });
  });
});
