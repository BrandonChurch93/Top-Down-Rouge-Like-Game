// A BAR'S FILL LIES IN ITS TRACK AS THE TRACK IS DRAWN (the kit builder's finding of Dec 10, 2026, 10:11 AM MT,
// by a bisect on stills: since 289d3673, "a picture laid by its slices stands on whole pixels", one dark row of
// the track's floor stands under a FULL slider's fill on both phones in Settings' Sound, all 360 and all 430
// columns of the Master slider; row O1446 back).
// WHY (READ): the painter lays the track, the shape of its well and its rim on the box of whole pixels
// (src/ui/paint.ts `boxDrawn`); the composer gave the fill the well of the box as it came (src/ui/compose.ts),
// and the painter drew it there. Where the track's box begins between two rows of the canvas the fill then
// stands off the well's wall by a part of a pixel: it is not grown under the rim on that side
// (src/ui/kit-register.ts `fillUnder`, a side "off the wall"), the rim is cut to it, and the track's floor
// shows beside it.
// HELD HERE: a fill is painted in the well of its track AS THE TRACK IS DRAWN: a full one on all four walls and
// grown under the rim on all four, its rim whole; one part full ends at its own share of the well as drawn;
// a track with the shape of a well and no rim the same; a track on whole pixels as before.
// The made-up register of tests/ui/paint-rims.test.ts: its sizes and boxes are no number of the game.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { fillUnder, readRegister, wellOf, type KitRegister, type Piece } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import { wholeBox } from '../../src/ui/whole-px';
import type { Rect } from '../../src/ui/window-rule';

const RIMMED = 'made.rimmed';
const PLAIN = 'made.plain';
const FILL = 'made.fill';
const fileOf = (name: string, what: string): string => `kit/${name}.${what}.png`;
const read = readRegister({
  version: 1,
  fonts: {},
  parts: {
    [RIMMED]: { file: 'kit/made.rimmed.png', size: [300, 40], kind: 'plate', caps: [30, 40], well: [9, 9, 29, 11], hold: 'run', well_mask: fileOf(RIMMED, 'well'), rim: fileOf(RIMMED, 'rim'), well_under: fileOf(RIMMED, 'well.under'), under: 2 },
    [PLAIN]: { file: 'kit/made.plain.png', size: [300, 40], kind: 'plate', caps: [30, 40], well: [9, 9, 29, 11], well_mask: fileOf(PLAIN, 'well') },
  },
  by_code: { [FILL]: { kind: 'ramp', top: '#102030', bottom: '#405060', gloss: '#ffffff', gloss_strength: 0.5, gloss_h: 0.2, gloss_at: 0.3 } },
});
const MADE: KitRegister = read.register;
const track = (part: string): Piece => ({ part, pt: 1 });
/** A track's box on whole pixels, and three that are not: begun on a half, begun and ended between rows (its size as drawn is another), and off across alone. */
const WHOLE: Rect = { x: 100, y: 60, width: 600, height: 20 };
const HALF: Rect = { x: 100.5, y: 60.5, width: 600, height: 20 };
const BETWEEN: Rect = { x: 100.25, y: 60.25, width: 600.5, height: 20.5 };
const ACROSS: Rect = { x: 100.5, y: 60, width: 600, height: 20 };
const OFF = [HALF, BETWEEN, ACROSS];
const SHARE = 0.4;
/** A fill as the composer lays it: the well of the box as it came, its far end cut by its share. */
const composedIn = (part: string, box: Rect, share: number): Rect => { const well = wellOf(MADE, track(part), box); return { ...well, width: well.width * share }; };
/** The well of the track as the painter draws the track: on the box of whole pixels. */
const wellDrawn = (part: string, box: Rect): Rect => wellOf(MADE, track(part), wholeBox(box));
const FINE = 1000;
const fine = (values: number[]): number[] => values.map((v) => Math.round(v * FINE) / FINE);
const sides = (r: Rect): number[] => fine([r.x, r.y, r.x + r.width, r.y + r.height]);

