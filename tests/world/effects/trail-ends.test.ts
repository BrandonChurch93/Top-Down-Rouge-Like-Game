// THE FIRE TRAIL'S ENDS AND TURNS (the lead's order of Dec 10, 2026, 11:13 AM MT: "soft ends on the first and
// last stamp of a run, the notch filled, the failing test first; the piece cut from the takes original, no new
// take"). What a fresh eye faulted on the leaves of assets-src/fx-arsenal/proof: with a fire starter the trail
// the horse leaves in the first seconds is two flat patches with straight hard edges and a notch where the way
// turns.
//
// THE READING is made on the pack's own px: every frame as the packer cuts, trims and scales it of
// assets-src/fx-trail/part.json (pipeline/art/pack.mjs, readPart, buildPart, at the pack's own px a L), and
// the opacity drawn at a place is each laid picture's own alpha THERE (read between its four px, as a screen
// reads a sheet) times the opacity it was laid at, the
// paints laid over each other as the screen lays them and the lights added on top. THE CONTROL is the same
// painter with a book that holds the trail's frame alone: what the game drew before this cure.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { trailBandL, trailStampTicks } from '../../../src/world/effects/index';
import { MUTATION_FIRE, TRAIL, TRAIL_ENDS, TRAIL_PART, trailFire } from '../../../src/world/effects/mutations';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import trailPart from '../../../assets-src/fx-trail/part.json';
import ends from '../../../assets-src/fx-trail/pieces/ends.json';
import trailPieces from '../../../assets-src/fx-trail/pieces/index.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import { expectPaintStays } from './flare-pairs';

// Every test of this file reads a carried file and the packer's own frames: its time limit is a named number of its own (the lead's
// rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 ms for a test that reads a pack or a carried file; none stands on vitest's own).
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; add: boolean; ax: number; ay: number };
type Packed = { wL: number; hL: number; ax: number; ay: number; width: number; height: number; data: Uint8Array };

const FRAMES = new Map<string, Packed>((() => {
  const read = readPart(join(ROOT, 'assets-src', TRAIL_PART)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  const built = buildPart(read.part, (sharpest() as { pxPerL: number }).pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number; img: { width: number; height: number; data: Uint8Array } }[] };
  return built.frames.map((f) => [f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay, width: f.img.width, height: f.img.height, data: f.img.data }] as [string, Packed]);
})());
const NEW = ['soft-a', 'soft-b', 'soft-ab', 'mend-a', 'mend-b', 'side-a', 'side-b', 'tri-a', 'tri-b', 'fan-a', 'fan-b'];
/** The fourth cut: the narrow fellows of the pieces of a turn (assets-src/fx-trail/cut_ends.py). */
const NARROW = ['side-a-thin', 'side-a-slim', 'tri-a-thin', 'fan-a-thin', 'side-b-thin', 'side-b-slim', 'tri-b-thin', 'fan-b-thin'];
const SOFT = NEW.slice(0, 5), TURNS = [...NEW.slice(5), ...NARROW];
/** The whole book: every frame of the part as the pack will hold it. */
const book: FrameBook = (name) => FRAMES.get(name) ?? null;
/** THE CONTROL's book: the trail's frame alone, as main's pack holds it today. */
const old: FrameBook = (name) => (name === `${TRAIL_PART}/trail` ? FRAMES.get(name)! : null);
/** A book that holds the trail and the frames named. */
const bookOf = (names: readonly string[]): FrameBook => (name) => (name === `${TRAIL_PART}/trail` || names.some((n) => name === `${TRAIL_PART}/${n}`) ? FRAMES.get(name) ?? null : null);

const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const CAP = settingNumber('weapon_ground_alpha_max');
const STAMP = trailStampTicks();
const BAND = trailBandL();
const W = settingNumbers('mutation_fire_ember_hooves')[0]!;
/** A stamp as long as the picture is at its own scale: one and a half bands. */
const LONG = (ends.frame[0]! / trailPieces.bandPx) * W;

function picture(painter: WorldPainter, items: readonly WorldItem[], now = 100, flashing?: string): Laid[] {
  const laid: Laid[] = [];
  const sink = {
    now,
    ...(flashing === undefined ? {} : { flashing }),
    add: () => { throw new Error('a painted piece lays no stand-in shape'); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { laid.push({ frame, x, y, sx, sy, rot, alpha, add: add === true, ax: ax ?? 0.5, ay: ay ?? 0.5 }); },
  };
  for (const it of items) painter(it, sink as unknown as WorldSink);
  return laid;
}
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'shape', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: MUTATION_FIRE, form: 'base', t: 0, value: 0, flags: 0, ...over } as WorldItem);
/** The stamps of a run through the places given, the oldest first, each laid a stamp's ticks after the one before it; `t` the share of life of each. */
function run(places: readonly (readonly [number, number])[], t: (i: number) => number = () => 0): WorldItem[] {
  const out: WorldItem[] = [];
  for (let i = 0; i + 1 < places.length; i++) out.push(item({ shape: 'capsule', x: places[i]![0], y: places[i]![1], x2: places[i + 1]![0], y2: places[i + 1]![1], size: W / 2, stateSince: 100, until: 100 + STAMP * (4 + i) - 1, t: t(i) } as Partial<WorldItem>));
  return out;
}

/** The alpha of a laid picture at a place of the ground, from the pack's own px: 0 outside its frame. */
function alphaAt(p: Laid, px: number, py: number): number {
  const f = FRAMES.get(p.frame);
  if (!f) throw new Error(`the part holds no frame ${p.frame}`);
  const c = Math.cos(p.rot), s = Math.sin(p.rot);
  const u = ((px - p.x) * c + (py - p.y) * s) / p.sx + p.ax, v = (-(px - p.x) * s + (py - p.y) * c) / p.sy + p.ay;
  if (!(u >= 0 && u < 1 && v >= 0 && v < 1)) return 0;
  // as the screen reads a sheet: between the four px round the place, and at a frame's edge its own edge px again (the pack
  // repeats a frame's border outward: pipeline/art/lib/image.mjs, place)
  const fx = u * f.width - 0.5, fy = v * f.height - 0.5;
  const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
  const at = (x: number, y: number): number => f.data[(Math.min(f.height - 1, Math.max(0, y)) * f.width + Math.min(f.width - 1, Math.max(0, x))) * 4 + 3]! / 255;
  return (at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx) * (1 - ty) + (at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx) * ty;
}
/** THE READING: the opacity drawn at a place, of everything laid in a picture. */
function drawnAt(laid: readonly Laid[], px: number, py: number): number {
  let clear = 1, light = 0;
  for (const p of laid) {
    const a = p.alpha * alphaAt(p, px, py);
    if (p.add) light += a; else clear *= 1 - a;
  }
  return 1 - clear + light;
}
/**
 * THE READING AS THE GAME SHOWS IT: the same pictures laid as the scene lays a part in the ground looks' one layer
 * (src/scenes/level/view.ts: "the part's strength over the most the layer is shown at", `alpha = Math.min(1, alpha /
 * layer.most)`), paint over paint and the lights added, nothing over the whole of a texture, and the layer shown once
 * at the most (ground-cap.ts; kit/REQUESTS.md R70). The layer is the scene's and its own tests hold it; this is its
 * rule, read on what this painter lays.
 */
function shownAt(laid: readonly Laid[], px: number, py: number): number {
  return CAP * Math.min(1, drawnAt(laid.map((p) => ({ ...p, alpha: Math.min(1, p.alpha / CAP) })), px, py));
}
/** The mean of the reading over the places given. */
const meanAt = (laid: readonly Laid[], places: readonly (readonly [number, number])[]): number => places.reduce((sum, [x, y]) => sum + drawnAt(laid, x, y), 0) / places.length;
/** The places of a grid over a box, a sixteenth of the band apart, off every line a picture's edge could lie on. */
function grid(x0: number, y0: number, x1: number, y1: number, step = W / 16): [number, number][] {
  const out: [number, number][] = [];
  for (let y = y0; y <= y1; y += step) for (let x = x0; x <= x1; x += step) out.push([x + step / 3, y + step / 7]);
  return out;
}
/** What the mend was lowered by for the packer's sharpening, at most, on the pack's own px (assets-src/fx-trail/cut_ends.py), as a share of the frame's alpha. */
const MEND_LOWERED = (() => {
  const of = (n: string): Uint8Array => FRAMES.get(`${TRAIL_PART}/${n}`)!.data;
  let most = 0;
  for (const [soft, mend] of [['soft-a', 'mend-a'], ['soft-b', 'mend-b']] as const) for (let i = 3; i < of('trail').length; i += 4) most = Math.max(most, of('trail')[i]! - of(soft)[i]! - of(mend)[i]!);
  return most / 255;
})();
/** A soft end laid, then mended: the two paints lie over each other and lose their product; the mend is lowered where the packer sharpens; a px of the pack is a 255th. */
const MEND_LOSS = (CAP * TRAIL.body) ** 2 / 4 + CAP * MEND_LOWERED + (2 * CAP) / 255;
/** The cap, with the 255ths two pictures of one place may round up by (each frame is rounded to whole 255ths by the packer). */
const CAP_AND_ROUNDING = CAP * (1 + 2 / 255);

const cured = trailFire(book, bright, CAP, STAMP, BAND);
const before = trailFire(old, bright, CAP, STAMP, BAND);
/**
 * THE COPIES IN A WEDGE'S POINT (mutations.ts, `TRAIL_ENDS.fanTipPx`): of the wedges laid of one frame at one point,
 * with one turn and one mirror, every one but the largest is a copy of the largest, laid small in its bare point.
 */
function tipCopies(laid: readonly Laid[]): Set<Laid> {
  const key = (p: Laid): string => [p.frame, p.add, p.x.toFixed(9), p.y.toFixed(9), p.rot.toFixed(9), Math.sign(p.sx)].join(' ');
  const fans = laid.filter((p) => p.frame.startsWith(`${TRAIL_PART}/fan-`)), largest = new Map<string, Laid>();
  for (const p of fans) { const was = largest.get(key(p)); if (!was || Math.abs(p.sy) > Math.abs(was.sy)) largest.set(key(p), p); }
  return new Set(fans.filter((p) => largest.get(key(p)) !== p));
}

