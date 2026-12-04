// BUILD-46, item 12 (b) (work/manager/BUILD-46.md; before it BUILD-31, 8 (a)): the veteran ring at the rim's own
// widths in every window. BUILD-31, 8 (d), and the scene's `sink.flashing`: the ice block over a frozen body;
// what a hit lays under the player's `flashing`.
// Each mend has its red control: the same painter handed what it was handed before the mend.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldShape, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { PAINTED, bodyLines, installBodies } from '../../../src/world/bodies/index';
import { FLASHING_OFF, FLASHING_REDUCED, HIT_LOOK, edgeAndShadow, eliteRim, hitLookOf, iceBlock, lineColour, lineNumber, reducedHitTint, veteranRing } from '../../../src/world/bodies/plan';
import { FROZEN_ITEM, ICE, frozenMark, iceLeanOf, icedBox } from '../../../src/world/bodies/ice';
import { frozenOf, regularBody, regularPainter, veteranBit } from '../../../src/world/bodies/regular';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { SHOWN_STATUSES } from '../../../src/sim/contract/types';
import { proseNumber, settingWord } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';

const BOAR = PAINTED[0]!;
const ELITE = PAINTED.find((b) => b.elite && b.id === BOAR.id)!;
const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: BOAR.id, form: 'regular', t: 0, value: 1, flags: 0, ...over });
type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
type Shape = { shape: WorldShape; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
function sink(now: number, more: Record<string, unknown> = {}): { pics: Pic[]; shapes: Shape[]; order: string[]; sink: WorldSink } {
  const pics: Pic[] = [], shapes: Shape[] = [], order: string[] = [];
  return {
    pics, shapes, order,
    sink: {
      now,
      add: (shape, x, y, sx, sy, rot, colour, alpha) => { shapes.push({ shape, x, y, sx, sy, rot, colour, alpha }); order.push(`shape ${shape}`); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { pics.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); order.push(frame); },
      ...more,
    } as WorldSink,
  };
}
/** Every frame stands for 1 L by 2 L on the ground, its anchor at the middle of its foot line. */
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 1 });
const WHITE = 0xffffff;