describe('a bar\'s fill lies in its track as the track is drawn, on whole pixels', () => {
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

  const kit = (): Kit => ({ register: MADE, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
  const fill = (part: string, box: Rect, share: number): Item => ({ kind: 'rect', rect: composedIn(part, box, share), fill: { color: 0, alpha: 1 }, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece: { part: FILL, pt: 1 }, well: { piece: track(part), rect: box } } as Item);
  type Kid = { constructor: unknown; label: string; children: Kid[]; getLocalBounds(): Rect };
  type Holder = InstanceType<Paint['Shaped']>;
  /** What the painter draws of one fill: the fill's own picture and what follows it in its holder (the rim, or the window the rim is cut to). */
  const drawn = (part: string, box: Rect, share: number): { fill: Rect; after: Kid[] } => {
    const painter = new paint.ScreenPainter(kit());
    painter.show({ items: [fill(part, box, share)], controls: [], scrolls: [] }, null, null);
    const [holder] = (painter.root as unknown as Kid).children;
    expect(holder).toBeInstanceOf(paint.Shaped);
    const [first, ...rest] = holder!.children.filter((kid) => kid !== ((holder as unknown as Holder).shape as unknown));
    const bounds = first!.getLocalBounds();
    const out = { fill: { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height }, after: rest };
    return out;
  };

  it('the made-up register reads without a fault, and each box named off whole pixels is drawn on another box', () => {
    expect(read.faults).toEqual([]);
    expect(wholeBox(WHOLE)).toBe(WHOLE);
    for (const box of OFF) expect(wholeBox(box), JSON.stringify(box)).not.toEqual(box);
  });

  it('a FULL bar under a rim: the fill is grown under the rim on all four sides of the well as drawn', () => {
    for (const box of OFF) {
      const want = fillUnder(MADE, track(RIMMED), wholeBox(box), wellDrawn(RIMMED, box))!.rect;
      expect(sides(drawn(RIMMED, box, 1).fill), JSON.stringify(box)).toEqual(sides(want));
    }
  });

  it('a FULL bar under a rim: the rim is drawn whole, in no window cut to the fill', () => {
    for (const box of OFF) {
      const { after } = drawn(RIMMED, box, 1);
      expect(after.map((kid) => [kid.constructor, kid.label]), JSON.stringify(box)).toEqual([[pixi.NineSliceSprite, `${RIMMED}:rim`]]);
    }
  });

  it('a bar part full under a rim: grown at its near end, its top and its foot, and its own end stands at its share of the well as drawn', () => {
    for (const box of OFF) {
      const well = wellDrawn(RIMMED, box);
      const want = fillUnder(MADE, track(RIMMED), wholeBox(box), { ...well, width: well.width * SHARE })!.rect;
      expect(sides(drawn(RIMMED, box, SHARE).fill), JSON.stringify(box)).toEqual(sides(want));
    }
  });

  it('a track with the shape of a well and no rim: the fill is painted on the well as drawn, full and part full', () => {
    for (const box of OFF) for (const share of [1, SHARE]) {
      const well = wellDrawn(PLAIN, box);
      expect(sides(drawn(PLAIN, box, share).fill), `${JSON.stringify(box)} at ${share}`).toEqual(sides({ ...well, width: well.width * share }));
    }
  });

  it('GREEN BEFORE, and to stay: a track on whole pixels has its fill where the composer laid it, grown under its rim', () => {
    for (const share of [1, SHARE]) {
      const composed = composedIn(RIMMED, WHOLE, share);
      expect(sides(drawn(RIMMED, WHOLE, share).fill)).toEqual(sides(fillUnder(MADE, track(RIMMED), WHOLE, composed)!.rect));
      expect(sides(drawn(PLAIN, WHOLE, share).fill)).toEqual(sides(composedIn(PLAIN, WHOLE, share)));
    }
  });
});