describe('the pieces of the ends and the turns', () => {
  it('are cut of the trail by a script, a soft end and its mend no more than the whole picture on any px of the pack, and the part names them', () => {
    expect(trailPart.frames.map((f) => f.name)).toEqual(['trail', 'front', ...NEW, ...NARROW]);
    for (const f of trailPart.frames) expect(f.from).toBe('original/t1_trail.png');
    // in the folder a soft end and its mend are the trail px for px but where the mend was lowered for the packer's
    // sharpening; ON THE PACK'S OWN PX, which is what the game draws, they are nowhere more than the trail's frame
    // by more than the one 255th two rounded frames can be
    expect(ends.softAndMendAreNoMoreThanTheTrail).toBe(true);
    expect(ends.overOnThePack255ths).toBeLessThanOrEqual(1);
    const px = (n: string): Packed => FRAMES.get(`${TRAIL_PART}/${n}`)!;
    const whole = px('trail');
    for (const sum of [['soft-a', 'mend-a'], ['soft-b', 'mend-b'], ['soft-ab', 'mend-a', 'mend-b']]) {
      const parts = sum.map(px);
      for (const part of parts) expect([part.width, part.height, part.wL, part.hL, part.ax, part.ay], sum.join(' + ')).toEqual([whole.width, whole.height, whole.wL, whole.hL, whole.ax, whole.ay]);
      let over = 0, under = 0;
      for (let i = 3; i < whole.data.length; i += 4) {
        const d = parts.reduce((n, part) => n + part.data[i]!, 0) - whole.data[i]!;
        over = Math.max(over, d);
        under = Math.max(under, -d);
      }
      expect(over, sum.join(' + ')).toBeLessThanOrEqual(1);
      expect(under, sum.join(' + ')).toBeLessThanOrEqual(ends.mendLowered['mend-a'].most);
    }
    expect(ends.endPx * ends.endShare).toBe(ends.frame[0]);
    expect(TRAIL_ENDS.fanDeg).toBe(ends.fanDeg);
    // the two numbers of the picture a triangle is laid larger by (mutations.ts, `triGrow`): as the cut says them
    expect(TRAIL_ENDS.triZeroPx).toBe(ends.triZeroPx);
    // and the px a wedge must be wide before it is drawn at all (mutations.ts, the copies in a wedge's point)
    expect(TRAIL_ENDS.fanTipPx).toBe(ends.fanTipPx);
    expect(TRAIL_ENDS.bandPx).toBe(trailPieces.bandPx);
    expect(TRAIL_ENDS.bandPx).toBe(trailPart.size.px);
    for (const n of NEW) expect(FRAMES.has(`${TRAIL_PART}/${n}`), n).toBe(true);
    // a soft end keeps the picture's own place: its anchor is the trail's, on the seam
    for (const n of SOFT) expect(trailPart.frames.find((f) => f.name === n)!.anchor).toEqual(trailPart.frames[0]!.anchor);
    // the squares of the halves are painted from end to end (the painter draws them as long as their place is)
    for (const n of ['side-a', 'side-b'] as const) expect(ends.pieces[n].paintedColumns).toEqual([0, ends.pieces[n].size[0]]);
    // a triangle and a wedge are cut of the square of their half: the painter draws them at that square's size
    for (const h of ['a', 'b'] as const) {
      expect(ends.pieces[`tri-${h}`].size).toEqual(ends.pieces[`side-${h}`].size);
      expect(ends.pieces[`fan-${h}`].size[1]).toBe(ends.pieces[`side-${h}`].size[1]);
      expect(ends.pieces[`side-${h}`].size[0]).toBe(ends.pieces[`side-${h}`].size[1]);
    }
  });
});

describe('the ends of a run are soft', () => {
  const seam = W / 200; // a place on the white-hot seam, off the anchor's own line
  it('a stamp alone falls to nothing at both its ends and is whole in its middle; THE CONTROL is as strong at its ends as in its middle', () => {
    const one = run([[0, 0], [LONG, 0]]);
    const laid = picture(cured, one), was = picture(before, one);
    const mid = drawnAt(laid, LONG / 2, seam);
    expect(mid).toBeGreaterThan(0.9 * CAP);
    expect(mid).toBeCloseTo(drawnAt(was, LONG / 2, seam), 12);
    for (const x of [0.02 * LONG, 0.98 * LONG]) {
      expect(drawnAt(laid, x, seam)).toBeLessThan(0.1 * mid);
      expect(drawnAt(was, x, seam)).toBeGreaterThan(0.9 * mid);
    }
    // the end is round: off the seam the fall begins sooner than on it
    const off = 0.3 * W, at = 0.8 * LONG;
    expect(drawnAt(laid, at, off) / Math.max(drawnAt(was, at, off), 1e-9)).toBeLessThan(drawnAt(laid, at, seam) / drawnAt(was, at, seam));
    expect(laid.map((p) => p.frame)).toEqual([`${TRAIL_PART}/soft-ab`, `${TRAIL_PART}/soft-ab`]);
  });
  it('a run of three is whole at its joints, as THE CONTROL is, and soft at its two ends alone', () => {
    const three = run([[0, 0], [LONG, 0], [2 * LONG, 0], [3 * LONG, 0]]);
    const laid = picture(cured, three), was = picture(before, three);
    const third = LONG / ends.endShare;
    for (const [x, y] of grid(third, -0.7 * W, 3 * LONG - third, 0.7 * W)) expect(Math.abs(drawnAt(laid, x, y) - drawnAt(was, x, y))).toBeLessThanOrEqual(MEND_LOSS);
    const mid = drawnAt(laid, 1.5 * LONG, seam);
    for (const x of [0.02 * LONG, 2.98 * LONG]) {
      expect(drawnAt(laid, x, seam)).toBeLessThan(0.1 * mid);
      expect(drawnAt(was, x, seam)).toBeGreaterThan(0.9 * mid);
    }
    // each joint was mended once, paint and light
    expect(laid.filter((p) => p.frame.startsWith(`${TRAIL_PART}/mend-`)).length).toBe(4);
  });
  it('the same run listed the newest first is the same picture', () => {
    const three = run([[0, 0], [LONG, 0], [2 * LONG, 0], [3 * LONG, 0]]);
    const laid = picture(cured, three), back = picture(cured, [...three].reverse());
    for (const [x, y] of grid(0, -0.7 * W, 3 * LONG, 0.7 * W)) expect(Math.abs(drawnAt(laid, x, y) - drawnAt(back, x, y))).toBeLessThanOrEqual(MEND_LOSS);
  });
  it('a stop breaks the run: the stamp before it and the stamp after it both end softly where they do not meet', () => {
    const two = [...run([[0, 0], [LONG, 0]]), ...run([[LONG + W, 0], [2 * LONG + W, 0]]).map((s) => ({ ...s, id: 2 }))];
    const laid = picture(cured, two);
    expect(laid.filter((p) => !p.add).map((p) => p.frame)).toEqual([`${TRAIL_PART}/soft-ab`, `${TRAIL_PART}/soft-ab`]);
  });
  it('under reduced flashing and off the light is not laid on an end or a mend either, and the paint stays', () => {
    const three = run([[0, 0], [LONG, 0], [2 * LONG, 0], [3 * LONG, 0]]);
    const on = picture(cured, three);
    for (const word of ['reduced', 'off']) {
      const laid = picture(cured, three, 100, word);
      expect(laid.some((p) => p.add)).toBe(false);
      // the paint stays at its strength; with `on` the paint under its light is raised from it by what the light gave up, held at 1 (flare.ts, FLARE)
      expectPaintStays(on, laid, word);
    }
  });
  it('where the pack holds none of the new frames the trail is laid as before, and with the ends alone a turn is left as it was', () => {
    const bent = run([[0, 0], [LONG, 0], [LONG, LONG]]);
    for (const p of picture(before, bent)) expect(p.frame).toBe(`${TRAIL_PART}/trail`);
    const endsAlone = picture(trailFire(bookOf(SOFT), bright, CAP, STAMP, BAND), bent);
    for (const p of endsAlone) expect(TURNS.some((n) => p.frame === `${TRAIL_PART}/${n}`)).toBe(false);
    const turnsAlone = picture(trailFire(bookOf(TURNS), bright, CAP, STAMP, BAND), bent);
    for (const p of turnsAlone) expect(SOFT.some((n) => p.frame === `${TRAIL_PART}/${n}`)).toBe(false);
  });
});

