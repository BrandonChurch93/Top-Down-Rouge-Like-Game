// THE GOLD CUE OF AN ELITE AGAINST A FLOOR (row O536 with O556 of work/OWED.md: "the cue is not held against
// a floor by a measure"; the count of Dec 9, 2026, mailed to the lead at 2:56 AM MT; his yes of 2:59 AM MT).
//
// WHAT IS HELD. The heads of the cue (paint.ts, `going`; `coming` lays the same heads by the same function,
// which marks.test.ts holds: "is the going's heads once he is inside the view") are laid by the painter
// itself, read as true shapes (./raster, sixteen places a pixel), on the three bare stills of the plan's
// contrast screen (src/world/marks/dev/screens.json: LA1, LA2, LA8), in the two windows of the pixel tests,
// eight ways, a grid of cues over the whole floor. The pair of pictures is read by the screen's own reader
// (tools/lib/mark-floor.mjs, screenOf; its numbers read from the plan's sentence by lawOf) with the cue's
// dark line as the dark edge and its gold line as the pale one. Held is the screen itself: the plan's ratio
// at the plan's percentile, in colour and in grey, and the plan's share of dark pixels with their gold.
//
// THE YARDSTICK IS THE PAINTER'S, NOT THE PLAN'S. The plan's screen (game-plan/GAME-PLAN-settings.md, `Paint
// dimensions and checks`) is a law for danger marks; no line of the plan asks it of the cue. It is borrowed
// here (the lead's yes of Dec 9, 2026, 2:59 AM MT) so that a change of the cue's two colours or of its
// widths that weakens it turns red. IF A REPAINTED FLOOR TAKES THE CUE UNDER IT, THE FINDING GOES TO THE
// LEAD AND IS NO FAULT OF THE FLOOR'S PAINTER (the lead's condition): no floor is asked to suit the cue.
//
// THE FIGURES OF THE DAY, held by no line of this test (the 10th percentile in colour, the computer | the
// upright phone): LA1 3.47 | 3.48, LA2 3.07 | 3.08, LA8 5.92 | 6.02; in grey the same to 0.02; every dark
// pixel has its gold within the plan's distance. LA2 passes by 0.07: the nearest to the line of the three.
//
// WHAT THE CUE'S PAIR CANNOT GIVE (counted, held by no line). Its dark against its gold (the elite rim's two
// colours, src/world/bodies/plan.ts, eliteRim: the plan's, not the painter's) is 8.11 to 1, so on a flat
// floor the better of the two lines is never under the root of that, 2.848 to 1, and is under the plan's
// 3 to 1 on floors of luminance 0.106 to 0.123: the median of land 7 in the plan's table gives 2.98 (a danger
// mark's pair gives 3.109 at its weakest, by the plan's own figure). Of the dark line on these three floors
// 2.0, 6.6 and 0.0 per cent lie under 3 to 1 (LA1, LA2, LA8), which the percentile lets.
//
// NOT HELD HERE (STATED): a real drawer; the cue beside a body and its rim; a floor of lands 3 to 7 (the
// screen's list holds no floor of theirs); the finding of looks that on a pale floor (lands 4, 5, 8) the gold
// is the floor's own tone and the cue is read by its dark line alone (the lead, 2:59 AM MT: judged in a
// still of the game when those lands are painted).
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import list from '../../../src/world/marks/dev/screens.json';
import { eliteRim } from '../../../src/world/bodies/plan';
import { eliteRadiusL } from '../../../src/world/marks/numbers';
import { GOING_LOOK, going } from '../../../src/world/marks/paint';
import { lawOf, screenOf } from '../../../tools/lib/mark-floor.mjs';
import { decodePng } from '../../../tools/lib/png.mjs';
import { READ_LIMIT_MS } from './limits';
import { inPart, item, recorder } from './raster';
import type { Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The two windows of the pixel tests (edge-fade-pixels.test.ts, WINDOWS: the pixels of one L and the device
// pixels of a point, of the stills' FACTS.json).
const WINDOWS: [string, number, number][] = [['the computer', 106.66666666666667, 1], ['the upright phone', 128.5889229720473, 3]];
/** The lands the plan asks its screen on, as the list names them. */
const LANDS = ['LA1', 'LA2', 'LA8'] as const;
/** The ways a cue is laid: the four straight ones and four between. */
const WAYS = [0, 0.7, Math.PI / 2, 2.2, Math.PI, 3.9, -Math.PI / 2, -0.6];
/** The places read in a pixel, a side. */
const SAMPLES = 4;
/** The clear pixels round a cue in the grid. */
const ROOM = 7;

const law = lawOf(readFileSync('game-plan/GAME-PLAN-settings.md', 'utf8'));
const rgbOf = (c: number): [number, number, number] => [(c >> 16) & 255, (c >> 8) & 255, c & 255];

interface Stamp { w: number; h: number; data: Float32Array }

/** One cue as the painter lays it: for every pixel the share of the floor it lets through and the colour it adds. */
function stampOf(px: number, dpp: number, angle: number, lines: (parts: Part[]) => Part[] = (p) => p): Stamp {
  const rec = recorder(dpp / px);
  Object.assign(rec.sink, { pixelL: 1 / px });
  going(item('ring', { look: GOING_LOOK, form: 'elite', x: 0.137, y: 0.291, size: eliteRadiusL(), angle, facing: 1 }), rec.sink);
  const parts = lines(rec.parts);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of parts) {
    const reach = Math.hypot(p.sx, p.sy) / 2;
    x0 = Math.min(x0, p.x - reach); y0 = Math.min(y0, p.y - reach); x1 = Math.max(x1, p.x + reach); y1 = Math.max(y1, p.y + reach);
  }
  const ox = Math.floor(x0 * px) - 2, oy = Math.floor(y0 * px) - 2;
  const w = Math.ceil(x1 * px) + 2 - ox, h = Math.ceil(y1 * px) + 2 - oy;
  const data = new Float32Array(w * h * 4);
  const rgb = parts.map((p) => rgbOf(p.colour).map((v) => v / 255));
  const each = SAMPLES * SAMPLES;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      let through = 0, r = 0, g = 0, b = 0;
      for (let sy = 0; sy < SAMPLES; sy++) {
        for (let sx = 0; sx < SAMPLES; sx++) {
          const x = (ox + i + (sx + 0.5) / SAMPLES) / px, y = (oy + j + (sy + 0.5) / SAMPLES) / px;
          let T = 1, R = 0, G = 0, B = 0;
          for (let k = 0; k < parts.length; k++) {
            const p = parts[k]!;
            if (!inPart(p, x, y)) continue;
            const c = rgb[k]!;
            T *= 1 - p.alpha; R = R * (1 - p.alpha) + c[0] * p.alpha; G = G * (1 - p.alpha) + c[1] * p.alpha; B = B * (1 - p.alpha) + c[2] * p.alpha;
          }
          through += T; r += R; g += G; b += B;
        }
      }
      const at = (j * w + i) * 4;
      data[at] = through / each; data[at + 1] = r / each; data[at + 2] = g / each; data[at + 3] = b / each;
    }
  }
  return { w, h, data };
}

