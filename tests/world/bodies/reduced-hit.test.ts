// A hit under the player's Flashing `reduced` is a CAPPED PULSE in on's colour, seen at the game's size, on a giant
// and on a small body alike (the manager's BUILD-47 and the lead's ruling of Dec 4, 2026, 6:12 AM MT:
// game-plan/GAME-PLAN-settings.md l.36, `reduced caps luminance pulses and drops bright strike flares`; "about
// a third of on's ... never above half of on's, never a white-out").
// THE MEASURE, the proofs' own (assets-src/body-common/tint-proof.py), on the pictures the game draws: the key the
// body stands in at a hit and its white shape (the `flash-` frame), scaled to the body's size in each of the four
// windows, the shape laid over the key as each painter lays it (its colour at its opacity, over, not added). Of
// 255, the mean of the three channels over the body's own pixels, against the body with nothing laid (off).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { visibleArea } from '../../../src/core/window';
import { settingNumber, settingWord } from '../../../src/data/index';
import { FLAG } from '../../../src/world/index';
import { PAINTED } from '../../../src/world/bodies/index';
import { FLASHING_OFF, FLASHING_REDUCED, HIT_LOOK, lineColour, reducedHitTint } from '../../../src/world/bodies/plan';
import { regularBody, regularPainter } from '../../../src/world/bodies/regular';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { GIANT_BOAR_PART, bigPainter, giantBody } from '../../../src/world/bodies/big/index';
import { withWord } from './made';
import { readPng } from './png';
import type { Picture } from './png';

/** A test that decodes pictures: its own limit (the lead's rule of Dec 4, 2026, 1:22 AM MT, 1). */
const LIMIT_MS = 60000;
/** The ruling's cap: under reduced a hit moves the body by no more than this share of on's pulse. */
const CAP = 1 / 2;
/** The colour of a hit's pulse: the setting HitFlash_rgb of the data as 0xRRGGBB (kit/addenda/047-a-hits-pulse-is-warm-white.md), read by its name here and not from the painter. */
const PULSE = parseInt(settingWord('HitFlash_rgb').slice(1), 16);
const FULL = 255;
/** A body pixel is the body's own where its key is at least half there. */
const OWN = FULL / 2;
/** The four windows of the proofs, in device px: the windows of a proof, not numbers of the game. */
const WINDOWS = [
  { name: 'wide', w: 1920, h: 1080 },
  { name: 'ipad', w: 2048, h: 1536 },
  { name: 'upright phone', w: 1179, h: 2556 },
  { name: 'sideways phone', w: 2556, h: 1179 },
] as const;
const ROOT = join(__dirname, '..', '..', '..');
/** The level the proofs call seen (assets-src/body-common/differ.py, SEEN), read from that file. */
const SEEN = Number(/^SEEN = (\d+)$/m.exec(readFileSync(join(ROOT, 'assets-src', 'body-common', 'differ.py'), 'utf8'))![1]);
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 1 });
const BOAR = PAINTED[0]!;

type Laid = { frame: string; tint: number; alpha: number; add: boolean };
/**
 * Every flash picture a painter lays of a hit body under a word of `flashing`, in the order laid: the colour and the opacity of each. `hitOf`
 * below hands back the first alone, so a second flash picture laid by a hit would pass it unseen (found by reading in the lead's sweep of the
 * seat's own tests, row O3708): the first case asks it of these.
 */
function shapesOf(paint: (item: WorldItem, sink: WorldSink) => void, look: string, form: string, flashing: string | undefined): Laid[] {
  const laid: Laid[] = [];
  // the sink has the word `shapeOf`: a made flash is written down under its flash frame's name (./made.ts)
  const sink = withWord({
    now: 0, add: () => { /* no shape is asked of here */ },
    picture: (frame: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, tint: number, alpha: number, _ax?: number, _ay?: number, add?: boolean) => { laid.push({ frame, tint, alpha, add: add === true }); },
    ...(flashing === undefined ? {} : { flashing }),
  } as unknown as WorldSink);
  paint({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: FLAG.flash } as WorldItem, sink);
  return laid.filter((l) => l.frame.includes('/flash-'));
}
/** What a painter lays as the hit's shape under a word of `flashing`: its colour and opacity, or nothing. */
function hitOf(paint: (item: WorldItem, sink: WorldSink) => void, look: string, form: string, flashing: string | undefined): Laid | undefined {
  return shapesOf(paint, look, form, flashing)[0];
}

