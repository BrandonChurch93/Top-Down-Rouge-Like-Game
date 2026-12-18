// THE RIME GLAIVE IN FLIGHT (game-plan/GAME-PLAN-catalogue.md, Rime Glaive; game-plan/BALANCE-weapons.md l.527:
// the glaive flies out, turns and comes back to the hand, "once per leg"). THE LEAD'S RULING of Dec 6, 2026,
// 4:30 AM MT on the sheet of 4:25 AM MT: "RIME GLAIVE: B, the short haft (169 px of the haft out, the head
// untouched). ... Built red first. The trace twice as wide over a 1 px dark edge: yes ... The chips on the way
// back stay as drawn. The icon on a card stays the whole cut; only the body in flight is B."; HIS RULING of
// 5:22 AM MT on the trace as built: "MY 4:30 RULING CHANGED: twice as wide over a dark edge was wrong ... T52,
// by code, no frame, no megabyte: each stroke a sliver pointed at both ends (widest at its middle, no square
// end), a pale core in the blade's own deep blue, fading toward the tail; NO black edge. If the pale floor of
// land 5 eats it, the deep blue grows, not a box."; and of 4:30 AM MT: "the
// glaive's broad arc of ice in the plan's draft picture against your thin trace ... the trace as ruled stands
// for the blockout. Write the row; do not build the arc."
// What the painter lays for the rules' circle `glaive<n>` with `flight` (src/sim/weapons/rime_glaive.ts): the
// shot's own shadow, then the glaive turning; and WHERE THE SCENE TELLS ITS WAY (the contract's line (B) of
// T52, src/contracts/world.ts l.368 to 372 on agent/contract-t52: on a flown circle `size2` is the length of its
// last step in L and `angle` that step's way; `size2` 0: not told) the trace behind it on the way out
// and the chips it sheds on the way back. The item's second place is the knight's shown place (R48).
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import deep from '../../../assets-src/fx-glaive/pieces/deep.json';
import flight from '../../../assets-src/fx-glaive/pieces/flight.json';
import glaivePart from '../../../assets-src/fx-glaive/part.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers, weapons } from '../../../src/data/index';
import { edgeAndShadow } from '../../../src/world/bodies/plan';
import { GLAIVE, GLAIVE_CUT, GLAIVE_FRAME, GLAIVE_LOOK, GLAIVE_PART, GLAIVE_PART_SETTING, glaiveStepL } from '../../../src/world/effects/glaive';
import { saddleOfTheRig } from '../../../src/world/effects/hatchets';
import { weaponLines } from '../../../src/world/effects/index';
import type { FrameBook } from '../../../src/world/effects/steel';
import { DIM_IN_MARK } from '../../../src/world/effects/weapons';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
type Shape = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
type Laid = { pics: Pic[]; shapes: Shape[]; order: string[] };
/** One device pixel in L, as a window of the sharpest kind at the closer view would say it. */
const PIXEL_L = 1 / 160;
function sink(now: number, pixelL: number | null = PIXEL_L): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { pics: [], shapes: [], order: [] };
  return {
    laid,
    sink: {
      now,
      ...(pixelL === null ? {} : { pixelL }),
      add: (shape, x, y, sx, sy, rot, colour, alpha) => { laid.shapes.push({ shape, x, y, sx, sy, rot, colour, alpha }); laid.order.push(shape); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); laid.order.push(frame); },
    },
  };
}
// The glaive's frame as the pack's own script makes it of the part (pipeline/art/pack.mjs), not as this file thinks it is.
const FRAMES = (() => {
  const read = readPart(join(ROOT, 'assets-src', GLAIVE_PART)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  const frames = (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number; img: { width: number; height: number } }[] }).frames;
  return new Map(frames.map((f) => [f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay, wPx: f.img.width, hPx: f.img.height }]));
})();
const book: FrameBook = (name) => { const f = FRAMES.get(name); return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };
const F = FRAMES.get(GLAIVE_FRAME);
const R = settingNumber(GLAIVE_PART_SETTING);
const HZ = settingNumber('sim_step_hz');
const STEP = glaiveStepL();
const FLIGHT = settingNumber('shot_flight_height_L');
const BORN = 400;
const KNIGHT = { x: 5, y: 6 };
/** The rules' circle of a glaive `far` L from the knight on the line `line` from him; `told`: the way the scene tells, with the length of the last step as it tells it (absent: it tells none, as on the main of T51). */
const item = (far: number, lineOf = 0, told?: number, over: Partial<WorldItem> = {}): WorldItem => ({
  kind: 'shape', id: 3, x: KNIGHT.x + Math.cos(lineOf) * far, y: KNIGHT.y + Math.sin(lineOf) * far, x2: KNIGHT.x, y2: KNIGHT.y,
  size: R, size2: told === undefined ? 0 : STEP, angle: told ?? 0, arc: 0, facing: 1, look: GLAIVE_LOOK, form: 'base', t: 1, value: 0, shape: 'circle', stateSince: BORN, until: BORN, state: 'live', ...over,
} as WorldItem);
const line = (b: FrameBook = book) => {
  const l = weaponLines(b).find((x) => x.look === GLAIVE_LOOK);
  if (!l) throw new Error('no line for the Rime Glaive');
  return l;
};
const lay = (it: WorldItem, age = 30, b: FrameBook = book, pixelL: number | null = PIXEL_L): Laid => { const s = sink(BORN + age, pixelL); line(b).painter(it, s.sink); return s.laid; };
const body = (l: Laid): Pic => { if (l.pics.length !== 1) throw new Error(`${l.pics.length} pictures laid`); return l.pics[0]!; };
const of = (l: Laid, shape: string): Shape[] => l.shapes.filter((s) => s.shape === shape);
const shadowOf = (l: Laid): number => 1 - of(l, 'disc').reduce((t, d) => t * (1 - d.alpha), 1);
const TURN = Math.PI * 2;
const near = (a: number, b: number, eps = 1e-9): boolean => Math.abs(a - b) <= eps;
const FAR = GLAIVE.easeL + 1;
const rgb = (c: number[]): number => (c[0]! << 16) | (c[1]! << 8) | c[2]!;