/** The bare floor of a land with a grid of cues laid on it, and how many. */
function laidOn(bare: { width: number; height: number; data: Uint8Array }, stamps: Stamp[]): { marked: { width: number; height: number; data: Uint8Array }; cues: number } {
  const data = Uint8Array.from(bare.data);
  const cw = Math.max(...stamps.map((s) => s.w)) + ROOM * 2, ch = Math.max(...stamps.map((s) => s.h)) + ROOM * 2;
  let cues = 0;
  for (let gy = 0; gy + ch <= bare.height; gy += ch) {
    for (let gx = 0; gx + cw <= bare.width; gx += cw) {
      const s = stamps[cues++ % stamps.length]!;
      const x0 = gx + ((cw - s.w) >> 1), y0 = gy + ((ch - s.h) >> 1);
      for (let j = 0; j < s.h; j++) {
        for (let i = 0; i < s.w; i++) {
          const m = (j * s.w + i) * 4, at = ((y0 + j) * bare.width + x0 + i) * 4;
          for (let c = 0; c < 3; c++) data[at + c] = Math.round(Math.min(255, Math.max(0, bare.data[at + c]! * s.data[m]! + s.data[m + 1 + c]! * 255)));
        }
      }
    }
  }
  return { marked: { width: bare.width, height: bare.height, data }, cues };
}

const bareOf = (land: string) => {
  const row = (list.screens as { land: string; bare: string }[]).find((s) => s.land === land);
  if (!row) throw new Error(`the list of the screen names no land ${land}`);
  return decodePng(readFileSync(row.bare));
};

describe('the gold cue of an elite against the floors of the plan\'s screen (the painter\'s yardstick, not the plan\'s law)', () => {
  const rim = eliteRim();
  const how = { rim: rgbOf(rim.darkRgb), bright: rgbOf(rim.goldRgb), law };

  it('the screen is asked on the three lands this test lays the cue on', () => {
    expect([...law.lands].sort()).toEqual([...LANDS].sort());
  });

  for (const [name, px, dpp] of WINDOWS) {
    for (const land of LANDS) {
      it(`${name}, ${land}: the cue's dark line with its gold reaches the plan's ratio at the plan's percentile, in colour and in grey, the plan's share of its dark pixels with their gold`, () => {
        const bare = bareOf(land);
        const { marked, cues } = laidOn(bare, WAYS.map((way) => stampOf(px, dpp, way)));
        expect(cues).toBeGreaterThanOrEqual(WAYS.length * 3);
        const r = screenOf(marked, bare, how);
        expect(r.faults).toEqual([]);
        expect(r.dark).toBeGreaterThan(cues * 300);
        expect(r.pale).toBeGreaterThan(r.dark);
        expect(r.colour).toBeGreaterThanOrEqual(law.least);
        expect(r.grey).toBeGreaterThanOrEqual(law.least);
        expect(r.paired).toBeGreaterThanOrEqual(law.paired);
      });
    }
  }

  it('RED CONTROL: the gold line alone, its dark outside taken away, is read as no cue by the same reader on LA8, the palest of the three', () => {
    const [, px, dpp] = WINDOWS[0]!;
    const bare = bareOf('LA8');
    const gold = (parts: Part[]) => parts.filter((p) => p.colour === rim.goldRgb);
    const { marked } = laidOn(bare, WAYS.map((way) => stampOf(px, dpp, way, gold)));
    const r = screenOf(marked, bare, how);
    expect(r.passed).toBe(false);
    expect(r.dark).toBe(0);
    // And with the gold as both lines the reader counts it: far under the plan's ratio on that floor.
    const alone = screenOf(marked, bare, { ...how, rim: how.bright });
    expect(alone.dark).toBeGreaterThan(0);
    expect(alone.colour).toBeLessThan(law.least / 2);
  });
});