describe('the veteran ring at the rim\'s own widths in every window (BUILD-46, 12 (b); before it BUILD-31, 8 (a))', () => {
  // The four windows of the proofs, in device px, and the cap row of each (src/core/window.ts l.30): the
  // windows of a proof, not numbers of the game.
  const WINDOWS = [
    { name: 'wide', w: 1920, h: 1080, row: 'computer' },
    { name: 'ipad', w: 2048, h: 1536, row: 'ipad' },
    { name: 'upright phone', w: 1179, h: 2556, row: 'phone' },
    { name: 'sideways phone', w: 2556, h: 1179, row: 'phone' },
  ] as const;
  const ring = veteranRing(), rim = eliteRim(), look = edgeAndShadow();
  const bit = veteranBit();
  const paint = regularPainter(regularBody(ELITE.id, ELITE.part, true), every, 0, bit);
  const PIXEL_L = 1 / 64;
  /** The veteran's two lines in px, as the painter laid them: light, dark; then the rim's: gold, dark. */
  const ringPx = (more: Record<string, unknown>, pixelL = PIXEL_L): [number, number, number, number] => {
    const s = sink(0, { pixelL, ...more });
    paint(item({ form: 'elite', flags: bit }), s.sink);
    const rings = s.pics.filter((p) => p.frame.includes('/flash-'));
    const n = rings.length / 4;
    const reach = [0, 1, 2, 3].map((k) => Math.round(((Math.hypot(rings[k * n]!.x - 3, rings[k * n]!.y - 4) - look.darkOutsideL) / pixelL) * 1e9) / 1e9);
    return [reach[1]! - reach[2]!, reach[0]! - reach[1]!, reach[3]!, reach[2]! - reach[3]!];
  };
  /** The letter of game-plan/LEAD-RULINGS.md l.259 (`multiply by screen width over 1179 and round up`), which the ruling leaves: the sum alone, of the plan's values by name. */
  const letter = (px: number, widthPx: number): number => Math.max(px, Math.ceil((px * widthPx) / lineNumber('veteran_ring_phone_width_px')));

  it('the ring takes the rim\'s own widths, band for band, by the plan\'s own values', () => {
    expect([ring.lightPx, ring.darkPx]).toEqual([rim.goldPx, rim.darkPx]);
  });

  it('draws the plan\'s two px of light and one of dark in all four windows, whatever the window hands of itself', () => {
    for (const w of WINDOWS) {
      const whole = ringPx({ widthPx: w.w, heightPx: w.h, capRow: w.row });
      expect(whole, w.name).toEqual([ring.lightPx, ring.darkPx, rim.goldPx, rim.darkPx]);
      // handed the width alone, or nothing of the window, the same
      expect(ringPx({ widthPx: w.w }), w.name).toEqual(whole);
      expect(ringPx({}), w.name).toEqual(whole);
    }
  });

  it('RED CONTROL: the letter\'s sum, which was built before the ruling, asks more on the wide window and the iPad, and is not drawn', () => {
    for (const w of [WINDOWS[0], WINDOWS[1]]) {
      const byTheLetter = [letter(ring.lightPx, w.w), letter(ring.darkPx, w.w)];
      expect(byTheLetter[0], w.name).toBeGreaterThan(ring.lightPx);
      expect(byTheLetter[1], w.name).toBeGreaterThan(ring.darkPx);
      expect(ringPx({ widthPx: w.w, heightPx: w.h, capRow: w.row }).slice(0, 2), w.name).not.toEqual(byTheLetter);
    }
    // the floor of that same line stands: never under the plan's px on the phone
    expect([letter(ring.lightPx, WINDOWS[2].w), letter(ring.darkPx, WINDOWS[2].w)]).toEqual([ring.lightPx, ring.darkPx]);
  });

  it('is as the rim\'s at every other zoom: the same whole device px whatever a device px is in L', () => {
    // a length of a device px in L is the window's px a L over the rules' zoom, turned over: three of a proof, no numbers of the game
    const at = [PIXEL_L, PIXEL_L * 1.25, PIXEL_L / 2].map((pixelL) => ringPx({ widthPx: WINDOWS[0].w, heightPx: WINDOWS[0].h, capRow: WINDOWS[0].row }, pixelL));
    for (const one of at) expect(one).toEqual([ring.lightPx, ring.darkPx, rim.goldPx, rim.darkPx]);
  });
});