describe('the Rime Glaive in the weapons\' register', () => {
  it('has one line, named by the weapon\'s id of the data; the plan does not list it among the effects held down inside a danger mark (BALANCE-weapons.md l.1208)', () => {
    expect(Object.keys(weapons)).toContain(GLAIVE_LOOK);
    expect(weaponLines(book).filter((l) => l.look === GLAIVE_LOOK).length).toBe(1);
    expect(DIM_IN_MARK).not.toContain(GLAIVE_LOOK);
  });

  it('the part is cut for the glaive\'s hit radius of the data, and the pack makes its one frame, for the common pack', () => {
    expect(glaivePart.size.setting).toBe(GLAIVE_PART_SETTING);
    expect(glaivePart.pack).toBe('common');
    expect(glaivePart.frames.map((f) => `${GLAIVE_PART}/${f.name}`)).toEqual([GLAIVE_FRAME]);
    expect(F).toBeDefined();
    expect(glaivePart.size.px).toBe(flight.partRadiusPx);
    expect(glaivePart.frames[0]!.anchor).toEqual(flight.middlePx);
  });

  it('THE LEAD\'S RULE of the haft: the body in flight is the card\'s cut with a piece of its haft out, by script; no pixel over the cut moved; its paint stands within the hit circle less the rim', () => {
    expect(flight.headPxMoved).toBe(0);
    expect(flight.headPxOfPaint).toBeGreaterThan(0);
    expect(flight.takenOutOfTheHaftPx).toBeGreaterThan(0);
    expect(flight.takenOutOfTheHaftPx).toBeLessThan(flight.lengthOfTheWholePx);
    expect(flight.from).toBe('pieces/glaive.png');
    expect(flight.made).toContain('no take');
    expect(flight.farthestSolidPaintPx).toBeLessThanOrEqual(flight.partRadiusPx * (1 - flight.rim) + 0.01);
  });

  it('the painter\'s facts of the picture are the cut\'s own: its own turn, where its tip stands from the point it turns about in hit radii, and the blade\'s two colours', () => {
    expect(near(GLAIVE_CUT.ownRad, flight.ownRad, 1e-6)).toBe(true);
    expect(near(GLAIVE_CUT.tip[0], (flight.tipPx[0]! - flight.middlePx[0]!) / flight.partRadiusPx, 1e-4)).toBe(true);
    expect(near(GLAIVE_CUT.tip[1], (flight.tipPx[1]! - flight.middlePx[1]!) / flight.partRadiusPx, 1e-4)).toBe(true);
    expect(GLAIVE_CUT.pale).toBe(rgb(flight.icePaleRgb));
    expect(GLAIVE_CUT.cyan).toBe(rgb(flight.iceCyanRgb));
  });

  it('a shape the rules do not lay for it lays nothing, nor a circle without a radius, nor a glaive whose picture the pack does not hold (no shadow without its glaive)', () => {
    for (const shape of ['ring', 'sector', 'capsule', 'box']) expect(lay(item(FAR, 0, undefined, { shape } as Partial<WorldItem>)).order).toEqual([]);
    expect(lay(item(FAR, 0, undefined, { size: 0 })).order).toEqual([]);
    expect(lay(item(FAR), 30, () => null).order).toEqual([]);
  });

  it('the step it reckons a past place by is the data\'s: the glaive\'s speed of the first rank over the rules\' ticks in a second', () => {
    expect(near(glaiveStepL(), settingNumbers('w_glaive_speed_L_s')[0]! / HZ)).toBe(true);
  });
});

