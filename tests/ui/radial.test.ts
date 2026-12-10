// A ground that fades round a middle is drawn as it fades (the lead's rulings of Dec 3, 2026, 10:55 PM and 11:38 PM
// MT: "the two radial gradients of the revive prompt drawn as gradients (the vignette clear to 56.3 percent as the
// file says, the local dim fading to nothing at its side)"; "the radial drawer is one form; the revive prompt's two
// and the local dim of controller_lost and mount_won in the same rev"). Before this the composer gave every
// gradient as its first solid colour: the FALLEN prompt's red edge was a flat red wash over the whole window and
// the dim behind it a hard black box (SEEN on the built page of main 36e6bd11). Held here: the composer tells the
// painter the ellipse and the stops the file's own words give; the painter lays one picture made of bytes, clear
// where the file says clear; the fog's ellipses and the fills of several gradients are no such ground (they are
// told as layers since the rev after: tests/ui/fog.test.ts). The boxes of the made-up files are made up; every share is read from the file it stands in.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { compose, radialOf } from '../../src/ui/compose';
import type { Composed, Item, Radial } from '../../src/ui/compose';
import { NO_KIT } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

type Plate = Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>;
const glows = (items: readonly Item[]): (Plate & { glow: Radial })[] => items.filter((item): item is Plate & { glow: Radial } => item.kind !== 'text' && item.glow !== undefined);

function composed(file: LayoutFile): Composed {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: true, words, nameOf, deviceScale: win.deviceScale });
}

/** The screens ruled into this rev, and those that hold a radial gradient and stay flat until a still is looked at. */
const DRAWN = ['revive_prompt', 'controller_lost', 'mount_won'];
const RADIAL = 'radial-gradient(';
/** The shares a gradient's words name, in their order ("56.3%" is 0.563). */
const sharesOf = (css: string): number[] => [...css.matchAll(/([\d.]+)%/g)].map((m) => Number(m[1]) / 100);
/** An element a file composes as a plain box with one radial gradient: no part, no picture, not an ellipse. */
const isGround = (el: LayoutElement): boolean => el.hidden !== true && el.part === undefined && el.picture === undefined && el.shape === undefined && typeof el.fill === 'string' && el.fill.startsWith(RADIAL) && el.fill.split('gradient(').length === 2;

