// A bar's fill cut to the shape of its track's well (research/round7/compose/SCHEMA.md l.544; G's ask of
// Dec 3, 2026, 10:52 AM MT): the fill's item names its track (`well`: the track's piece and rect) and the
// register gives the track the well's own shape as a picture (`well_mask`); the painter lays that picture as it
// lays the track and shows the fill only inside it. The laying is held on a made register; the committed
// register's shapes are read as they stand. The made-up sizes and boxes of this file are no number of the game.
import './fit/limit-files';
import { existsSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { addressOf, addressesOf, COMMITTED, lay, readRegister, wellShape, type KitRegister, type Piece } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';
import { READS_FILES_MS } from './fit/patience';

const TRACK = 'made.track';
const BARE = 'made.bare';
const TURNED = 'made.turned';
const TURNED_SHAPE_FILE = 'kit/made.turned.well.png';
/** Where a PNG's header holds its width and its height (four bytes each, the big end first). */
const PNG_WIDTH_AT = 16;
const PNG_HEIGHT_AT = 20;
const PNG_NAME = /\.png$/;
const FILL = 'made.fill';
const SHAPE_FILE = 'kit/made.track.well.webp';
const read = readRegister({
  version: 1,
  fonts: {},
  parts: {
    [TRACK]: { file: 'kit/made.track.webp', size: [300, 40], kind: 'plate', caps: [30, 40], bleed: { left: 2, top: 1, right: 3, bottom: 4 }, well: [9, 9, 29, 11], well_mask: SHAPE_FILE },
    [BARE]: { file: 'kit/made.bare.webp', size: [300, 40], kind: 'plate', caps: [30, 40], well: [9, 9, 29, 11] },
    [TURNED]: { file: 'kit/made.turned.webp', size: [40, 300], kind: 'plate', caps: [30, 40], turned: true, well: [9, 9, 29, 11], well_mask: TURNED_SHAPE_FILE },
  },
  by_code: { [FILL]: { kind: 'ramp', top: '#102030', bottom: '#405060', gloss: '#ffffff', gloss_strength: 0.5, gloss_h: 0.2, gloss_at: 0.3 } },
});
const MADE: KitRegister = read.register;
const BOX: Rect = { x: 100, y: 60, width: 600, height: 20 };
const IN: Rect = { x: 110, y: 64, width: 200, height: 10 };
const track = (part: string): Piece => ({ part, pt: 1 });

/**
 * The time limit of the test here that reads the pack's pictures, in ms: its own, by name (the lead's rule of
 * Dec 4, 2026, 1:22 AM MT: at least 60,000 for a test that reads a pack or decodes pictures). A number of the
 * test's patience, none of the game's.
 */
const PICTURES_LIMIT_MS = READS_FILES_MS;

describe('the shape of a track\'s well in the register', () => {
  it('is read with the row, loaded with the pack, and laid as the track is laid, its own picture in the track\'s place', () => {
    expect(read.faults).toEqual([]);
    expect(addressesOf(MADE)).toContain(addressOf(SHAPE_FILE));
    const laid = lay(MADE, track(TRACK), BOX);
    expect(laid.kind).toBe('slices');
    expect(wellShape(MADE, track(TRACK), BOX)).toEqual({ ...laid, address: addressOf(SHAPE_FILE) });
  });

  it('of a turned track is turned as its track is: the track\'s own laying, read lying down, with the shape\'s picture', () => {
    const laid = lay(MADE, track(TURNED), BOX);
    expect(laid.kind).toBe('slices');
    expect((laid as { turned?: true }).turned).toBe(true);
    const shape = wellShape(MADE, track(TURNED), BOX);
    expect(shape).toEqual({ ...laid, address: addressOf(TURNED_SHAPE_FILE) });
    expect(shape?.turned).toBe(true);
  });

  it('is none for a track the register gives no shape, a part it does not hold, no piece', () => {
    expect(wellShape(MADE, track(BARE), BOX)).toBeNull();
    expect(wellShape(MADE, track('made.up'), BOX)).toBeNull();
    expect(wellShape(MADE, undefined, BOX)).toBeNull();
  });

  it('a row that names a shape that is no file of the pack is no row', () => {
    for (const bad of ['', '/kit/a.webp', '../a.webp', 'https://a/b.webp', 3]) {
      const got = readRegister({ version: 1, fonts: {}, parts: { [TRACK]: { file: 'kit/made.track.webp', size: [300, 40], kind: 'plate', caps: [30, 40], well_mask: bad } } });
      expect(got.faults.length).toBe(1);
      expect(got.register.parts[TRACK]).toBeUndefined();
    }
  });

  it('the committed register: how many tracks with a well it gives a shape', () => {
    const wells = Object.entries(COMMITTED.parts).filter(([, row]) => row.well !== undefined);
    const shaped = wells.filter(([, row]) => row.well_mask !== undefined).map(([name]) => name);
    console.log(`well shape: the committed register holds ${wells.length} parts with a well (${wells.map(([name]) => name).sort().join(', ')}); ${shaped.length} with the well's shape`);
    for (const name of shaped) expect(wellShape(COMMITTED, track(name), BOX)).not.toBeNull();
  });

  it('the committed register: a shape\'s picture is as wide and as high as its track\'s picture as the file stands, so one laying fits both, turned or not', () => {
    const shaped = Object.entries(COMMITTED.parts).filter(([, row]) => row.well_mask !== undefined);
    let sized = 0;
    for (const [name, row] of shaped) {
      const file = `public/${addressOf(row.well_mask!)}`;
      if (!existsSync(file) || !PNG_NAME.test(file)) continue;
      const bytes = readFileSync(file);
      expect([bytes.readUInt32BE(PNG_WIDTH_AT), bytes.readUInt32BE(PNG_HEIGHT_AT)], name).toEqual(row.size);
      sized += 1;
    }
    console.log(`well shape: ${sized} of ${shaped.length} shapes' pictures read, each the size of its track's picture (turned: ${shaped.filter(([, row]) => row.turned === true).map(([name]) => name).join(', ') || 'none'})`);
  }, PICTURES_LIMIT_MS);
});

describe('the painter shows a fill only inside its track\'s well', () => {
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
  const kitOf = (loaded: boolean): Kit => ({ register: MADE, texture: (address) => { asked.push(address); return loaded ? pixi.Texture.WHITE : undefined; }, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
  // The fill as the composer lays it (a part drawn by code, in the well's box), with the track it lies in told on it.
  const fill = (part: string | null, more: object = {}): Item => ({ kind: 'rect', rect: IN, fill: { color: 0, alpha: 1 }, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece: { part: FILL, pt: 1 }, ...(part !== null ? { well: { piece: track(part), rect: BOX } } : {}), ...more } as Item);
  const shown = (items: Item[], loaded = true) => {
    asked.length = 0;
    const painter = new paint.ScreenPainter(kitOf(loaded));
    painter.show({ items, controls: [], scrolls: [] }, null, null);
    return painter;
  };
  type Kid = { constructor: unknown; label: string; x: number; y: number; width: number; height: number; scale: { x: number }; leftWidth: number; rightWidth: number; mask: unknown; children: Kid[] };
  const kids = (painter: { root: unknown }): Kid[] => (painter.root as Kid).children;

  it('the fill lies in a holder masked by the alpha of the well\'s shape, laid on the track\'s own box with the track\'s ends', () => {
    const painter = shown([fill(TRACK)]);
    const [holder] = kids(painter);
    expect(kids(painter).length).toBe(1);
    expect(holder).toBeInstanceOf(paint.Shaped);
    const shape = (holder as unknown as InstanceType<Paint['Shaped']>).shape as unknown as Kid;
    // The shape masks by its own alpha, asked by name: through `mask` Pixi would mask a shape laid in slices by its box.
    const by = (holder as unknown as InstanceType<Paint['Shaped']>).by;
    expect(by).toBeInstanceOf(pixi.AlphaMask);
    expect(by.mask).toBe(shape);
    expect(by.renderMaskToTexture).toBe(true);
    expect((holder as unknown as { effects: unknown[] }).effects).toEqual([by]);
    expect(holder!.mask ?? null).toBeNull();
    expect(holder!.children.map((kid) => [kid.constructor, kid.label])).toEqual([[pixi.Graphics, FILL], [pixi.NineSliceSprite, `${TRACK}:well`]]);
    expect(asked).toContain(addressOf(SHAPE_FILE));
    const laid = wellShape(MADE, track(TRACK), BOX)!;
    if (laid.kind !== 'slices') throw new Error('a plate is laid by its slices');
    expect([shape.x, shape.y, shape.scale.x, shape.leftWidth, shape.rightWidth]).toEqual([laid.x, laid.y, laid.scale, laid.cut.left, laid.cut.right]);
    painter.destroy();
  });

  it('with no track told, a track with no shape, or the shape\'s picture not loaded, the fill is drawn as before, in its box', () => {
    for (const painter of [shown([fill(null)]), shown([fill(BARE)]), shown([fill(TRACK)], false)]) {
      expect(kids(painter).map((kid) => [kid.constructor, kid.label, kid.mask ?? null])).toEqual([[pixi.Graphics, FILL, null]]);
      painter.destroy();
    }
  });

  it('a mirrored fill is cut to the well first, then mirrored; a clip cuts last', () => {
    const clip: Rect = { x: 100, y: 60, width: 50, height: 20 };
    const painter = shown([fill(TRACK, { flip: 'h', clip })]);
    const [cut] = kids(painter);
    expect(cut).toBeInstanceOf(paint.Cut);
    const inside = cut!.children.filter((kid) => kid !== (cut as unknown as InstanceType<Paint['Cut']>).window as unknown);
    expect(inside.length).toBe(1);
    expect(inside[0]!.constructor).toBe(pixi.Container);
    expect(inside[0]!.children.length).toBe(1);
    expect(inside[0]!.children[0]).toBeInstanceOf(paint.Shaped);
    painter.destroy();
  });

  it('a holder is let go with what it holds when the screen is drawn again', () => {
    const painter = shown([fill(TRACK)]);
    const holder = kids(painter)[0] as unknown as { destroyed: boolean; children: { destroyed: boolean }[] };
    const held = [...holder.children];
    painter.show({ items: [fill(null)], controls: [], scrolls: [] }, null, null);
    expect(holder.destroyed).toBe(true);
    for (const one of held) expect(one.destroyed).toBe(true);
    painter.destroy();
  });
});