describe('the notch of a turn is filled', () => {
  const half = W / 2;
  /** Two stamps that meet at the middle of the ground, the second turned by `deg` to the right of the first (down the screen). */
  const bent = (deg: number): WorldItem[] => run([[-LONG, 0], [0, 0], [LONG * Math.cos((deg * Math.PI) / 180), LONG * Math.sin((deg * Math.PI) / 180)]]);
  /** The places of the three bare pieces of a turn to the right by `deg`: the outer wedge, the outer half of the second stamp's head, the inner triangle. */
  function bare(deg: number): { wedge: [number, number][]; head: [number, number][]; inner: [number, number][] } {
    const th = (deg * Math.PI) / 180, c = Math.cos(th), s = Math.sin(th);
    const wedge: [number, number][] = [], head: [number, number][] = [], inner: [number, number][] = [];
    // the outer side of a turn to the right is the left of both ways: up the screen of the first stamp
    for (let k = 1; k <= 5; k++) for (let j = 1; j <= 5; j++) {
      const r = (0.1 + 0.08 * k) * half, a = -Math.PI / 2 + (th * j) / 6;
      wedge.push([r * Math.cos(a), r * Math.sin(a)]);
      // along the second stamp's way from the joint, on its outer half: across (s, -c)
      const u = (half * s * j) / 6, v = (0.1 + 0.08 * k) * half;
      head.push([u * c + v * s, u * s - v * c]);
      // the inner triangle: from the joint, along the second way to half * sin, across the inner side to the first stamp's end line
      const ui = (half * s * (j + 1)) / 7, vi = ((ui * c) / s) * (k / 7);
      inner.push([ui * c - vi * s, ui * s + vi * c]);
    }
    return { wedge, head, inner };
  }
  for (const deg of [30, 45, 90]) {
    it(`a turn of ${deg} degrees: its outer wedge, the outer half of the stamp that turns and the inner triangle carry fire; in THE CONTROL they are bare`, () => {
      const laid = picture(cured, bent(deg)), was = picture(before, bent(deg));
      const at = bare(deg);
      expect(meanAt(was, at.wedge)).toBe(0);
      expect(meanAt(laid, at.wedge)).toBeGreaterThan(0.5 * CAP);
      expect(meanAt(was, at.head)).toBe(0);
      expect(meanAt(laid, at.head)).toBeGreaterThan(0.5 * CAP);
      if (deg < 90) {
        expect(meanAt(was, at.inner)).toBe(0);
        expect(meanAt(laid, at.inner)).toBeGreaterThan(0.5 * CAP);
      }
    });
  }
  // THE TURN OVER A RIGHT ANGLE (the keeper's row O2740, "a sharper turn not seen"). MEASURED on the game's own page
  // (the wide window, the Fireball's ride, seed 20261202, Dec 12, 2026, 4:55 AM MT): a steer of 90 degrees draws a
  // joint of 94.9 (the trail is laid behind the rider's middle and swings out as he turns), and at 94.9 and at 138.3
  // the trail was BROKEN: bare ground from the joint to where the stamp that turns is clear of the other across its
  // whole width. Such a stamp doubles back under the other: its own seam lies inside the other's picture, so its outer
  // half was held to share a place from the joint on and nothing of it was laid, and its inner triangle was laid for a
  // turn under a right angle alone.
  /**
   * The places of the band of the stamp that gives way (the one listed second: `second` true the stamp that turns, false
   * the stamp before it), from the joint to where it is clear of the other stamp's picture across its whole width, that
   * lie on no place of that picture (a sixteenth of the band off it at the least): what it must carry itself.
   * `side`: 1 a turn to the right (down the screen), -1 to the left.
   */
  function doubledBack(deg: number, side: 1 | -1, second: boolean): [number, number][] {
    const th = (deg * Math.PI) / 180;
    const f = FRAMES.get(`${TRAIL_PART}/trail`)!, high = f.hL * (W / BAND), lo = -f.ay * high, hi = (1 - f.ay) * high;
    // each stamp by its start and its way; a picture lies from its start along its way for LONG and from `lo` to `hi` to the right of it
    const first = { x: -LONG, y: 0, wx: 1, wy: 0 }, turned = { x: 0, y: 0, wx: Math.cos(th), wy: side * Math.sin(th) };
    const other = second ? first : turned;
    const inOther = (x: number, y: number, off: number): boolean => {
      const along = (x - other.x) * other.wx + (y - other.y) * other.wy, across = -(x - other.x) * other.wy + (y - other.y) * other.wx;
      return along > -off && along < LONG + off && across > lo - off && across < hi + off;
    };
    // the giver's band from the joint: along (gx, gy) away from the joint, across to the right of its own way
    const g = second ? { x: turned.wx, y: turned.wy, flip: 1 } : { x: -1, y: 0, flip: -1 };
    const place = (u: number, v: number): [number, number] => [u * g.x - v * g.y * g.flip, u * g.y + v * g.x * g.flip];
    let clear = 0;
    for (let i = 1; i <= 400; i++) {
      const u = (LONG * i) / 400;
      if ([lo, lo / 2, 0, hi / 2, hi].some((v) => inOther(...place(u, v), 0))) clear = u;
    }
    const out: [number, number][] = [];
    for (let i = 0; i < 36; i++) for (let j = -4; j <= 4; j++) {
      const [x, y] = place((clear * (i + 0.5)) / 36, 0.15 * half * j + half / 37);
      if (!inOther(x, y, W / 16)) out.push([x, y]);
    }
    return out;
  }
  /** Of the places given, the share at which under a tenth of the cap is drawn: bare ground. */
  const bareShare = (laid: readonly Laid[], places: readonly (readonly [number, number])[]): number => places.filter(([x, y]) => drawnAt(laid, x, y) < 0.1 * CAP).length / places.length;
  const bentBy = (deg: number, side: 1 | -1): WorldItem[] => bent(deg).map((st) => ({ ...st, y: st.y * side, y2: st.y2 * side }));
  for (const deg of [94.9, 110, 120, 130]) {
    it(`a turn of ${deg} degrees, over a right angle: the stamp laid second carries fire from the joint on wherever it lies on no place of the other, at no more than one place in twenty bare; THE CONTROL, the pack without the pieces of a turn, fails the same assertion`, () => {
      for (const side of [1, -1] as const) for (const second of [true, false]) {
        const at = doubledBack(deg, side, second), list = second ? bentBy(deg, side) : [...bentBy(deg, side)].reverse();
        const said = `${side > 0 ? 'to the right' : 'to the left'}, ${second ? 'the oldest first' : 'the newest first'}`;
        expect(at.length, said).toBeGreaterThan(40);
        // the control lays what the band rule alone lays there (the free half past the crossing) and no piece of the turn
        expect(bareShare(picture(before, list), at), `${said}, THE CONTROL`).toBeGreaterThan(0.05);
        const laid = picture(cured, list);
        expect(meanAt(laid, at), `${said}, mean`).toBeGreaterThan(0.5 * CAP);
        expect(bareShare(laid, at), `${said}, bare`).toBeLessThanOrEqual(0.05);
      }
    });
  }
  // A wedge's slant is cut to lie on its mirrored self: it falls to nothing over a few px to EITHER side of its line
  // (cut_ends.py, FAN_FADE), so against any other piece it lies over that piece and the two pass the cap there. TRIED
  // (Dec 12, 2026) and left: one wedge drawn as wide as the head, its slant on the corner's triangle; MEASURED by the
  // rides below, 0.3738 drawn at a turn of 135 degrees where the cap is 0.35.
  it('of a turn over a right angle every wedge is laid with its mirrored fellow, at the same point, as large and as wide', () => {
    for (const deg of [94.9, 110, 120, 130]) for (const side of [1, -1] as const) for (const list of [bentBy(deg, side), [...bentBy(deg, side)].reverse()]) {
      const fans = picture(cured, list).filter((p) => p.frame.startsWith(`${TRAIL_PART}/fan-`) && !p.add);
      const sets = new Map<string, number[]>();
      for (const p of fans) {
        const key = [p.frame, p.x.toFixed(9), p.y.toFixed(9), Math.abs(p.sx).toFixed(9), p.sy.toFixed(9)].join(' ');
        sets.set(key, [...(sets.get(key) ?? []), Math.sign(p.sx)]);
      }
      // more wedges than the outer wedge alone lays: the head's
      expect(sets.size, `${deg} ${side}`).toBeGreaterThan(1);
      for (const [key, signs] of sets) expect(signs.reduce((a, b) => a + b, 0), `${deg} ${side}: ${key}`).toBe(0);
    }
  });
  // LAID WHOLE (`TRAIL_ENDS.wholeOverDeg`, a PICK): sharper than that a stamp gives way to nothing of the stamp it
  // joins. Each of the two is its whole picture from end to end, and of the pieces of a turn the outer wedge alone
  // is laid; where the two lie on each other the scene's layer holds the cap (below, "the ends and the turns hold
  // the cap"). The joint an eight-way steer draws at 138.3 degrees is of these.
  const isStampOf = (p: Laid): boolean => ['trail', ...SOFT].some((n) => p.frame === `${TRAIL_PART}/${n}`) || p.frame.startsWith(`${TRAIL_PART}/mend-`);
  const isWedge = (p: Laid): boolean => p.frame.startsWith(`${TRAIL_PART}/fan-`);
  for (const deg of [TRAIL_ENDS.wholeOverDeg + 1, 138.3, 150, 160, 170, 180]) {
    it(`a turn of ${deg} degrees, sharper than the pick: each stamp is laid whole from end to end, with the outer wedge alone; THE CONTROL, a degree under the pick, is laid of the pieces of a turn`, () => {
      for (const side of [1, -1] as const) for (const second of [true, false]) {
        const list = second ? bentBy(deg, side) : [...bentBy(deg, side)].reverse(), said = `${side > 0 ? 'to the right' : 'to the left'}, ${second ? 'the oldest first' : 'the newest first'}`;
        const laid = picture(cured, list).filter((p) => !p.add);
        // nothing but the stamps' own pictures and wedges; every stamp's picture as long as the stamp
        expect(laid.filter((p) => !isStampOf(p) && !isWedge(p)).map((p) => p.frame), said).toEqual([]);
        for (const p of laid.filter(isStampOf)) expect(Math.abs(p.sx), `${said}, ${p.frame}`).toBeCloseTo(LONG, 9);
        // the wedges: at the joint, swept round its outer side, none elsewhere (at the about turn the stamp that turns
        // ends on the other's start, and that is a joint too)
        const wedges = laid.filter(isWedge);
        expect(wedges.length, said).toBeGreaterThan(0);
        for (const p of wedges) expect(Math.min(Math.hypot(p.x, p.y), deg === 180 ? Math.hypot(p.x + LONG, p.y) : Infinity), `${said}, ${p.frame}`).toBeLessThanOrEqual(1e-9);
        const under = (second ? bentBy(TRAIL_ENDS.wholeOverDeg - 1, side) : [...bentBy(TRAIL_ENDS.wholeOverDeg - 1, side)].reverse());
        expect(picture(cured, under).some((p) => !p.add && !isStampOf(p) && !isWedge(p)), `${said}, THE CONTROL`).toBe(true);
      }
    });
  }
  /**
   * THE LONGEST RUN OF BARE GROUND along the stamp laid second (`second`: the stamp that turns; else the stamp before
   * it), in widths of the band: from the joint to four fifths of its length, on three lines (half way to either edge,
   * and its middle, a thirty-seventh of the half band off the seam of its two halves as `doubledBack` reads), UNDER THE
   * OTHER STAMP'S PICTURE TOO, which `doubledBack` leaves out. Bare as `bareShare` says it: under a tenth of the cap.
   */
  function longestBare(deg: number, side: 1 | -1, second: boolean): number {
    const th = (deg * Math.PI) / 180;
    const f = FRAMES.get(`${TRAIL_PART}/trail`)!, high = f.hL * (W / BAND), lo = -f.ay * high, hi = (1 - f.ay) * high;
    const g = second ? { x: Math.cos(th), y: side * Math.sin(th), flip: 1 } : { x: -1, y: 0, flip: -1 };
    const laid = picture(cured, second ? bentBy(deg, side) : [...bentBy(deg, side)].reverse());
    const STEPS = 400, to = 0.8 * LONG;
    let most = 0;
    for (const v of [lo / 2, half / 37, hi / 2]) {
      let now = 0;
      for (let i = 0; i < STEPS; i++) {
        const u = (to * (i + 0.5)) / STEPS;
        now = drawnAt(laid, u * g.x - v * g.y * g.flip, u * g.y + v * g.x * g.flip) < 0.1 * CAP ? now + 1 : 0;
        if (now > most) most = now;
      }
    }
    return (most * to) / STEPS / W;
  }
  /** Every turn and listing of a joint of `deg` degrees: the longest of their longest bare runs. */
  const longestBareOf = (deg: number): number => Math.max(...([1, -1] as const).flatMap((side) => [true, false].map((second) => longestBare(deg, side, second))));
  // PICK (no line of the plan gives a width; kit/FAULTS.md, "visible seam or edge", "empty or unfinished area"): a run
  // of bare ground across the trail is a break where it is longer than a tenth of the band. MEASURED by this reading
  // on Dec 12, 2026: 0.06 of the band at the most at the joints of 50 degrees and under, 0.14 to 0.38 at those of 55
  // and over; on the stills of the game at joints of 94.9 and 138.3 degrees the same runs stand in the drawn picture
  // (assets-src/fx-trail/proof/turn-strip-wide-d275e39b.measures.json).
  const BREAK = W / 10;
  it('a joint of 50 degrees and under: the stamp laid second shows no run of bare ground longer than a tenth of the band, under the other stamp\'s picture or beside it; a straight run none at all', () => {
    expect(longestBareOf(0)).toBe(0);
    for (const deg of [10, 20, 30, 40, 45, 48.7, 50]) expect(longestBareOf(deg) * W, `${deg}`).toBeLessThanOrEqual(BREAK);
  });
  // RED BEFORE THE CURE (the keeper's row O2740, what fx155 left open; the commit c83f8680 holds it red): a stamp gave
  // way to the other stamp's WHOLE picture, the thin flames outside its band included, so where the stamp laid second
  // came out from under them the ground showed between them. THE CURE: it gives way to the other's BAND alone
  // (mutations.ts, `bandOf`), and to the stamps it joins alone.
  it('a joint of 55 degrees and over, under a right angle and over it: the stamp laid second shows no run of bare ground longer than a tenth of the band', () => {
    // every joint read, and the broken ones said together: the joint's degrees and its longest run in widths of the band
    const broken = [55, 60, 70, 80, 90, 94.9, 110, 120, 130, 138.3, 150, 160].map((deg) => [deg, Number(longestBareOf(deg).toFixed(3))] as const).filter(([, run]) => run * W > BREAK);
    expect(broken).toEqual([]);
  });
  /**
   * THE SAME READING ON A RUN OF FOUR STAMPS, the turn in its middle, `long` each: along the two stamps to one side of
   * the joint (`after`: those that follow it; else those before it, read back from the joint), to nine tenths of the
   * two, on four lines (half way to either edge and a thirty-seventh of the half band to either side of the seam).
   */
  function longestBareOfRun(deg: number, long = LONG, painter: WorldPainter = cured): number {
    const th = (deg * Math.PI) / 180;
    const f = FRAMES.get(`${TRAIL_PART}/trail`)!, high = f.hL * (W / BAND), lo = -f.ay * high, hi = (1 - f.ay) * high;
    const STEPS = 720, to = 1.8 * long;
    let most = 0;
    for (const side of [1, -1] as const) {
      const cx = Math.cos(th), cy = side * Math.sin(th);
      const its = run([[-2 * long, 0], [-long, 0], [0, 0], [long * cx, long * cy], [2 * long * cx, 2 * long * cy]]);
      for (const list of [its, [...its].reverse()]) {
        const laid = picture(painter, list);
        for (const g of [{ x: cx, y: cy, flip: 1 }, { x: -1, y: 0, flip: -1 }]) for (const v of [lo / 2, -half / 37, half / 37, hi / 2]) {
          let now = 0;
          for (let i = 0; i < STEPS; i++) {
            const u = (to * (i + 0.5)) / STEPS;
            now = drawnAt(laid, u * g.x - v * g.y * g.flip, u * g.y + v * g.x * g.flip) < 0.1 * CAP ? now + 1 : 0;
            if (now > most) most = now;
          }
        }
      }
    }
    return (most * to) / STEPS / W;
  }
  // THE LENGTHS A STAMP HAS IN THE GAME: a stamp is what the mount covers in one beat of the trail, so the longest is
  // the plan's fastest mount by that beat (both read by name); read here at an eighth, a quarter, a half, three
  // quarters and the whole of it, and at the picture's own length. NOT CLAIMED: stamps shorter than that eighth (a
  // mount all but standing), where four stamps are shorter than the band is wide and this reading runs past the
  // run's own start.
  const LONGEST = settingNumber('mount_speed_cap_L_s') * (settingNumbers('mutation_fire_trail_cadence')[0] ?? 0);
  const LENGTHS = [LONG, LONGEST / 8, LONGEST / 4, LONGEST / 2, (3 * LONGEST) / 4, LONGEST];
  const JOINTS = [0, 10, 20, 30, 45, 48.7, 60, 70, 80, 90, 94.9, 110, 120, 125, 130, TRAIL_ENDS.wholeOverDeg - 1, TRAIL_ENDS.wholeOverDeg + 1, 138.3, 150, 160, 170, 180];
  it('on a run of four stamps, short stamps and long, at every joint from a straight run to the about turn: no run of bare ground longer than a tenth of the band, on the stamps before the joint or after it', () => {
    const broken: string[] = [];
    let most = 0;
    for (const long of LENGTHS) for (const deg of JOINTS) {
      const got = longestBareOfRun(deg, long);
      most = Math.max(most, got);
      if (got * W > BREAK) broken.push(`${(long / W).toFixed(2)} of the band long, ${deg} degrees: ${got.toFixed(3)}`);
    }
    expect(broken).toEqual([]);
    // MEASURED Dec 12, 2026: 0.094 of the band at the most (stamps as long as the picture, 125 degrees)
    expect(most * W).toBeLessThanOrEqual(BREAK);
  }, 240_000);
  it('THE CONTROL of that reading: the pack without the pieces of a turn shows a run of bare ground longer than a tenth of the band at every joint read', () => {
    // MEASURED Dec 12, 2026: 0.43 of the band at 60 degrees, 0.50 at 90, 0.54 at 94.9, 0.87 at 120, 0.51 at 130
    for (const deg of [60, 90, 94.9, 120, 130]) expect(longestBareOfRun(deg, LONG, before) * W, `${deg}`).toBeGreaterThan(BREAK);
  }, 60_000);
  /**
   * ROUND A JOINT, on a circle about it of radius `r`, under half the band: the longest run of bare ground along the
   * circle, in widths of the band (bare as `bareShare` says it: under a tenth of the cap). At a joint laid of the
   * pieces of a turn every place of such a circle lies on one of the two stamps, on a wedge or on a triangle, so a
   * run of bare ground on it is A SLIT BETWEEN TWO PIECES, which the readings along a stamp cross at one step or miss.
   */
  function ringBare(laid: readonly Laid[], r: number): number {
    const n = Math.ceil((2 * Math.PI * r) / (W / 1000));
    const bare: boolean[] = [];
    for (let i = 0; i < n; i++) bare.push(drawnAt(laid, r * Math.cos((2 * Math.PI * i) / n), r * Math.sin((2 * Math.PI * i) / n)) < 0.1 * CAP);
    let most = 0, now = 0;
    for (let i = 0; i < 2 * n; i++) { now = bare[i % n] ? now + 1 : 0; if (now > most) most = now; }
    return (Math.min(most, n) * 2 * Math.PI * r) / n / W;
  }
  /** Six circles round a joint, from three tenths of the half band to eight tenths, both turns and both listings: the longest run of bare ground on any of them. */
  const slitOf = (deg: number, painter: WorldPainter = cured): number => Math.max(...([1, -1] as const).flatMap((side) => [bentBy(deg, side), [...bentBy(deg, side)].reverse()].flatMap((list) => {
    const laid = picture(painter, list);
    return [3, 4, 5, 6, 7, 8].map((j) => ringBare(laid, (j * half) / 10));
  })));
  // PICK (no line of the plan gives a width; kit/FAULTS.md, "visible seam or edge"): a slit is a run of bare ground
  // through the trail wider than HALF A PX OF THE PACK'S OWN PICTURE; under that the screen's own reading between
  // two px closes it.
  const SLIT = (() => { const f = FRAMES.get(`${TRAIL_PART}/trail`)!; return ((f.wL / f.width) * (W / BAND)) / 2; })();
  // The joints laid of the pieces of a turn, and the straight run. NOT CLAIMED here: the joints laid whole (over
  // `wholeOverDeg`), which lay no triangle; the readings of the run of four hold those.
  const PIECED = [0, 5, ...JOINTS.filter((deg) => deg > 0 && deg < TRAIL_ENDS.wholeOverDeg)];
  // RED BEFORE THE CURE (what the sheet of fx156 named itself, the step at 94.9): a triangle of a turn is cut with
  // its fire beginning `triZeroPx` of the picture INSIDE its own long side (assets-src/fx-trail/cut_ends.py, set on
  // Dec 10, 2026 to hold the cap by the painter alone) and was laid with that side ON the hard edge of the piece
  // beside it, so a line of bare ground ran through the trail along it. MEASURED by this reading on Dec 12, 2026,
  // the widest on any circle in widths of the band: 0.007 at 5 degrees, 0.013 at 10, 0.022 at 20, 0.030 at 30, 0.008
  // to 0.012 at 45 to 70 and at 94.9 to 134; under the pick at 0, 80 and 90. On the drawn stills of the game at 48.7
  // and at 94.9 degrees the same line stands, 1 px of bare ground wide. THE CURE (mutations.ts, `triGrow`): a
  // triangle is laid larger about its right angle by as much as brings the first of its fire ON its line.
  it('round a joint laid of the pieces of a turn, on six circles within the band: no slit of bare ground between two pieces wider than half a px of the pack\'s picture; nor on a straight run', () => {
    // every joint read, and the slit ones said together: the joint's degrees and its widest slit in widths of the band
    const slit = PIECED.map((deg) => [deg, Number(slitOf(deg).toFixed(4))] as const).filter(([, run]) => run * W > SLIT);
    expect(slit).toEqual([]);
  });
  it('THE CONTROL of that reading: the pack without the pieces of a turn shows a run of bare ground on those circles wider than that at every joint read', () => {
    for (const deg of [30, 45, 60, 90, 94.9, 120, 130]) expect(slitOf(deg, before) * W, `${deg}`).toBeGreaterThan(SLIT);
  });
  // THE POINT OF THE WEDGES (the fault the sheet of fx158 named itself, the dot at a joint; kit/FAULTS.md, "empty or
  // unfinished area"): every wedge of a turn is cut bare at its point, where it is under FAN_TIP px of the picture
  // wide (assets-src/fx-trail/cut_ends.py l.56; whole at twice that), and every wedge of a joint is laid with its
  // point ON the joint, so the bare points meet there as a hole of bare ground on the outer side of the turn. The
  // six circles of `slitOf` begin at three tenths of the half band and pass outside it; these six lie within it.
  // NOT CLAIMED: the points of the wedges laid round the crossing of a turn over a right angle, away from the joint.
  /** Six circles close about a joint, from a fortieth of the half band to a quarter of it, both turns and both listings: the longest run of bare ground on any of them. */
  const pointOf = (deg: number, painter: WorldPainter = cured): number => Math.max(...([1, -1] as const).flatMap((side) => [bentBy(deg, side), [...bentBy(deg, side)].reverse()].flatMap((list) => {
    const laid = picture(painter, list);
    return [0.25, 0.5, 1, 1.5, 2, 2.5].map((j) => ringBare(laid, (j * half) / 10));
  })));
  it('close about a joint, on six circles from a fortieth of the half band to a quarter of it: no run of bare ground wider than half a px of the pack\'s picture, at every joint from a straight run to the about turn', () => {
    // every joint read, and the holed ones said together: the joint's degrees and its widest run in widths of the band
    const holed = [0, 5, ...JOINTS.filter((deg) => deg > 0)].map((deg) => [deg, Number(pointOf(deg).toFixed(4))] as const).filter(([, run]) => run * W > SLIT);
    expect(holed).toEqual([]);
  }, 60_000);
  it('THE CONTROL of that reading: the pack without the pieces of a turn shows a run of bare ground on those six close circles wider than that at every joint read', () => {
    for (const deg of [30, 45, 90, 120]) expect(pointOf(deg, before) * W, `${deg}`).toBeGreaterThan(SLIT);
  });
  // EVERY CIRCLE. The six above stand a fortieth of the half band apart and more, and a RING of bare ground between
  // two of them is not read: MEASURED on Dec 12, 2026 with copies that reached 1.5 times what a wedge leaves bare, a
  // ring about every joint of narrow wedges from 1.36 to 1.5 of the bare, which the outermost of the six alone
  // crossed (red at 10, 20 and 110 degrees, green at 5). So a circle is read every half px of the pack's picture,
  // from half a px to three tenths of the half band, where the circles of `slitOf` begin.
  const circlesOf = (deg: number, radii: readonly number[], lay: (laid: Laid[]) => Laid[] = (laid) => laid): number => Math.max(...([1, -1] as const).flatMap((side) => [bentBy(deg, side), [...bentBy(deg, side)].reverse()].flatMap((list) => {
    const laid = lay(picture(cured, list));
    return radii.map((r) => ringBare(laid, r));
  })));
  const EVERY = (() => { const out: number[] = []; for (let r = SLIT; r <= 0.3 * half; r += SLIT) out.push(r); return out; })();
  const SIX = [0.25, 0.5, 1, 1.5, 2, 2.5].map((j) => (j * half) / 10);
  it('close about a joint, on every circle half a px of the pack\'s picture apart, from half a px to three tenths of the half band: no run of bare ground wider than half a px, at every joint from a straight run to the about turn', () => {
    const holed = [0, 5, ...JOINTS.filter((deg) => deg > 0)].map((deg) => [deg, Number(circlesOf(deg, EVERY).toFixed(4))] as const).filter(([, run]) => run * W > SLIT);
    expect(holed).toEqual([]);
  }, 240_000);
  const none = (laid: Laid[]): Laid[] => { const copies = tipCopies(laid); return laid.filter((p) => !copies.has(p)); };
  it('THE CONTROL of that reading: with the copies taken out of the wedges\' points a run of bare ground wider than that stands on those circles at every joint read', () => {
    for (const deg of [5, 10, 45, 90, 110, 138.3, 180]) expect(circlesOf(deg, EVERY, none) * W, `${deg}`).toBeGreaterThan(SLIT);
  }, 240_000);
  it('THE CONTROL of the circles: with every copy three quarters as large as the painter lays it (a reach of 1.5 for 2, and a copy in a copy by as much again) a ring of bare ground stands that the six circles do not read and every circle does, at one joint at the least of those read', () => {
    const short = (laid: Laid[]): Laid[] => {
      const copies = tipCopies(laid);
      // a copy's place among the copies of its wedge: 1 for the largest
      const nth = (c: Laid): number => [...copies].filter((p) => p.frame === c.frame && p.add === c.add && p.x === c.x && p.y === c.y && p.rot === c.rot && Math.sign(p.sx) === Math.sign(c.sx) && Math.abs(p.sy) >= Math.abs(c.sy)).length;
      return laid.map((p) => (copies.has(p) ? { ...p, sx: p.sx * 0.75 ** nth(p), sy: p.sy * 0.75 ** nth(p) } : p));
    };
    // MEASURED Dec 12, 2026 on the painter itself at a reach of 1.5: the six circles red at 10, 20 and 110 degrees and green at the other nineteen joints
    const hidden = [5, 8, 14, 30, 45, 60, 90, 134].filter((deg) => circlesOf(deg, SIX, short) * W <= SLIT && circlesOf(deg, EVERY, short) * W > SLIT);
    expect(hidden.length).toBeGreaterThan(0);
  }, 240_000);
  it('a copy in a wedge\'s point is that wedge made small: the same frame, point, turn, mirror and alpha, small both ways alike, each as small again as the one before, the first reaching no farther than where its wedge is whole; every wedge at the joint has one, and the wedges round the crossing of a turn over a right angle have none', () => {
    for (const deg of [10, 45, 90, 110, 130, 150]) for (const side of [1, -1] as const) for (const list of [bentBy(deg, side), [...bentBy(deg, side)].reverse()]) {
      const laid = picture(cured, list), copies = tipCopies(laid);
      const fans = laid.filter((p) => p.frame.startsWith(`${TRAIL_PART}/fan-`) && !p.add);
      for (const w of fans.filter((p) => !copies.has(p))) {
        const said = `${deg} ${side} ${w.frame} turned ${w.rot.toFixed(3)}`;
        const mine = fans.filter((p) => copies.has(p) && p.frame === w.frame && p.x === w.x && p.y === w.y && p.rot === w.rot && Math.sign(p.sx) === Math.sign(w.sx)).sort((a, b) => Math.abs(b.sy) - Math.abs(a.sy));
        // the joint lies at the middle of the ground (`bent`)
        if (Math.hypot(w.x, w.y) < 1e-9) expect(mine.length, said).toBeGreaterThan(0); else expect(mine.length, said).toBe(0);
        if (!mine.length) continue;
        // what the wedge's frame is cut bare for, of its own height (cut_ends.py: under `fanTipPx` px wide); whole at twice that
        const name = w.frame.slice(TRAIL_PART.length + 1) as 'fan-a' | 'fan-b' | 'fan-a-thin' | 'fan-b-thin';
        const bare = ends.fanTipPx / (Math.tan((ends.fanDeg * Math.PI) / 180) / (name.endsWith('-thin') ? ends.thinBy : 1)) / ends.pieces[name].high;
        const first = Math.abs(mine[0]!.sy) / Math.abs(w.sy);
        expect(first, said).toBeLessThanOrEqual(2 * bare + 1e-9);
        let was = 1;
        for (const c of mine) {
          const by = Math.abs(c.sy) / Math.abs(w.sy);
          expect(Math.abs(c.sx) / Math.abs(w.sx), said).toBeCloseTo(by, 9);
          expect([c.alpha, c.ax, c.ay], said).toEqual([w.alpha, w.ax, w.ay]);
          expect(by / was, said).toBeCloseTo(first, 9);
          was = by;
        }
      }
    }
  });
  it('a turn of exactly a right angle is laid as it was: no piece of the turn over a right angle', () => {
    const laid = picture(cured, bent(90));
    expect(laid.filter((p) => p.frame.startsWith(`${TRAIL_PART}/tri-`)).length).toBe(0);
    // four wedges as it was, and in the point of each its one copy (`tipCopies`)
    const copies = tipCopies(laid);
    expect(laid.filter((p) => p.frame.startsWith(`${TRAIL_PART}/fan-`) && !p.add && !copies.has(p)).length).toBe(4);
    expect(laid.filter((p) => !p.add && copies.has(p)).length).toBe(4);
  });
  it('a turn to the left is filled as a turn to the right is, and so is a turn listed the newest first', () => {
    const flip = (its: WorldItem[]): WorldItem[] => its.map((s) => ({ ...s, y: -s.y, y2: -s.y2 }));
    const at = bare(45);
    const up = (ps: [number, number][]): [number, number][] => ps.map(([x, y]) => [x, -y]);
    const left = picture(cured, flip(bent(45)));
    for (const ps of [at.wedge, at.head, at.inner]) expect(meanAt(left, up(ps))).toBeGreaterThan(0.5 * CAP);
    const back = picture(cured, [...bent(45)].reverse());
    // listed the newest first it is the OLDER stamp that is laid second and gives way: the wedge is filled all the same
    expect(meanAt(back, at.wedge)).toBeGreaterThan(0.5 * CAP);
  });
  it('a straight run lays no piece of a turn', () => {
    const laid = picture(cured, run([[0, 0], [LONG, 0], [2 * LONG, 0]]));
    for (const p of laid) expect(TURNS.some((n) => p.frame === `${TRAIL_PART}/${n}`)).toBe(false);
  });
});