describe('the glaive on its lane', () => {
  it('is one picture, paint and not light, untinted and whole, turned about the frame\'s own anchor, laid over its shadow, over its ground point, lifted by the pick\'s share of the height a shot flies at', () => {
    const it0 = item(FAR);
    const l = lay(it0);
    const p = body(l);
    expect(l.order[l.order.length - 1]).toBe(GLAIVE_FRAME);
    expect(p.frame).toBe(GLAIVE_FRAME);
    expect(p.add).toBe(false);
    expect(p.tint).toBe(0xffffff);
    expect(p.alpha).toBe(1);
    expect(p.ax).toBe(F!.ax);
    expect(p.ay).toBe(F!.ay);
    expect(near(p.x, it0.x)).toBe(true);
    expect(near(p.y, it0.y - FLIGHT * GLAIVE.low)).toBe(true);
  });

  it('is drawn so that the px the part is cut for are the hit radius: its paint stands within the hit circle, and Area scales it as it scales the hit', () => {
    for (const mult of [1, 1.3, settingNumber('area_mult_cap')]) {
      const p = body(lay(item(FAR, 0, undefined, { size: R * mult })));
      expect(near(p.sx, F!.wL * mult)).toBe(true);
      expect(near(p.sy, F!.hL * mult)).toBe(true);
      const paintR = (flight.farthestSolidPaintPx / flight.size[0]!) * p.sx;
      expect(paintR).toBeLessThanOrEqual(R * mult);
      expect(paintR).toBeGreaterThan(R * mult * 0.9);
    }
  });

  // THE LEAD'S BOUND of Dec 6, 2026, 2:37 AM MT: "a picture is never drawn larger than its file".
  const CLOSEST = Math.min(...settingNumbers('field_zoom_start_choices'));
  const PX_AT_CLOSEST = sharpest().pxPerL / CLOSEST;

  it('is never drawn larger than the piece it is cut to: at the closest start view, with Area at its cap, in the sharpest window', () => {
    const p = body(lay(item(FAR, 0, undefined, { size: R * settingNumber('area_mult_cap') })));
    expect(p.sx * PX_AT_CLOSEST).toBeLessThanOrEqual(flight.size[0]!);
    expect(p.sy * PX_AT_CLOSEST).toBeLessThanOrEqual(flight.size[1]!);
  });

  // THE WORD OF THE CLOSER CUT (`"closer": "field_zoom_start"` in this part's manifest) and the lead's ruling of
  // Dec 6, 2026, 5:29 AM MT: see the same two tests of the hatchet (hatchets.test.ts).
  const PX_AT_START = sharpest().pxPerL / settingNumber('field_zoom_start');
  // The pack's frame is whole pixels: the packer rounds the cut to the nearest (pipeline/art/pack.mjs, `Math.round(c.img.width * k)`),
  // so a frame may be drawn up to half a pixel larger than its file by that rounding alone, and by no more.
  const ROUNDED = 0.5;

  it('is never drawn larger than the frame the pack makes of it, at the game\'s own start of the view (field_zoom_start) in the sharpest window, with the Area a knight starts with', () => {
    const p = body(lay(item(FAR)));
    expect(p.sx * PX_AT_START).toBeLessThanOrEqual(F!.wPx + ROUNDED);
    expect(p.sy * PX_AT_START).toBeLessThanOrEqual(F!.hPx + ROUNDED);
    expect(CLOSEST).toBeLessThanOrEqual(settingNumber('field_zoom_start'));
  });

  it.fails('EXPECTED FAIL until Brandon picks a start under field_zoom_start: is never drawn larger than the frame the pack makes of it at the least of field_zoom_start_choices in the sharpest window, with the Area a knight starts with', () => {
    const p = body(lay(item(FAR)));
    expect(p.sx * PX_AT_CLOSEST).toBeLessThanOrEqual(F!.wPx + ROUNDED);
    expect(p.sy * PX_AT_CLOSEST).toBeLessThanOrEqual(F!.hPx + ROUNDED);
  });

  it('turns with the clock by the rules\' ticks from the tick it was thrown, the pick\'s turns a second, and by nothing else; it is not mirrored on the knight\'s left (the scene hands no way of the throw, and a mirror by the side of him it is on would flip in mid flight as he rides past it)', () => {
    const at = (age: number, lineOf = 0) => body(lay(item(FAR, lineOf), age));
    const step = (TURN * GLAIVE.turnsASecond) / HZ;
    const turned = (n: number): number => (((at(30 + n).rot - at(30).rot - step * n) % TURN) + TURN) % TURN;
    for (const n of [0, 1, 7, 40, 61]) expect(Math.min(turned(n), TURN - turned(n))).toBeLessThan(1e-9);
    expect(GLAIVE.turnsASecond).toBe(3);
    expect(lay(item(FAR), 33)).toEqual(lay(item(FAR), 33));
    for (const lineOf of [0, 1, Math.PI, -2]) {
      expect(at(30, lineOf).sy).toBeGreaterThan(0);
      expect(at(30, lineOf).sx).toBeGreaterThan(0);
      expect(at(30, lineOf).rot).toBe(at(30, 0).rot);
    }
  });

  it('its shadow is the plan\'s shadow of a shot, laid first, on the ground point: as wide as the hit and the plan\'s share as tall, the contact shadow\'s colour, soft by the plan\'s feather (BALANCE-feel.md l.200)', () => {
    for (const mult of [1, settingNumber('area_mult_cap')]) {
      const r = R * mult;
      const it0 = item(FAR, 0.4, undefined, { size: r });
      const l = lay(it0);
      const discs = of(l, 'disc');
      expect(discs.length).toBeGreaterThan(0);
      expect(l.order.slice(0, discs.length).every((o) => o === 'disc')).toBe(true);
      const w = r * settingNumber('shot_shadow_w_share'), h = r * settingNumber('shot_shadow_h_share'), soft = settingNumber('shot_shadow_feather_L');
      for (const d of discs) {
        expect(d.x).toBe(it0.x);
        expect(d.y).toBe(it0.y);
        expect(d.colour).toBe(edgeAndShadow().shadowRgb);
        expect(Math.abs(d.sx - w)).toBeLessThanOrEqual(soft / 2 + 1e-9);
        expect(Math.abs(d.sy - h)).toBeLessThanOrEqual(soft / 2 + 1e-9);
      }
      expect(near(shadowOf(l), settingNumber('shot_shadow_alpha'), 1e-9)).toBe(true);
    }
  });
});

