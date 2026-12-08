// EVERY PROGRAM OF THE PAINTER IS MADE BEFORE A RIDE (the lead's ruling of Dec 4, 2026, 11:29 PM MT: "(a) every
// program made before a ride (colour matrix, blur, mask, unbatched shape; at the painter's first show on the
// Title): YES, yours, paint.ts, red first, moves no picture"; the packs' order, NO WAIT INSIDE A RIDE: "nothing
// a ride can show ... is loaded or made at its first showing").
// MEASURED before it (the built page, the stored ride la1-1-all-seed-0, the software card): the first Level
// up's second picture took 847 ms of script in the wide window, 949 on the iPad and 1,095 on the upright
// phone, 649, 829 and 975 ms of it the making of one program of the card, the colour matrix's, which the
// painter first asked for there (a part in a state, an inked icon); live, the same program was made at the
// first picture of a Pause. A program's first question to the card waits for the pictures in the card's queue.
// WHAT IS HELD HERE: at the first drawing of a renderer that a painter's root is drawn by, the painter gives
// that renderer one small picture to draw OFF the screen, into a texture of its own, which holds one of each
// thing the painter draws by a program of its own: a part under a colour matrix, under a blur, a row under a
// mask by its alpha, a shape too large for the library's batch, and a mesh the library does not batch (the
// lights of the Treasure show: the lead's order of Dec 8, 2026, 5:02 AM MT). Once a renderer; nothing of it is a child
// of the painter's root, so no picture of a screen moves. No number of the game, no screen's name.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Container, Texture } from 'pixi.js';
import { NO_KIT } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';

/** The call the painter makes of a renderer, as a renderer of the library takes it. */
interface Call { container: Container; target: Texture; destroyedAtCall: boolean; /** The target's size when it was given (it is let go after). */ size: [number, number] }