// THE SHALLOW TURN (seen on the game's own page, the Fireball's ride on Borderland Keep level 1 in the iPad's window,
// step 1,100, a turn of 14 degrees): the fill of a turn was laid of whole squares, triangles and wedges drawn as
// short as the sliver they fill, a square squeezed to a quarter of its length and less, and the fire's cracks read
// there as a patch of fine hatching across the trail (kit/FAULTS.md: stretched or smeared surface). So every piece
// has a narrow fellow, cut by the script, and of the two the painter lays the one nearer its own shape.
// THE BOUND (a PICK of this test, a share of a picture's own shape, no length of the game): no piece of a turn is
// drawn under half as long or as wide as the pack holds it, nor over twice. NOT CLAIMED: a turn under 8 degrees,
// whose sliver is under an eighth of a square long (a few px of a window), and the inner triangle of a turn over
// 45 degrees, which is squeezed across the band and not along it; and the copies in a wedge's point (`tipCopies`),
// which are the wedge made small both ways ALIKE by design, its shape kept: their own clause holds them.
describe('the pieces of a shallow turn are laid near their own shape', () => {
  const HALF = 0.5, TWICE = 2, SLACK = 1e-9;
  const isOf = (p: Laid, names: readonly string[]): boolean => names.some((n) => p.frame === `${TRAIL_PART}/${n}`);
  for (const deg of [8, 10, 14, 20, 30, 45]) {
    for (const [way, list] of [['to the right', (its: WorldItem[]) => its], ['to the left', (its: WorldItem[]) => its.map((x) => ({ ...x, y: -x.y, y2: -x.y2 }))], ['listed the newest first', (its: WorldItem[]) => [...its].reverse()]] as const) {
      it(`a turn of ${deg} degrees ${way}: every square, triangle and wedge of its fill, the copies in a wedge's point apart, is drawn between half and twice its own shape, both ways`, () => {
        const th = (deg * Math.PI) / 180;
        const laid = picture(cured, list(run([[-LONG, 0], [0, 0], [LONG * Math.cos(th), LONG * Math.sin(th)]])));
        // what a length of the pack's picture is drawn at: a stamp's own picture, its height drawn by its height on the pack
        const whole = laid.find((p) => isOf(p, ['trail', ...SOFT]))!;
        const k = Math.abs(whole.sy) / FRAMES.get(whole.frame)!.hL;
        const copies = tipCopies(laid);
        const fill = laid.filter((p) => !isOf(p, ['trail', ...SOFT]) && !copies.has(p));
        expect(fill.length).toBeGreaterThan(0);
        for (const p of fill) {
          const f = FRAMES.get(p.frame)!;
          const along = Math.abs(p.sx) / (f.wL * k), across = Math.abs(p.sy) / (f.hL * k);
          expect(along, `${p.frame} along`).toBeGreaterThanOrEqual(HALF - SLACK);
          expect(along, `${p.frame} along`).toBeLessThanOrEqual(TWICE + SLACK);
          expect(across, `${p.frame} across`).toBeGreaterThanOrEqual(HALF - SLACK);
          expect(across, `${p.frame} across`).toBeLessThanOrEqual(TWICE + SLACK);
        }
        // the copies left out above: each is its own wedge made as small along as across, so it keeps the shape the
        // lines above hold for that wedge (how small and where: the copies' own clause, under 'the notch of a turn is filled')
        expect(copies.size, 'copies at this joint').toBeGreaterThan(0);
        for (const c of copies) {
          const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-9;
          const w = laid.find((p) => !copies.has(p) && p.frame === c.frame && p.add === c.add && near(p.x, c.x) && near(p.y, c.y) && near(p.rot, c.rot) && Math.sign(p.sx) === Math.sign(c.sx));
          expect(w, `${c.frame} a copy with no wedge`).toBeDefined();
          expect(Math.abs(c.sx) / Math.abs(w!.sx), `${c.frame} a copy`).toBeCloseTo(Math.abs(c.sy) / Math.abs(w!.sy), 9);
        }
      });
    }
  }
  // THE TRIANGLE IS LAID LARGER ABOUT ITS RIGHT ANGLE (mutations.ts, `triGrow`), the narrow one by more than the whole
  // one, and the six joints read above miss the turn at which the painter changes from the one to the other: there
  // neither is drawn within half and twice its own length. A PICK of this test: a twentieth beyond either is held
  // for the growth, read at every quarter of a degree.
  it('from 8 to 45 degrees at every quarter of a degree the inner triangle is drawn along the stamp between half and twice its own shape, or no more than a twentieth beyond', () => {
    const BEYOND = 1 / 20;
    let least = Infinity, most = 0;
    for (let deg = 8; deg <= 45; deg += 0.25) {
      const th = (deg * Math.PI) / 180;
      const laid = picture(cured, run([[-LONG, 0], [0, 0], [LONG * Math.cos(th), LONG * Math.sin(th)]]));
      const whole = laid.find((p) => isOf(p, ['trail', ...SOFT]))!;
      const k = Math.abs(whole.sy) / FRAMES.get(whole.frame)!.hL;
      const tris = laid.filter((p) => isOf(p, ['tri-a', 'tri-b', 'tri-a-thin', 'tri-b-thin']));
      expect(tris.length, `${deg}`).toBeGreaterThan(0);
      for (const p of tris) {
        const along = Math.abs(p.sx) / (FRAMES.get(p.frame)!.wL * k);
        least = Math.min(least, along);
        most = Math.max(most, along);
      }
    }
    // MEASURED Dec 12, 2026: 0.495 of its own length at the least and 2.027 at the most
    expect(least).toBeGreaterThanOrEqual(HALF * (1 - BEYOND));
    expect(most).toBeLessThanOrEqual(TWICE * (1 + BEYOND));
  });
  it('the narrow pieces are crops of the same picture, nothing scaled: a strip is the middle of its square px for px, a narrow triangle and wedge no more than the picture', () => {
    expect(ends.thinBy).toBe(TRAIL_ENDS.thinBy);
    const pieces = ends.pieces as unknown as Record<string, { size: number[]; paintedColumns: number[]; columnsOfTrail: number[]; rowsOfTrail: number[]; anchor: number[]; high?: number }>;
    for (const h of ['a', 'b']) {
      const square = pieces[`side-${h}`]!, side = square.size[0]!;
      for (const [n, by] of [[`side-${h}-thin`, ends.thinBy], [`side-${h}-slim`, ends.slimBy], [`tri-${h}-thin`, ends.thinBy]] as const) {
        const strip = pieces[n]!;
        // a `by`-th of the square, to the next whole px, of its middle, as high as it and anchored as it
        expect(strip.size, n).toEqual([Math.ceil(side / by), side]);
        expect(strip.columnsOfTrail[0]! - square.columnsOfTrail[0]!, n).toBe(Math.floor((side - strip.size[0]!) / 2));
        expect([strip.rowsOfTrail, strip.anchor], n).toEqual([square.rowsOfTrail, square.anchor]);
      }
      // the painter reads a strip's length off its frame: no column of it is trimmed by the packer
      for (const n of [`side-${h}-thin`, `side-${h}-slim`]) expect(pieces[n]!.paintedColumns, n).toEqual([0, pieces[n]!.size[0]]);
      const thin = FRAMES.get(`${TRAIL_PART}/side-${h}-thin`)!, whole = FRAMES.get(`${TRAIL_PART}/side-${h}`)!;
      expect(thin.wL / whole.wL).toBeCloseTo(pieces[`side-${h}-thin`]!.size[0]! / side, 6);
      // the narrow wedge: its tangent the wedge's by `thinBy`, as wide as that angle is at the square's height and the fade more
      const fan = pieces[`fan-${h}-thin`]!;
      expect(fan.size).toEqual([Math.ceil((side * Math.tan((TRAIL_ENDS.fanDeg * Math.PI) / 180)) / ends.thinBy + ends.fanFadePx), side]);
      expect([fan.rowsOfTrail, fan.anchor, fan.high]).toEqual([square.rowsOfTrail, square.anchor, side]);
    }
  });
  it('a pack that holds the pieces of a turn without their narrow fellows, or with a part of them, lays a shallow turn of the whole pieces alone, as before the fourth cut', () => {
    const th = (14 * Math.PI) / 180;
    const its = run([[-LONG, 0], [0, 0], [LONG * Math.cos(th), LONG * Math.sin(th)]]);
    const whole = picture(trailFire(bookOf(NEW), bright, CAP, STAMP, BAND), its);
    expect(whole.some((p) => isOf(p, NARROW))).toBe(false);
    expect(whole.some((p) => isOf(p, NEW.slice(5)))).toBe(true);
    expect(picture(trailFire(bookOf([...NEW, ...NARROW.slice(1)]), bright, CAP, STAMP, BAND), its)).toEqual(whole);
    // and with them a shallow turn is laid of narrow pieces, where the whole pieces lay
    const narrow = picture(cured, its);
    expect(narrow.some((p) => isOf(p, NARROW))).toBe(true);
    expect(narrow.length).toBeGreaterThanOrEqual(whole.length);
  });
});

