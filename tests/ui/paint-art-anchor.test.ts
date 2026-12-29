// THE PAINTER HANDS ON THE SPOT OF A PICTURE THAT STAYS IN VIEW (work/OWED.md row O2806; the sample mapper's
// head d5a3fd13 and its test tests/ui/art-fill-anchor.test.ts, which says of itself: "NOT HELD HERE: the
// painter's own call (src/ui/paint.ts `art`, the screens' app builder's file) handing the anchor on").
//
// THE RULE (research/round7/compose/SCHEMA.md l.96: "`anchor` | for `cover`: which spot stays in view, as
// `[fx, fy]` from 0 to 1 (default `[0.5, 0.5]`)"). The composer's answer for a picture carries the element's
// anchor (src/ui/item-art.ts `artLaid`, spread into the item's `art` by src/ui/compose.ts), and the one thing
// the painter makes of a picture is `artSprite` (src/ui/art-fill.ts), which takes it.
//
// Held here, with no page: an item whose picture fills its box and names a spot is drawn by the painter as
// `artSprite` draws it WITH that spot (the piece cut of the file, the place, the size); a spot at an end of the
// schema's range cuts another piece than the middle does, so the clause bites; an item that names no spot, and
// one laid whole, are drawn as before. The box and the file's size are made up, in their own units; the spots
// are the ends and the default of the schema's range. No number of the game.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Art, Item } from '../../src/ui/compose';
import { artLaid, itemAddress, ITEM_IDS } from '../../src/ui/item-art';
import { addressOf, COMMITTED, readRegister } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';

type Spot = readonly [number, number];
type Size = { width: number; height: number };
/** A made-up box, and made-up files of another shape than it, each larger than the box: one wider, one taller. */
const BOX: Rect = { x: 30, y: 50, width: 240, height: 160 };
const FILES: readonly (readonly [string, Size])[] = [
  ['wider than the box\'s shape', { width: BOX.width * 4, height: BOX.height * 2 }],
  ['taller than the box\'s shape', { width: BOX.width * 2, height: BOX.height * 4 }],
];
/** The ends of the schema's range and its default (SCHEMA.md l.96). */
const ENDS: readonly Spot[] = [[0, 0], [1, 1], [0, 1], [1, 0]];
const MIDDLE: Spot = [1 / 2, 1 / 2];

