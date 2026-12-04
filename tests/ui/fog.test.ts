// The fog of the maps is drawn as it fades (the manager's BUILD-40, point 4, as the lead mailed it on Dec 4, 2026,
// 12:13 AM MT: "the world map's fog waits for no look more ... the fog's drawer comes before the hairline
// rules"). Before this the composer gave each piece of it as its first solid colour: one flat grey sheet with hard
// sides over a locked land, a flat band where a soft side is composed (SEEN on the built page of main 36e6bd11).
// The fog's forms in the carried files: several radial gradients over one colour (the world map's sheet), one
// linear gradient whose every colour says its place (its soft side, its lifting, the land view's band), and an
// ellipse of one gradient that is clear at its rim (the land view's patches). Held here: the composer tells the
// painter those layers by the files' own words; the painter lays one picture made of bytes. (A rule's gradient,
// a colour with no place, was left as it was by this rev and is read since the next: tests/ui/rules.test.ts.) The made-up boxes are made up; every share is read
// from the words it stands in.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { compose, radialOf, sweepOf, washOf } from '../../src/ui/compose';
import type { Composed, Item, Sweep, Wash } from '../../src/ui/compose';
import { NO_KIT } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

type Plate = Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>;
const washes = (items: readonly Item[]): (Plate & { wash: Wash })[] => items.filter((item): item is Plate & { wash: Wash } => item.kind !== 'text' && item.wash !== undefined);

function composed(file: LayoutFile): Composed {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  // As a menu is composed, with no scene under it: the maps are menus (over a scene a file's own ground is left out).
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale });
}

const GRADIENT = 'gradient(';
/** The name every piece of the fog begins with in the files that hold it. */
const FOG = /^fog /;
/** A piece of a file with a gradient for its fill that is no part of the kit and no picture. */
const faded = (el: LayoutElement): boolean => el.hidden !== true && el.part === undefined && el.picture === undefined && typeof el.fill === 'string' && el.fill.includes(GRADIENT);
const layersIn = (css: string): number => css.split(GRADIENT).length - 1;
/** A wash's colours in their places and its ground, whatever its box. */
const mark = (wash: Wash): string => JSON.stringify([wash.ground, wash.layers.map((layer) => layer.stops)]);
/** A fill that ends in a plain colour after its gradients. */
const OVER_COLOUR = /\),\s*(rgba?\([^)]*\)|#[0-9a-fA-F]+)$/;