describe('what a hit lays under the player\'s flashing (the scene\'s sink.flashing)', () => {
  const paint = regularPainter(regularBody(BOAR.id, BOAR.part), every);
  const flashOf = (flashing: string | undefined, flags: number = FLAG.flash): Pic[] => {
    const s = sink(0, flashing === undefined ? {} : { flashing });
    paint(item({ flags }), s.sink);
    return s.pics.filter((p) => p.frame.includes('/flash-'));
  };

  it('reads the setting\'s own words', () => {
    // game-plan/GAME-PLAN-settings.md l.36: the words of `flashing`; its start is the first
    expect(settingWord('flashing')).not.toBe(FLASHING_REDUCED);
    expect(settingWord('flashing')).not.toBe(FLASHING_OFF);
    expect([hitLookOf(undefined), hitLookOf(settingWord('flashing')), hitLookOf(FLASHING_REDUCED), hitLookOf(FLASHING_OFF)]).toEqual(['white', 'white', 'tint', 'none']);
  });

  it('RED CONTROL: with no word, and with the setting\'s start, the white shape as before', () => {
    for (const word of [undefined, settingWord('flashing')]) {
      const f = flashOf(word);
      expect(f).toHaveLength(1);
      expect(f[0]).toMatchObject({ tint: WHITE, alpha: 1 });
    }
    expect(flashOf(undefined, 0)).toHaveLength(0);
  });

  it('off: no flash on a body, whatever flag the item carries', () => {
    expect(flashOf(FLASHING_OFF)).toHaveLength(0);
  });

  it('reduced: a capped pulse (BUILD-47; the lead\'s ruling of Dec 4, 2026, 6:12 AM MT): the body\'s own shape in on\'s colour at no more than half of on\'s opacity, laid over, not added', () => {
    const f = flashOf(FLASHING_REDUCED);
    const tint = reducedHitTint();
    expect(f).toHaveLength(1);
    // on's colour (the white shape's own), not the dark edge that stood before the ruling
    expect(f[0]!.tint).toBe(WHITE);
    expect(f[0]!.tint).not.toBe(lineColour('edge_dark_rgb'));
    expect(f[0]).toMatchObject({ tint: tint.rgb, alpha: tint.alpha, add: false });
    expect(tint).toEqual({ rgb: WHITE, alpha: HIT_LOOK.reducedAlpha, ticks: ticksOf(proseNumber('reduce_motion_HitFlash_tint_s')) });
    expect(tint.alpha).toBeGreaterThan(0);
    // capped: never above half of on's (on lays its shape whole)
    expect(tint.alpha).toBeLessThanOrEqual(flashOf(undefined)[0]!.alpha / 2);
    // the tint's own time, by its name in the data, from the hit's tick where the item gives it: gone after
    // it though the scene's flag still stands; the white shape is not timed here (the flag is the scene's)
    expect(tint.ticks).toBeGreaterThan(0);
    const at = (now: number, word: string | undefined): Pic[] => {
      const s = sink(now, word === undefined ? {} : { flashing: word });
      paint({ ...item({ flags: FLAG.flash }), hitAt: 100 } as WorldItem, s.sink);
      return s.pics.filter((p) => p.frame.includes('/flash-'));
    };
    expect(at(100, FLASHING_REDUCED)).toHaveLength(1);
    expect(at(100 + tint.ticks - 0.5, FLASHING_REDUCED)).toHaveLength(1);
    expect(at(100 + tint.ticks, FLASHING_REDUCED)).toHaveLength(0);
    expect(at(100 + tint.ticks, undefined)).toHaveLength(1);
    // a body that fades takes the tint by its own share
    const fading = flashOf(FLASHING_REDUCED, FLAG.flash | FLAG.untargetable);
    expect(fading[0]!.alpha).toBeCloseTo(tint.alpha * edgeAndShadow().contourAlpha, 12);
    // no flag, no tint
    expect(flashOf(FLASHING_REDUCED, 0)).toHaveLength(0);
  });
});