describe('thrown from the saddle and caught at it (the sheet\'s B, ruled)', () => {
  it('at the knight the glaive stands at his seat of the rig, with no shadow; it comes down to its lane over the pick\'s length from him, evenly, its shadow growing with it, and rises to the seat the same way as it comes home', () => {
    const [sx, sy] = saddleOfTheRig();
    const at0 = lay(item(0));
    expect(near(body(at0).x, KNIGHT.x + sx)).toBe(true);
    expect(near(body(at0).y, KNIGHT.y + sy)).toBe(true);
    expect(shadowOf(at0)).toBe(0);
    let lastUp = Infinity, lastShadow = -1;
    for (let i = 0; i <= 24; i++) {
      const far = (GLAIVE.easeL * i) / 20;
      const it0 = item(far, 0.3);
      const l = lay(it0);
      const up = it0.y - body(l).y;
      expect(up).toBeLessThanOrEqual(lastUp + 1e-12);
      expect(up).toBeGreaterThanOrEqual(FLIGHT * GLAIVE.low - 1e-12);
      lastUp = up;
      expect(shadowOf(l)).toBeGreaterThanOrEqual(lastShadow - 1e-12);
      lastShadow = shadowOf(l);
    }
    expect(near(lastUp, FLIGHT * GLAIVE.low)).toBe(true);
    expect(near(lastShadow, settingNumber('shot_shadow_alpha'), 1e-9)).toBe(true);
    // on the knight's left the seat lies on the other side of his middle
    expect(near(body(lay(item(1e-6, Math.PI))).x, KNIGHT.x - sx, 1e-5)).toBe(true);
    expect(GLAIVE.easeL).toBe(1);
  });
});

describe('where the scene tells no way (the main of T51): the glaive and its shadow alone', () => {
  it('lays no trace and no chip', () => {
    const l = lay(item(FAR));
    expect(new Set(l.order)).toEqual(new Set(['disc', GLAIVE_FRAME]));
  });
});