describe('the fog of the carried layouts, as the composer tells it', () => {
  it('every piece of the fog is told as its layers, as many as its words hold, a plain last colour as its ground; the counts are printed', () => {
    const perScreen: Record<string, number> = {};
    const forms: Record<string, number> = {};
    let pieces = 0;
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      const fog = everyElement(file).map((e) => e.el).filter((el) => faded(el) && FOG.test(el.name));
      if (fog.length === 0) continue;
      // The file's rules are lines too (tests/ui/rules.test.ts): a piece of the fog is known by its own colours in their places.
      const own = new Set(fog.map((el) => { const [, , width, height] = el.box as [number, number, number, number]; return mark(washOf(el.fill!, { x: 0, y: 0, width, height }, { width, height }, el.shape === 'ellipse')!); }));
      const made = washes(composed(file).items).filter((item) => own.has(mark(item.wash)));
      // A piece that a window cuts wholly away at the stance the file gives is not composed: no more than the file holds.
      expect(made.length, `${screen}/${name}`).toBeGreaterThan(0);
      expect(made.length, `${screen}/${name}`).toBeLessThanOrEqual(fog.length);
      pieces += fog.length;
      const counts = new Set(fog.map((el) => layersIn(el.fill!)));
      const grounded = fog.some((el) => OVER_COLOUR.test(el.fill!.trim()));
      made.forEach((item) => {
        const said = `${screen}/${name}`;
        // As many layers as one of the file's fog pieces holds; over a colour only where a fill ends in one.
        expect(counts.has(item.wash.layers.length), said).toBe(true);
        if (item.wash.ground !== null) expect(grounded, said).toBe(true);
        for (const layer of item.wash.layers) {
          expect(layer.stops.length, said).toBeGreaterThan(1);
          for (let s = 1; s < layer.stops.length; s += 1) expect(layer.stops[s]!.at, said).toBeGreaterThanOrEqual(layer.stops[s - 1]!.at);
        }
        // An ellipse of the fog is clear at its rim: its own cut, which is not drawn, cuts nothing.
        if (item.kind === 'ellipse') expect(item.wash.layers[0]!.stops.at(-1)!.paint.alpha, said).toBe(0);
        const form = `${item.kind}, ${item.wash.layers.map((l) => ('radii' in l ? 'radial' : 'linear')).join('+')}${item.wash.ground !== null ? ' over a colour' : ''}`;
        forms[form] = (forms[form] ?? 0) + 1;
      });
      perScreen[screen] = (perScreen[screen] ?? 0) + made.length;
    }
    console.log(`fog: told as layers: ${JSON.stringify(perScreen)} of ${pieces} pieces in the files; by form: ${JSON.stringify(forms)}`);
    expect(Object.keys(perScreen).length).toBeGreaterThan(0);
  });

  /** A piece's fill read as the composer reads it, in the piece's own box. */
  const read = (el: LayoutElement): Wash | null => {
    const [, , width, height] = el.box as [number, number, number, number];
    return washOf(el.fill!, { x: 0, y: 0, width, height }, { width, height }, el.shape === 'ellipse');
  };

  it('every piece of the fog in every file is read, in sight at the file\'s stance or not', () => {
    let all = 0;
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) for (const { el } of everyElement(file)) {
      if (!faded(el) || !FOG.test(el.name)) continue;
      all += 1;
      expect(read(el), `${screen}/${name} ${el.name}`).not.toBeNull();
    }
    console.log(`fog: ${all} pieces of the files are read as layers`);
    expect(all).toBeGreaterThan(0);
  });

  it('RED CONTROL: of the other pieces only a line (a rule\'s, a ribbon\'s: tests/ui/rules.test.ts) and an ellipse of the fog patch\'s own form (clear at its rim) are read so; no other plain box is: the counts are printed', () => {
    const left: Record<string, number> = {};
    const round: Record<string, number> = {};
    let lines = 0;
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) for (const { el } of everyElement(file)) {
      if (!faded(el) || FOG.test(el.name) || el.box === undefined) continue;
      const made = read(el);
      if (made === null) { left[screen] = (left[screen] ?? 0) + 1; continue; }
      if (made.ground === null && made.layers.length === 1 && 'from' in made.layers[0]!) { lines += 1; continue; }
      expect(el.shape, `${screen}/${name} ${el.name}`).toBe('ellipse');
      round[screen] = (round[screen] ?? 0) + 1;
    }
    console.log(`fog: other pieces read as one line: ${lines}`);
    console.log(`fog: gradients of other pieces left as they were: ${Object.values(left).reduce((a, b) => a + b, 0)} in ${Object.keys(left).length} screens; other ellipses read as the patch's form: ${JSON.stringify(round)}`);
    expect(Object.keys(left).length).toBeGreaterThan(0);
  });
});

