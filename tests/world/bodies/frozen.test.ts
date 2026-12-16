// BUILD-46, item 12 (b) (work/manager/BUILD-46.md; before it BUILD-31, 8 (a)): the veteran ring at the rim's own
// widths in every window. BUILD-31, 8 (d), and the scene's `sink.flashing`: the ice block over a frozen body;
// what a hit lays under the player's `flashing`.
// Each mend has its red control: the same painter handed what it was handed before the mend.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldShape, WorldSink } from '../../../src/contracts/world';
import { ANY, FLAG } from '../../../src/world/index';
import { PAINTED, STATUS_FORM, bodyLines, installBodies } from '../../../src/world/bodies/index';
import { FLASHING_OFF, FLASHING_REDUCED, HIT_LOOK, edgeAndShadow, eliteRim, hitLookOf, iceBlock, lineColour, lineNumber, reducedHitTint, veteranRing } from '../../../src/world/bodies/plan';
import { FROZEN_ITEM, ICE, frozenMark, iceLeanOf, icedBox } from '../../../src/world/bodies/ice';
import { frozenOf, regularBody, regularPainter, veteranBit } from '../../../src/world/bodies/regular';
import { mixRgb } from '../../../src/world/bodies/colour';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { SHOWN_STATUSES } from '../../../src/sim/contract/types';
import { proseNumber, settingWord } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { BODY_TEST_LIMIT_MS } from './limit';
import { withWord } from './made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const BOAR = PAINTED[0]!;
const ELITE = PAINTED.find((b) => b.elite && b.id === BOAR.id)!;
const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: BOAR.id, form: 'regular', t: 0, value: 1, flags: 0, ...over });
type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
type Shape = { shape: WorldShape; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
function sink(now: number, more: Record<string, unknown> = {}): { pics: Pic[]; shapes: Shape[]; order: string[]; sink: WorldSink } {
  const pics: Pic[] = [], shapes: Shape[] = [], order: string[] = [];
  return {
    pics, shapes, order,
    // the sink has the word `shapeOf`: a made flash is written down under its flash frame's name (./made.ts)
    sink: withWord({
      now,
      add: (shape, x, y, sx, sy, rot, colour, alpha) => { shapes.push({ shape, x, y, sx, sy, rot, colour, alpha }); order.push(`shape ${shape}`); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { pics.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); order.push(frame); },
      ...more,
    } as WorldSink),
  };
}
/**
 * Every frame of a body stands for 1 L by 2 L on the ground, its anchor at the middle of its foot line. The
 * book holds no piece of the painted ice (ice.ts, GLASS: a pack made before the cut): these tests hold the
 * ice of code, which stands wherever the pieces do not; tests/world/bodies/glass.test.ts holds the painted lay.
 */
const every: FrameBook = (name) => (name.startsWith('body-ice/') ? null : { wL: 1, hL: 2, ax: 0.5, ay: 1 });
/** The colour of a hit's pulse: the setting HitFlash_rgb of the data as 0xRRGGBB (kit/addenda/047-a-hits-pulse-is-warm-white.md), read by its name here and not from the painter. */
const PULSE = parseInt(settingWord('HitFlash_rgb').slice(1), 16);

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

  it('RED CONTROL: with no word, and with the setting\'s start, the white shape whole in its form, at on\'s strength (HIT_LOOK.onAlpha: fx192)', () => {
    for (const word of [undefined, settingWord('flashing')]) {
      const f = flashOf(word);
      expect(f).toHaveLength(1);
      expect(f[0]).toMatchObject({ tint: PULSE, alpha: HIT_LOOK.onAlpha });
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
    // on's colour (the pulse's, the setting HitFlash_rgb), not the dark edge that stood before the ruling
    expect(f[0]!.tint).toBe(PULSE);
    expect(f[0]!.tint).not.toBe(lineColour('edge_dark_rgb'));
    expect(f[0]).toMatchObject({ tint: tint.rgb, alpha: tint.alpha, add: false });
    expect(tint).toEqual({ rgb: PULSE, alpha: HIT_LOOK.reducedAlpha, ticks: ticksOf(proseNumber('reduce_motion_HitFlash_tint_s')) });
    expect(tint.alpha).toBeGreaterThan(0);
    // capped: never above half of on's (on lays its shape at HIT_LOOK.onAlpha of the whole form: the lead's fx192 of Dec 13, 2026)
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

describe('the ice over a frozen body: the crystals (BUILD-31, 8 (d); game-plan/GAME-PLAN-systems.md l.175; the lead\'s pick of Dec 4, 2026, 7:39 AM MT, O1114)', () => {
  const body = regularBody(BOAR.id, BOAR.part);
  const paint = regularPainter(body, every);
  const ice = iceBlock();
  /** The two tones mixed of the plan's colours: the lit faces and the faces turned away. */
  const pale = mixRgb(ice.rgb, ice.lightRgb, ICE.pale), deep = mixRgb(ice.rgb, ice.darkRgb, ICE.deep);
  /** The shapes of one body's ice in the order they are laid: the shards behind, the tall crystal, the shards before it. */
  const BEHIND = 5, SHAFT = BEHIND, POINT = SHAFT + 1, LIT = POINT + 1, AWAY = LIT + 1, EDGES = AWAY + 1, BEFORE = EDGES + 5;
  /** A place of the picture in the ice's own leaning space: from the middle of the box the ice was laid round, in L. */
  const inIce = (x: number, y: number): [number, number] => {
    const b = icedBox()!, rot = iceLeanOf(b.id), c = Math.cos(rot), n = Math.sin(rot);
    return [(x - b.cx) * c + (y - b.cy) * n, -(x - b.cx) * n + (y - b.cy) * c];
  };
  /** The three corners of a point in the ice's space: its tip, then the two ends of its foot (a point lies along its `rot`, `sx` long and `sy` wide at its foot). */
  const corners = (p: Shape): [number, number][] => {
    const c = Math.cos(p.rot), n = Math.sin(p.rot), l = p.sx / 2, w = p.sy / 2;
    return [inIce(p.x + c * l, p.y + n * l), inIce(p.x - c * l - n * w, p.y - n * l + c * w), inIce(p.x - c * l + n * w, p.y - n * l - c * w)];
  };

  it('RED CONTROL: a body that is not frozen lays no shape at all', () => {
    for (const flags of [0, FLAG.flash, FLAG.slowed, FLAG.untargetable]) {
      const s = sink(40);
      paint(item({ flags }), s.sink);
      expect(s.shapes).toHaveLength(0);
    }
  });

  it('lays the crystals over the body: after the body\'s pictures, the same count on every body, of boxes and points alone, in the plan\'s ice, light and dark and the two tones mixed of them', () => {
    const s = sink(40);
    paint(item({ flags: FLAG.stunned }), s.sink);
    expect(s.shapes).toHaveLength(ICE.parts);
    expect([...new Set(s.shapes.map((p) => p.shape))].sort()).toEqual(['box', 'tri']);
    // over the body: every picture of the body comes first
    const firstShape = s.order.findIndex((o) => o.startsWith('shape '));
    expect(firstShape).toBe(s.pics.length);
    expect(s.order.slice(firstShape).every((o) => o.startsWith('shape '))).toBe(true);
    expect(new Set(s.shapes.map((p) => p.colour))).toEqual(new Set([ice.rgb, ice.lightRgb, ice.darkRgb, pale, deep]));
    expect(ice.rgb).toBe(lineColour('ice_rgb'));
    // round the body's own box: its middle is half the height above the item (the anchor is the foot)
    const f = every('')!;
    expect(icedBox()).toEqual({ id: 0, cx: 3, cy: 4 - f.hL / 2, w: f.wL, h: f.hL, alpha: 1 });
    // NO BLOCK: no box is as large as the body's box
    for (const p of s.shapes.filter((q) => q.shape === 'box')) expect(Math.abs(p.sx) >= f.wL && Math.abs(p.sy) >= f.hL).toBe(false);
    // the ice leans a little by the body's id, and never more than the pick's share of a turn
    const shaft = s.shapes[SHAFT]!;
    expect(Math.abs(shaft.rot)).toBeLessThanOrEqual(ICE.lean * 2 * Math.PI + 1e-12);
    expect(shaft.rot).toBe(iceLeanOf(0));
    expect(iceLeanOf(1)).not.toBe(iceLeanOf(2));
  });

  it('the tall crystal: a shaft from the foot and a point over the body\'s head, the body showing through; one facet lit and one turned away; light edges on the lit side and dark on the other', () => {
    const s = sink(40, { pixelL: 1 / 80 });
    paint(item({ flags: FLAG.stunned }), s.sink);
    const f = every('')!, bh = f.hL * (1 + 2 * ICE.pad), bw = f.wL * (1 + 2 * ICE.pad);
    const shaft = s.shapes[SHAFT]!, point = s.shapes[POINT]!, lit = s.shapes[LIT]!, away = s.shapes[AWAY]!;
    expect([shaft.shape, shaft.colour, shaft.alpha]).toEqual(['box', ice.rgb, ICE.fill]);
    expect([point.shape, point.colour, point.alpha]).toEqual(['tri', ice.rgb, ICE.fill]);
    expect(ICE.fill).toBeLessThan(1);
    // the shaft stands on the foot of the ice's box, as wide as the pick says, and ends where the point begins
    const [sx0, sy0] = inIce(shaft.x, shaft.y);
    expect(sx0).toBeCloseTo(0, 12);
    expect(sy0 + shaft.sy / 2).toBeCloseTo(bh / 2, 12);
    expect(shaft.sx).toBeCloseTo(ICE.wide * bw, 12);
    expect(shaft.sy).toBeCloseTo(ICE.shaft * bh, 12);
    const [tip, footA, footB] = corners(point);
    expect(footA![1]).toBeCloseTo(sy0 - shaft.sy / 2, 12);
    expect(footB![1]).toBeCloseTo(sy0 - shaft.sy / 2, 12);
    expect(Math.abs(footA![0] - footB![0])).toBeCloseTo(shaft.sx, 12);
    // the tip stands over the body's head, on the crystal's middle line
    expect(tip![0]).toBeCloseTo(0, 12);
    expect(tip![1]).toBeLessThan(-f.hL / 2);
    expect(tip![1]).toBeCloseTo(bh / 2 - (ICE.shaft + ICE.point) * bh, 12);
    // the facets: strips down the shaft's two sides, the lit one on the side the light comes from (the left, as the body's own light)
    expect([lit.shape, lit.colour, lit.alpha]).toEqual(['box', pale, ICE.lit[1]]);
    expect([away.shape, away.colour, away.alpha]).toEqual(['box', deep, ICE.away[1]]);
    expect(inIce(lit.x, lit.y)[0]).toBeLessThan(0);
    expect(inIce(away.x, away.y)[0]).toBeGreaterThan(0);
    expect(inIce(lit.x, lit.y)[0] - lit.sx / 2).toBeCloseTo(-shaft.sx / 2, 12);
    expect(inIce(away.x, away.y)[0] + away.sx / 2).toBeCloseTo(shaft.sx / 2, 12);
    // the edges: three light, then two dark
    const edges = s.shapes.slice(EDGES, BEFORE);
    expect(edges.map((p) => [p.shape, p.colour, p.alpha])).toEqual([...Array(3).fill(['box', ice.lightRgb, 1]), ...Array(2).fill(['box', ice.darkRgb, 1])]);
    for (const e of edges) expect((inIce(e.x, e.y)[0] < 0) === (e.colour === ice.lightRgb) || Math.abs(inIce(e.x, e.y)[0]) < shaft.sx / 4).toBe(true);
  });

  it('the shards: solid points that grow from the foot, each on its dark shape a line larger, two behind the tall crystal and two before it', () => {
    const s = sink(40, { pixelL: 1 / 80 });
    paint(item({ flags: FLAG.stunned }), s.sink);
    const f = every('')!, bh = f.hL * (1 + 2 * ICE.pad);
    const points = s.shapes.filter((p) => p.shape === 'tri' && p.alpha === 1);
    const facets = ICE.shards.filter((sh) => sh[5] === 1).length;
    expect(points).toHaveLength(2 * ICE.shards.length + facets);
    expect([...s.shapes.slice(0, BEHIND), ...s.shapes.slice(BEFORE)]).toEqual(points);
    expect(ICE.shards.slice(0, ICE.behind).length * 2 + ICE.shards.slice(0, ICE.behind).filter((sh) => sh[5] === 1).length).toBe(BEHIND);
    let k = 0;
    for (const [at, , , lean, tone, facet] of ICE.shards) {
      const dark = points[k]!, own = points[k + 1]!;
      expect(dark.colour).toBe(ice.darkRgb);
      expect(own.colour).toBe([ice.rgb, pale, deep][tone]);
      expect([dark.x, dark.y, dark.rot]).toEqual([own.x, own.y, own.rot]);
      // the dark shape is one whole device px larger on every side
      expect((dark.sx - own.sx) * 80 / 2).toBeCloseTo(Math.max(1, Math.round(ice.darkL * 80)), 9);
      expect((dark.sy - own.sy) * 80 / 2).toBeCloseTo(Math.max(1, Math.round(ice.darkL * 80)), 9);
      // it points up, leaning out from the middle by its own pick, never far
      expect(own.rot).toBeCloseTo(iceLeanOf(0) - Math.PI / 2 + lean * 2 * Math.PI, 12);
      expect(Math.abs(lean)).toBeLessThan(1 / 16);
      expect(Math.sign(lean)).toBe(Math.sign(at));
      // and stands on the foot of the ice's box
      const [, a, b] = corners(own);
      expect((a![1] + b![1]) / 2).toBeCloseTo(bh / 2, 12);
      k += 2;
      if (facet === 1) { expect(points[k]!.colour).toBe(pale); k += 1; }
    }
  });

  it('HOLD 1 (the lead, Dec 4, 2026, 7:39 AM MT): no solid ice over the body\'s middle, down to the smallest body at one device px a line: every shard stands and points outside the middle third of the body\'s box', () => {
    // the bodies' boxes in L as the pack's frames give them: a wide low one, a square one, a tall one; and the regular's own drawn length
    const boxes: FrameBook[] = [every, (name) => (every(name) === null ? null : { wL: 1, hL: 1, ax: 0.5, ay: 1 }), (name) => (every(name) === null ? null : { wL: 2, hL: 1, ax: 0.5, ay: 1 })];
    let seen = 0;
    for (const book of boxes) {
      for (const pixelL of [undefined, 1 / 80]) {
        for (let id = 0; id < 40; id += 1) {
          const s = sink(40, pixelL === undefined ? {} : { pixelL });
          regularPainter(body, book)(item({ id, flags: FLAG.stunned }), s.sink);
          const b = icedBox()!;
          expect(b.id).toBe(id);
          const solid = s.shapes.filter((p) => p.shape === 'tri' && p.alpha === 1);
          expect(solid.length).toBeGreaterThan(0);
          for (const p of solid) {
            const xs = corners(p).map((c) => c[0]);
            // wholly on one side of the middle third
            expect(Math.min(...xs.map(Math.abs))).toBeGreaterThan((ICE.clear * b.w) / 2);
            expect(new Set(xs.map(Math.sign)).size).toBe(1);
            seen += 1;
          }
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
    // RED CONTROL: the same reading faults a point that stands on the middle line
    paint(item({ flags: FLAG.stunned }), sink(40).sink);
    expect(Math.min(...corners({ shape: 'tri', x: 3, y: 4, sx: 1, sy: 0.2, rot: -Math.PI / 2, colour: 0, alpha: 1 }).map((c) => Math.abs(c[0])))).toBeLessThan(ICE.clear / 2);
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

  it('the ice stands still too: the same parts at every moment, and for the same moment in a replay', () => {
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

  it('the scene\'s item `status`, `frozen` after a body: no second ice on a body that wears its ice', () => {
    expect(SHOWN_STATUSES).toContain(FROZEN_ITEM.look);
    const mark = (id: number, over: Partial<WorldItem> = {}): WorldItem => ({ ...item({ id, size: 0.5, ...over }), kind: FROZEN_ITEM.kind, look: FROZEN_ITEM.look, form: FROZEN_ITEM.form } as unknown as WorldItem);
    const s = sink(40);
    paint(item({ id: 7, flags: FLAG.stunned }), s.sink);
    const laid = s.shapes.length;
    expect(laid).toBeGreaterThan(0);
    frozenMark(mark(7, { flags: FLAG.stunned }), s.sink);
    expect(s.shapes).toHaveLength(laid);
    // RED CONTROL: the same item after another body, or at another moment of the rules, lays its own ice
    frozenMark(mark(8), s.sink);
    expect(s.shapes).toHaveLength(2 * laid);
    const later = sink(41);
    frozenMark(mark(7), later.sink);
    expect(later.shapes).toHaveLength(laid);
  });

  it('that item after a helper the pick left bare: the ice round the helper\'s own box, as a regular wears it', () => {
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
    expect(none.shapes).toHaveLength(ICE.parts);
    expect(icedBox()).toEqual({ id: 9, cx: 3, cy: 4, w: 2 * 0.5, h: 2 * 0.5, alpha: 1 });
  });

  it('that item with no painted body before it (a stand-in): the ice round the item\'s place, its sides the diameter', () => {
    const s = sink(77);
    const r = 0.4;
    frozenMark({ ...item({ id: 31, size: r }), kind: FROZEN_ITEM.kind, look: FROZEN_ITEM.look, form: FROZEN_ITEM.form } as unknown as WorldItem, s.sink);
    expect(s.shapes).toHaveLength(ICE.parts);
    expect(icedBox()).toEqual({ id: 31, cx: 3, cy: 4, w: 2 * r, h: 2 * r, alpha: 1 });
    const shaft = s.shapes[SHAFT]!;
    expect(shaft.sx).toBeCloseTo(2 * r * (1 + 2 * ICE.pad) * ICE.wide, 12);
    expect(shaft.alpha).toBe(ICE.fill);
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
    const count = installBodies({ paint: (pack, kind, look, form, painter) => { if (kind === FROZEN_ITEM.kind && look === FROZEN_ITEM.look && typeof painter === 'function') named.push(`${pack} ${kind} ${look} ${form}`); }, frameInfo: every });
    const packs = [...new Set(bodyLines().map((l) => l.pack))];
    // named for EVERY form: the scene's status item says its body's form (its ask of Dec 5, 2026, 8:30 AM MT),
    // and the register finds a line of ANY for the form '' as for a body's (thaw.test.ts proves both)
    expect(named).toEqual(packs.map((pack) => `${pack} ${FROZEN_ITEM.kind} ${FROZEN_ITEM.look} ${STATUS_FORM}`));
    expect(STATUS_FORM).toBe(ANY);
    // a pack's two lines more: this item and its thaw's (thaw.test.ts)
    expect(count).toBe(bodyLines().length + 2 * packs.length);
    expect(frozenOf({ ...item({ flags: FLAG.stunned }), deadAt: 3 } as WorldItem)).toBe(false);
  });

  it('a dead body wears none, and a body that fades wears it by its share', () => {
    const dead = sink(40);
    paint({ ...item({ flags: FLAG.stunned }), deadAt: 38 } as WorldItem, dead.sink);
    expect(dead.shapes).toHaveLength(0);
    const fading = sink(40);
    paint(item({ flags: FLAG.stunned | FLAG.untargetable }), fading.sink);
    expect(fading.shapes).toHaveLength(ICE.parts);
    expect(fading.shapes[SHAFT]!.alpha).toBeCloseTo(ICE.fill * edgeAndShadow().contourAlpha, 12);
    expect(fading.shapes[0]!.alpha).toBeCloseTo(edgeAndShadow().contourAlpha, 12);
  });

  it('the lines are whole device px where the sink gives a pixel\'s length, never under one', () => {
    const PIXEL_L = 1 / 80;
    const s = sink(40, { pixelL: PIXEL_L });
    paint(item({ flags: FLAG.stunned }), s.sink);
    const lines = s.shapes.slice(EDGES, BEFORE);
    expect(lines.filter((p) => p.shape === 'box' && p.colour === ice.darkRgb)).toHaveLength(2);
    expect(lines.filter((p) => p.shape === 'box' && p.colour === ice.lightRgb)).toHaveLength(3);
    for (const line of lines) {
      const px = Math.min(Math.abs(line.sx), Math.abs(line.sy)) / PIXEL_L;
      expect(px).toBeGreaterThanOrEqual(1);
      expect(Math.abs(px - Math.round(px))).toBeLessThan(1e-9);
    }
  });

  it('HOLD 2 (the lead, Dec 4, 2026, 7:39 AM MT): a frozen elite keeps its gold rim readable: the crystal\'s see-through parts are laid first, the rim and the body over them, the ice\'s veil over the body\'s own shape, then the crystal\'s edges and the shards before it', () => {
    const elite = regularPainter(regularBody(ELITE.id, ELITE.part, true), every);
    const rim = eliteRim();
    const s = sink(40);
    elite(item({ form: 'elite', flags: FLAG.stunned | FLAG.flash }), s.sink);
    const isShape = (o: string): boolean => o.startsWith('shape ');
    // the same crystal as a regular's in the same box: the same shapes in the same order
    const r = sink(40);
    paint(item({ flags: FLAG.stunned }), r.sink);
    expect(s.shapes).toEqual(r.shapes);
    expect(s.shapes).toHaveLength(ICE.parts);
    expect(ICE.under).toBe(EDGES);
    // the order of the picture: the shadow; the crystal's see-through parts; the rim, the body, the hit; the veil; the rest of the crystal
    const first = s.order.findIndex(isShape);
    expect(s.order.slice(0, first).every((o) => o.includes('shadow'))).toBe(true);
    expect(s.order.slice(first, first + ICE.under).every(isShape)).toBe(true);
    const rest = s.order.length - (ICE.parts - ICE.under);
    expect(s.order.slice(rest).every(isShape)).toBe(true);
    expect(s.order.slice(first + ICE.under, rest).some(isShape)).toBe(false);
    const over = s.pics.slice(s.pics.length - (rest - first - ICE.under));
    // the rim's two lines, whole: every one of them at its full strength, in the plan's gold and its dark, laid after the shaft and the facets
    const gold = over.filter((p) => p.tint === rim.goldRgb), dark = over.filter((p) => p.tint === rim.darkRgb);
    expect(gold.length).toBeGreaterThan(0);
    expect(dark.length).toBe(gold.length);
    expect([...gold, ...dark].every((p) => p.frame.includes('/flash-') && p.alpha === 1)).toBe(true);
    // the veil: the last picture, the body's own shape at the body's place in the plan's ice, as see-through as the shaft; under it the hit's white
    const veil = over[over.length - 1]!;
    expect(veil.frame).toContain('/flash-');
    expect([veil.x, veil.y, veil.tint, veil.alpha, veil.add]).toEqual([3, 4, ice.rgb, ICE.fill, false]);
    expect(over.filter((p) => p.tint === ice.rgb)).toHaveLength(1);
    const hit = over[over.length - 2]!;
    expect([hit.frame.includes('/flash-'), hit.tint]).toEqual([true, PULSE]);
    // THE BODY'S SHAPES ARE THE RIM'S LINES, THE HIT AND THE VEIL, AND NOT ONE MORE: the rim is found above by its two colours, so a shape of
    // any other colour laid among its lines was counted by no clause; here every shape laid over the crystal's see-through parts is counted
    expect(over.filter((p) => p.frame.includes('/flash-'))).toHaveLength(gold.length + dark.length + 2);
    // the rim lies outside the veil: no line of it at the body's own place
    expect([...gold, ...dark].some((p) => p.x === 3 && p.y === 4)).toBe(false);
    expect(icedBox()).toEqual({ id: 0, cx: 3, cy: 4 - every('')!.hL / 2, w: every('')!.wL, h: every('')!.hL, alpha: 1 });
  });

  it('RED CONTROL of hold 2: a regular wears no rim: no veil, and its whole crystal over its pictures, as before; an elite that is not frozen wears no veil and no ice', () => {
    const s = sink(40);
    paint(item({ flags: FLAG.stunned | FLAG.flash }), s.sink);
    expect(s.pics.some((p) => p.tint === ice.rgb)).toBe(false);
    expect(s.order.findIndex((o) => o.startsWith('shape '))).toBe(s.pics.length);
    const elite = regularPainter(regularBody(ELITE.id, ELITE.part, true), every);
    const e = sink(40);
    elite(item({ form: 'elite', flags: FLAG.flash }), e.sink);
    expect(e.shapes).toHaveLength(0);
    expect(e.pics.some((p) => p.tint === ice.rgb)).toBe(false);
  });

  // ROW O1914 (the lead's kp129 of Dec 13, 2026, 5:23 AM MT: "ONE case more in tests/world/bodies/frozen.test.ts, the hit under
  // Flashing reduced on a held body as settings l.97 has it, its tooth shown by a control, tests alone"; floor reader 9's read: no
  // test held a reduced hit on a body the ice holds). game-plan/GAME-PLAN-settings.md l.97: "enemy `HitFlash` becomes a gentle
  // 0.05 s opacity tint with no bright pulse"; l.36: "`off` removes all flashes". BORN GREEN: the painter lays the hit after the
  // key whether the body is held or not (src/world/bodies/regular.ts, "The hit:"); no code is turned by this case.
  it('O1914: a hit on a body the ice holds, under the player\'s flashing: reduced, the capped tint as on a free body and never above half of on\'s strength; off, none; the ice the same whatever the word', () => {
    const tint = reducedHitTint();
    const held = (word: string | undefined, flags: number = FLAG.stunned | FLAG.flash, more: Partial<WorldItem> = {}, now = 40): { pics: Pic[]; shapes: Shape[]; order: string[] } => {
      const s = sink(now, word === undefined ? {} : { flashing: word });
      paint({ ...item({ flags }), ...more } as WorldItem, s.sink);
      return s;
    };
    const hitsOf = (s: { pics: Pic[] }): Pic[] => s.pics.filter((p) => p.frame.includes('/flash-') && p.tint === PULSE);
    // every flash picture, whatever its colour: a regular wears no rim and no veil, so the hit's shape is the only one and the whole count is held
    // (hitsOf alone sees the pulse's colour: a flash of another colour would pass it unseen; the elites builder's find of Dec 13, 2026)
    const flashesOf = (s: { pics: Pic[] }): Pic[] => s.pics.filter((p) => p.frame.includes('/flash-'));
    // the body is held: the ice stands, and it is the ice of a held body that is not hit
    const bare = held(undefined, FLAG.stunned);
    expect(frozenOf(item({ flags: FLAG.stunned | FLAG.flash }))).toBe(true);
    expect(bare.shapes).toHaveLength(ICE.parts);
    expect(hitsOf(bare)).toHaveLength(0);
    expect(flashesOf(bare)).toHaveLength(0);
    // RED CONTROL: with no word, and with the setting's start, the held body's hit is the white shape at on's strength (HIT_LOOK.onAlpha of the whole form: the lead's fx192 of Dec 13, 2026)
    for (const word of [undefined, settingWord('flashing')]) {
      const s = held(word), h = hitsOf(s);
      expect(h).toHaveLength(1);
      expect(flashesOf(s)).toEqual(h);
      expect([h[0]!.x, h[0]!.y, h[0]!.alpha, h[0]!.add]).toEqual([3, 4, HIT_LOOK.onAlpha, false]);
      expect(s.shapes).toEqual(bare.shapes);
    }
    // REDUCED: one shape, the body's own at the body's place, in the pulse's colour at the capped strength, laid over and not added
    const r = held(FLASHING_REDUCED), h = hitsOf(r);
    expect(h).toHaveLength(1);
    expect(flashesOf(r)).toEqual(h);
    expect([h[0]!.x, h[0]!.y, h[0]!.tint, h[0]!.alpha, h[0]!.add]).toEqual([3, 4, tint.rgb, tint.alpha, false]);
    expect(h[0]!.alpha).toBeGreaterThan(0);
    // capped at half of on's: the lead's ruling of Dec 4, 2026, 6:12 AM MT (BUILD-47), as the case 'reduced: a capped pulse' of this file has it
    expect(h[0]!.alpha).toBeLessThanOrEqual(hitsOf(held(undefined))[0]!.alpha / 2);
    // the same shape of the same key as under on, and the same tint as a free body's (held or free, one capped pulse)
    expect(h[0]!.frame).toBe(hitsOf(held(undefined))[0]!.frame);
    const free = sink(40, { flashing: FLASHING_REDUCED });
    paint(item({ flags: FLAG.flash }), free.sink);
    expect([h[0]!.tint, h[0]!.alpha, h[0]!.add]).toEqual(hitsOf(free).map((p) => [p.tint, p.alpha, p.add])[0]);
    // the ice is the same ice, and it lies over the tint as over the white: every shape of it after the last picture
    expect(r.shapes).toEqual(bare.shapes);
    expect(r.order.findIndex((o) => o.startsWith('shape '))).toBe(r.pics.length);
    // the tint's own time from the hit's tick, on a held body too: gone after it though the scene's flag still stands
    expect(tint.ticks).toBeGreaterThan(0);
    const at = (now: number, word: string | undefined): Pic[] => hitsOf(held(word, FLAG.stunned | FLAG.flash, { hitAt: 100 }, now));
    expect(at(100, FLASHING_REDUCED)).toHaveLength(1);
    expect(at(100 + tint.ticks - 0.5, FLASHING_REDUCED)).toHaveLength(1);
    expect(at(100 + tint.ticks, FLASHING_REDUCED)).toHaveLength(0);
    expect(at(100 + tint.ticks, undefined)).toHaveLength(1);
    // OFF: no hit on the held body, and the ice stands
    const off = held(FLASHING_OFF);
    expect(hitsOf(off)).toHaveLength(0);
    expect(flashesOf(off)).toHaveLength(0);
    expect(off.shapes).toEqual(bare.shapes);
    // A HELD ELITE: the hit under the ice's veil is the capped tint under reduced and none under off; the rim and the veil stand
    const elite = regularPainter(regularBody(ELITE.id, ELITE.part, true), every);
    const rim = eliteRim();
    const eliteOf = (word: string | undefined): Pic[] => {
      const s = sink(40, word === undefined ? {} : { flashing: word });
      elite(item({ form: 'elite', flags: FLAG.stunned | FLAG.flash }), s.sink);
      expect(s.pics.filter((p) => p.tint === ice.rgb)).toHaveLength(1);
      expect(s.pics.filter((p) => p.tint === rim.goldRgb).length).toBeGreaterThan(0);
      return hitsOf(s);
    };
    expect(eliteOf(undefined).map((p) => p.alpha)).toEqual([HIT_LOOK.onAlpha]);
    expect(eliteOf(FLASHING_REDUCED).map((p) => [p.x, p.y, p.alpha, p.add])).toEqual([[3, 4, tint.alpha, false]]);
    expect(eliteOf(FLASHING_OFF)).toHaveLength(0);
    // the held elite wears flash pictures of its own (the rim's, the veil's): the hit adds its one shape to them under on and under reduced, and none under off
    const eliteFlashes = (word: string | undefined, flags: number): number => {
      const s = sink(40, word === undefined ? {} : { flashing: word });
      elite(item({ form: 'elite', flags }), s.sink);
      return s.pics.filter((p) => p.frame.includes('/flash-')).length;
    };
    const unhit = eliteFlashes(undefined, FLAG.stunned);
    expect(unhit).toBeGreaterThan(0);
    expect(eliteFlashes(undefined, FLAG.stunned | FLAG.flash)).toBe(unhit + 1);
    expect(eliteFlashes(FLASHING_REDUCED, FLAG.stunned | FLAG.flash)).toBe(unhit + 1);
    expect(eliteFlashes(FLASHING_OFF, FLAG.stunned | FLAG.flash)).toBe(unhit);
  });
});