describe('the trace on the way out (the lead, 5:22 AM MT: "each stroke a sliver pointed at both ends (widest at its middle, no square end), a pale core in the blade\'s own deep blue, fading toward the tail; NO black edge")', () => {
  // far enough out that every stroke still seen was drawn on the lane (past the pick's length from the knight), and within the first rank's throw
  const AGE = 27;
  const out = (age = AGE, pixelL: number | null = PIXEL_L, lineOf = 0): Laid => lay(item(STEP * age, lineOf, lineOf), age, book, pixelL);
  /** A sliver as it is laid: two triangles base to base, the one pointing the way the glaive flies and the one pointing back. */
  type Sliver = { fore: Shape; back: Shape; mx: number; my: number; long: number; wide: number; colour: number; alpha: number };
  const slivers = (l: Laid, colour?: number): Sliver[] => {
    const tris = of(l, 'tri');
    if (tris.length % 2) throw new Error(`${tris.length} triangles laid: a sliver is two`);
    const list: Sliver[] = [];
    for (let i = 0; i < tris.length; i += 2) {
      const fore = tris[i]!, back = tris[i + 1]!;
      // the unit triangle points to +x from a base on x = -0.5 (the scene's shape): its base lies half its length behind its place
      const bx = (t: Shape): number => t.x - (Math.cos(t.rot) * t.sx) / 2, by = (t: Shape): number => t.y - (Math.sin(t.rot) * t.sx) / 2;
      expect(near(bx(fore), bx(back))).toBe(true);
      expect(near(by(fore), by(back))).toBe(true);
      list.push({ fore, back, mx: bx(fore), my: by(fore), long: fore.sx + back.sx, wide: fore.sy, colour: fore.colour, alpha: fore.alpha });
    }
    return colour === undefined ? list : list.filter((v) => v.colour === colour);
  };

  it('is slivers where the glaive\'s middle passed, under the glaive: each two triangles base to base (pointed at both ends, widest at its middle), the blade\'s deep blue and inside it the blade\'s pale; no box and no dark edge', () => {
    const l = out();
    expect(of(l, 'box').length).toBe(0);
    const all = slivers(l);
    expect(all.length).toBeGreaterThan(0);
    expect(all.length % 2).toBe(0);
    expect(l.order.indexOf(GLAIVE_FRAME)).toBeGreaterThan(l.order.lastIndexOf('tri'));
    expect(l.shapes.some((v) => v.shape !== 'disc' && v.colour === edgeAndShadow().darkRgb)).toBe(false);
    expect('edgePx' in GLAIVE).toBe(false);
    for (let i = 0; i < all.length; i += 2) {
      const deep = all[i]!, pale = all[i + 1]!;
      expect(deep.colour).toBe(GLAIVE_CUT.deep);
      expect(pale.colour).toBe(GLAIVE_CUT.pale);
      // no sliver wider than the pick, none thinner than the pick's share of it at the tail
      expect(deep.wide).toBeLessThanOrEqual(GLAIVE.traceL + 1e-9);
      expect(deep.wide).toBeGreaterThan(GLAIVE.traceL * GLAIVE.traceTail - 1e-9);
      // the heart is the same sliver, smaller by the pick's share both ways, about the same middle: the deep blue stands all round it
      expect(GLAIVE.traceCore).toBeGreaterThan(0);
      expect(GLAIVE.traceCore).toBeLessThan(1);
      expect(near(pale.wide, deep.wide * GLAIVE.traceCore)).toBe(true);
      expect(near(pale.long, deep.long * GLAIVE.traceCore)).toBe(true);
      expect(near(pale.mx, deep.mx)).toBe(true);
      expect(near(pale.my, deep.my)).toBe(true);
      for (const v of [deep, pale]) {
        // pointed at both ends and widest at its middle: the two triangles are as long and as wide as each other and point apart
        expect(near(v.fore.sx, v.back.sx)).toBe(true);
        expect(near(v.fore.sy, v.back.sy)).toBe(true);
        expect(near(v.fore.rot, 0)).toBe(true);
        expect(near(v.back.rot, Math.PI)).toBe(true);
        expect(v.fore.colour).toBe(v.back.colour);
        expect(v.fore.alpha).toBe(v.back.alpha);
        // a sliver, not a lozenge: longer than it is wide
        expect(v.long).toBeGreaterThan(v.wide * 2);
        expect(v.alpha).toBeGreaterThan(0);
        expect(v.alpha).toBeLessThanOrEqual(1);
        // behind the glaive, on the line it flew, at the height it flew at
        expect(v.mx + v.long / 2).toBeLessThanOrEqual(KNIGHT.x + STEP * AGE + 1e-9);
        expect(v.mx - v.long / 2).toBeGreaterThanOrEqual(KNIGHT.x - 1e-9);
        expect(near(v.my, KNIGHT.y - FLIGHT * GLAIVE.low)).toBe(true);
      }
    }
  });

  it('the deep blue is the blade\'s own, read from the picture in flight by script (fx-glaive/deep.py), and darker than its cyan', () => {
    expect(deep.fromSha256).toBe(flight.sha256);
    expect(deep.from).toBe(flight.file);
    expect(deep.made).toContain('no take');
    expect(GLAIVE_CUT.deep).toBe(rgb(deep.iceDeepRgb));
    const sum = (c: number[]): number => c[0]! + c[1]! + c[2]!;
    expect(sum(deep.iceDeepRgb)).toBeLessThan(sum(flight.iceCyanRgb));
    expect(deep.iceDeepRgb[2]!).toBeGreaterThan(deep.iceDeepRgb[0]!);
  });

  it('is the same with a px told and with none: nothing of it is a device pixel wide', () => {
    const strip = (l: Laid): Shape[] => of(l, 'tri');
    expect(strip(out(AGE, null))).toEqual(strip(out(AGE, PIXEL_L)));
    expect(strip(out(AGE, null)).length).toBeGreaterThan(0);
  });

  it('fades toward the tail: of two slivers the one nearer the knight is the fainter', () => {
    const deepOnes = slivers(out(), GLAIVE_CUT.deep).sort((p, q) => p.mx - q.mx);
    expect(deepOnes.length).toBeGreaterThan(2);
    for (let i = 1; i < deepOnes.length; i++) expect(deepOnes[i]!.alpha).toBeGreaterThan(deepOnes[i - 1]!.alpha);
  });

  it('reads the way as the scene tells it: the last step\'s length in `size2`, any length over none (the contract\'s line (B); the scene\'s T52 rev, model.ts: "it.size2 = Math.hypot(seen.dx, seen.dy)")', () => {
    const gaps = (size2: number): number[] => {
      const xs = slivers(lay(item(STEP * AGE, 0, 0, { size2 }), AGE, book, PIXEL_L), GLAIVE_CUT.deep).map((v) => v.mx).sort((p, q) => p - q);
      return xs.slice(1, -1).map((x, i) => x - xs[i]!);
    };
    // the step of the data (no Fletching): the slivers the pick's ticks of that step apart
    expect(gaps(STEP).length).toBeGreaterThan(1);
    for (const g of gaps(STEP)) expect(near(g, STEP * GLAIVE.dashEvery, 1e-9)).toBe(true);
    // none told: no trace
    expect(slivers(lay(item(STEP * AGE, 0, 0, { size2: 0 }), AGE, book, PIXEL_L)).length).toBe(0);
    // Fletching speeds the flight (src/sim/weapons/rime_glaive.ts l.57, flightSpeedMult): the slivers lie where THAT glaive flew, its own steps apart
    const fast = STEP * 1.5;
    const quick = slivers(lay(item(fast * AGE, 0, 0, { size2: fast }), AGE, book, PIXEL_L), GLAIVE_CUT.deep).map((v) => v.mx).sort((p, q) => p - q);
    expect(quick.length).toBeGreaterThan(2);
    for (let i = 1; i < quick.length - 1; i++) expect(near(quick[i]! - quick[i - 1]!, fast * GLAIVE.dashEvery, 1e-9)).toBe(true);
    // a tick whose step is a part (the tick the glaive turns in, rime_glaive.ts l.88: "one stretch, or two when the glaive turns back inside it"):
    // the trace does not leap toward the glaive for that tick: no step shorter than the data's is believed
    for (const g of gaps(STEP * 0.4)) expect(near(g, STEP * GLAIVE.dashEvery, 1e-9)).toBe(true);
    expect(gaps(STEP * 0.4).length).toBe(gaps(STEP).length);
  });

  it('a wake that dies, not equal beads (the lead, 5:47 AM MT: "each sliver is shorter and thinner the older it is (the newest whole, the oldest at half its length and half its breadth, even steps between)")', () => {
    expect(GLAIVE.traceTail).toBe(1 / 2);
    /** The share of its size a sliver has `old` ticks after it was drawn whole: whole then, the pick's share at the tick it is gone, evenly between. */
    const share = (old: number): number => 1 - (1 - GLAIVE.traceTail) * (old / GLAIVE.traceTicks);
    const check = (age: number): Sliver[] => {
      const l = out(age);
      const seen: Sliver[] = [];
      for (let n = 0; n * GLAIVE.dashEvery < age; n++) {
        const a0 = n * GLAIVE.dashEvery, a1 = Math.min(a0 + GLAIVE.dashOn, age), old = age - a1;
        if (old >= GLAIVE.traceTicks) continue;
        const mx = KNIGHT.x + (STEP * (a0 + a1)) / 2;
        for (const [colour, core] of [[GLAIVE_CUT.deep, 1], [GLAIVE_CUT.pale, GLAIVE.traceCore]] as const) {
          const got = slivers(l, colour).filter((v) => near(v.mx, mx, 1e-9));
          expect(got.length).toBe(1);
          // about the middle it was drawn at: the shorter sliver has not moved
          expect(near(got[0]!.wide, GLAIVE.traceL * core * share(old), 1e-9)).toBe(true);
          expect(near(got[0]!.long, STEP * (a1 - a0) * core * share(old), 1e-9)).toBe(true);
          if (colour === GLAIVE_CUT.deep) seen.push(got[0]!);
        }
      }
      return seen;
    };
    const row = check(AGE);
    expect(row.length).toBeGreaterThan(3);
    // the newest, still being drawn at the glaive, is whole in breadth
    expect(near(row[row.length - 1]!.wide, GLAIVE.traceL, 1e-9)).toBe(true);
    // even steps between: of the slivers drawn whole, each is thinner than the next newer by the same breadth and shorter by the same length
    const whole = row.slice(0, -1);
    for (let i = 2; i < whole.length; i++) {
      expect(near(whole[i]!.wide - whole[i - 1]!.wide, whole[1]!.wide - whole[0]!.wide, 1e-9)).toBe(true);
      expect(near(whole[i]!.long - whole[i - 1]!.long, whole[1]!.long - whole[0]!.long, 1e-9)).toBe(true);
    }
    expect(whole[1]!.wide).toBeGreaterThan(whole[0]!.wide);
    expect(whole[1]!.long).toBeGreaterThan(whole[0]!.long);
    // tick by tick, no step: a sliver is a little smaller every tick, never a rank at once
    // (the ticks at which every sliver still seen was drawn on the lane, as at AGE)
    for (const age of [AGE - 1, AGE + 1, AGE + 2, AGE + 3]) check(age);
    // at the tick before it is gone the oldest is at the pick's share, to within one tick's part
    const last = share(GLAIVE.traceTicks - 1);
    expect(last).toBeGreaterThan(GLAIVE.traceTail);
    expect(last - GLAIVE.traceTail).toBeLessThan(1 / GLAIVE.traceTicks);
  });

  it('a sliver stays where it was drawn and thins to nothing in the pick\'s ticks; slivers are the pick\'s ticks apart and do not touch', () => {
    const deepAt = (age: number): Sliver[] => slivers(out(age), GLAIVE_CUT.deep);
    const a = deepAt(AGE), b = deepAt(AGE + 1);
    // the oldest sliver still seen at both ticks: the same place, thinner
    const first = (list: Sliver[]): Sliver => list.reduce((p, q) => (q.mx < p.mx ? q : p));
    const fa = first(a), fb = first(b.filter((v) => v.mx >= first(a).mx - 1e-9));
    expect(near(fa.mx, fb.mx, 1e-9)).toBe(true);
    expect(fb.alpha).toBeLessThan(fa.alpha);
    expect(near(fa.alpha - fb.alpha, 1 / GLAIVE.traceTicks, 1e-9)).toBe(true);
    const xs = a.map((v) => v.mx).sort((p, q) => p - q);
    for (let i = 1; i < xs.length - 1; i++) expect(near(xs[i]! - xs[i - 1]!, STEP * GLAIVE.dashEvery, 1e-9)).toBe(true);
    expect(GLAIVE.dashOn).toBeLessThan(GLAIVE.dashEvery);
    // no sliver older than the pick's ticks
    expect(a.length).toBeLessThanOrEqual(Math.ceil(GLAIVE.traceTicks / GLAIVE.dashEvery) + 1);
  });

  it('near the knight a sliver climbs with the glaive from the saddle to its lane: the slivers are where its middle was drawn, not where its ground point was', () => {
    const age = 5;
    const deepOnes = slivers(out(age), GLAIVE_CUT.deep);
    expect(deepOnes.length).toBeGreaterThan(0);
    expect(STEP * age).toBeLessThan(GLAIVE.easeL);
    for (const v of deepOnes) {
      expect(v.my).toBeLessThan(KNIGHT.y - FLIGHT * GLAIVE.low);
      expect(v.my).toBeGreaterThanOrEqual(KNIGHT.y + saddleOfTheRig()[1] - 1e-9);
    }
    expect(AGE * STEP).toBeLessThanOrEqual(Math.min(...settingNumbers('w_glaive_throw_L')));
  });

  it('turns with the way: the slivers of a glaive flying down the screen lie down the screen', () => {
    const tris = of(out(AGE, PIXEL_L, Math.PI / 2), 'tri');
    expect(tris.length).toBeGreaterThan(0);
    for (let i = 0; i < tris.length; i += 2) {
      expect(near(tris[i]!.rot, Math.PI / 2, 1e-9)).toBe(true);
      expect(near(tris[i + 1]!.rot, Math.PI / 2 + Math.PI, 1e-9)).toBe(true);
      expect(near(tris[i]!.x, KNIGHT.x, 1e-9)).toBe(true);
    }
  });

  it('a knight who has run after his glaive stands nearer it than its ticks of flight carry it: no sliver is laid from behind him, and the slivers begun ahead of him stay', () => {
    // PICK (the effects painter, by the lead's rule 24; no line of the plan or the kit names it): the glaive is half the trace's ticks of flight from the
    // knight, at the age of the other cases, so the older strokes still seen began behind where he now stands. Undo: any share of GLAIVE.traceTicks
    // under the whole serves, so long as no stroke begins on the knight himself.
    const ahead = GLAIVE.traceTicks / 2;
    const whole = slivers(out(), GLAIVE_CUT.deep);
    // of the slivers of a glaive that flew its whole age from him: those begun no farther back than a knight `ahead` ticks of flight behind the glaive
    const kept = whole.filter((v) => v.mx - (STEP * GLAIVE.dashOn) / 2 >= KNIGHT.x + STEP * (AGE - ahead) - 1e-9);
    expect(kept.length).toBeGreaterThan(0);
    expect(kept.length).toBeLessThan(whole.length);
    expect(slivers(lay(item(STEP * ahead, 0, 0), AGE), GLAIVE_CUT.deep).length).toBe(kept.length);
  });
});

