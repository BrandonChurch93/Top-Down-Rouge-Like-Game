// THE RIMS (row O1446 of what is owed, "the dark row along a fill"; kit/REQUESTS.md, Q8's ask of the painter's
// side, the kit builder's mail of Dec 5, 2026, 8:24 AM MT, by the lead's word of 7:48 and 8:07 AM MT):
// "where a track's row of the register holds `rim`, `well_under` and `under`: (1) `addressesOf` loads `rim` and
// `well_under` in place of `well_mask`; (2) `wellShape` lays `well_under` in place of `well_mask`, in the track's
// slices as today; (3) the fill's box is grown by `under` px of the track, at the track's laid scale, on every
// side that lies on the well's wall, never past the fill's own end along the run; (4) `rim` is laid in the
// track's rect and slices as the last thing drawn in the fill's holder, over the fill, and no farther along the
// run than the fill's box; the track stays under as today, and an empty bar is the track alone. A row without
// the three (bar.boss.dread) is drawn as today."
// AND THE TWO THE KIT DOES NOT HOLD, mine by the same mail: "a bar's MOVING END (rim and fill end on one px;
// beyond it the track alone), and a fill drawn PART CLEAR (exact where the whole holder is drawn part clear;
// where the fill alone is, the dark row returns by the share it is clear)".
//
// WHAT IS HELD HERE: the boxes, the order and the strengths the painter gives the canvas, on a made-up register
// (its sizes and boxes are no number of the game). NOT HELD HERE: the px the card then draws; those are read on
// the built page (work/reports/screens_helper_3.md).
// PICKS: (a) a side "lies on the well's wall" where it stands within `ON_WALL_PX` of the well's own side as the
// painter lays the track (the composer gives a fill the well's box and cuts its far end by its share, so a wall
// side is the well's to the bit); (b) a fill part clear is drawn whole in its holder and the SHAPE carries the
// strength: the canvas multiplies the holder by the shape's alpha, so the fill and the rim are made clear as
// one picture; (c) an empty fill (no width or no height) is drawn as before: nothing shows, the track alone.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { addressOf, addressesOf, fillUnder, heldIn, lay, readRegister, rimOf, wellOf, wellShape, type KitRegister, type Piece } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';

const RIMMED = 'made.rimmed';
const BLED = 'made.bled';
const TURNED = 'made.turned';
const PLAIN = 'made.plain';
const BARE = 'made.bare';
const FILL = 'made.fill';
const fileOf = (name: string, what: string): string => `kit/${name}.${what}.png`;
const UNDER = 2;
const three = (name: string): Record<string, unknown> => ({ well_mask: fileOf(name, 'well'), rim: fileOf(name, 'rim'), well_under: fileOf(name, 'well.under'), under: UNDER });
const read = readRegister({
  version: 1,
  fonts: {},
  parts: {
    [RIMMED]: { file: 'kit/made.rimmed.png', size: [300, 40], kind: 'plate', caps: [30, 40], well: [9, 9, 29, 11], hold: 'run', ...three(RIMMED) },
    [BLED]: { file: 'kit/made.bled.png', size: [300, 40], kind: 'plate', caps: [30, 40], bleed: { left: 2, top: 1, right: 3, bottom: 4 }, well: [9, 9, 29, 11], ...three(BLED) },
    [TURNED]: { file: 'kit/made.turned.png', size: [40, 300], kind: 'plate', caps: [30, 40], turned: true, well: [9, 9, 29, 11], hold: 'menus', ...three(TURNED) },
    // A track with the shape of a well and no rim (the kit's bar.boss.dread): as before.
    [PLAIN]: { file: 'kit/made.plain.png', size: [300, 40], kind: 'plate', caps: [30, 40], well: [9, 9, 29, 11], well_mask: fileOf(PLAIN, 'well') },
    [BARE]: { file: 'kit/made.bare.png', size: [300, 40], kind: 'plate', caps: [30, 40], well: [9, 9, 29, 11] },
  },
  by_code: { [FILL]: { kind: 'ramp', top: '#102030', bottom: '#405060', gloss: '#ffffff', gloss_strength: 0.5, gloss_h: 0.2, gloss_at: 0.3 } },
});
const MADE: KitRegister = read.register;
const BOX: Rect = { x: 100, y: 60, width: 600, height: 20 };
const track = (part: string): Piece => ({ part, pt: 1 });
const at = (name: string, what: string): string => addressOf(fileOf(name, what));
/** The well of a track as the painter lays it in the box. */
const wellIn = (part: string): Rect => wellOf(MADE, track(part), BOX);
/** A fill as the composer lays it: the well's box, its far end cut by its share. */
const filled = (part: string, share: number): Rect => { const well = wellIn(part); return { ...well, width: well.width * share }; };
/** The px of the screen that `under` px of a track are, at the scale the track is laid at. */
const underPx = (part: string): number => { const laid = lay(MADE, track(part), BOX); if (laid.kind !== 'slices') throw new Error('a plate is laid by its slices'); return UNDER * laid.scale; };
const right = (r: Rect): number => r.x + r.width;
const foot = (r: Rect): number => r.y + r.height;
/** The box a track's picture covers as it is laid (its bleed with it). */
const laidBox = (part: string): Rect => { const laid = lay(MADE, track(part), BOX); if (laid.kind !== 'slices') throw new Error('a plate is laid by its slices'); return { x: laid.x, y: laid.y, width: laid.width * laid.scale, height: laid.height * laid.scale }; };
const SHARE = 0.4;
/** Two lengths are the same to this part of a px (the canvas reckons a drawn box in floats). */
const FINE = 1000;
const fine = (values: number[]): number[] => values.map((v) => Math.round(v * FINE) / FINE);