// game-plan/BALANCE-weapons.md l.1211: ground effects "never draw above this opacity anywhere". The ends and the
// turns lay more pictures at one place than a stamp did, and since the cure of O2740 a stamp gives way to the band
// of the stamps it joins alone (mutations.ts, `bandOf`): thin flames lie over a band, and a trail that crosses
// itself or doubles back lies band on band. The scene shows every ground look in one layer at the plan's most
// (kit/REQUESTS.md R70; src/scenes/level/view.ts, GROUND_LAYER): read on the pack's own px AS THAT LAYER SHOWS IT
// (`shownAt`), nothing passes the cap. SAID AS IT IS: by the layer's rule that reading cannot pass the cap whatever
// is laid, so it holds nothing of this painter. WHAT THIS PAINTER ANSWERS FOR IS READ WITH NO LAYER (`drawnAt`), and
// each of the twenty rides below is held by that reading to bounds with a name (the lead's word of Dec 12, 2026,
// 7:38 AM MT: "each of the twenty rides is held by a clause that can fail (a reading with no layer, or a named
// bound)"); THE CONTROL at the foot lays every stamp twice and each bound of each ride names it.
describe('the ends and the turns hold the cap', () => {
  const ways = (degs: readonly number[]): [number, number][] => {
    const out: [number, number][] = [[0, 0]];
    let a = 0;
    for (const d of [0, ...degs]) { a += (d * Math.PI) / 180; const [x, y] = out[out.length - 1]!; out.push([x + LONG * Math.cos(a), y + LONG * Math.sin(a)]); }
    return out;
  };
  const rides: [string, readonly number[]][] = [
    ['straight', [0, 0]], ['a slow curve', [10, 10, 10]], ['45 and back', [45, -45]], ['two right angles', [90, 90]], ['a square, back onto itself', [90, 90, 90, 90]],
    ['135', [135]], ['about turn', [180]], ['a zigzag', [60, -120, 120, -60]], ['a tight ring', [72, 72, 72, 72, 72, 72]],
    // the turns over a right angle (the keeper's row O2740): the stamp that turns doubles back under the other
    ['just over a right angle', [94.9]], ['just over a right angle, to the left', [-94.9]], ['100 and back', [100, -100]], ['115 to the left and 125 back', [-115, 125]],
    ['150 and back', [150, -150]], ['three of 140', [140, 140, 140]], ['a hairpin', [160]],
    // the shallow turns, laid of the narrow pieces (the fourth cut)
    ['a shallow weave', [14, -14, 8, -20]], ['a curve that tightens', [6, 12, 18, 24, 30]], ['a wide ring', [22, 22, 22, 22, 22, 22, 22, 22]], ['a weave of thirteen', [13, -13, 13]],
  ];
  type Place = readonly [number, number];
  /** How far a place lies from a length. */
  const toLength = (p: Place, a: Place, b: Place): number => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  };
  /** The least way between two lengths: none where they cross. */
  const wayBetween = (a: Place, b: Place, c: Place, d: Place): number => {
    const side = (o: Place, p: Place, q: Place): number => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
    if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return 0;
    return Math.min(toLength(a, c, d), toLength(b, c, d), toLength(c, a, b), toLength(d, a, b));
  };
  /**
   * WHAT A RIDE IS, read off its own way and the painter's own rule, typed for no ride: `straight`; `of pieces`, every
   * joint laid of the pieces of a turn and no two stamps on each other; `doubled back`, a joint sharper than
   * `TRAIL_ENDS.wholeOverDeg`, laid whole over the stamp it joins; `on itself`, two stamps that do not join pass
   * within a band of each other (their bands touch).
   */
  type Kind = 'straight' | 'of pieces' | 'doubled back' | 'on itself';
  const kindOf = (degs: readonly number[], places: readonly Place[]): Kind => {
    if (degs.every((d) => d === 0)) return 'straight';
    for (let i = 0; i + 1 < places.length; i++) for (let j = i + 2; j + 1 < places.length; j++) if (wayBetween(places[i]!, places[i + 1]!, places[j]!, places[j + 1]!) < W) return 'on itself';
    return degs.some((d) => Math.abs(d) > TRAIL_ENDS.wholeOverDeg) ? 'doubled back' : 'of pieces';
  };
  /** The grid the ground is counted on: a thirty-second of the band. */
  const CELL = W / 32;
  /**
   * THE READING WITH NO LAYER of a laid ride: `most`, the most laid at one place; `over`, the ground at which more is
   * laid than the cap, in squares of a band's width, a joint; `share`, that ground as a share of the ground the trail
   * draws on at all. `fine` reads the most round every joint at a quarter of the first grid's step as well.
   */
  type Reading = { most: number; over: number; share: number };
  const reading = (laid: readonly Laid[], places: readonly Place[], fine: boolean): Reading => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of places) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    let most = 0, over = 0, drawn = 0;
    for (const [x, y] of grid(x0 - W, y0 - W, x1 + W, y1 + W, CELL)) {
      const d = drawnAt(laid, x, y);
      most = Math.max(most, d);
      if (d > 0) drawn++;
      if (d > CAP_AND_ROUNDING) over++;
    }
    if (fine) {
      for (const [x, y] of grid(x0 - W, y0 - W, x1 + W, y1 + W)) most = Math.max(most, drawnAt(laid, x, y));
      for (const [jx, jy] of places.slice(1, -1)) for (const [x, y] of grid(jx - W, jy - W, jx + W, jy + W, W / 64)) most = Math.max(most, drawnAt(laid, x, y));
    }
    return { most, over: (over * (CELL / W) ** 2) / Math.max(1, places.length - 2), share: drawn ? over / drawn : 0 };
  };
  // THE BOUNDS. Each is a PICK with its reason and what was MEASURED Dec 12, 2026 on this painter (new stamps and
  // old, listed either way), and beside it what the control reads (every stamp laid twice).
  /**
   * OF PIECES: no more ground over the cap than a fifth of a band's square a joint. It is the pick of the clause of
   * joints below said as ground: one place in twenty of the square of two bands round a joint. MEASURED 0.122 at the
   * most (45 and back, old stamps), where thin flames and a wedge's slant lie on a band; the control 1.68 at the least.
   */
  const FEW = (1 / 20) * 2 * 2;
  /**
   * DOUBLED BACK AND ON ITSELF: over the cap on less than half the ground the trail draws on. An about turn lays its
   * second stamp wholly on its first, and a trail of two stamps can lie on itself no further: MEASURED 0.444 there
   * (the soft ends and the faint flames stay under the cap), 0.164 to 0.426 on the other five; the control 0.667 at
   * the least (the hairpin).
   */
  const HALF = 1 / 2;
  /**
   * NOT ON ITSELF: no place reads more than two stamps laid wholly on each other read (a straight run laid twice,
   * read here on the same px: MEASURED 0.6080), and the rounding the cap has. MEASURED 0.5505 to 0.6081 on the fifteen
   * rides it holds (the about turn, which IS two stamps on each other, reads 0.6081); the control 0.931 at the
   * least. A trail on itself lies three and four deep (MEASURED 0.708 to 0.950) and is held by its ground alone.
   */
  const TWO_STAMPS = (() => {
    const places = ways([0, 0]), its = run(places);
    return reading(picture(cured, [...its, ...its]), places, true).most * (CAP_AND_ROUNDING / CAP);
  })();
  /** What of a ride's bounds its reading breaks: none where it holds. */
  const breaks = (kind: Kind, r: Reading): string[] => {
    const out: string[] = [];
    if (kind === 'straight') return r.most > CAP_AND_ROUNDING ? [`a straight run lays ${r.most.toFixed(3)} at a place, more than the cap`] : out;
    if (kind === 'of pieces' && r.over > FEW) out.push(`over the cap on ${r.over.toFixed(3)} of a band's square a joint, more than ${FEW.toFixed(3)}`);
    if (kind !== 'of pieces' && r.share >= HALF) out.push(`over the cap on ${r.share.toFixed(3)} of the ground it draws on, half or more`);
    if (kind !== 'on itself' && r.most > TWO_STAMPS) out.push(`${r.most.toFixed(3)} at a place, more than two stamps on each other lay (${TWO_STAMPS.toFixed(3)})`);
    return out;
  };
  const HELD: Record<Kind, string> = {
    straight: 'nothing of a straight run passes the cap',
    'of pieces': 'the cap is passed on no more than a fifth of a band\'s square a joint, and nowhere by more than two stamps laid on each other lay',
    'doubled back': 'band lies on band, said as it is: the cap is passed on more ground than the pieces of a turn may pass it on and on less than half the ground the trail draws on, and nowhere by more than two stamps laid on each other lay',
    'on itself': 'the trail lies on itself, said as it is: the cap is passed on more ground than the pieces of a turn may pass it on and on less than half the ground the trail draws on',
  };
  for (const [name, degs] of rides) {
    const places = ways(degs), kind = kindOf(degs, places);
    it(`${name}: at no place of a fine grid does the game show more than the cap, old stamps and new, listed either way; and with no layer over it (${kind}) ${HELD[kind]}`, () => {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const [x, y] of places) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const n = places.length - 1;
      for (const age of [() => 0, (i: number) => 1 - (i + 0.5) / n]) {
        const its = run(places, age);
        for (const list of [its, [...its].reverse()]) {
          const laid = picture(cured, list);
          let most = 0;
          const read = (x: number, y: number): void => { most = Math.max(most, shownAt(laid, x, y)); };
          for (const [x, y] of grid(x0 - W, y0 - W, x1 + W, y1 + W)) read(x, y);
          // and round every joint, where the pieces of a turn lie edge on edge, at a quarter of that grid's step
          for (const [jx, jy] of places.slice(1, -1)) for (const [x, y] of grid(jx - W, jy - W, jx + W, jy + W, W / 64)) read(x, y);
          expect(most).toBeLessThanOrEqual(CAP_AND_ROUNDING);
          expect(most).toBeGreaterThan(0.5 * CAP);
          // WITH NO LAYER: the clause that can fail
          const alone = reading(laid, places, true);
          expect(breaks(kind, alone)).toEqual([]);
          if (kind === 'doubled back' || kind === 'on itself') {
            expect(alone.most, 'laid on itself: over the cap without the layer').toBeGreaterThan(CAP_AND_ROUNDING);
            expect(alone.over, 'laid on itself: over the cap on more ground than the pieces of a turn may pass it on').toBeGreaterThan(FEW);
          }
        }
      }
    });
  }
  it('the twenty rides are of every kind: one straight, thirteen of pieces, two doubled back (the about turn and the hairpin of 160) and four on themselves (the square, the tight ring, 150 and back, three of 140)', () => {
    const kinds = new Map(rides.map(([name, degs]) => [name, kindOf(degs, ways(degs))]));
    expect(rides.length).toBe(20);
    expect([...kinds].filter(([, k]) => k === 'straight').map(([n]) => n)).toEqual(['straight']);
    expect([...kinds].filter(([, k]) => k === 'doubled back').map(([n]) => n)).toEqual(['about turn', 'a hairpin']);
    expect([...kinds].filter(([, k]) => k === 'on itself').map(([n]) => n)).toEqual(['a square, back onto itself', 'a tight ring', '150 and back', 'three of 140']);
    expect([...kinds].filter(([, k]) => k === 'of pieces').length).toBe(13);
  });
  it('THE CONTROL: the same twenty rides with every stamp laid twice over, read the same way with no layer, break every bound that holds them (one for a straight run and for a trail on itself, two for the others): each of the twenty is held by a clause that can fail', () => {
    for (const [name, degs] of rides) {
      const places = ways(degs), kind = kindOf(degs, places), its = run(places);
      const twice = reading(picture(cured, [...its, ...its]), places, false);
      expect(breaks(kind, twice).length, `${name} (${kind}): ${breaks(kind, twice).join('; ')}`).toBe(kind === 'straight' || kind === 'on itself' ? 1 : 2);
    }
  });

  /** Of the places within a band of a joint of two stamps, on a fine grid, the share at which more is laid than the cap, read with no layer over it; `twice`, every stamp laid twice over (the control). */
  const overShare = (deg: number, side: 1 | -1, twice = false): number => {
    const th = (deg * Math.PI) / 180;
    const its = run([[-LONG, 0], [0, 0], [LONG * Math.cos(th), side * LONG * Math.sin(th)]]);
    const laid = picture(cured, twice ? [...its, ...its] : its);
    const at = grid(-W, -W, W, W, W / 32);
    return at.filter(([x, y]) => drawnAt(laid, x, y) > CAP_AND_ROUNDING).length / at.length;
  };
  /** A joint laid of the pieces of a turn: one place in twenty at the most. */
  const PIECES_MOST = 1 / 20;
  /** A joint laid whole: more than one place in ten... */
  const WHOLE_LEAST = 1 / 10;
  /**
   * ...and no more than three in ten (the lead's word of Dec 12, 2026, 7:38 AM MT: "laid whole has a named bound").
   * Two bands laid wholly on each other cover a quarter of the square of two bands round the joint, and a stamp
   * turned about lies on the other no further: MEASURED 0.194 (136 degrees) to 0.2525 (180); the pick is the next
   * tenth over the quarter. The control (the joints of 138.3 and 150 with every stamp laid twice) reads 0.43 to 0.45.
   */
  const WHOLE_MOST = 3 / 10;
  // WHAT THE PAINTER LAYS ALONE AT A JOINT, with no layer over it. Laid of the pieces of a turn, the bands of the two
  // stamps share no place and the cap is passed only where thin flames or a wedge's slant lie on a band: MEASURED
  // Dec 12, 2026, at 2.8 places in a hundred at the most (134 degrees to the left). Laid whole, band lies on band:
  // 19 to 25 places in a hundred. The bounds are PICKS: one place in twenty, one in ten, three in ten.
  // THE TWO ANGLES THE LEAD NAMES ARE HELD HERE BY NAME: 138.3, the joint an eight-way steer of 135 draws on the
  // game's own page (assets-src/fx-trail/proof/turn-strip-wide-ebdb7256.measures.json, turnStatedDeg), and 150, an
  // angle of this file's own choosing; 150 is held as a ride as well (above, '150 and back').
  it('with no layer over it a joint laid of the pieces of a turn passes the cap at no more than one place in twenty within a band of the joint, a straight run at none; a joint laid whole (136, the 138.3 an eight-way steer draws, 150, 160, 170 and 180, to either side) at more than one place in ten and at no more than three in ten; THE CONTROL: the joints of 138.3 and 150 with every stamp laid twice pass three in ten', () => {
    expect(overShare(0, 1)).toBe(0);
    for (const deg of [10, 20, 30, 45, 48.7, 60, 70, 80, 90, 94.9, 110, 120, 125, 130, TRAIL_ENDS.wholeOverDeg - 1]) for (const side of [1, -1] as const) expect(overShare(deg, side), `${deg} ${side}`).toBeLessThanOrEqual(PIECES_MOST);
    for (const deg of [TRAIL_ENDS.wholeOverDeg + 1, 138.3, 150, 160, 170, 180]) for (const side of [1, -1] as const) {
      const share = overShare(deg, side);
      expect(share, `${deg} ${side}`).toBeGreaterThan(WHOLE_LEAST);
      expect(share, `${deg} ${side}`).toBeLessThanOrEqual(WHOLE_MOST);
    }
    for (const deg of [138.3, 150]) for (const side of [1, -1] as const) expect(overShare(deg, side, true), `the control ${deg} ${side}`).toBeGreaterThan(WHOLE_MOST);
  }, 60_000);
});