/** A picture scaled down by whole-area means of its premultiplied channels (a box filter), to `share` of its size. */
function scaled(p: Picture, share: number): { width: number; height: number; sum: Float64Array } {
  const width = Math.max(1, Math.round(p.width * share)), height = Math.max(1, Math.round(p.height * share));
  const sum = new Float64Array(width * height * 5);
  for (let y = 0; y < p.height; y++) {
    const ty = Math.min(height - 1, Math.floor((y * height) / p.height));
    for (let x = 0; x < p.width; x++) {
      const tx = Math.min(width - 1, Math.floor((x * width) / p.width));
      const i = (y * p.width + x) * 4, o = (ty * width + tx) * 5, a = p.rgba[i + 3]! / FULL;
      sum[o] += p.rgba[i]! * a; sum[o + 1] += p.rgba[i + 1]! * a; sum[o + 2] += p.rgba[i + 2]! * a; sum[o + 3] += p.rgba[i + 3]!; sum[o + 4] += 1;
    }
  }
  return { width, height, sum };
}

/**
 * How far a shape laid in `rgb` at `alpha` moves the body's own pixels, of 255, mean of the three channels:
 * above 0 brighter, under 0 darker; and `spread`, what is left of the body's own drawing under it: the standard
 * deviation of its pixels' light (a white-out leaves none). `lengthPx`: the body's drawn length in device px
 * in that window.
 */
function moved(key: Picture, shape: Picture, sourcePx: number, lengthPx: number, rgb: number, alpha: number): { by: number; pixels: number; spread: number } {
  const k = scaled(key, lengthPx / sourcePx), s = scaled(shape, lengthPx / sourcePx);
  const tint = [(rgb >> 16) & FULL, (rgb >> 8) & FULL, rgb & FULL];
  let by = 0, pixels = 0, light = 0, light2 = 0;
  for (let o = 0; o < k.sum.length; o += 5) {
    const n = k.sum[o + 4]!, a = k.sum[o + 3]! / n;
    if (!(a >= OWN)) continue;
    const over = (s.sum[o + 3]! / s.sum[o + 4]! / FULL) * alpha;
    let mean = 0;
    for (let c = 0; c < 3; c++) {
      const body = (k.sum[o + c]! / n) / (a / FULL);
      // PICK, the bodies builder's, Dec 13, 2026 (A CLAUSE TURNED; read by floor reader 2): the move is summed as it is laid (the shape's share times the way to the tint)
      // and not as (body + move) - body. Reduced stands AT half of on's strength (the lead's fx192 (4) of Dec 13, 2026: "the edge of my never above half"), and there the
      // rounding of that difference decided the clause below (one place of the last digit, in one window of four). To undo: the two old lines back,
      // `const after = body + over * (tint[c]! - body);` and `by += after - body;`.
      const lift = over * (tint[c]! - body), after = body + lift;
      by += lift;
      mean += after / 3;
    }
    light += mean; light2 += mean * mean;
    pixels++;
  }
  return { by: by / (3 * pixels), pixels, spread: Math.sqrt(Math.max(0, light2 / pixels - (light / pixels) ** 2)) };
}

const part = (name: string): { size: { px: number; L: number } } => JSON.parse(readFileSync(join(ROOT, 'assets-src', name, 'part.json'), 'utf8')) as { size: { px: number; L: number } };
const giant = giantBody();
/** The two bodies: the painter of each, the key it stands in at a hit's first moment, and its picture's size. */
const BODIES = [
  { name: 'Boar Raider (small)', paint: regularPainter(regularBody(BOAR.id, BOAR.part), every), look: BOAR.id, form: 'regular', folder: BOAR.part, key: 'hit-1' },
  { name: 'Giant Boar Raider (giant)', paint: bigPainter(giant, every), look: giant.id, form: 'giant', folder: GIANT_BOAR_PART, key: 'flinch-1' },
] as const;