describe('the rims: the three words of a track\'s row in the register', () => {
  it('the made-up register reads without a fault and keeps the three words', () => {
    expect(read.faults).toEqual([]);
    const row = MADE.parts[RIMMED]!;
    expect([row.rim, row.well_under, row.under]).toEqual([fileOf(RIMMED, 'rim'), fileOf(RIMMED, 'well.under'), UNDER]);
  });

  it('a row that names a rim or a grown shape that is no file of the pack is no row', () => {
    for (const word of ['rim', 'well_under']) for (const bad of ['', '/kit/a.png', '../a.png', 'https://a/b.png', 3]) {
      const got = readRegister({ version: 1, fonts: {}, parts: { [RIMMED]: { file: 'kit/made.rimmed.png', size: [300, 40], kind: 'plate', caps: [30, 40], ...three(RIMMED), [word]: bad } } });
      expect(got.faults.length, `${word} ${String(bad)}`).toBe(1);
      expect(got.register.parts[RIMMED], `${word} ${String(bad)}`).toBeUndefined();
    }
  });

  it('a row whose `under` is no length is no row', () => {
    for (const bad of [-1, 'two', null]) {
      const got = readRegister({ version: 1, fonts: {}, parts: { [RIMMED]: { file: 'kit/made.rimmed.png', size: [300, 40], kind: 'plate', caps: [30, 40], ...three(RIMMED), under: bad } } });
      expect(got.faults.length, String(bad)).toBe(1);
    }
  });

  it('(1) the rim and the grown shape are loaded in place of the well\'s shape', () => {
    const all = addressesOf(MADE);
    for (const name of [RIMMED, BLED, TURNED]) {
      expect(all, name).toContain(at(name, 'rim'));
      expect(all, name).toContain(at(name, 'well.under'));
      expect(all, name).not.toContain(at(name, 'well'));
    }
  });

  it('(1) a row without the three loads the well\'s shape, as before', () => {
    expect(addressesOf(MADE)).toContain(at(PLAIN, 'well'));
  });

  it('(1) held at a time: a ride holds the rim and the grown shape of a ride\'s track and lets a menu\'s go', () => {
    const held = heldIn(MADE, 'run');
    expect(held).toContain(at(RIMMED, 'rim'));
    expect(held).toContain(at(RIMMED, 'well.under'));
    expect(held).not.toContain(at(RIMMED, 'well'));
    expect(held).not.toContain(at(TURNED, 'rim'));
    expect(held).not.toContain(at(TURNED, 'well.under'));
  });

  it('(2) the shape laid is the grown one, in the track\'s own laying', () => {
    for (const name of [RIMMED, BLED, TURNED]) {
      const laid = lay(MADE, track(name), BOX);
      expect(wellShape(MADE, track(name), BOX), name).toEqual({ ...laid, address: at(name, 'well.under') });
    }
  });

  it('(2) a row without the three lays the well\'s shape, as before', () => {
    expect(wellShape(MADE, track(PLAIN), BOX)).toEqual({ ...lay(MADE, track(PLAIN), BOX), address: at(PLAIN, 'well') });
  });

  it('(4) the rim is laid in the track\'s own laying, turned as its track is', () => {
    for (const name of [RIMMED, BLED, TURNED]) {
      const laid = lay(MADE, track(name), BOX);
      expect(rimOf(MADE, track(name), BOX), name).toEqual({ ...laid, address: at(name, 'rim') });
    }
    expect(rimOf(MADE, track(TURNED), BOX)?.turned).toBe(true);
  });

  it('(4) no rim for a row without the three, a part the register does not hold, no piece', () => {
    for (const piece of [track(PLAIN), track(BARE), track('made.up'), undefined]) expect(rimOf(MADE, piece, BOX)).toBeNull();
  });
});

