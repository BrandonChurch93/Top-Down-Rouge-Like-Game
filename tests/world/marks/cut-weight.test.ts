// THE WEIGHT OF A CUT MARK'S LINES (found by the scene's builder on the page, his mail of Dec 6, 2026,
// 1:00 AM MT, `node src/scenes/level/dev/line-wall.mjs` on his commit 40432586: "on the ground's side the
// CUT line's rim is not the whole line's raster, 1 px aside ... 1-px lines down a lane's long sides among
// them"; READ by me on his stills of the upright phone: the lane's pale side line is 2 px wide whole and 4 px
// wide once a map's wall cuts the lane's far end).
//
// WHY (READ, hole.ts `cut` and `lapped`; numbers.ts PICK 28): a straight piece of a cut at full strength,
// and one of the wash, is laid out over its neighbours by `STRIP.lap` of a device pixel AT EVERY SIDE, the
// sides that are the mark's own outline too. An eighth of a pixel there is a whole column of pixels where a
// line lies along the pixels (a lane straight up or straight across).
//
// THE RULE HELD HERE: a wall that cuts a mark's far end moves nothing of the mark's LINES on the ground's
// side. Clear of the wall's face (`CLEAR_PX` pixels: the lap reaches into the wall there, and the cut's own
// pieces stand beside it) the cut mark's line and the whole mark's line are the same, pixel middle for pixel
// middle: of the second listing (`line`), and of the first listing's parts at full strength (its dark and
// its pale edge); a lane straight down or across the pixels and one aslant, a wall straight across it and a
// ring wall's round face. THE WASH is not a line: its pieces lie out over one another as before (a wash's
// straight pieces have neighbours of the same wash at their sides, and a pixel between two of them would
// stay bare now and then: hole.test.ts, "the pieces of a cut where they meet"); what it gains lies under
// the mark's own edges (numbers.ts, PICK 27), and that is held: none clear of them, none lost.
//
// The places, sizes and pixels here are the test's own and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { ACCENT_TICKS } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { item, reader, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: device pixels an L, as the dev page's four windows had them at the view of 1 and at the
// closer view (STATED: line-wall.mjs's FACTS, 80 and 96.44; over 0.75 for the closer view); the tick a strike
// went live and a moment after its first; how many places across one pixel a lane is tried at, and the
// share of a pixel the first of them lies off the pixels' own lines; how far from the wall's face a pixel
// is judged, in pixels (the lap reaches into the wall there, and a round rim lies off its circle); how far
// about the whole mark's parts the pixels are read, in pixels.
const PIXELS = [80, 96.44169222903548, 80 / 0.75, 96.44169222903548 / 0.75] as const;
const LIVE_AT = 500;
const LATER = LIVE_AT + ACCENT_TICKS + 7;
const OFFSETS = 8;
const FIRST_OFF = 0.37;
const CLEAR_PX = 3;
const ABOUT_PX = 24;

// A lane with square ends, as the Breaker's: its spine in L before it is set on the pixels, and its half width.
const LONG = 3.24;
const HALF = 0.45;
// The wall takes this share of the lane's length, from its far end.
const TAKEN = 0.36;

interface Laid { parts: Part[]; washes: Part[] }