describe('the ice block over a frozen body (BUILD-31, 8 (d); game-plan/GAME-PLAN-systems.md l.175)', () => {
  const body = regularBody(BOAR.id, BOAR.part);
  const paint = regularPainter(body, every);
  const ice = iceBlock();

  it('RED CONTROL: a body that is not frozen lays no shape at all', () => {
    for (const flags of [0, FLAG.flash, FLAG.slowed, FLAG.untargetable]) {
      const s = sink(40);
      paint(item({ flags }), s.sink);
      expect(s.shapes).toHaveLength(0);
    }
  });

  it('lays the block over the body: after the body\'s pictures, of boxes and points alone, in the plan\'s ice, light and dark', () => {
    const s = sink(40);
    paint(item({ flags: FLAG.stunned }), s.sink);
    expect(s.shapes.length).toBeGreaterThan(0);
    expect(s.shapes.length).toBeLessThanOrEqual(ICE.parts);
    expect([...new Set(s.shapes.map((p) => p.shape))]).toEqual(['box', 'tri']);
    // over the body: every picture of the body comes first
    const firstShape = s.order.findIndex((o) => o.startsWith('shape '));
    expect(firstShape).toBe(s.pics.length);
    expect(s.order.slice(firstShape).every((o) => o.startsWith('shape '))).toBe(true);
    expect(new Set(s.shapes.map((p) => p.colour))).toEqual(new Set([ice.rgb, ice.lightRgb, ice.darkRgb]));
    expect(ice.rgb).toBe(lineColour('ice_rgb'));
    // the first box is the block: it covers the body's box and more, and the body shows through it
    const block = s.shapes[0]!, f = every('')!;
    expect(block.colour).toBe(ice.rgb);
    expect(block.alpha).toBe(ICE.fill);
    expect(block.alpha).toBeLessThan(1);
    expect(block.sx).toBeGreaterThan(f.wL);
    expect(block.sy).toBeGreaterThan(f.hL);
    // its middle is the body's box's middle: the anchor is the foot, so half the height above the item
    expect(block.x).toBeCloseTo(3, 12);
    expect(block.y).toBeCloseTo(4 - f.hL / 2, 12);
    // the block leans a little by the body's id, and never more than the pick's share of a turn
    expect(Math.abs(block.rot)).toBeLessThanOrEqual(ICE.lean * 2 * Math.PI + 1e-12);
    expect(block.rot).toBe(iceLeanOf(0));
    expect(iceLeanOf(1)).not.toBe(iceLeanOf(2));
    // its dark line is closed: four sides
    expect(s.shapes.filter((p) => p.shape === 'box' && p.colour === ice.darkRgb)).toHaveLength(4);
  });

  it('wears a crown of solid points that stand above the body, each on its dark shape, a line larger', () => {
    const s = sink(40, { pixelL: 1 / 80 });
    paint(item({ flags: FLAG.stunned }), s.sink);
    const points = s.shapes.filter((p) => p.shape === 'tri'), f = every('')!;
    expect(points).toHaveLength(2 * ICE.crown.length);
    const block = s.shapes[0]!;
    // the points come last, over the top line
    expect(s.shapes.slice(-points.length)).toEqual(points);
    for (let k = 0; k < points.length; k += 2) {
      const dark = points[k]!, own = points[k + 1]!;
      expect(dark.colour).toBe(ice.darkRgb);
      expect(own.colour).toBe(ice.rgb);
      expect(own.alpha).toBe(1);
      expect([dark.x, dark.y, dark.rot]).toEqual([own.x, own.y, own.rot]);
      expect(dark.sx).toBeGreaterThan(own.sx);
      expect(dark.sy).toBeGreaterThan(own.sy);
      // it points up (a quarter turn back from the block's lean, and its own lean of the pick) and lies
      // wholly above the body's box
      expect(own.rot).toBeCloseTo(block.rot - Math.PI / 2 + ICE.crown[k / 2]![3] * 2 * Math.PI, 12);
      expect(Math.abs(ICE.crown[k / 2]![3])).toBeLessThan(1 / 16);
      expect(own.y + own.sx / 2).toBeLessThan(4 - f.hL);
      // and within the block's width, along the block's own leaning top
      const along = (own.x - block.x) * Math.cos(block.rot) + (own.y - block.y) * Math.sin(block.rot);
      expect(Math.abs(along) + own.sy / 2).toBeLessThanOrEqual(block.sx / 2 + 1e-9);
    }
  });

  it('holds the body still in the ice: one key, no squash and no lean, whatever the moment', () => {
    const still = (now: number, more: Partial<WorldItem> = {}): Pic => {
      const s = sink(now);
      paint(item({ flags: FLAG.stunned, ...more }), s.sink);
      return s.pics.find((p) => p.frame === `${BOAR.part}/${p.frame.split('/')[1]}` && !p.frame.includes('/edge-') && !p.frame.includes('/flash-') && !p.frame.includes('shadow'))!;
    };
    const first = still(0);
    expect(first.frame).toBe(`${BOAR.part}/idle-1`);
    for (let now = 1; now < 240; now += 7) {
      const p = still(now, { hitAt: now - 1 } as Partial<WorldItem>);
      expect([p.frame, p.sx, p.sy, p.rot]).toEqual([first.frame, first.sx, first.sy, 0]);
    }
    // RED CONTROL: the same moments not frozen move
    const moving = new Set<string>();
    for (let now = 1; now < 240; now += 7) {
      const s = sink(now);
      paint(item(), s.sink);
      moving.add(`${s.pics[1]!.frame} ${s.pics[1]!.sy} ${s.pics[1]!.rot}`);
    }
    expect(moving.size).toBeGreaterThan(1);
  });

  it('the block stands still too: the same parts at every moment, and for the same moment in a replay', () => {
    const at = (now: number): Shape[] => { const s = sink(now); paint(item({ flags: FLAG.stunned }), s.sink); return s.shapes; };
    expect(at(13.5).length).toBeGreaterThan(0);
    expect(at(13.5)).toEqual(at(13.5));
    expect(at(200)).toEqual(at(13.5));
  });

  it('a helper held by its lord is stunned and not frozen: no block, and it moves as before', () => {
    const s = sink(40), plain = sink(40);
    paint(item({ form: 'helper', flags: FLAG.stunned }), s.sink);
    paint(item({ form: 'helper' }), plain.sink);
    expect(s.shapes).toHaveLength(0);
    expect(s.pics).toEqual(plain.pics);
  });

  it('the scene\'s item `status`, `frozen` after a body: no second block on a body that wears its ice', () => {
    expect(SHOWN_STATUSES).toContain(FROZEN_ITEM.look);
    const mark = (id: number, over: Partial<WorldItem> = {}): WorldItem => ({ ...item({ id, size: 0.5, ...over }), kind: FROZEN_ITEM.kind, look: FROZEN_ITEM.look, form: FROZEN_ITEM.form } as unknown as WorldItem);
    const s = sink(40);
    paint(item({ id: 7, flags: FLAG.stunned }), s.sink);
    const laid = s.shapes.length;
    expect(laid).toBeGreaterThan(0);
    frozenMark(mark(7, { flags: FLAG.stunned }), s.sink);
    expect(s.shapes).toHaveLength(laid);
    // RED CONTROL: the same item after another body, or at another moment of the rules, lays its own block
    frozenMark(mark(8), s.sink);
    expect(s.shapes).toHaveLength(2 * laid);
    const later = sink(41);
    frozenMark(mark(7), later.sink);
    expect(later.shapes).toHaveLength(laid);
  });

  it('that item after a helper the pick left bare: the block round the helper\'s own box, as a regular wears it', () => {
    const mark = (id: number): WorldItem => ({ ...item({ id, size: 0.5, flags: FLAG.stunned }), kind: FROZEN_ITEM.kind, look: FROZEN_ITEM.look, form: FROZEN_ITEM.form } as unknown as WorldItem);
    const helper = sink(40), regular = sink(40);
    paint(item({ id: 7, form: 'helper', flags: FLAG.stunned }), helper.sink);
    expect(helper.shapes).toHaveLength(0);
    frozenMark(mark(7), helper.sink);
    paint(item({ id: 7, flags: FLAG.stunned }), regular.sink);
    expect(helper.shapes).toEqual(regular.shapes);
    // a body that is not stunned tells nothing: the item after it is taken for a stand-in's
    const none = sink(40);
    paint(item({ id: 9 }), none.sink);
    frozenMark(mark(9), none.sink);
    expect(none.shapes[0]!.sx).toBeCloseTo(2 * 0.5 * (1 + 2 * ICE.pad), 12);
  });

  it('that item with no painted body before it (a stand-in): a block round the item\'s place, its sides the diameter', () => {
    const s = sink(77);
    const r = 0.4;
    frozenMark({ ...item({ id: 31, size: r }), kind: FROZEN_ITEM.kind, look: FROZEN_ITEM.look, form: FROZEN_ITEM.form } as unknown as WorldItem, s.sink);
    const block = s.shapes[0]!;
    expect([block.x, block.y]).toEqual([3, 4]);
    expect(block.sx).toBeCloseTo(2 * r * (1 + 2 * ICE.pad), 12);
    expect(block.alpha).toBe(ICE.fill);
    expect(s.pics).toHaveLength(0);
  });

  it('says the box its ice was laid round last, whatever the look of the ice: a painted body\'s own box, a helper\'s told box, a stand-in\'s disc; none after a held helper', () => {
    const mark = (id: number, size: number): WorldItem => ({ ...item({ id, size, flags: FLAG.stunned }), kind: FROZEN_ITEM.kind, look: FROZEN_ITEM.look, form: FROZEN_ITEM.form } as unknown as WorldItem);
    const f = every('')!, s = sink(40), r = 0.4;
    const own = { cx: 3, cy: 4 - f.hL / 2, w: f.wL, h: f.hL, alpha: 1 };
    // a frozen regular lays its ice itself
    paint(item({ id: 7, flags: FLAG.stunned }), s.sink);
    expect(icedBox()).toEqual({ id: 7, ...own });
    // a helper held by its lord tells its box and wears none: no box until the scene's item lays the ice round it
    paint(item({ id: 8, form: 'helper', flags: FLAG.stunned }), s.sink);
    expect(icedBox()).toBeNull();
    frozenMark(mark(8, r), s.sink);
    expect(icedBox()).toEqual({ id: 8, ...own });
    // a stand-in of the scene's: the disc of the rules about the item's place
    frozenMark(mark(31, r), s.sink);
    expect(icedBox()).toEqual({ id: 31, cx: 3, cy: 4, w: 2 * r, h: 2 * r, alpha: 1 });
  });

  it('is named with the bodies\' painters, once a pack that holds painted bodies', () => {
    const named: string[] = [];
    const count = installBodies({ paint: (pack, kind, look, form, painter) => { if (painter === frozenMark) named.push(`${pack} ${kind} ${look} ${form}`); }, frameInfo: every });
    const packs = [...new Set(bodyLines().map((l) => l.pack))];
    expect(named).toEqual(packs.map((pack) => `${pack} ${FROZEN_ITEM.kind} ${FROZEN_ITEM.look} ${FROZEN_ITEM.form}`));
    expect(count).toBe(bodyLines().length + packs.length);
    expect(frozenOf({ ...item({ flags: FLAG.stunned }), deadAt: 3 } as WorldItem)).toBe(false);
  });

  it('a dead body wears none, and a body that fades wears it by its share', () => {
    const dead = sink(40);
    paint({ ...item({ flags: FLAG.stunned }), deadAt: 38 } as WorldItem, dead.sink);
    expect(dead.shapes).toHaveLength(0);
    const fading = sink(40);
    paint(item({ flags: FLAG.stunned | FLAG.untargetable }), fading.sink);
    expect(fading.shapes[0]!.alpha).toBeCloseTo(ICE.fill * edgeAndShadow().contourAlpha, 12);
  });

  it('the lines are whole device px where the sink gives a pixel\'s length, never under one', () => {
    const PIXEL_L = 1 / 80;
    const s = sink(40, { pixelL: PIXEL_L });
    paint(item({ flags: FLAG.stunned }), s.sink);
    const dark = s.shapes.filter((p) => p.shape === 'box' && p.colour === ice.darkRgb);
    expect(dark).toHaveLength(4);
    for (const line of dark) {
      const px = Math.min(Math.abs(line.sx), Math.abs(line.sy)) / PIXEL_L;
      expect(px).toBeGreaterThanOrEqual(1);
      expect(Math.abs(px - Math.round(px))).toBeLessThan(1e-9);
    }
  });

  it('an elite takes the block over its rim and its body, and the hit\'s flash lies under the ice', () => {
    const elite = regularPainter(regularBody(ELITE.id, ELITE.part, true), every);
    const s = sink(40);
    elite(item({ form: 'elite', flags: FLAG.stunned | FLAG.flash }), s.sink);
    const firstShape = s.order.findIndex((o) => o.startsWith('shape '));
    expect(firstShape).toBe(s.pics.length);
    expect(s.order[firstShape - 1]).toContain('/flash-');
    expect(s.shapes[0]!.colour).toBe(ice.rgb);
  });
});