// THE CARRIED PACK (the keeper's line of Dec 11, 2026, 7:18 AM MT, row O2740: "Floor reader 8 found no test of main
// that holds the CARRIED pack to the 21 frames of fx-trail"). Where the pack holds none of the new frames the painter
// lays the trail as before (above): so a pack carried without them would turn the cure off in the game and no clause
// above would say it, each reading the frames the packer's script builds anew. This reads the pack the game loads.
describe('the pack this tree carries holds the trail', () => {
  type CarriedFrame = { sheet: number; wL: number; hL: number; ax: number; ay: number };
  type Carried = { sheets: unknown[]; parts: Record<string, unknown>; frames: Record<string, CarriedFrame> };
  const PACK = trailPart.pack;
  const CARRIED = JSON.parse(readFileSync(join(ROOT, 'public', 'assets', PACK, 'pack.json'), 'utf8')) as Carried;
  const OWN = (trailPart.frames as { name: string }[]).map((f) => `${TRAIL_PART}/${f.name}`);
  /** The part's frames a pack does not hold whole: none of the name, on no sheet of the pack, or not as the packer's own script cuts it. */
  const lacking = (pack: Carried): string[] => OWN.filter((key) => {
    const f = pack.frames[key], own = FRAMES.get(key);
    if (!f || !own || pack.sheets[f.sheet] === undefined) return true;
    return ![[f.wL, own.wL], [f.hL, own.hL], [f.ax, own.ax], [f.ay, own.ay]].every(([a, b]) => Math.abs(a! - b!) <= 1e-6);
  });
  const carried: FrameBook = (name) => { const f = CARRIED.frames[name]; return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };

  it('every frame the part names (the part\'s own list, the trail, its front, the ends, the turns and their narrow fellows) stands in it on a sheet it names, sized and anchored as the packer\'s own script cuts it, and the pack is on the game\'s list', () => {
    const listed = (JSON.parse(readFileSync(join(ROOT, 'src/world/sheets/packs.json'), 'utf8')) as { packs: string[] }).packs;
    expect(listed).toContain(PACK);
    expect(CARRIED.parts[TRAIL_PART]).toBeDefined();
    expect(OWN.length).toBe(FRAMES.size);
    for (const name of ['trail', ...NEW, ...NARROW]) expect(OWN).toContain(`${TRAIL_PART}/${name}`);
    expect(lacking(CARRIED)).toEqual([]);
  });
  it('THE CONTROL: the same pack without one of the frames, with one on a sheet it does not hold, or with one of another size is named as lacking that one', () => {
    const one = `${TRAIL_PART}/${NARROW[0]!}`;
    const without: Carried = { ...CARRIED, frames: Object.fromEntries(Object.entries(CARRIED.frames).filter(([k]) => k !== one)) };
    expect(lacking(without)).toEqual([one]);
    const unsheeted: Carried = { ...CARRIED, frames: { ...CARRIED.frames, [one]: { ...CARRIED.frames[one]!, sheet: CARRIED.sheets.length } } };
    expect(lacking(unsheeted)).toEqual([one]);
    const resized: Carried = { ...CARRIED, frames: { ...CARRIED.frames, [one]: { ...CARRIED.frames[one]!, wL: CARRIED.frames[one]!.wL * 2 } } };
    expect(lacking(resized)).toEqual([one]);
  });
  it('with the carried pack\'s own book the game lays the cure, not the trail as before: a bent run is laid of soft ends and of the pieces of a turn, the same picture as with the frames built anew', () => {
    const bent = run([[0, 0], [LONG, 0], [LONG, LONG]]);
    const laid = picture(trailFire(carried, bright, CAP, STAMP, BAND), bent);
    expect(laid.some((p) => SOFT.some((n) => p.frame === `${TRAIL_PART}/${n}`))).toBe(true);
    expect(laid.some((p) => TURNS.some((n) => p.frame === `${TRAIL_PART}/${n}`))).toBe(true);
    const anew = picture(cured, bent);
    expect(laid.map((p) => p.frame)).toEqual(anew.map((p) => p.frame));
    for (const [i, p] of laid.entries()) for (const k of ['x', 'y', 'sx', 'sy', 'rot', 'alpha', 'ax', 'ay'] as const) expect(Math.abs(p[k] - anew[i]![k]), `${p.frame} ${k}`).toBeLessThanOrEqual(1e-5);
  });
});
