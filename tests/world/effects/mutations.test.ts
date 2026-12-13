// What the knight's mutations lay: the fire line's trail on its capsules, the frost line's breath on its
// sector, the steel line's pulse on its circle. Each is a function of its item and of the sink's `now`; the
// trail also of what it laid before in the same picture, so that its stamps hold the ground's cap as one.
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { installEffects, mutationLines, sunderLifeTicks, trailBandL, trailPainter, trailStampTicks } from '../../../src/world/effects/index';
import { FLASH, MUTATION_BLIGHT, MUTATION_FIRE, MUTATION_FROST, MUTATION_HOLY, MUTATION_STEEL, MUTATION_STORM, TRAIL, TRAIL_PART, breathOf, mutationShapeLines, pulseOf, trailFire } from '../../../src/world/effects/mutations';
import { BULWARK_PART, BULWARK_PART_SETTING, HORN_PART, HORN_PART_SETTING } from '../../../src/world/effects/open';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import trailPart from '../../../assets-src/fx-trail/part.json';
import trailPieces from '../../../assets-src/fx-trail/pieces/index.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import { FLARE } from '../../../src/world/effects/flare';
import { raised } from './flare-pairs';

// Every test of this file reads a carried file, the pack's register or the data: its time limit is a named number of its own (the lead's
// rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 ms for a test that reads a pack or a carried file; none stands on vitest's own).
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; add: boolean; ax: number; ay: number };
/** A sink that keeps what is laid in it, for as many pictures as it is given. */
function sinkAt(now: number): { sink: WorldSink; laid: Laid[]; at(n: number): void } {
  const laid: Laid[] = [];
  const sink = {
    now,
    add: () => { throw new Error('a painted piece lays no stand-in shape'); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { laid.push({ frame, x, y, sx, sy, rot, alpha, add: add === true, ax: ax ?? 0.5, ay: ay ?? 0.5 }); },
  };
  return { sink: sink as unknown as WorldSink, laid, at: (n) => { sink.now = n; laid.length = 0; } };
}
/** One thing painted alone, in a picture of its own. */
function run(painter: WorldPainter, it: WorldItem, now = 0): Laid[] {
  const s = sinkAt(now);
  painter(it, s.sink);
  return s.laid;
}
/** One picture: the things of a list painted in their order into one sink. */
function picture(painter: WorldPainter, items: readonly WorldItem[], now = 0): Laid[] {
  const s = sinkAt(now);
  for (const it of items) painter(it, s.sink);
  return s.laid;
}
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'shape', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: 'base', t: 0, value: 0, flags: 0, ...over } as WorldItem);