describe('the rims: the box of a fill under its rim', () => {
  it('(3) a full bar: the fill\'s box is grown by `under` px of the track, at the track\'s laid scale, on all four sides', () => {
    for (const name of [RIMMED, BLED]) {
      const well = wellIn(name);
      const by = underPx(name);
      expect(by).toBeGreaterThan(0);
      const { x, y, width, height } = fillUnder(MADE, track(name), BOX, well)!.rect;
      expect(fine([x, y, width, height]), name).toEqual(fine([well.x - by, well.y - by, well.width + by + by, well.height + by + by]));
    }
  });

  it('(3) a bar part full: grown at its near end, its top and its foot, and not at its own end along the run', () => {
    const fill = filled(RIMMED, SHARE);
    const by = underPx(RIMMED);
    const got = fillUnder(MADE, track(RIMMED), BOX, fill)!.rect;
    expect([got.x, got.y, foot(got)]).toEqual([fill.x - by, fill.y - by, foot(fill) + by]);
    expect(right(got)).toBe(right(fill));
  });

  it('THE MOVING END: the rim is drawn no farther along the run than the fill, and both end at the one place', () => {
    const fill = filled(RIMMED, SHARE);
    const got = fillUnder(MADE, track(RIMMED), BOX, fill)!;
    expect(right(got.span)).toBe(right(got.rect));
    expect(right(got.span)).toBe(right(fill));
  });

  it('THE MOVING END: at the sides that lie on the wall the rim is drawn as far as the track\'s picture reaches', () => {
    for (const name of [RIMMED, BLED]) {
      const outer = laidBox(name);
      const span = fillUnder(MADE, track(name), BOX, filled(name, SHARE))!.span;
      expect([span.x, span.y, foot(span)], name).toEqual([outer.x, outer.y, foot(outer)]);
    }
  });

  it('(4) a full bar: the rim is drawn in the whole of the track\'s picture', () => {
    for (const name of [RIMMED, BLED]) expect(fillUnder(MADE, track(name), BOX, wellIn(name))!.span, name).toEqual(laidBox(name));
  });

  it('a fill that stands off both ends of the run (a thumb): grown across the run alone, the rim over its own length alone', () => {
    const well = wellIn(RIMMED);
    const thumb: Rect = { x: well.x + well.width / 4, y: well.y, width: well.width / 4, height: well.height };
    const by = underPx(RIMMED);
    const got = fillUnder(MADE, track(RIMMED), BOX, thumb)!;
    expect(got.rect).toEqual({ x: thumb.x, y: thumb.y - by, width: thumb.width, height: thumb.height + by + by });
    expect([got.span.x, right(got.span)]).toEqual([thumb.x, right(thumb)]);
  });

  it('an empty bar is the track alone: a fill with no width or no height has no box under a rim', () => {
    const well = wellIn(RIMMED);
    expect(fillUnder(MADE, track(RIMMED), BOX, { ...well, width: 0 })).toBeNull();
    expect(fillUnder(MADE, track(RIMMED), BOX, { ...well, height: 0 })).toBeNull();
  });

  it('a row without the three, a part the register does not hold, no piece: no box under a rim', () => {
    for (const piece of [track(PLAIN), track(BARE), track('made.up'), undefined]) expect(fillUnder(MADE, piece, BOX, wellIn(RIMMED))).toBeNull();
  });
});