describe('the painter\'s programs are made before a ride', () => {
  type Paint = typeof import('../../src/ui/paint');
  type Pixi = typeof import('pixi.js');
  let paint: Paint;
  let pixi: Pixi;
  let kit: Kit;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    kit = paint.kitOf(NO_KIT, null);
    // A filter of the canvas asks for a card when it is made, to learn how fine it counts; node has none, and the filter then takes the least.
    pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as unknown as ReturnType<ReturnType<typeof pixi.DOMAdapter.get>['createCanvas']> });
  });

  /** A renderer that notes what it is given to draw, and what stood in it when it was given. */
  const rendererOf = (throws = false): { calls: Call[]; seen: { filters: string[]; masked: number; unbatched: number; meshes: number }[]; render(options: { container: Container; target: Texture }): void } => {
    const out = {
      calls: [] as Call[],
      seen: [] as { filters: string[]; masked: number; unbatched: number; meshes: number }[],
      render: (options: { container: Container; target: Texture }): void => {
        out.calls.push({ container: options.container, target: options.target, destroyedAtCall: options.container.destroyed || options.target.destroyed, size: [options.target.source.width, options.target.source.height] });
        const all: Container[] = [];
        const walk = (one: Container): void => { all.push(one); for (const child of one.children) walk(child); };
        walk(options.container);
        out.seen.push({
          filters: all.flatMap((one) => (Array.isArray(one.filters) ? one.filters : one.filters ? [one.filters] : [])).map((filter) => filter.constructor.name),
          masked: all.filter((one) => (one.effects ?? []).some((effect) => effect instanceof pixi.AlphaMask)).length,
          unbatched: all.filter((one) => one instanceof pixi.Graphics && one.context.batchMode === 'no-batch').length,
          // The library's own word of a mesh it does not lay into its batch (`Mesh.batched`): such a one is drawn by the mesh's program.
          meshes: all.filter((one) => one instanceof pixi.Mesh && !one.batched && one.geometry.indices.length > 0).length,
        });
        if (throws) throw new Error('a renderer that cannot');
      },
    };
    return out;
  };
  /** The renderer's drawing of the painter's root, as the library tells it (`Container.onRender`), and the turn after it. */
  const drawnBy = async (painter: InstanceType<Paint['ScreenPainter']>, renderer: unknown): Promise<void> => {
    (painter.root.onRender as ((renderer: unknown) => void) | null)?.(renderer);
    await Promise.resolve();
    await new Promise((done) => { setTimeout(done, 0); });
  };

  it('the switch has a name of its own and is on', () => {
    expect(paint.PROGRAMS_BEFORE_A_RIDE).toBe(true);
  });

  it('a painter hears the first drawing of its root', () => {
    expect(typeof new paint.ScreenPainter(kit).root.onRender).toBe('function');
  });

  it('at a renderer\'s first drawing the painter gives it one picture to draw', async () => {
    const renderer = rendererOf();
    await drawnBy(new paint.ScreenPainter(kit), renderer);
    expect(renderer.calls.length).toBe(1);
  });

  it('the picture is drawn off the screen: into a texture of its own', async () => {
    const renderer = rendererOf();
    await drawnBy(new paint.ScreenPainter(kit), renderer);
    expect(renderer.calls[0]!.target).toBeInstanceOf(pixi.Texture);
    expect(renderer.calls[0]!.size[0]).toBeGreaterThan(0);
    expect(renderer.calls[0]!.size[1]).toBeGreaterThan(0);
  });

  it('the picture is not drawn inside the drawing that told of the renderer: it comes after it', () => {
    const renderer = rendererOf();
    (new paint.ScreenPainter(kit).root.onRender as (renderer: unknown) => void)(renderer);
    expect(renderer.calls.length).toBe(0);
  });

  it('the picture holds a part under a colour matrix (a part in a state, an inked icon)', async () => {
    const renderer = rendererOf();
    await drawnBy(new paint.ScreenPainter(kit), renderer);
    expect(renderer.seen[0]!.filters).toContain(pixi.ColorMatrixFilter.name);
  });

  it('the picture holds a part under a blur (a state\'s glow)', async () => {
    const renderer = rendererOf();
    await drawnBy(new paint.ScreenPainter(kit), renderer);
    expect(renderer.seen[0]!.filters).toContain(pixi.BlurFilter.name);
  });

  it('the picture holds a thing masked by a picture\'s alpha (a fill in its well, a row that fades)', async () => {
    const renderer = rendererOf();
    await drawnBy(new paint.ScreenPainter(kit), renderer);
    expect(renderer.seen[0]!.masked).toBeGreaterThan(0);
  });

  it('the picture holds a shape the library does not batch (a screen\'s many shapes in one drawing)', async () => {
    const renderer = rendererOf();
    await drawnBy(new paint.ScreenPainter(kit), renderer);
    expect(renderer.seen[0]!.unbatched).toBeGreaterThan(0);
  });

  // The lead's order of Dec 8, 2026, 5:02 AM MT (the trial of T59, tests/ui/programs-page-check.mjs, wide:
  // "MADE INSIDE THE RIDE: step 16307, screen chest: a program of 2045 + 700 letters ...; words new with it:
  // mesh, uTextureMatrix"): "the program is made before the ride, where the other 11 are made, for every Mesh
  // the app draws". The lights of the Treasure show are a mesh of more corners than the library batches.
  it('the picture holds a mesh the library does not batch, with corners to draw (the lights of a show)', async () => {
    const renderer = rendererOf();
    await drawnBy(new paint.ScreenPainter(kit), renderer);
    expect(renderer.seen[0]!.meshes).toBeGreaterThan(0);
  });

  // The lead's order of Dec 5, 2026, 2:18 AM MT (the prober's find on T45's join, all four windows: the console
  // said "PixiJS Deprecation Warning: addChild: Only Containers will be allowed to add children" at the first
  // drawing): "the Sprite and its mask as children of a Container; red first ...: the warm-up adds no child to
  // anything that is not a Container".
  it('the warm-up adds no child to anything that is not a Container', () => {
    const all: Container[] = [];
    const walk = (one: Container): void => { all.push(one); for (const child of one.children) walk(child); };
    walk(paint.warmPicture());
    const parents = all.filter((one) => one.children.length > 0);
    expect(parents.length).toBeGreaterThan(0);
    // The library's own word of what may hold a child (`allowChildren`: a Container's is true, a Sprite's, a shape's and a word's false).
    expect(parents.filter((one) => !one.allowChildren).map((one) => one.constructor.name)).toEqual([]);
  });

  it('the thing masked by a picture\'s alpha is still there, and its mask is drawn with it: a child of the holder it masks', () => {
    const all: Container[] = [];
    const walk = (one: Container): void => { all.push(one); for (const child of one.children) walk(child); };
    walk(paint.warmPicture());
    const masked = all.filter((one) => (one.effects ?? []).some((effect) => effect instanceof pixi.AlphaMask));
    expect(masked.length).toBe(1);
    const by = (masked[0]!.effects!.find((effect) => effect instanceof pixi.AlphaMask) as InstanceType<Pixi['AlphaMask']>).mask;
    expect(by).toBeInstanceOf(pixi.Sprite);
    expect(masked[0]!.children).toContain(by);
    expect(masked[0]!.children.filter((child) => child !== by && child instanceof pixi.Sprite).length).toBe(1);
  });

  it('once a renderer: its later drawings, and another painter drawn by it, give it nothing more', async () => {
    const renderer = rendererOf();
    const painter = new paint.ScreenPainter(kit);
    await drawnBy(painter, renderer);
    await drawnBy(painter, renderer);
    await drawnBy(new paint.ScreenPainter(kit), renderer);
    expect(renderer.calls.length).toBe(1);
  });

  it('another renderer is given its own (its card has made none)', async () => {
    const [first, second] = [rendererOf(), rendererOf()];
    const painter = new paint.ScreenPainter(kit);
    await drawnBy(painter, first);
    await drawnBy(painter, second);
    expect([first.calls.length, second.calls.length]).toEqual([1, 1]);
  });

  it('what was drawn is let go after it: the picture and its texture', async () => {
    const renderer = rendererOf();
    await drawnBy(new paint.ScreenPainter(kit), renderer);
    const call = renderer.calls[0]!;
    expect(call.destroyedAtCall).toBe(false);
    expect(call.container.destroyed).toBe(true);
    expect(call.target.destroyed).toBe(true);
  });

  it('a renderer that throws stops nothing: the painter draws on, and what was made is let go', async () => {
    const renderer = rendererOf(true);
    const painter = new paint.ScreenPainter(kit);
    await drawnBy(painter, renderer);
    expect(renderer.calls[0]!.container.destroyed).toBe(true);
    expect(renderer.calls[0]!.target.destroyed).toBe(true);
    expect(() => painter.show({ items: [], controls: [], scrolls: [] }, null, null)).not.toThrow();
  });

  it('no picture moves: nothing of it is a child of the painter\'s root, before a screen and with one', async () => {
    const renderer = rendererOf();
    const painter = new paint.ScreenPainter(kit);
    await drawnBy(painter, renderer);
    expect(painter.root.children.length).toBe(0);
    const rect = { x: 0, y: 0, width: 8, height: 8 };
    painter.show({ items: [{ kind: 'rect', rect, fill: { color: 0, alpha: 1 }, stroke: null, strokeW: 0, radius: 0, alpha: 1 }], controls: [], scrolls: [] }, null, null);
    const plain = new paint.ScreenPainter(kit);
    plain.show({ items: [{ kind: 'rect', rect, fill: { color: 0, alpha: 1 }, stroke: null, strokeW: 0, radius: 0, alpha: 1 }], controls: [], scrolls: [] }, null, null);
    expect(painter.root.children.map((child) => child.constructor.name)).toEqual(plain.root.children.map((child) => child.constructor.name));
  });
});