describe('the words of the fog (sweepOf, washOf)', () => {
  const box: Rect = { x: 40, y: 20, width: 600, height: 300 };
  const units = { width: 300, height: 150 };
  const ink = 'rgba(10,20,30,.5)';
  const none = 'rgba(10,20,30,0)';
  const midX = box.x + box.width / 2;
  const midY = box.y + box.height / 2;

  it('a linear gradient goes by the page\'s rule: a quarter turn is from the left side to the right, a half turn from the top to the foot, no turn from the foot to the top', () => {
    const NEAR = 9;
    const ends = (deg: number): Sweep => sweepOf(`linear-gradient(${deg}deg,${none} 0%,${ink} 100%)`, box)!;
    const quarter = ends(90);
    expect(quarter.from.x).toBeCloseTo(box.x, NEAR); expect(quarter.to.x).toBeCloseTo(box.x + box.width, NEAR);
    expect(quarter.from.y).toBeCloseTo(midY, NEAR); expect(quarter.to.y).toBeCloseTo(midY, NEAR);
    const half = ends(180);
    expect(half.from.y).toBeCloseTo(box.y, NEAR); expect(half.to.y).toBeCloseTo(box.y + box.height, NEAR);
    expect(half.from.x).toBeCloseTo(midX, NEAR); expect(half.to.x).toBeCloseTo(midX, NEAR);
    const up = ends(0);
    expect(up.from.y).toBeCloseTo(box.y + box.height, NEAR); expect(up.to.y).toBeCloseTo(box.y, NEAR);
    expect(quarter.stops).toEqual([{ at: 0, paint: { color: 0x0a141e, alpha: 0 } }, { at: 1, paint: { color: 0x0a141e, alpha: 0.5 } }]);
  });

  it('RED CONTROL: a linear gradient toward a side in words is not drawn, nor a plain colour; one with a colour that says no place is a rule\'s form and is read (tests/ui/rules.test.ts)', () => {
    for (const css of [`linear-gradient(to right, ${ink} 0%, ${none} 100%)`, ink]) {
      expect(sweepOf(css, box), css).toBeNull();
      expect(washOf(css, box, units, false), css).toBeNull();
    }
    for (const css of [`linear-gradient(90deg,#0000,#b58a2e 40%,#b58a2e)`, `linear-gradient(90deg, ${ink}, ${none})`, `linear-gradient(${none},${ink},${none})`]) expect(sweepOf(css, box), css).not.toBeNull();
  });

  it('several layers over a colour: the first on top, in the file\'s order, the ellipses as shares of the box; one radial gradient on a plain rectangle is not a wash (it is the glow); an ellipse takes only one gradient to its sides that ends clear', () => {
    const a = `radial-gradient(ellipse 50% 25% at 25% 50%,${ink} 0%,${none} 100%)`;
    const b = `linear-gradient(180deg,${none} 0%,${ink} 100%)`;
    const made = washOf(`${a},${b},${ink}`, box, units, false)!;
    expect(made.ground).toEqual({ color: 0x0a141e, alpha: 0.5 });
    expect(made.layers.length).toBe(2);
    expect(made.layers[0]).toEqual(radialOf(a, box, units));
    expect((made.layers[0] as { radii: unknown }).radii).toEqual({ x: box.width / 2, y: box.height / 4 });
    expect((made.layers[0] as { centre: unknown }).centre).toEqual({ x: box.x + box.width / 4, y: midY });
    expect(made.layers[1]).toEqual(sweepOf(b, box));
    // No colour under them: nothing for a ground.
    expect(washOf(`${a},${b}`, box, units, false)!.ground).toBeNull();
    expect(washOf(a, box, units, false)).toBeNull();
    expect(washOf(b, box, units, false)!.layers.length).toBe(1);
    const round = `radial-gradient(closest-side, ${ink} 0%, ${none} 100%)`;
    expect(washOf(round, box, units, true)!.layers.length).toBe(1);
    for (const css of [`radial-gradient(closest-side, ${none} 0%, ${ink} 100%)`, a, b, `${round},${ink}`, `${round},${round}`]) expect(washOf(css, box, units, true), css).toBeNull();
    // A layer that cannot be read leaves the whole fill as it was.
    expect(washOf(`${a},linear-gradient(to right, ${ink}, ${none}),${ink}`, box, units, false)).toBeNull();
  });
});