describe('the rims: what the painter lays in a fill\'s holder', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  const asked: string[] = [];
  /** A kit of the made-up register: every picture loaded, or all but those named. */
  const kitOf = (missing: readonly string[]): Kit => ({ register: MADE, texture: (address) => { asked.push(address); return missing.includes(address) ? undefined : pixi.Texture.WHITE; }, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
  const fill = (part: string, rect: Rect, more: object = {}): Item => ({ kind: 'rect', rect, fill: { color: 0, alpha: 1 }, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece: { part: FILL, pt: 1 }, well: { piece: track(part), rect: BOX }, ...more } as Item);
  const shown = (items: Item[], missing: readonly string[] = []) => {
    asked.length = 0;
    const painter = new paint.ScreenPainter(kitOf(missing));
    painter.show({ items, controls: [], scrolls: [] }, null, null);
    return painter;
  };
  type Kid = { constructor: unknown; label: string; x: number; y: number; alpha: number; scale: { x: number }; leftWidth: number; rightWidth: number; mask: unknown; children: Kid[]; getLocalBounds(): { x: number; y: number; width: number; height: number } };
  const kids = (painter: { root: unknown }): Kid[] => (painter.root as Kid).children;
  type Holder = InstanceType<Paint['Shaped']>;
  const holderOf = (painter: { root: unknown }): Kid => {
    const [holder] = kids(painter);
    expect(kids(painter).length).toBe(1);
    expect(holder).toBeInstanceOf(paint.Shaped);
    return holder!;
  };
  /** What a holder draws, in its order: all but its shape. */
  const drawnIn = (holder: Kid): Kid[] => holder.children.filter((kid) => kid !== ((holder as unknown as Holder).shape as unknown));
  const rimLabel = (part: string): string => `${part}:rim`;

  it('(4) a full bar: the holder draws the fill and then the rim, and the grown shape keeps both', () => {
    const painter = shown([fill(RIMMED, wellIn(RIMMED))]);
    const holder = holderOf(painter);
    expect(drawnIn(holder).map((kid) => [kid.constructor, kid.label])).toEqual([[pixi.Graphics, FILL], [pixi.NineSliceSprite, rimLabel(RIMMED)]]);
    const shape = (holder as unknown as Holder).shape as unknown as Kid;
    expect(shape.label).toBe(`${RIMMED}:well`);
    expect(holder.children.at(-1)).toBe(shape);
    expect(asked).toContain(at(RIMMED, 'well.under'));
    expect(asked).toContain(at(RIMMED, 'rim'));
    expect(asked).not.toContain(at(RIMMED, 'well'));
    painter.destroy();
  });

  it('(4) the rim lies as its track lies: the track\'s place, scale and ends', () => {
    const painter = shown([fill(RIMMED, wellIn(RIMMED))]);
    const rim = drawnIn(holderOf(painter)).at(-1)!;
    const laid = rimOf(MADE, track(RIMMED), BOX)!;
    if (laid.kind !== 'slices') throw new Error('a plate is laid by its slices');
    expect([rim.x, rim.y, rim.scale.x, rim.leftWidth, rim.rightWidth]).toEqual([laid.x, laid.y, laid.scale, laid.cut.left, laid.cut.right]);
    painter.destroy();
  });

  it('(3) the fill is drawn in its grown box', () => {
    const well = wellIn(RIMMED);
    const painter = shown([fill(RIMMED, well)]);
    const [drawn] = drawnIn(holderOf(painter));
    const want = fillUnder(MADE, track(RIMMED), BOX, well)!.rect;
    const box = drawn!.getLocalBounds();
    expect(fine([box.x, box.y, box.width, box.height])).toEqual(fine([want.x, want.y, want.width, want.height]));
    painter.destroy();
  });

  it('THE MOVING END: a bar part full draws its rim in a window that ends where the fill ends; a full bar\'s rim has no window', () => {
    const part = filled(RIMMED, SHARE);
    const painter = shown([fill(RIMMED, part)]);
    const last = drawnIn(holderOf(painter)).at(-1)!;
    expect(last).toBeInstanceOf(paint.Cut);
    const cut = last as unknown as InstanceType<Paint['Cut']>;
    expect(cut.clip).toEqual(fillUnder(MADE, track(RIMMED), BOX, part)!.span);
    expect(right(cut.clip)).toBe(right(part));
    expect(cut.children.map((kid) => kid.label)).toContain(rimLabel(RIMMED));
    painter.destroy();
    const full = shown([fill(RIMMED, wellIn(RIMMED))]);
    expect(drawnIn(holderOf(full)).at(-1)).toBeInstanceOf(pixi.NineSliceSprite);
    full.destroy();
  });

  it('PART CLEAR: the fill and the rim are drawn whole and the shape carries the fill\'s strength, so the holder is made clear as one picture', () => {
    const HALF = 0.5;
    const painter = shown([fill(RIMMED, wellIn(RIMMED), { alpha: HALF })]);
    const holder = holderOf(painter);
    for (const kid of drawnIn(holder)) expect(kid.alpha, kid.label).toBe(1);
    expect(((holder as unknown as Holder).shape as unknown as Kid).alpha).toBe(HALF);
    expect(holder.alpha).toBe(1);
    painter.destroy();
  });

  it('an empty bar is the track alone: no rim is drawn for a fill of no width', () => {
    const painter = shown([fill(RIMMED, filled(RIMMED, 0))]);
    const labels = (list: Kid[]): string[] => list.flatMap((kid) => [kid.label, ...labels(kid.children ?? [])]);
    expect(labels(kids(painter))).not.toContain(rimLabel(RIMMED));
    painter.destroy();
  });

  it('a row without the three is drawn as before: the fill in its own box under the well\'s shape, no rim', () => {
    const well = wellIn(PLAIN);
    const HALF = 0.5;
    const painter = shown([fill(PLAIN, well, { alpha: HALF })]);
    const holder = holderOf(painter);
    expect(drawnIn(holder).map((kid) => [kid.constructor, kid.label])).toEqual([[pixi.Graphics, FILL]]);
    expect(((holder as unknown as Holder).shape as unknown as Kid).alpha).toBe(1);
    expect(asked).toContain(at(PLAIN, 'well'));
    painter.destroy();
  });

  it('the rim\'s picture or the grown shape\'s not loaded: the fill is drawn as before, in its own box, with no holder', () => {
    const well = wellIn(RIMMED);
    for (const missing of [at(RIMMED, 'rim'), at(RIMMED, 'well.under')]) {
      const painter = shown([fill(RIMMED, well)], [missing]);
      expect(kids(painter).map((kid) => [kid.constructor, kid.label, kid.mask ?? null]), missing).toEqual([[pixi.Graphics, FILL, null]]);
      const box = kids(painter)[0]!.getLocalBounds();
      expect(fine([box.x, box.y]), missing).toEqual(fine([well.x, well.y]));
      painter.destroy();
    }
  });

  it('a holder with a rim is let go with what it holds when the screen is drawn again', () => {
    const painter = shown([fill(RIMMED, filled(RIMMED, SHARE))]);
    const holder = kids(painter)[0] as unknown as { destroyed: boolean; children: { destroyed: boolean }[] };
    const held = [...holder.children];
    painter.show({ items: [], controls: [], scrolls: [] }, null, null);
    expect(holder.destroyed).toBe(true);
    for (const one of held) expect(one.destroyed).toBe(true);
    painter.destroy();
  });
});