describe('a hit under Flashing reduced: a capped pulse in on\'s colour, seen on a giant and on a small body in the four windows', () => {
  const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };

  it('is laid by both painters as the body\'s own shape in on\'s colour, over and not added, at no more than half of on\'s opacity', () => {
    const tint = reducedHitTint();
    expect(tint.rgb).toBe(PULSE);
    expect(tint.alpha).toBeGreaterThan(0);
    expect(tint.alpha).toBeLessThanOrEqual(CAP);
    for (const b of BODIES) {
      const on = hitOf(b.paint, b.look, b.form, undefined), reduced = hitOf(b.paint, b.look, b.form, FLASHING_REDUCED);
      // on's strength is HIT_LOOK.onAlpha of the whole form (the lead's fx192 of Dec 13, 2026). The giant is called here by his own painter under big/ and not through the game's
      // door (where a giant is capped): he is left out of the strength's clause (the lead's bod276b (2)(A): what big/ lays is the giants painter's head (B)).
      expect(on, b.name).toMatchObject(b.form === 'giant' ? { tint: PULSE } : { tint: PULSE, alpha: HIT_LOOK.onAlpha });
      // the hit's shape is ONE picture: no second flash picture beside it, under on as under reduced
      expect(shapesOf(b.paint, b.look, b.form, undefined), b.name).toEqual([on]);
      expect(reduced, b.name).toMatchObject({ tint: on!.tint, alpha: tint.alpha, add: false });
      expect(reduced!.frame, b.name).toBe(on!.frame);
      expect(shapesOf(b.paint, b.look, b.form, FLASHING_REDUCED), b.name).toEqual([reduced]);
      expect(reduced!.alpha, b.name).toBeLessThanOrEqual(CAP * on!.alpha);
      expect(hitOf(b.paint, b.look, b.form, FLASHING_OFF), b.name).toBeUndefined();
    }
  });

  it('moves the body\'s own pixels toward the light by more than the proofs\' seen level, and by no more than half of on\'s pulse, never to a white-out', () => {
    for (const b of BODIES) {
      const size = part(b.folder).size;
      const key = readPng(join(ROOT, 'assets-src', b.folder, 'keys', `${b.key}.png`)), shape = readPng(join(ROOT, 'assets-src', b.folder, 'flash', `${b.key}.png`));
      const on = hitOf(b.paint, b.look, b.form, undefined)!, reduced = hitOf(b.paint, b.look, b.form, FLASHING_REDUCED)!;
      for (const w of WINDOWS) {
        const lengthPx = size.L * visibleArea(w.w, w.h, rule).pxPerL, said = `${b.name}, ${w.name}`;
        const off = moved(key, shape, size.px, lengthPx, on.tint, 0);
        const byOn = moved(key, shape, size.px, lengthPx, on.tint, on.alpha), byReduced = moved(key, shape, size.px, lengthPx, reduced.tint, reduced.alpha);
        expect(byOn.pixels, said).toBeGreaterThan(0);
        expect(off.by, said).toBe(0);
        if (process.env.REDUCED_HIT_SAY) console.log(said, Math.round(lengthPx * 10) / 10, 'px; reduced', byReduced.by.toFixed(1), 'on', byOn.by.toFixed(1), 'share', (byReduced.by / byOn.by).toFixed(3), 'spread off', off.spread.toFixed(1), 'reduced', byReduced.spread.toFixed(1), 'on', byOn.spread.toFixed(1));
        expect(byOn.by, said).toBeGreaterThan(SEEN);
        // seen: brighter than the body with nothing laid, by more than the proofs' level
        expect(byReduced.by, said).toBeGreaterThan(SEEN);
        // capped: no more than half of on's pulse, and no white-out: the body's own drawing keeps at least
        // half of its spread of light under it
        expect(byReduced.by, said).toBeLessThanOrEqual(CAP * byOn.by);
        expect(byReduced.spread, said).toBeGreaterThanOrEqual((1 - CAP) * off.spread);
      }
    }
  }, LIMIT_MS);

  it('RED CONTROL: the dark tint that stood before the ruling moves the same pixels toward the dark: no pulse', () => {
    const b = BODIES[0], size = part(b.folder).size, w = WINDOWS[0];
    const key = readPng(join(ROOT, 'assets-src', b.folder, 'keys', `${b.key}.png`)), shape = readPng(join(ROOT, 'assets-src', b.folder, 'flash', `${b.key}.png`));
    const before = moved(key, shape, size.px, size.L * visibleArea(w.w, w.h, rule).pxPerL, lineColour('edge_dark_rgb'), reducedHitTint().alpha);
    expect(before.by).toBeLessThan(0);
  }, LIMIT_MS);
});