describe('the painter and the fog', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;
  let kit: Kit;
  const rect: Rect = { x: 30, y: 10, width: 400, height: 200 };
  const GREY = { color: 0x7e8692, alpha: 0.5 };
  const LIGHT = { color: 0xacb4c0, alpha: 1 };
  const CLEAR = { color: 0xacb4c0, alpha: 0 };
  const BYTE = 255;
  const CH = 4;
  /** A patch a quarter of the box wide and high round the box's middle, over the grey. */
  const sheet: Wash = { layers: [{ centre: { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }, radii: { x: rect.width / 4, y: rect.height / 4 }, stops: [{ at: 0, paint: LIGHT }, { at: 1, paint: CLEAR }] }], ground: GREY };
  /** A soft side: nothing at the left, the grey at the right. */
  const side: Wash = { layers: [{ from: { x: rect.x, y: rect.y + rect.height / 2 }, to: { x: rect.x + rect.width, y: rect.y + rect.height / 2 }, stops: [{ at: 0, paint: { ...GREY, alpha: 0 } }, { at: 1, paint: GREY }] }], ground: null };
  const ground = (wash?: Wash, at: Rect = rect): Item => ({ kind: 'rect', rect: at, fill: GREY, stroke: null, strokeW: 0, radius: 0, alpha: 1, ...(wash !== undefined ? { wash } : {}) });

  beforeAll(async () => {
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    kit = { register: NO_KIT, texture: () => undefined, face: () => paint.STAND_IN_FACE, stamp: () => 0, ready: Promise.resolve(), faults: () => [] };
  });

  it('the bytes of a sheet: the ground alone away from its patch, the patch\'s colour whole at its middle, between them more of the patch toward the middle; the strength laid into the colour', () => {
    const n = paint.GLOW_SIDE;
    const bytes = paint.washBytes(rect, sheet);
    expect(bytes.length).toBe(n * n * CH);
    const at = (col: number, row: number): number[] => [...bytes.slice((row * n + col) * CH, (row * n + col) * CH + CH)];
    const laid = (p: { color: number; alpha: number }): number[] => [Math.round(((p.color >> 16) & BYTE) * p.alpha), Math.round(((p.color >> 8) & BYTE) * p.alpha), Math.round((p.color & BYTE) * p.alpha), Math.round(p.alpha * BYTE)];
    expect(at(0, 0)).toEqual(laid(GREY));
    expect(at(n - 1, n - 1)).toEqual(laid(GREY));
    const mid = n / 2;
    // The dot beside the middle is half a dot off it: the patch's colour but for that.
    const core = at(mid, mid);
    laid(LIGHT).forEach((v, i) => expect(Math.abs(core[i]! - v)).toBeLessThanOrEqual(CH));
    // Along the row from the middle to the patch's rim the picture goes from the patch to the ground and never back.
    const row = Array.from({ length: n / 4 + 1 }, (_, i) => at(mid + i, mid)[3]!);
    for (let i = 1; i < row.length; i += 1) expect(row[i]!).toBeLessThanOrEqual(row[i - 1]!);
    expect(row.at(-1)).toBe(laid(GREY)[3]);
  });

  it('the bytes of a soft side: clear at its first end, the colour at its last, growing between and the same down every column', () => {
    const n = paint.GLOW_SIDE;
    const bytes = paint.washBytes(rect, side);
    const alpha = (col: number, row: number): number => bytes[(row * n + col) * CH + CH - 1]!;
    expect(alpha(0, 0)).toBeLessThanOrEqual(1);
    expect(Math.abs(alpha(n - 1, 0) - Math.round(GREY.alpha * BYTE))).toBeLessThanOrEqual(1);
    for (let col = 1; col < n; col += 1) expect(alpha(col, 0)).toBeGreaterThanOrEqual(alpha(col - 1, 0));
    for (const col of [0, n / 2, n - 1]) expect(alpha(col, n - 1)).toBe(alpha(col, 0));
    // Half way: half the strength.
    expect(Math.abs(alpha(n / 2, 0) - (GREY.alpha * BYTE) / 2)).toBeLessThanOrEqual(1);
  });

  it('lays one picture over the piece\'s box in the items\' order; the same fog in another place is the same picture, another fog another; with no layers the box is drawn as before', () => {
    const painter = new paint.ScreenPainter(kit);
    const screen = (items: Item[]): Composed => ({ items, controls: [], scrolls: [] });
    const moved: Rect = { ...rect, x: rect.x + rect.width, y: rect.y + rect.height };
    const far = (wash: Wash): Wash => ({ ground: wash.ground, layers: wash.layers.map((l) => ('radii' in l ? { ...l, centre: { x: l.centre.x + rect.width, y: l.centre.y + rect.height } } : { ...l, from: { x: l.from.x + rect.width, y: l.from.y + rect.height }, to: { x: l.to.x + rect.width, y: l.to.y + rect.height } })) });
    painter.show(screen([ground(), ground(sheet), ground(far(sheet), moved), ground(side), ground()]), null, null);
    const laid = paint.laidOf(painter.root);
    expect(laid.map((c) => (c instanceof pixi.Sprite ? c.label : c instanceof pixi.Graphics ? 'shapes' : 'other'))).toEqual(['shapes', paint.GLOW, paint.GLOW, paint.GLOW, 'shapes']);
    const [first, second, third] = laid.slice(1, CH) as InstanceType<Pixi['Sprite']>[];
    expect([first!.x, first!.y, first!.width, first!.height]).toEqual([rect.x, rect.y, rect.width, rect.height]);
    expect([second!.x, second!.y, second!.width, second!.height]).toEqual([moved.x, moved.y, moved.width, moved.height]);
    expect(second!.texture).toBe(first!.texture);
    expect(third!.texture).not.toBe(first!.texture);
    expect(first!.texture.source.alphaMode).toBe('premultiplied-alpha');
    painter.show(screen([ground(), ground()]), null, null);
    expect(paint.laidOf(painter.root).map((c) => c instanceof pixi.Graphics)).toEqual([true]);
    painter.destroy();
  });
});
