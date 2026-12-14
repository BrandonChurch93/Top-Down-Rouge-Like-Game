// THE PAINTER'S MASKS THAT ARE A SHAPE STAND IN THE PICTURE DRAWN BEFORE A RIDE (row O3863, "THE LONG PICTURE
// AT STEP 1 OF A RIDE, WITH THREE FIRST QUESTIONS OF THE CARD ASKED INSIDE THE RIDE"; lent by the app's builder
// with his yes by path: `warmPicture` and its comment alone, a failing test first).
// STATED by the scene's builder, not measured here (his mail to the keeper of Dec 12, 2026, 2:13 AM MT, as the
// keeper's page holds it; the built page of main e6621f0f, the software card, the wide window, one run of
// tests/ui/programs-page-check.mjs --firsts=judged): "Step 1: 400 ms against 17, with 3 stencil questions
// first asked inside the ride (the check's red)". He named the engine's masks of the painter: the holder of
// an item that carries a clip (`Cut`) and the two of a word with lit strings (`LitWord`, one of them turned
// inside out).
// READ in the library (pixi.js, rendering/mask/stencil/StencilMaskPipe and renderers/gl/GlStencilSystem): a
// thing masked by a shape is drawn under the card's stencil; what the card is asked is told by three things
// alone: whether the mask is plain or inside out, and how many shape masks already stand about it on the
// thing drawn into (a mask inside a mask asks with a count one higher). The painter makes each of these: a
// `Cut` about what an item draws, which may be a `LitWord` (a word with lit strings in a window that cuts).
// WHAT IS HELD HERE: the picture of the programs (tests/ui/paint-warm.test.ts) holds one of each: the painter's
// own holder under its shape, a thing under a plain shape and one under a shape turned inside out, and the
// same two inside a holder that is itself under a shape. Every shape that masks is a child in the picture, and
// the picture is let go whole.
// NOT HELD HERE, UNKNOWN until the page check is run on a built page: whether a mask drawn into the small
// texture off the screen spares the canvas its first question, and the time of step 1.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Container } from 'pixi.js';

describe('the painter\'s masks that are a shape are in the picture drawn before a ride', () => {
  type Paint = typeof import('../../src/ui/paint');
  type Pixi = typeof import('pixi.js');
  let paint: Paint;
  let pixi: Pixi;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    // A filter of the canvas asks for a card when it is made, to learn how fine it counts; node has none, and the filter then takes the least.
    pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as unknown as ReturnType<ReturnType<typeof pixi.DOMAdapter.get>['createCanvas']> });
  });

  /** Every thing of a picture, itself first. */
  const allOf = (picture: Container): Container[] => {
    const all: Container[] = [];
    const walk = (one: Container): void => { all.push(one); for (const child of one.children) walk(child); };
    walk(picture);
    return all;
  };
  /** The shape a thing is masked by, as the library holds it (its effect of the stencil's kind), or null. */
  const shapeOver = (one: Container): Container | null => {
    const effect = (one.effects ?? []).find((each) => each instanceof pixi.StencilMask) as InstanceType<Pixi['StencilMask']> | undefined;
    return effect?.mask ?? null;
  };
  /** The library's own word of a mask turned inside out (`setMask({ inverse: true })`). */
  const insideOut = (one: Container): boolean => one._maskOptions?.inverse === true;
  /** How many of the holders about a thing, up to the picture, are under a shape. */
  const shapesAbout = (one: Container): number => {
    let count = 0;
    for (let up = one.parent; up !== null && up !== undefined; up = up.parent) if (shapeOver(up) !== null) count += 1;
    return count;
  };
  /** The things of the picture under a shape that hold no child: a part, as a word is. */
  const partsUnderAShape = (): Container[] => allOf(paint.warmPicture()).filter((one) => shapeOver(one) !== null && one.children.length === 0);

  it('the picture holds the painter\'s own holder of a cut item, under its shape (Cut)', () => {
    const cuts = allOf(paint.warmPicture()).filter((one) => one instanceof paint.Cut);
    expect(cuts.length).toBeGreaterThan(0);
    for (const cut of cuts) {
      const by = shapeOver(cut);
      expect(by).toBeInstanceOf(pixi.Graphics);
      expect(by).toBe((cut as InstanceType<Paint['Cut']>).window);
      expect(insideOut(cut)).toBe(false);
      // The holder has a thing to show beside its shape.
      expect(cut.children.filter((child) => child !== by).length).toBeGreaterThan(0);
    }
  });

  it('the picture holds a part under a plain shape with no shape about it (the lit copy of a word)', () => {
    expect(partsUnderAShape().filter((one) => !insideOut(one) && shapesAbout(one) === 0).length).toBeGreaterThan(0);
  });

  it('the picture holds a part under a shape turned inside out with no shape about it (the word outside its lit runs)', () => {
    expect(partsUnderAShape().filter((one) => insideOut(one) && shapesAbout(one) === 0).length).toBeGreaterThan(0);
  });

  it('the picture holds a part under a plain shape inside a holder under a shape (a lit word in a window that cuts)', () => {
    expect(partsUnderAShape().filter((one) => !insideOut(one) && shapesAbout(one) === 1).length).toBeGreaterThan(0);
  });

  it('the picture holds a part under a shape turned inside out inside a holder under a shape', () => {
    expect(partsUnderAShape().filter((one) => insideOut(one) && shapesAbout(one) === 1).length).toBeGreaterThan(0);
  });

  it('every shape that masks is a shape of the library drawn with the picture: a child of a holder in it', () => {
    const all = allOf(paint.warmPicture());
    const shapes = all.map((one) => shapeOver(one)).filter((by): by is Container => by !== null);
    expect(shapes.length).toBeGreaterThan(0);
    expect(shapes.filter((by) => !(by instanceof pixi.Graphics)).length).toBe(0);
    expect(shapes.filter((by) => !all.includes(by)).length).toBe(0);
    expect(shapes.filter((by) => by.parent === null || by.parent === undefined || !by.parent.allowChildren).length).toBe(0);
  });

  it('the picture with its shapes is let go whole, as the painter lets it go after the drawing', () => {
    const picture = paint.warmPicture();
    const all = allOf(picture);
    expect(all.filter((one) => shapeOver(one) !== null).length).toBeGreaterThan(0);
    expect(() => picture.destroy({ children: true })).not.toThrow();
    expect(all.filter((one) => !one.destroyed).length).toBe(0);
  });
});