function lay(it: WorldItem, px: number): Laid {
  const got = recorder(1 / px, LATER);
  const washes: Part[] = [];
  const sink = got.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { washes.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
  sink.flashing = 'on';
  sink.pixelL = 1 / px;
  hazard(it, sink);
  return { parts: got.parts, washes };
}

type Cut = NonNullable<WorldItem['paintCut']>;

/** A lane from (x, y) the way `turn` (radians), set `off` of a pixel aside of the pixels' lines both ways. */
function lane(px: number, off: number, turn: number): WorldItem {
  const x = (800 + off) / px;
  const y = (700 + off) / px;
  return item('hazard', { look: 'capsule.Heavy', x, y, x2: x + Math.cos(turn) * LONG, y2: y + Math.sin(turn) * LONG, size: HALF, form: 'live', t: 1, liveAt: LIVE_AT } as Partial<WorldItem>);
}

/** A map's wall across the lane's far end, as the contract says a box: its face `TAKEN` of the lane short of that end, straight across the way `turn`. */
function wallAcross(it: WorldItem, turn: number): { cut: Cut; clear: (x: number, y: number, by: number) => boolean } {
  const thick = 1.5;
  const wide = 6;
  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  // The face, and the wall's spine `thick` behind it, across the lane.
  const fx = it.x2 - ux * LONG * TAKEN;
  const fy = it.y2 - uy * LONG * TAKEN;
  const mx = fx + ux * thick;
  const my = fy + uy * thick;
  const box = { x: mx + uy * wide, y: my - ux * wide, x2: mx - uy * wide, y2: my + ux * wide, size: thick, size2: wide + thick, angle: Math.atan2(-ux, uy) };
  return { cut: { boxes: [box] }, clear: (x, y, by) => (fx - x) * ux + (fy - y) * uy >= by };
}

/** A ring wall whose face crosses the lane `TAKEN` short of its far end: the lane's near end inside it. */
function ringAcross(it: WorldItem, turn: number): { cut: Cut; clear: (x: number, y: number, by: number) => boolean } {
  const r = 4.2;
  const reach = LONG * (1 - TAKEN);
  const x = it.x - Math.cos(turn) * (r - reach);
  const y = it.y - Math.sin(turn) * (r - reach);
  return { cut: { ring: { x, y, r } }, clear: (px, py, by) => Math.hypot(px - x, py - y) <= r - by };
}

interface Tale { gained: number; lost: number; far: number; read: number; whole: number }

/**
 * Every pixel's middle about the lane that lies clear of the wall: painted by the whole, by the cut.
 * `under`: a pixel gained where one of these parts lies is not counted (they are laid over it).
 */
function tale(whole: readonly Part[], cut: readonly Part[], px: number, clear: (x: number, y: number, by: number) => boolean, under: readonly Part[] = []): Tale {
  const a = reader(whole);
  const b = reader(cut);
  const hid = reader(under);
  // About all the whole lays: a straight part's own corners, a round one's whole circle.
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const p of whole) {
    const straight = p.shape === 'box' || p.shape === 'tri';
    const c = Math.abs(Math.cos(p.rot));
    const s = Math.abs(Math.sin(p.rot));
    const wide = (straight ? (Math.abs(p.sx) * c + Math.abs(p.sy) * s) / 2 : Math.max(Math.abs(p.sx), Math.abs(p.sy))) * px + ABOUT_PX;
    const high = (straight ? (Math.abs(p.sx) * s + Math.abs(p.sy) * c) / 2 : Math.max(Math.abs(p.sx), Math.abs(p.sy))) * px + ABOUT_PX;
    x0 = Math.min(x0, Math.floor(p.x * px - wide));
    x1 = Math.max(x1, Math.ceil(p.x * px + wide));
    y0 = Math.min(y0, Math.floor(p.y * px - high));
    y1 = Math.max(y1, Math.ceil(p.y * px + high));
  }
  const out: Tale = { gained: 0, lost: 0, far: 0, read: 0, whole: 0 };
  for (let j = y0; j < y1; j++) {
    for (let i = x0; i < x1; i++) {
      const x = (i + 0.5) / px;
      const y = (j + 0.5) / px;
      if (!clear(x, y, CLEAR_PX / px)) continue;
      out.read++;
      const A = a(x, y) > 0;
      const B = b(x, y) > 0;
      if (A) out.whole++;
      if (B && !A && hid(x, y) === 0) out.gained++;
      if (A && !B) {
        out.lost++;
        // A lost pixel with nothing of the cut line on any pixel beside it.
        let near = false;
        for (let dj = -1; dj <= 1 && !near; dj++) for (let di = -1; di <= 1 && !near; di++) near = b(x + di / px, y + dj / px) > 0;
        if (!near) out.far++;
      }
    }
  }
  return out;
}

const line = (it: WorldItem): WorldItem => ({ ...it, line: true }) as WorldItem;
const full = (l: Laid): Part[] => l.parts.filter((p) => p.alpha >= 1);

const WAYS = { 'straight down the pixels': Math.PI / 2, 'straight across them': 0, 'the other way down': -Math.PI / 2, 'the other way across': Math.PI } as const;