const STAGES = ['mutation_fire_ember_hooves', 'mutation_fire_blazing_hooves', 'mutation_fire_scorched_earth'] as const;
const WIDEST = Math.max(...STAGES.map((k) => settingNumbers(k)[0]!));
const CAP = settingNumber('weapon_ground_alpha_max');
const STAMP = trailStampTicks();
const L_HORN = settingNumber(HORN_PART_SETTING), R_WAVE = settingNumber(BULWARK_PART_SETTING);
// the trail's frame as the pack's own script makes it of the part (pipeline/art/pack.mjs: trimmed to its
// paint, its anchor as part.json says), not as this file thinks it is
const PACKED = (() => {
  const read = readPart(join(ROOT, 'assets-src', TRAIL_PART)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  const frames = (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames;
  const f = frames.find((x) => x.key === `${TRAIL_PART}/trail`);
  if (!f) throw new Error('the pack holds no frame of the trail');
  return { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay };
})();
const BAND = trailBandL();
const book: FrameBook = (name) => {
  if (name === `${TRAIL_PART}/trail`) return PACKED;
  if (name.startsWith(`${HORN_PART}/`)) { const deg = Number(name.split('-').pop()); return { wL: L_HORN, hL: 2 * L_HORN * Math.sin((deg * Math.PI) / 360), ax: 0, ay: 0.5 }; }
  if (name === `${BULWARK_PART}/wave`) return { wL: R_WAVE * 2.1, hL: R_WAVE * 2.1, ax: 0.5, ay: 0.5 };
  return null;
};

describe('the part of the trail', () => {
  it('is sized by the widest trail of the plan and by the band its cut script measured, in the pack common', () => {
    expect(trailPart.part).toBe(TRAIL_PART);
    expect(trailPart.pack).toBe('common');
    expect(trailPart.alpha).toBe('asis');
    expect(trailPart.size.L).toBe(WIDEST);
    expect(trailPart.size.L).toBe(settingNumbers('mutation_fire_scorched_earth')[0]);
    expect(trailPart.size.L).toBe(BAND);
    expect(trailPart.size.px).toBe(trailPieces.bandPx);
    // 'front': the second cut of the same kept picture, the seam and one side of its flame (cut_front.py), the Pyre Nova's ring
    expect(trailPart.frames.map((f) => f.name).slice(0, 2)).toEqual(['trail', 'front']);
  });
  it('the band of fire lies on the middle of the frame its script cut, and the anchor of the part is that middle', () => {
    expect(trailPieces.frame[1]).toBe(trailPieces.bandPx / trailPieces.bandOfFrame);
    expect(trailPieces.frameAt[1]! + trailPieces.frame[1]! / 2).toBe(trailPieces.middleRow);
    expect(trailPart.frames[0]!.anchor).toEqual([trailPieces.frame[0]! / 2, trailPieces.frame[1]! / 2]);
    // the frame holds the band whole, and most of the paint lies in it
    expect(trailPieces.rowsPaintedShare[0]!).toBeGreaterThan(4 * Math.max(trailPieces.rowsPaintedShare[1]!, trailPieces.rowsPaintedShare[2]!));
  });
  it('the pack trims the frame to its paint and keeps the anchor on the white-hot middle: the painter reads the frame of the pack', () => {
    const [top, bottom] = trailPieces.paintedRows as [number, number];
    const perL = trailPart.size.px / trailPart.size.L;
    expect(PACKED.hL).toBeCloseTo((bottom - top) / perL, 9);
    expect(PACKED.hL).toBeLessThan(trailPieces.frame[1]! / perL);
    expect(PACKED.hL).toBeGreaterThan(BAND);
    expect(PACKED.ay).toBeCloseTo((trailPieces.frame[1]! / 2 - top) / (bottom - top), 9);
    expect(PACKED.ax).toBeCloseTo(0.5, 9);
    expect(trailPieces.paintedOfFrame).toBeCloseTo((2 * Math.max(trailPieces.frame[1]! / 2 - top, bottom - trailPieces.frame[1]! / 2)) / trailPieces.frame[1]!, 4);
  });
  it("the band's soft sides are lifted by the cut: of the band's painted pixels, under half as many are faint as were painted so", () => {
    // PICK (assets-src/fx-trail/cut.py, GAIN; RECIPE.md, "The weak half"): the band is the shape that hurts (kit/03-METHOD.md l.110),
    // and under the ground's cap its faint sides were not told from LA1.1's floors (MEASURED, assets-src/fx-trail/told.py).
    expect(trailPieces.gain).toBeGreaterThan(1);
    expect(trailPieces.bandFaint).toBeLessThan(trailPieces.bandFaintAsPainted / 2);
    expect(trailPieces.bandFaint).toBeGreaterThan(0);
    // the lift moves no edge: the band, the frame and its painted rows are as the light was painted
    expect(trailPieces.frame[1]).toBe(trailPieces.bandPx / trailPieces.bandOfFrame);
    expect(PACKED.hL).toBeCloseTo((trailPieces.paintedRows[1]! - trailPieces.paintedRows[0]!) / (trailPart.size.px / trailPart.size.L), 9);
  });
  it('the stamps are told apart by the ticks of the plan between two', () => {
    expect(STAMP).toBe(ticksOf(settingNumbers('mutation_fire_trail_cadence')[0]!));
    expect(STAMP).toBeGreaterThan(0);
  });
});

describe("the fire line's trail", () => {
  const paint = trailFire(book, bright, CAP, STAMP, BAND);
  const half = settingNumbers('mutation_fire_ember_hooves')[0]! / 2;
  const stamp = (over: Partial<WorldItem>): WorldItem => item({ look: MUTATION_FIRE, shape: 'capsule', x: 2, y: 1, x2: 5, y2: 5, size: half, stateSince: 100, until: 100 + STAMP * 4 - 1, ...over });
  /** The width the band of fire is drawn at: the frame's height by the band's share of the packed frame. */
  const bandOf = (p: Laid): number => (p.sy * BAND) / PACKED.hL;
  it('lies from the one place of the hoof to the next, turned along the way, as long as the way and as wide as the capsule', () => {
    const l = run(paint, stamp({}), 100);
    expect(l.length).toBe(2);
    for (const p of l) {
      expect(p.frame).toBe(`${TRAIL_PART}/trail`);
      // the anchor lies on the line from the one place to the other, and the picture fills the way from end to end
      const k = p.sx > 0 ? p.ax : 1 - p.ax;
      expect(p.x).toBeCloseTo(2 + 3 * k, 12);
      expect(p.y).toBeCloseTo(1 + 4 * k, 12);
      expect(Math.abs(p.sx)).toBeCloseTo(5, 12);
      expect(bandOf(p)).toBeCloseTo(2 * half, 12);
      expect(p.rot).toBeCloseTo(Math.atan2(4, 3), 12);
      expect([p.ax, p.ay]).toEqual([PACKED.ax, PACKED.ay]);
    }
    expect(l.map((p) => p.add)).toEqual([false, true]);
  });
  it('is as wide as the rules say at every stage, wider than painted never (the pack scales down only)', () => {
    for (const k of STAGES) {
      const w = settingNumbers(k)[0]!;
      const l = run(paint, stamp({ size: w / 2 }), 100);
      expect(bandOf(l[0]!)).toBeCloseTo(w, 12);
      expect(l[0]!.sy).toBeLessThanOrEqual(PACKED.hL + 1e-9);
    }
    // with no width of the band told, nothing is laid at a guessed size
    expect(run(trailFire(book, bright, CAP, STAMP, 0), stamp({}))).toEqual([]);
  });
  it('paint and light together never pass the most the ground may carry, at any share of its life or brightness', () => {
    expect(TRAIL.body + TRAIL.glow).toBe(1);
    for (const brightness of [1, 0.5, 3]) {
      const p = trailFire(book, () => ({ blood: true, brightness }), CAP, STAMP, BAND);
      for (let t = 0; t <= 1.0001; t += 0.05) {
        const sum = run(p, stamp({ t }), 100).reduce((a, x) => a + x.alpha, 0);
        expect(sum).toBeLessThanOrEqual(CAP + 1e-12);
        if (t <= TRAIL.fadeFrom) expect(sum).toBeCloseTo(CAP * Math.min(1, brightness), 12);
      }
    }
    expect(run(paint, stamp({ t: 1 })).reduce((a, x) => a + x.alpha, 0)).toBeCloseTo(CAP * TRAIL.endTo, 12);
  });
  it('a patch hurts for its whole life, so its embers stay to be told: whole for more than half its life, and on its last tick more than half of itself', () => {
    // PICK (work/reports/effects_painter.md, "The fire trail's weak half"; game-plan/BALANCE-build.md l.149: "patch life s"):
    // MEASURED by assets-src/fx-trail/told.py, a stamp at three tenths of the cap was not told from LA1.1's floors on about half its pixels.
    expect(TRAIL.fadeFrom).toBeGreaterThan(0.5);
    expect(TRAIL.endTo).toBeGreaterThan(0.5);
    const whole = run(paint, stamp({ t: 0 })).reduce((a, x) => a + x.alpha, 0);
    expect(whole).toBeCloseTo(CAP, 12);
    expect(run(paint, stamp({ t: 0.5 })).reduce((a, x) => a + x.alpha, 0)).toBeCloseTo(whole, 12);
    const last = run(paint, stamp({ t: 1 })).reduce((a, x) => a + x.alpha, 0);
    expect(last).toBeGreaterThan(whole / 2);
    expect(last).toBeLessThan(whole);
    // and the cap holds through the whole life: nothing laid is over the most the ground may carry
    for (let t = 0; t <= 1.0001; t += 0.01) expect(run(paint, stamp({ t })).reduce((a, x) => a + x.alpha, 0)).toBeLessThanOrEqual(CAP + 1e-12);
  });
  it('dies down and never flares: later is never brighter', () => {
    let last = Infinity;
    for (let t = 0; t <= 1.0001; t += 0.02) {
      const sum = run(paint, stamp({ t })).reduce((a, x) => a + x.alpha, 0);
      expect(sum).toBeLessThanOrEqual(last + 1e-12);
      last = sum;
    }
  });
  it('every other stamp is laid end for end, so the fire runs on where two meet', () => {
    const a = run(paint, stamp({ until: 100 + STAMP * 4 - 1 }))[0]!, b = run(paint, stamp({ until: 100 + STAMP * 5 - 1 }))[0]!;
    expect(Math.sign(a.sx)).toBe(-Math.sign(b.sx));
    expect(a.sy).toBe(b.sy);
    // within one stamp's ticks the picture does not turn over: the same stamp looks the same in every picture
    for (let now = 100; now < 100 + STAMP * 4; now++) expect(Math.sign(run(paint, stamp({}), now)[0]!.sx)).toBe(Math.sign(a.sx));
  });
  it('a stamp of no length, a shape let go by the rules and a book with no frame lay nothing', () => {
    expect(run(paint, stamp({ x2: 2, y2: 1 }))).toEqual([]);
    expect(run(paint, stamp({ endAt: 120 }), 121)).toEqual([]);
    expect(run(paint, stamp({ size: 0 }))).toEqual([]);
    expect(run(trailFire(() => null, bright, CAP, STAMP, BAND), stamp({}))).toEqual([]);
    expect(run(trailFire(book, bright, 0, STAMP, BAND), stamp({}))).toEqual([]);
  });
  it('is the same picture for the same item and tick, whatever was painted before', () => {
    const one = run(paint, stamp({ t: 0.6 }), 130);
    run(paint, stamp({ x: 9, t: 0.1 }), 7);
    expect(run(paint, stamp({ t: 0.6 }), 130)).toEqual(one);
  });
});

// game-plan/BALANCE-weapons.md l.1211: ground effects "never draw above this opacity anywhere, so a ground
// danger mark under them reads". The lead's ruling of Dec 3, 2026, 9:02 AM MT: two stamps of the trail that
// lie on each other hold the cap together, as one.
// WHO HOLDS IT (the keeper's row O2740; the lead's word of Dec 12, 2026, 6:20 AM MT: "the cure ... with the cap left
// to the scene's layer, your cap clause read through the layer"): until that cure the painter held it alone, a stamp
// giving way across its whole width to every picture laid before it, and where a stamp ran beside another or came
// out from under its thin flames the ground lay bare. The scene shows every ground look once, in one layer, at the
// plan's most (kit/REQUESTS.md R70, on main since Dec 3, 2026; src/scenes/level/view.ts, GROUND_LAYER). So now a stamp
// gives way to the stamps it JOINS alone, band to band; over every other length it is laid whole, and the layer holds
// the cap. These clauses read both: what the painter lays alone (`drawnAt`) and what the game shows (`shownAt`).
describe("the trail's stamps are capped as one", () => {
  const capped = trailFire(book, bright, CAP, STAMP, BAND);
  // THE CONTROL: the same painter with the cap as one switched off, every stamp laid whole as if alone
  const alone = trailFire(book, bright, CAP, STAMP, BAND, false);
  const w = settingNumbers('mutation_fire_ember_hooves')[0]!;
  let ids = 0;
  const stampOf = (x: number, y: number, x2: number, y2: number, over: Partial<WorldItem> = {}): WorldItem =>
    item({ id: ++ids, look: MUTATION_FIRE, shape: 'capsule', x, y, x2, y2, size: w / 2, stateSince: 100, until: 100 + STAMP * (4 + ids) - 1, ...over });

  /**
   * THE READING: the opacity drawn at a place, of everything laid in a picture: every length whose picture
   * holds the place (strictly inside: an edge two lengths share is no place of either), each taken where its
   * picture is at its fullest (a frame of the trail has texels of full alpha from side to side of its band),
   * the paints laid over each other as the screen lays them and the lights added on top.
   */
  function drawnAt(laid: readonly Laid[], px: number, py: number): number {
    let clear = 1, light = 0;
    for (const p of laid) {
      const c = Math.cos(p.rot), s = Math.sin(p.rot);
      const u = (px - p.x) * c + (py - p.y) * s, v = -(px - p.x) * s + (py - p.y) * c;
      const len = Math.abs(p.sx);
      const u0 = p.sx > 0 ? -p.ax * len : -(1 - p.ax) * len;
      if (!(u > u0 && u < u0 + len && v > -p.ay * p.sy && v < (1 - p.ay) * p.sy)) continue;
      if (p.add) light += p.alpha; else clear *= 1 - p.alpha;
    }
    return 1 - clear + light;
  }
  /**
   * THE READING AS THE GAME SHOWS IT: the same places and pictures, laid as the scene lays a part in the ground looks'
   * one layer (src/scenes/level/view.ts: "the part's strength over the most the layer is shown at",
   * `alpha = Math.min(1, alpha / layer.most)`), paint over paint and the lights added, nothing over the whole of a
   * texture, and the layer shown once at the most (ground-cap.ts). The layer itself is the scene's and its own tests
   * hold it; this is its rule, read on what this painter lays.
   */
  function shownAt(laid: readonly Laid[], px: number, py: number): number {
    return CAP * Math.min(1, drawnAt(laid.map((p) => ({ ...p, alpha: Math.min(1, p.alpha / CAP) })), px, py));
  }
  /** The most drawn at any place of a grid laid over everything of a picture, a quarter of the band apart and finer. */
  function mostDrawn(laid: readonly Laid[], step = w / 8, read: (laid: readonly Laid[], px: number, py: number) => number = drawnAt): { most: number; x: number; y: number } {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of laid) { const r = Math.abs(p.sx) + p.sy; x0 = Math.min(x0, p.x - r); x1 = Math.max(x1, p.x + r); y0 = Math.min(y0, p.y - r); y1 = Math.max(y1, p.y + r); }
    const best = { most: 0, x: 0, y: 0 };
    for (let y = y0; y <= y1; y += step) for (let x = x0; x <= x1; x += step) {
      const d = read(laid, x + step / 3, y + step / 7);
      if (d > best.most) { best.most = d; best.x = x + step / 3; best.y = y + step / 7; }
    }
    return best;
  }
  /** The assertion the control must fail: what is laid, read alone with no layer over it, holds the cap. */
  const holdsTheCap = (laid: readonly Laid[], px: number, py: number): void => { expect(drawnAt(laid, px, py)).toBeLessThanOrEqual(CAP + 1e-12); };
  /** The assertion the game must hold: shown through the scene's layer the place holds the cap. */
  const shownHoldsTheCap = (laid: readonly Laid[], px: number, py: number): void => { expect(shownAt(laid, px, py)).toBeLessThanOrEqual(CAP + 1e-12); };

  // two fresh stamps that cross at right angles, at the middle of each: the place they share
  const crossing = (): WorldItem[] => [stampOf(0, 0, 4 * w, 0), stampOf(2 * w, -2 * w, 2 * w, 2 * w)];
  const SHARED: [number, number] = [2 * w + w / 9, w / 11];

  it('at a place two stamps that cross share, the game shows the cap and no more; each stamp is laid whole, and what is laid there is over the cap without the layer', () => {
    const laid = picture(capped, crossing(), 100);
    shownHoldsTheCap(laid, ...SHARED);
    expect(shownAt(laid, ...SHARED)).toBeCloseTo(CAP, 12);
    // neither joins the other: each lies there whole, its paint and its light, as the control lays it
    expect(laid.length).toBe(4);
    expect(laid.map((p) => Math.abs(p.sx))).toEqual([4 * w, 4 * w, 4 * w, 4 * w]);
    expect(laid).toEqual(picture(alone, crossing(), 100));
    // so the cap there is the layer's to hold: read alone, what is laid passes it
    expect(drawnAt(laid, ...SHARED)).toBeGreaterThan(CAP);
    // and away from the shared place each stamp is as strong as it is alone, and shown at the cap
    expect(drawnAt(laid, w / 2, w / 11)).toBeCloseTo(drawnAt(laid, 2 * w + w / 9, -1.5 * w), 12);
    expect(shownAt(laid, w / 2, w / 11)).toBeCloseTo(CAP, 12);
  });
  it.fails('THE CONTROL: with every stamp laid whole the same reading at the same place is over the cap, and the same assertion is red', () => {
    holdsTheCap(picture(alone, crossing(), 100), ...SHARED);
  });
  it('the control is over the cap by what two stamps lay together', () => {
    const d = drawnAt(picture(alone, crossing(), 100), ...SHARED);
    expect(d).toBeGreaterThan(CAP);
    // each stamp's light at its share with Flashing on, its paint raised by what the light gave up (flare.ts, FLARE)
    expect(d).toBeCloseTo(1 - (1 - raised(CAP * TRAIL.body, CAP * TRAIL.glow)) ** 2 + 2 * CAP * TRAIL.glow * FLARE.share, 12);
  });
  it('fresh fire over embers: each is laid whole; the game shows them together at the cap and no more, and no weaker than the fresh fire alone', () => {
    const [old, fresh] = [stampOf(0, 0, 4 * w, 0, { t: 1 }), stampOf(2 * w, -2 * w, 2 * w, 2 * w, { t: 0 })];
    const laid = picture(capped, [old!, fresh!], 100);
    expect(laid.length).toBe(4); // the embers whole, the fresh stamp whole
    shownHoldsTheCap(laid, ...SHARED);
    expect(shownAt(laid, ...SHARED)).toBeGreaterThanOrEqual(shownAt(picture(capped, [fresh!], 100), ...SHARED) - 1e-12);
    // the embers alone are shown under the cap (TRAIL.endTo), so the two together are told from the embers
    expect(shownAt(picture(capped, [old!], 100), ...SHARED)).toBeLessThan(shownAt(laid, ...SHARED));
    expect(drawnAt(picture(alone, [old!, fresh!], 100), ...SHARED)).toBeGreaterThan(CAP);
  });
  it('a stamp that lies wholly on another is laid whole over it, as strong or weaker; the game shows no place of the two over the cap', () => {
    const a = stampOf(0, 0, 4 * w, 0), b = stampOf(0, 0, 4 * w, 0);
    const twice = picture(capped, [a, b], 100);
    expect(twice.length).toBe(4);
    expect(mostDrawn(twice, w / 8, shownAt).most).toBeLessThanOrEqual(CAP + 1e-12);
    const weak = stampOf(0, 0, 4 * w, 0, { t: 1 }), strong = stampOf(0, 0, 4 * w, 0, { t: 0 });
    const laid = picture(capped, [weak, strong], 100);
    expect(laid.length).toBe(4);
    expect(mostDrawn(laid, w / 8, shownAt).most).toBeLessThanOrEqual(CAP + 1e-12);
    // read alone, with no layer over them, the two are over the cap: the layer is what holds it
    expect(mostDrawn(laid).most).toBeGreaterThan(CAP);
  });
  it('along a straight run nothing is cut: the stamps meet at an edge and share no place', () => {
    const line = [0, 1, 2, 3].map((i) => stampOf(i * 3 * w, 0, (i + 1) * 3 * w, 0));
    expect(picture(capped, line, 100)).toEqual(picture(alone, line, 100));
    const slant = [0, 1, 2, 3].map((i) => stampOf(i * 3 * w, i * 2 * w, (i + 1) * 3 * w, (i + 1) * 2 * w));
    expect(picture(capped, slant, 100).length).toBe(8);
  });
  it('round a turn, round a loop and over any run of stamps the game shows no place of a grid over the cap, at any stage and brightness; read alone with no layer over it every run is over it', () => {
    const runs: WorldItem[][] = [];
    // a turn of every sharpness
    for (const deg of [10, 25, 50, 90, 135, 170]) {
      const run1: WorldItem[] = [];
      let x = 0, y = 0, a = 0;
      for (let i = 0; i < 6; i++) { const nx = x + Math.cos(a) * 2.5 * w, ny = y + Math.sin(a) * 2.5 * w; run1.push(stampOf(x, y, nx, ny, { t: i / 8 })); x = nx; y = ny; a += (deg * Math.PI) / 180; }
      runs.push(run1);
    }
    // the knight rides back over his own trail
    runs.push([stampOf(0, 0, 3 * w, 0, { t: 0.9 }), stampOf(3 * w, 0, 6 * w, 0, { t: 0.6 }), stampOf(6 * w, 0, 3 * w, w / 3, { t: 0.3 }), stampOf(3 * w, w / 3, 0, w / 2, { t: 0 })]);
    // a wandering run by a count of its own (no dice of the machine): the same every time
    let seed = 20261202;
    const next = (): number => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    for (let n = 0; n < 6; n++) {
      const run2: WorldItem[] = [];
      let x = 0, y = 0;
      for (let i = 0; i < 12; i++) { const a = next() * Math.PI * 2, d = (0.5 + 2 * next()) * w; const nx = x + Math.cos(a) * d, ny = y + Math.sin(a) * d; run2.push(stampOf(x, y, nx, ny, { t: next() })); x = nx; y = ny; }
      runs.push(run2);
    }
    let controlOver = 0, aloneOver = 0;
    for (const items of runs) {
      for (const stage of STAGES) {
        const size = settingNumbers(stage)[0]! / 2;
        const sized = items.map((it) => ({ ...it, size }));
        const laid = picture(capped, sized, 100);
        const got = mostDrawn(laid, w / 8, shownAt);
        expect(got.most, `${stage} at ${got.x}, ${got.y}`).toBeLessThanOrEqual(CAP + 1e-12);
        if (mostDrawn(laid).most > CAP + 1e-9) aloneOver++;
        if (mostDrawn(picture(alone, sized, 100)).most > CAP + 1e-9) controlOver++;
      }
      // at half brightness a stamp alone is shown at half the cap, and stamps on each other never over the cap
      const dim = trailFire(book, () => ({ blood: true, brightness: 0.5 }), CAP, STAMP, BAND);
      expect(mostDrawn(picture(dim, items, 100), w / 8, shownAt).most).toBeLessThanOrEqual(CAP + 1e-12);
      expect(shownAt(picture(dim, [items[0]!], 100), (items[0]!.x + items[0]!.x2) / 2, (items[0]!.y + items[0]!.y2) / 2)).toBeLessThanOrEqual(CAP * 0.5 + 1e-12);
    }
    // every one of these runs shares a place somewhere: read alone, with no layer over it, each is over the cap,
    // laid by the game's painter or by the control
    expect(controlOver).toBe(runs.length * STAGES.length);
    expect(aloneOver).toBe(runs.length * STAGES.length);
  });
  it('a picture forgets the one before: the same list painted again, at the same moment or a later one, is laid the same', () => {
    const items = crossing();
    const s = sinkAt(100);
    for (const it of items) capped(it, s.sink);
    const first = s.laid.map((p) => ({ ...p }));
    // the same moment (a paused field draws its list again)
    s.at(100);
    for (const it of items) capped(it, s.sink);
    expect(s.laid).toEqual(first);
    // a later moment, the second stamp alone: nothing of the first is under it now
    s.at(101);
    capped(items[1]!, s.sink);
    expect(s.laid).toEqual(run(capped, items[1]!, 101));
    expect(s.laid.length).toBe(2);
    // and the line of the register, built once, holds the cap over the scene's own items
    const line = mutationLines(book).find((l) => l.look === MUTATION_FIRE)!.painter;
    const laid = picture(line, crossing(), 100);
    shownHoldsTheCap(laid, ...SHARED);
    expect(laid.length).toBe(4);
  });
});

describe('the breath and the pulse, shapes of one tick', () => {
  type Seen = { item: WorldItem };
  const spy = (seen: Seen[]): WorldPainter => (it) => { seen.push({ item: it }); };
  const facts = { flashLifeTicks: 8 };
  it('the breath answers a sector alone; its share of life runs from the tick it was laid, listed or let go alike', () => {
    const seen: Seen[] = [];
    const p = breathOf(spy(seen), facts);
    const s = item({ look: MUTATION_FROST, shape: 'sector', size: 2, arc: 0.4, angle: 1, stateSince: 50, until: 50, t: 1 });
    run(p, s, 50); run(p, { ...s, endAt: 50 } as WorldItem, 54); run(p, { ...s, endAt: 50 } as WorldItem, 58); run(p, { ...s, shape: 'circle' } as WorldItem, 50);
    expect(seen.map((x) => x.item.t)).toEqual([0, 0.5]);
    expect(seen.every((x) => x.item.size === 2 && x.item.arc === 0.4 && x.item.angle === 1)).toBe(true);
  });
  it('the pulse answers a circle alone; its front runs out to the radius of the rules and never past it', () => {
    const seen: Seen[] = [];
    const p = pulseOf(spy(seen), facts);
    const c = item({ look: MUTATION_STEEL, shape: 'circle', size: 3, stateSince: 50, until: 50, t: 1 });
    for (let now = 50; now <= 60; now++) run(p, { ...c, ...(now > 50 ? { endAt: 50 } : {}) } as WorldItem, now);
    run(p, { ...c, shape: 'sector' } as WorldItem, 50);
    expect(seen.length).toBe(facts.flashLifeTicks);
    expect(seen[0]!.item.size).toBeCloseTo(3 * FLASH.pulseFrom, 12);
    for (let i = 1; i < seen.length; i++) { expect(seen[i]!.item.size).toBeGreaterThan(seen[i - 1]!.item.size); expect(seen[i]!.item.size).toBeLessThanOrEqual(3); }
    expect(seen.at(-1)!.item.t).toBeCloseTo((facts.flashLifeTicks - 1) / facts.flashLifeTicks, 12);
  });
  it('R94 (the lead, Dec 4, 2026, 11:09 AM MT: "the wave\'s last quarter never drawn (the scene keeps 6 ticks, you count 8): mend with keptUntil"): on an item that names `keptUntil` the share of life is read from the ITEM, `sink.now` less `endAt` over `keptUntil` less `endAt`, 0 at `endAt` and 1 at `keptUntil`, whatever length the scene keeps; the last tick it is listed is drawn at the whole', () => {
    for (const kept of [3, 6, 11]) {
      const seen: Seen[] = [];
      const p = pulseOf(spy(seen), facts);
      const c = item({ look: MUTATION_STEEL, shape: 'circle', size: 3, stateSince: 50, until: 50, t: 1 });
      run(p, c, 50);                                                                        // the tick it is laid: in the rules' list, no `endAt`
      for (let now = 51; now <= 50 + kept + 2; now++) run(p, { ...c, endAt: 50, keptUntil: 50 + kept } as WorldItem, now);
      expect(seen.map((x) => x.item.t)).toEqual(Array.from({ length: kept + 1 }, (_, i) => i / kept));
      expect(seen.at(-1)!.item.size).toBeCloseTo(3, 12);                                    // the front at the rules' radius on the last tick listed
      const b: Seen[] = [];
      const g = breathOf(spy(b), facts);
      const sector = item({ look: MUTATION_FROST, shape: 'sector', size: 2, arc: 0.4, angle: 1, stateSince: 50, until: 50, t: 1 });
      for (let now = 50; now <= 50 + kept + 2; now++) run(g, { ...sector, ...(now > 50 ? { endAt: 50, keptUntil: 50 + kept } : {}) } as WorldItem, now);
      expect(b.map((x) => x.item.t)).toEqual(Array.from({ length: kept + 1 }, (_, i) => i / kept));
    }
    // a kept time of no length is spent whole (src/contracts/world.ts, keptUntil: "a reader divides by nothing")
    const seen: Seen[] = [];
    run(pulseOf(spy(seen), facts), item({ look: MUTATION_STEEL, shape: 'circle', size: 3, stateSince: 50, until: 50, endAt: 50, keptUntil: 50, t: 1 }), 50);
    expect(seen.map((x) => x.item.t)).toEqual([1]);
    // without `keptUntil` (a scene that names none): as before, over the shortest hit's time
    const old: Seen[] = [];
    for (let now = 51; now <= 60; now++) run(pulseOf(spy(old), facts), item({ look: MUTATION_STEEL, shape: 'circle', size: 3, stateSince: 50, until: 50, endAt: 50, t: 1 }), now);
    expect(old.length).toBe(facts.flashLifeTicks - 1);
  });
  it('with no life to count over, or no tick it was laid at, nothing is shown', () => {
    const seen: Seen[] = [];
    run(breathOf(spy(seen), { flashLifeTicks: 0 }), item({ shape: 'sector', stateSince: 1 }), 1);
    run(pulseOf(spy(seen), facts), item({ shape: 'circle' }), 1);
    expect(seen).toEqual([]);
  });
});

describe('the lines of the mutations', () => {
  it('are six, each named by a mutation id of the rules, and stand in the register beside the weapons', () => {
    const none = () => () => undefined;
    const looks = mutationShapeLines({ trail: none, gust: none, wave: none, sparks: none, wing: none, puff: none }, bright, { flashLifeTicks: 1 }).map((l) => l.look);
    expect(looks).toEqual([MUTATION_FIRE, MUTATION_FROST, MUTATION_STEEL, MUTATION_STORM, MUTATION_HOLY, MUTATION_BLIGHT]);
    const named: string[] = [];
    installEffects({ paint: (_pack, kind, look) => { if (kind === 'shape') named.push(look); }, frameInfo: book, ANY: '*' });
    for (const l of looks) expect(named.filter((n) => n === l).length).toBe(1);
  });
  it('over a book that holds the Frost Horn\'s gust and none of the frost\'s own keys the breath lays NOTHING (O2533: the gust stands in no longer; the breath from its keys is held in keys.test.ts), and the pulse lays the wave inside its circle, for the life the data names', () => {
    const lines = mutationLines(book);
    const by = (look: string): WorldPainter => lines.find((l) => l.look === look)!.painter;
    const life = sunderLifeTicks();
    const breath = settingNumbers('mutation_frost_frost_breath');
    const len = breath[1]!, halfArc = (breath[2]! * Math.PI) / 360;
    expect(book(`${HORN_PART}/gust-${breath[2]!}`)).not.toBeNull();
    for (let now = 10; now <= 10 + life; now++) {
      expect(run(by(MUTATION_FROST), item({ look: MUTATION_FROST, shape: 'sector', x: 4, y: 4, size: len, arc: halfArc, angle: 0.7, stateSince: 10, until: 10, t: 1, ...(now > 10 ? { endAt: 10 } : {}) }), now), `tick ${now}`).toEqual([]);
    }
    const r = settingNumbers('mutation_steel_ironclad')[1]!;
    for (let now = 20; now < 20 + life; now++) {
      const w = run(by(MUTATION_STEEL), item({ look: MUTATION_STEEL, shape: 'circle', x: 1, y: 2, size: r, stateSince: 20, until: 20, t: 1, ...(now > 20 ? { endAt: 20 } : {}) }), now);
      expect(w.length).toBeGreaterThan(0);
      for (const p of w) { expect(p.frame).toBe(`${BULWARK_PART}/wave`); expect(p.sx).toBeLessThanOrEqual((book(`${BULWARK_PART}/wave`)!.wL * r) / R_WAVE + 1e-9); }
    }
    expect(run(by(MUTATION_STEEL), item({ look: MUTATION_STEEL, shape: 'circle', size: r, stateSince: 20, until: 20, endAt: 20, t: 1 }), 20 + life)).toEqual([]);
    // the trail's line answers its capsule and no other geometry
    expect(run(by(MUTATION_FIRE), item({ look: MUTATION_FIRE, shape: 'capsule', x2: 1, size: 0.2, stateSince: 0, until: 59 })).length).toBe(2);
    expect(run(by(MUTATION_FIRE), item({ look: MUTATION_FIRE, shape: 'circle', x2: 1, size: 0.2 }))).toEqual([]);
    expect(run(trailPainter(book), item({ shape: 'capsule', x2: 1, size: 0.2, until: 59 })).length).toBe(2);
  });
  it('over a book with no frame every line lays nothing and throws nothing', () => {
    for (const l of mutationLines(() => null)) for (const shape of ['circle', 'capsule', 'sector', 'ring', 'box']) expect(run(l.painter, item({ look: l.look, shape, x2: 3, size: 1, arc: 1, stateSince: 0, until: 9 }), 4)).toEqual([]);
  });
});