describe('the chips on the way back (the lead: "The chips on the way back stay as drawn")', () => {
  // a glaive `far` from the knight on his right, flying home: its way is to the left
  const back = (far: number, age: number): Laid => lay(item(far, 0, Math.PI), age);

  it('lays no trace; it sheds a chip of the blade\'s ice on every pick\'s tick: two small triangles, the blade\'s cyan and its pale heart, under the glaive', () => {
    const l = back(2.5, 60);
    expect(of(l, 'box').length).toBe(0);
    expect(of(l, 'tri').some((t) => t.colour === GLAIVE_CUT.deep)).toBe(false);
    const tris = of(l, 'tri');
    expect(tris.length).toBeGreaterThan(0);
    expect(tris.length % 2).toBe(0);
    expect(tris.length / 2).toBeLessThanOrEqual(Math.ceil(GLAIVE.chipTicks / GLAIVE.chipEvery));
    expect(l.order.indexOf(GLAIVE_FRAME)).toBeGreaterThan(l.order.lastIndexOf('tri'));
    for (let i = 0; i < tris.length; i += 2) {
      const [cyan, pale] = [tris[i]!, tris[i + 1]!];
      expect(cyan.colour).toBe(GLAIVE_CUT.cyan);
      expect(pale.colour).toBe(GLAIVE_CUT.pale);
      expect(pale.sx).toBeLessThan(cyan.sx);
      expect(cyan.sx).toBeLessThanOrEqual(GLAIVE.chipL);
      expect(cyan.alpha).toBeGreaterThan(0);
      // shed behind the glaive: farther from the knight than it is now, or about its own round
      expect(cyan.x).toBeGreaterThan(KNIGHT.x + 2.5 - R * 1.5);
    }
  });

  it('a chip is the same chip at the next tick (no chance in it): it stays under where it was shed, drifts no farther than the pick, never rises, and never grows more solid', () => {
    expect(back(2.5, 60)).toEqual(back(2.5, 60));
    // the glaive a tick later is a step nearer the knight; a chip is known again by its size, which is its own
    const cyanOf = (l: Laid): Shape[] => of(l, 'tri').filter((s) => s.colour === GLAIVE_CUT.cyan);
    const a = cyanOf(back(2.5, 60)), b = cyanOf(back(2.5 - STEP, 61));
    let followed = 0;
    for (const ca of a) {
      const cb = b.find((s) => near(s.sx, ca.sx, 1e-12));
      if (!cb) continue;
      followed++;
      expect(Math.abs(cb.x - ca.x)).toBeLessThanOrEqual(GLAIVE.chipDrift[0]);
      expect(cb.y).toBeGreaterThanOrEqual(ca.y - 1e-12);
      expect(cb.alpha).toBeLessThanOrEqual(ca.alpha + 1e-12);
    }
    expect(followed).toBeGreaterThanOrEqual(a.length - 1);
    expect(followed).toBeGreaterThan(1);
    // and a chip comes to rest on the ground: no chip lies under the ground point of the glaive that shed it by more than the pick's drift
    for (const c of a) expect(c.y).toBeLessThanOrEqual(KNIGHT.y + GLAIVE.chipDrift[1] / 2 + 1e-9);
  });

  it('no chip is laid where the glaive cannot have been: farther from the knight than the longest throw of the data', () => {
    const longest = Math.max(...settingNumbers('w_glaive_throw_L'));
    const l = back(longest - STEP, 200);
    for (const t of of(l, 'tri')) expect(Math.hypot(t.x - KNIGHT.x, 0)).toBeLessThanOrEqual(longest + R * 2);
  });
});

describe('a glaive the rules have let go', () => {
  it('goes out evenly over the time the scene lists it on, its shadow with it, and is not drawn after', () => {
    const endAt = BORN + 90;
    for (const kept of [1, 6, 12]) {
      const gone = { endAt, keptUntil: endAt + kept };
      let last = 1;
      for (let j = 1; j <= kept; j++) {
        const s = sink(endAt + j);
        line().painter(item(FAR, 0, undefined, gone), s.sink);
        const a = body(s.laid).alpha;
        expect(near(a, 1 - j / (kept + 1))).toBe(true);
        expect(a).toBeLessThan(last);
        last = a;
        expect(near(shadowOf(s.laid), settingNumber('shot_shadow_alpha') * a, 1e-9)).toBe(true);
      }
      const s = sink(endAt + kept + 1);
      line().painter(item(FAR, 0, undefined, gone), s.sink);
      expect(s.laid.order).toEqual([]);
    }
  });
});