describe('a wall that cuts a lane\'s far end moves nothing of its lines on the ground\'s side', () => {
  for (const [name, turn] of Object.entries(WAYS)) {
    it(`a lane ${name}, a wall straight across it: the line (the second listing) is the whole line's, pixel for pixel`, () => {
      const faults: string[] = [];
      let read = 0;
      for (const px of PIXELS) {
        for (let k = 0; k < OFFSETS; k++) {
          const it0 = lane(px, (k + FIRST_OFF) / OFFSETS, turn);
          const wall = wallAcross(it0, turn);
          const t = tale(lay(line(it0), px).parts, lay(line({ ...it0, paintCut: wall.cut } as WorldItem), px).parts, px, wall.clear);
          read += t.whole;
          if (t.gained > 0 || t.lost > 0) faults.push(`${px.toFixed(2)} px an L, ${k} of ${OFFSETS} of a pixel aside: ${t.gained} px gained, ${t.lost} lost, of ${t.whole}`);
        }
      }
      expect(read, 'the whole line is read').toBeGreaterThan(0);
      expect(faults).toEqual([]);
    });

    it(`a lane ${name}, a wall straight across it: the mark's own edges at full strength are the whole mark's, pixel for pixel, and its wash gains none clear of them`, () => {
      const faults: string[] = [];
      let read = 0;
      for (const px of PIXELS) {
        for (let k = 0; k < OFFSETS; k++) {
          const it0 = lane(px, (k + FIRST_OFF) / OFFSETS, turn);
          const wall = wallAcross(it0, turn);
          const whole = lay(it0, px);
          const cut = lay({ ...it0, paintCut: wall.cut } as WorldItem, px);
          expect(cut.parts, 'the wall cuts the mark').not.toEqual(whole.parts);
          const colours = new Set(full(whole).map((p) => p.colour));
          expect(colours.size).toBeGreaterThan(0);
          for (const colour of colours) {
            const t = tale(full(whole).filter((p) => p.colour === colour), full(cut).filter((p) => p.colour === colour), px, wall.clear);
            read += t.whole;
            if (t.gained > 0 || t.lost > 0) faults.push(`${px.toFixed(2)} px an L, ${k} aside, the colour ${colour.toString(16)}: ${t.gained} px gained, ${t.lost} lost, of ${t.whole}`);
          }
          expect(whole.washes.length, 'the mark lays a wash').toBeGreaterThan(0);
          // The wash ends under the pale edge (numbers.ts, PICK 27): what it gains there is hidden by the edges.
          const t = tale(whole.washes, cut.washes, px, wall.clear, full(whole));
          read += t.whole;
          if (t.gained > 0 || t.lost > 0) faults.push(`${px.toFixed(2)} px an L, ${k} aside, the wash: ${t.gained} px gained clear of the edges, ${t.lost} lost, of ${t.whole}`);
        }
      }
      expect(read).toBeGreaterThan(0);
      expect(faults).toEqual([]);
    });
  }

  const SLANTS = { 'a lane aslant, a wall straight across it': { turn: 0.36, ring: false }, 'a lane straight down the pixels, a ring wall\'s round face across it': { turn: Math.PI / 2, ring: true }, 'a lane aslant, a ring wall\'s round face across it': { turn: 2.2, ring: true } } as const;
  for (const [name, { turn, ring }] of Object.entries(SLANTS)) {
    it(`${name}: the line is the whole line's, pixel for pixel, clear of the face`, () => {
      const faults: string[] = [];
      let read = 0;
      for (const px of PIXELS) {
        for (let k = 0; k < OFFSETS; k++) {
          const it0 = lane(px, (k + FIRST_OFF) / OFFSETS, turn);
          const wall = ring ? ringAcross(it0, turn) : wallAcross(it0, turn);
          const cutLine = lay(line({ ...it0, paintCut: wall.cut } as WorldItem), px).parts;
          const wholeLine = lay(line(it0), px).parts;
          expect(cutLine, 'the wall cuts the line').not.toEqual(wholeLine);
          const t = tale(wholeLine, cutLine, px, wall.clear);
          read += t.whole;
          if (t.gained > 0 || t.lost > 0) faults.push(`${px.toFixed(2)} px an L, ${k} aside: ${t.gained} px gained, ${t.lost} lost (${t.far} with no line beside), of ${t.whole}`);
        }
      }
      expect(read).toBeGreaterThan(0);
      expect(faults).toEqual([]);
    });
  }
});