describe('the painter draws a picture that fills its box about the spot its item names (O2806)', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');
  let fill: typeof import('../../src/ui/art-fill');
  type Pixi = typeof import('pixi.js');
  type Drawn = InstanceType<Pixi['Sprite']>;
  const { register: NO_KIT } = readRegister({ version: 1, fonts: {}, parts: {} });
  const ADDRESS = itemAddress([...ITEM_IDS].sort()[0]!);

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    fill = await import('../../src/ui/art-fill');
  });

  const textureOf = (file: Size): InstanceType<Pixi['Texture']> => new pixi.Texture({ source: new pixi.TextureSource({ width: file.width, height: file.height }) });
  /** An item's picture as the composer tells it (compose.ts `Art`, with the spot `artLaid` hands on where one is named). */
  const artOf = (fit: Art['fit'], anchor?: Spot): Art => ({ address: ADDRESS, fit, darken: 0, ...(anchor === undefined ? {} : { anchor }) }) as Art;
  /** What is read of a drawn picture: the piece of its file, its place and its size. */
  const read = (drawn: Drawn): number[] => [drawn.texture.frame.x, drawn.texture.frame.y, drawn.texture.frame.width, drawn.texture.frame.height, drawn.x, drawn.y, drawn.width, drawn.height];
  /** The picture the painter draws for an item's `art` over a file of this size in the box. */
  const painted = (file: Size, art: Art): number[] => {
    const texture = textureOf(file);
    const item: Item = { kind: 'rect', rect: BOX, fill: { color: 0, alpha: 1 }, stroke: null, strokeW: 0, radius: 0, alpha: 1, art };
    const kit: Kit = { register: NO_KIT, texture: (address) => (address === ADDRESS ? texture : undefined), face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] };
    const painter = new paint.ScreenPainter(kit);
    painter.show({ items: [item], controls: [], scrolls: [] }, null, null);
    expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.Sprite]);
    const out = read(painter.root.children[0] as Drawn);
    painter.destroy();
    return out;
  };
  /** The picture `artSprite` makes of a file of this size in the box. */
  const made = (file: Size, fills: boolean, anchor?: Spot): number[] => read(fill.artSprite(textureOf(file), BOX, fills, anchor) as Drawn);

  it('shows the resident Blackwood card below the lifting fog until the map ground arrives', () => {
    const address = 'assets/ui/world-map/ground.land2.webp';
    const card = addressOf(COMMITTED.parts['picture.LA2']!.file);
    const preview = textureOf({ width: 494, height: 278 }), terrain = textureOf(FILES[0]![1]);
    const art = { ...artLaid({ picture: address, anchor: [0, 0] }, 'world_map')!, darken: 0 };
    const item: Item = { kind: 'rect', rect: BOX, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1, art };
    let arrived = false;
    const requests: string[] = [];
    const painter = new paint.ScreenPainter({
      register: COMMITTED, face: () => paint.STAND_IN_FACE, stamp: () => Number(arrived), ready: Promise.resolve(), faults: () => [],
      texture: key => key === card ? preview : key === address && arrived ? terrain : undefined,
      ask: key => { requests.push(key); },
    });
    const ground = () => {
      painter.show({ items: [item], controls: [], scrolls: [] }, null, null);
      return (painter.root.children[0] as Drawn).texture.source;
    };
    try {
      expect(ground()).toBe(preview.source);
      expect(requests).toEqual([address]);
      arrived = true;
      expect(ground()).toBe(terrain.source);
    } finally { painter.destroy(); }
  });

  it('keeps the glove on the boar with a padded weapon even on a larger reward page', () => {
    const beast = { width: 522, height: 409 };
    const padded = textureOf({ width: beast.width + 48, height: beast.height + 48 });
    const box = { x: 42, y: 30, width: 783, height: 613.5 };
    const body = fill.artSprite(padded, box, false, undefined, beast);
    const plate = textureOf({ width: 240, height: 380 });
    const scale = 1.5, glove = scale * 154 / 140;
    const armour = fill.artSprite(plate, {
      x: box.x + 274 * scale - 150 * glove, y: box.y + 128 * scale - 210 * glove,
      width: plate.width * glove, height: plate.height * glove,
    }, false, undefined, plate);
    expect(body.x + (274 + 24) * body.scale.x).toBeCloseTo(armour.x + 150 * armour.scale.x);
    expect(body.y + (128 + 24) * body.scale.y).toBeCloseTo(armour.y + 210 * armour.scale.y);
    expect(body.scale.x).toBeCloseTo(scale);
    expect(body.scale.y).toBeCloseTo(scale);
  });

  for (const [what, file] of FILES) {
    it(`a file ${what}: a spot at an end of the range is kept by the painter, and cuts another piece than the middle`, () => {
      let moved = 0;
      for (const anchor of ENDS) {
        const drawn = painted(file, artOf('cover', anchor));
        expect(drawn, `the spot ${anchor.join(', ')}`).toEqual(made(file, true, anchor));
        if (drawn.join(' ') !== made(file, true).join(' ')) moved += 1;
      }
      // Every end leaves the middle on the side the file is longer than the box by.
      expect(moved).toBe(ENDS.length);
    });

    it(`a file ${what}: the default spot, no spot, and a picture laid whole are drawn as before`, () => {
      expect(painted(file, artOf('cover', MIDDLE))).toEqual(made(file, true));
      expect(painted(file, artOf('cover'))).toEqual(made(file, true));
      expect(painted(file, artOf('contain'))).toEqual(made(file, false));
    });
  }
});