describe('a radial gradient of a carried layout, as the composer tells it', () => {
  it('the FALLEN prompt, the lost controller and the mount won: each plain box of one radial gradient is told as its ellipse and its stops; the count is printed', () => {
    let told = 0;
    const perScreen: Record<string, number> = {};
    for (const screen of DRAWN) for (const { name, file } of layoutsOf(screen)) {
      const grounds = everyElement(file).map((e) => e.el).filter(isGround);
      const made = glows(composed(file).items);
      expect(made.length, `${screen}/${name}`).toBe(grounds.length);
      made.forEach((item, i) => {
        const el = grounds[i]!;
        const css = el.fill!;
        const { rect, glow } = item;
        // The stops are the file's own: as many colours, the shares its words name.
        const named = sharesOf(css.slice(css.indexOf(',')));
        expect(glow.stops.length, `${screen}/${name} ${el.name}`).toBe(css.split(/rgba?\(/).length - 1);
        for (const share of named) expect(glow.stops.some((s) => Math.abs(s.at - share) < 1e-9), `${screen}/${name} ${el.name}: a stop at ${share}`).toBe(true);
        expect(glow.stops[glow.stops.length - 1]!.at).toBe(1);
        if (css.includes('closest-side')) {
          // The ellipse touches the box's four sides, round its middle; it ends clear.
          expect(glow.centre.x).toBeCloseTo(rect.x + rect.width / 2, 6);
          expect(glow.centre.y).toBeCloseTo(rect.y + rect.height / 2, 6);
          expect(glow.radii.x).toBeCloseTo(rect.width / 2, 6);
          expect(glow.radii.y).toBeCloseTo(rect.height / 2, 6);
          expect(glow.stops[glow.stops.length - 1]!.paint.alpha).toBe(0);
          expect(glow.stops[0]!.paint.alpha).toBeGreaterThan(0);
        } else {
          // The ellipse the words give, in the element's own units from its corner; clear at its middle.
          const [rx, ry, cx, cy] = [...css.slice(0, css.indexOf(',')).matchAll(/([\d.]+)px/g)].map((m) => Number(m[1])) as [number, number, number, number];
          const [, , w, h] = el.box as [number, number, number, number];
          expect(glow.radii.x).toBeCloseTo((rx / w) * rect.width, 6);
          expect(glow.radii.y).toBeCloseTo((ry / h) * rect.height, 6);
          expect(glow.centre.x).toBeCloseTo(rect.x + (cx / w) * rect.width, 6);
          expect(glow.centre.y).toBeCloseTo(rect.y + (cy / h) * rect.height, 6);
          expect(glow.stops[0]!.paint.alpha).toBe(0);
          expect(glow.stops[0]!.at).toBeGreaterThan(0);
        }
      });
      told += made.length;
      perScreen[screen] = (perScreen[screen] ?? 0) + made.length;
    }
    console.log(`radial: ${told} grounds told as gradients: ${JSON.stringify(perScreen)}`);
    // Each of the three screens holds such a ground (a file of one with none: the lost controller over another panel).
    for (const screen of DRAWN) expect(perScreen[screen] ?? 0, screen).toBeGreaterThan(0);
  });

  it('every other screen composes no such ground: an ellipse of a gradient and a fill of several gradients are no `glow` (the fog\'s forms are told as layers, tests/ui/fog.test.ts)', () => {
    const flat: Record<string, number> = {};
    for (const screen of screenFolders().filter((s) => !DRAWN.includes(s))) for (const { name, file } of layoutsOf(screen)) {
      const radial = everyElement(file).filter((e) => e.el.hidden !== true && e.el.part === undefined && typeof e.el.fill === 'string' && e.el.fill.includes(RADIAL)).length;
      if (radial === 0) continue;
      flat[screen] = (flat[screen] ?? 0) + radial;
      expect(glows(composed(file).items).length, `${screen}/${name}`).toBe(0);
    }
    console.log(`radial: other radial gradients, no glow: ${JSON.stringify(flat)}`);
    expect(Object.keys(flat).length).toBeGreaterThan(0);
  });
});

describe('the words of a radial gradient (radialOf)', () => {
  const box: Rect = { x: 40, y: 20, width: 600, height: 300 };
  const units = { width: 300, height: 150 };
  const ink = 'rgba(10,20,30,.5)';
  const none = 'rgba(10,20,30,0)';

  it('"closest-side": the ellipse in the box; a first colour with no place stands at the middle, a last at the rim', () => {
    expect(radialOf(`radial-gradient(closest-side, ${ink}, ${none})`, box, units)).toEqual({
      centre: { x: box.x + box.width / 2, y: box.y + box.height / 2 }, radii: { x: box.width / 2, y: box.height / 2 },
      stops: [{ at: 0, paint: { color: 0x0a141e, alpha: 0.5 } }, { at: 1, paint: { color: 0x0a141e, alpha: 0 } }],
    });
  });

  it('"ellipse RX RY at X Y": the element\'s units are stretched to the box as drawn, each way by its own share', () => {
    const made = radialOf(`radial-gradient(ellipse 150px 50px at 100px 75px, ${none} 25%, ${ink} 100%)`, box, units)!;
    expect(made.radii).toEqual({ x: 300, y: 100 });
    expect(made.centre).toEqual({ x: box.x + 200, y: box.y + 150 });
    expect(made.stops.map((s) => s.at)).toEqual([0.25, 1]);
  });

  it('RED CONTROL: any other fill is no radial ground', () => {
    for (const css of ['#102030', ink, `linear-gradient(90deg, ${none}, ${ink})`, `radial-gradient(ellipse farthest-corner at 50% 100%, ${none} 58%, ${ink} 100%)`,
      `radial-gradient(closest-side, ${ink}, ${none}),radial-gradient(closest-side, ${ink}, ${none})`, `radial-gradient(closest-side, ${ink})`,
      `radial-gradient(closest-side, ${ink} 80%, ${none} 20%)`, `radial-gradient(closest-side, ${ink}, ${ink}, ${none})`]) expect(radialOf(css, box, units), css).toBeNull();
    expect(radialOf(`radial-gradient(closest-side, ${ink}, ${none})`, box, { width: 0, height: 0 })).toBeNull();
  });
});

describe('the painter and a ground that fades round a middle', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;
  let kit: Kit;
  const rect: Rect = { x: 30, y: 10, width: 400, height: 200 };
  const INK = { color: 0x4a080c, alpha: 0.5 };
  const CLEAR = { color: 0x4a080c, alpha: 0 };
  /** Clear to a quarter of the way, then to the ink at the rim. */
  const QUARTER = 0.25;
  const edge: Radial = { centre: { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }, radii: { x: rect.width / 2, y: rect.height / 2 }, stops: [{ at: QUARTER, paint: CLEAR }, { at: 1, paint: INK }] };
  const ground = (glow?: Radial): Item => ({ kind: 'rect', rect, fill: INK, stroke: null, strokeW: 0, radius: 0, alpha: 0.5, ...(glow !== undefined ? { glow } : {}) });

  beforeAll(async () => {
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    kit = { register: NO_KIT, texture: () => undefined, face: () => paint.STAND_IN_FACE, stamp: () => 0, ready: Promise.resolve(), faults: () => [] };
  });

  it('the bytes: clear at the middle and as far as the first stop, the last colour at and past the rim, half way between at half its strength, the strength laid into the colour', () => {
    const side = paint.GLOW_SIDE;
    const bytes = paint.glowBytes(rect, edge);
    expect(bytes.length).toBe(side * side * 4);
    const at = (col: number, row: number): number[] => [...bytes.slice((row * side + col) * 4, (row * side + col) * 4 + 4)];
    const mid = side / 2;
    expect(at(mid, mid)).toEqual([0, 0, 0, 0]);
    // A dot inside the clear middle (an eighth of the way to the rim along the row).
    expect(at(mid + Math.floor((mid * QUARTER) / 2), mid)).toEqual([0, 0, 0, 0]);
    // The corner is past the rim: the last colour, at its own strength, laid in.
    const whole = [Math.round(0x4a * INK.alpha), Math.round(0x08 * INK.alpha), Math.round(0x0c * INK.alpha), Math.round(INK.alpha * 255)];
    expect(at(0, 0)).toEqual(whole);
    expect(at(side - 1, side - 1)).toEqual(whole);
    // The strength grows from the first stop to the rim, and never past the last colour's.
    const row = Array.from({ length: mid }, (_, i) => at(mid + i, mid)[3]!);
    for (let i = 1; i < row.length; i += 1) expect(row[i]!).toBeGreaterThanOrEqual(row[i - 1]!);
    expect(row[row.length - 1]!).toBeLessThanOrEqual(whole[3]!);
    expect(row[row.length - 1]!).toBeGreaterThan(whole[3]! / 2);
    // Half way between the stop and the rim: half the strength (a dot's middle is half a dot off: within two steps of a byte).
    const half = at(mid + Math.round(mid * (QUARTER + (1 - QUARTER) / 2)), mid)[3]!;
    expect(Math.abs(half - whole[3]! / 2)).toBeLessThanOrEqual(2);
  });

  it('lays one picture over the ground\'s rect at the item\'s strength, in the items\' order, and keeps one picture for one ground; a ground with no gradient is drawn as before', () => {
    const painter = new paint.ScreenPainter(kit);
    const screen = (items: Item[]): Composed => ({ items, controls: [], scrolls: [] });
    painter.show(screen([ground(), ground(edge), ground()]), null, null);
    const laid = paint.laidOf(painter.root);
    expect(laid.map((c) => (c instanceof pixi.Sprite ? c.label : c instanceof pixi.Graphics ? 'shapes' : 'other'))).toEqual(['shapes', paint.GLOW, 'shapes']);
    const drawn = laid[1] as InstanceType<Pixi['Sprite']>;
    expect([drawn.x, drawn.y, drawn.width, drawn.height]).toEqual([rect.x, rect.y, rect.width, rect.height]);
    expect(drawn.alpha).toBe(0.5);
    expect(drawn.texture.source.alphaMode).toBe('premultiplied-alpha');
    const first = drawn.texture;
    // The same ground shown again beside another thing: the same picture, not a new one.
    painter.show(screen([ground(edge), ground()]), null, null);
    expect((paint.laidOf(painter.root)[0] as InstanceType<Pixi['Sprite']>).texture).toBe(first);
    // No ground of a gradient: all the shapes share one drawing, as before.
    painter.show(screen([ground(), ground()]), null, null);
    expect(paint.laidOf(painter.root).map((c) => c instanceof pixi.Graphics)).toEqual([true]);
    painter.destroy();
  });
});
