// THE FIVE STATUS MARKS OVER A FOE, BY CODE (src/world/marks/status.ts; row O1755 of work/OWED.md, the
// lead's ruling of Dec 6, 2026, 4:37 AM MT). The laws, each from the plan's or the kit's words:
//   references/kit/KIT-PARTS.md l.282: five marks, "bold enough for the small size over a foe", "Told apart
//     by shape. No icon for Smite or Freeze".
//   game-plan/GAME-PLAN-systems.md l.182: "Icons sit in a short row above the foe ... Each is told apart by
//     its shape, never by colour alone."
//   game-plan/BALANCE-feel.md l.161: "Overhead enemy status icon | 0.40 L (min 14.0 pt)".
//   src/sim/contract/types.ts, SHOWN_STATUSES: "the order the scene draws them in".
// A mark is read as the true shapes of its parts (raster.ts), on a grid of the test's own: `GRID` places
// across a mark's box, which is no size of the game.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { SHOWN_STATUSES } from '../../../src/sim/contract/types';
import { MARK_ROWS, STATUS_ROWS } from '../../../src/world/marks/index';
import { STATUS_MARK, STATUS_MARK_LOOKS, STATUS_PIP, isStatusMark, layStatusMark, layStatusRow, statusMarkParts, statusMarkSizeL, statusRowFoot, statusRowOf, statusRowPlaces, statusRowRoom } from '../../../src/world/marks/status';
import { inPart, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 20000;
/** The places across a mark's box the test reads, and the room read about the box, in the box's size. */
const GRID = 120;
const ROOM = 0.25;
/** A size and a place no law depends on: the shapes are shares. */
const SIZE = 2;
const AT = { x: 7, y: -3 };

/** The most parts a mark may lay: what each lays today. A dearer mark is a change to be said, not a slip. */
const MOST_PARTS: Record<(typeof STATUS_MARK_LOOKS)[number], number> = { bleed: 5, burn: 10, chill: 19, rot: 19, shock: 6 };

/**
 * The least two marks' outlines differ by: the places one covers and the other does not, as a share of the
 * places either covers. A PICK of this file ("told apart by its shape"): a quarter.
 */
const APART = 0.25;
/**
 * The least of its box a mark covers, the least the element's tones cover and the least it reaches across
 * its box ("bold enough for the small size"). PICKS. `covered` stood at 0.3 in the red rev: a four-pointed
 * star as broad as its points leave it covers 0.26 of its box, so the law is a quarter, said here.
 */
const BOLD = { covered: 0.25, tone: 0.12, reach: 0.8 };
/** How far within its edge a mark is outline alone, as a share of the rim (a corner's outline is thinner on the grid). */
const RIM_HELD = 0.45;

function laid(look: string, size = SIZE, alpha = 1): Part[] {
  const { sink, parts } = recorder();
  layStatusMark(sink, look, AT.x, AT.y, size, alpha);
  return parts;
}

interface Read { n: number; step: number; top: Int32Array; covered: number; tone: number; x0: number; x1: number; y0: number; y1: number }

/** The mark on the grid: of each place the colour of the last part laid on it (-1: none), over the box and the room about it. */
function read(look: string): Read {
  const parts = laid(look);
  const step = SIZE / GRID;
  const n = Math.round(GRID * (1 + ROOM * 2));
  const top = new Int32Array(n * n).fill(-1);
  let covered = 0;
  let tone = 0;
  let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / GRID - 0.5 - ROOM;
      const v = (j + 0.5) / GRID - 0.5 - ROOM;
      let colour = -1;
      for (const p of parts) if (inPart(p, AT.x + u * SIZE, AT.y + v * SIZE)) colour = p.colour;
      top[j * n + i] = colour;
      if (colour < 0) continue;
      covered++;
      if (colour !== STATUS_MARK.outline) tone++;
      x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v);
    }
  }
  return { n, step, top, covered, tone, x0, x1, y0, y1 };
}

describe('the five status marks: what they are', () => {
  it('are the five the kit names, in the order the rules show them, and no other word', { timeout: LIMIT_MS }, () => {
    expect([...STATUS_MARK_LOOKS]).toEqual(SHOWN_STATUSES.filter((s) => ['bleed', 'burn', 'chill', 'shock', 'rot'].includes(s)));
    for (const look of STATUS_MARK_LOOKS) expect(isStatusMark(look)).toBe(true);
    // KIT-PARTS.md l.282: "No icon for Smite or Freeze"; slow keeps the effects' ring; root has no word in the kit.
    for (const word of ['smite', 'frozen', 'slow', 'root', 'slowed', 'stunned', 'gold', '']) {
      expect(isStatusMark(word)).toBe(false);
      expect(laid(word)).toEqual([]);
    }
  });

  it('is sized by name: the plan\'s size, and never under its floor on the screen', { timeout: LIMIT_MS }, () => {
    const sizeL = proseNumber('status_icon_L');
    const floorPt = settingNumber('status_icon_min_pt');
    expect(statusMarkSizeL({})).toBe(sizeL);
    expect(statusMarkSizeL({ pointL: 0 })).toBe(sizeL);
    // A point so small that the plan's size stands, and one so large that the floor does.
    const small = sizeL / floorPt / 2;
    const large = (sizeL / floorPt) * 2;
    expect(statusMarkSizeL({ pointL: small })).toBe(sizeL);
    expect(statusMarkSizeL({ pointL: large })).toBe(floorPt * large);
  });

  it('lays nothing at no size or no strength, hands its strength to every part, and never throws on a word', { timeout: LIMIT_MS }, () => {
    for (const look of STATUS_MARK_LOOKS) {
      expect(laid(look, 0)).toEqual([]);
      expect(laid(look, -1)).toEqual([]);
      expect(laid(look, SIZE, 0)).toEqual([]);
      for (const p of laid(look, SIZE, 0.5)) expect(p.alpha).toBe(0.5);
    }
    expect(() => laid('no such status')).not.toThrow();
  });

  it('is the same mark every time it is asked, at every place and size: a function of its look', { timeout: LIMIT_MS }, () => {
    for (const look of STATUS_MARK_LOOKS) {
      const a = laid(look);
      expect(laid(look)).toEqual(a);
      const { sink, parts } = recorder();
      layStatusMark(sink, look, 0, 0, 1);
      expect(parts.length).toBe(a.length);
      parts.forEach((p, i) => {
        const q = a[i]!;
        expect(q.shape).toBe(p.shape);
        expect(q.colour).toBe(p.colour);
        expect(q.rot).toBe(p.rot);
        expect(q.x).toBeCloseTo(AT.x + p.x * SIZE, 12);
        expect(q.y).toBeCloseTo(AT.y + p.y * SIZE, 12);
        expect(q.sx).toBeCloseTo(p.sx * SIZE, 12);
        expect(q.sy).toBeCloseTo(p.sy * SIZE, 12);
      });
    }
  });

  it('costs no more parts than it does today', { timeout: LIMIT_MS }, () => {
    for (const look of STATUS_MARK_LOOKS) {
      expect(statusMarkParts(look).length, look).toBeGreaterThan(0);
      expect(statusMarkParts(look).length, look).toBeLessThanOrEqual(MOST_PARTS[look]);
      expect(laid(look).length, look).toBe(statusMarkParts(look).length);
    }
  });

  it('is wired since MARKS 165: the rows of the kind status among the marks\' rows are the 31 looks of a body\'s row and no other (status-item.test.ts)', { timeout: LIMIT_MS }, () => {
    expect(MARK_ROWS.filter(([kind]) => kind === 'status')).toEqual([...STATUS_ROWS]);
    expect(STATUS_ROWS.length).toBeGreaterThan(0);
  });
});

describe('the five status marks: how each reads', () => {
  it('lies whole in its box and fills it: bold enough for the small size over a foe', { timeout: LIMIT_MS }, () => {
    for (const look of STATUS_MARK_LOOKS) {
      const r = read(look);
      const half = 0.5 + 1 / GRID;
      expect(r.x0, `${look}: left`).toBeGreaterThanOrEqual(-half);
      expect(r.x1, `${look}: right`).toBeLessThanOrEqual(half);
      expect(r.y0, `${look}: head`).toBeGreaterThanOrEqual(-half);
      expect(r.y1, `${look}: foot`).toBeLessThanOrEqual(half);
      expect(Math.max(r.x1 - r.x0, r.y1 - r.y0), `${look}: reach`).toBeGreaterThanOrEqual(BOLD.reach);
      expect(r.covered / (GRID * GRID), `${look}: covered`).toBeGreaterThanOrEqual(BOLD.covered);
      expect(r.tone / (GRID * GRID), `${look}: tone`).toBeGreaterThanOrEqual(BOLD.tone);
    }
  });

  it('has its dark outline all round: no tone of the element stands at its edge', { timeout: LIMIT_MS }, () => {
    for (const look of STATUS_MARK_LOOKS) {
      const r = read(look);
      const reach = Math.max(1, Math.floor((STATUS_MARK.rim * RIM_HELD) * GRID));
      let bare = 0;
      for (let j = 0; j < r.n; j++) {
        for (let i = 0; i < r.n; i++) {
          const c = r.top[j * r.n + i]!;
          if (c < 0 || c === STATUS_MARK.outline) continue;
          // A place of the element's tone: every place within `reach` of it is covered.
          search: for (let b = -reach; b <= reach; b++) {
            for (let a = -reach; a <= reach; a++) {
              const x = i + a; const y = j + b;
              if (x < 0 || y < 0 || x >= r.n || y >= r.n || r.top[y * r.n + x]! < 0) { bare++; break search; }
            }
          }
        }
      }
      expect(bare, `${look}: places of its tone nearer its edge than ${reach} of the grid`).toBe(0);
    }
  });

  it('is told apart by its shape, never by colour alone: every two outlines differ', { timeout: LIMIT_MS }, () => {
    const reads = STATUS_MARK_LOOKS.map((look) => ({ look, r: read(look) }));
    for (let a = 0; a < reads.length; a++) {
      for (let b = a + 1; b < reads.length; b++) {
        let either = 0;
        let one = 0;
        const ta = reads[a]!.r.top;
        const tb = reads[b]!.r.top;
        for (let k = 0; k < ta.length; k++) {
          const ina = ta[k]! >= 0;
          const inb = tb[k]! >= 0;
          if (ina || inb) either++;
          if (ina !== inb) one++;
        }
        expect(one / either, `${reads[a]!.look} beside ${reads[b]!.look}`).toBeGreaterThanOrEqual(APART);
      }
    }
  });

  it('wears its element\'s own tone, each another, and the one outline', { timeout: LIMIT_MS }, () => {
    const mids = STATUS_MARK_LOOKS.map((look) => STATUS_MARK[look].mid);
    expect(new Set(mids).size).toBe(mids.length);
    for (const look of STATUS_MARK_LOOKS) {
      const parts = statusMarkParts(look);
      const tones = new Set(parts.map((p) => p.colour));
      expect(tones.has(STATUS_MARK.outline), look).toBe(true);
      expect(tones.has(STATUS_MARK[look].mid), look).toBe(true);
      expect(tones.has(STATUS_MARK[look].light), look).toBe(true);
      // The outline whole first, then what lies in it: no outline is laid over a tone.
      const firstTone = parts.findIndex((p) => p.colour !== STATUS_MARK.outline);
      expect(firstTone, look).toBeGreaterThan(0);
      expect(parts.slice(firstTone).some((p) => p.colour === STATUS_MARK.outline), look).toBe(false);
      // The tone is the most of what is not outline.
      const r = read(look);
      let mid = 0;
      for (const c of r.top) if (c === STATUS_MARK[look].mid) mid++;
      expect(mid / r.tone, `${look}: the share of its tone`).toBeGreaterThan(0.5);
    }
  });
});

describe('the short row above a foe', () => {
  it('holds the five a body shows, each once, in the rules\' order, and no other status', { timeout: LIMIT_MS }, () => {
    expect(statusRowOf([])).toEqual([]);
    expect(statusRowOf(['slow', 'frozen', 'smite', 'root'])).toEqual([]);
    expect(statusRowOf(['shock', 'bleed'])).toEqual(['bleed', 'shock']);
    expect(statusRowOf(['rot', 'rot', 'frozen', 'burn'])).toEqual(['burn', 'rot']);
    expect(statusRowOf([...SHOWN_STATUSES].reverse())).toEqual([...STATUS_MARK_LOOKS]);
  });

  it('stands side by side over the body\'s middle with its foot where it is told, each mark whole at its place of the row (statusRowPlaces; the row of `step` a step and the gap from middle to middle)', { timeout: LIMIT_MS }, () => {
    const foot = -4;
    for (let n = 1; n <= STATUS_MARK_LOOKS.length; n++) {
      const shown = STATUS_MARK_LOOKS.slice(0, n);
      const { sink, parts } = recorder();
      expect(layStatusRow(sink, shown, AT.x, foot, SIZE)).toBe(n);
      // The marks one after the other, each whole: its parts are the mark's own at its place in the row.
      let from = 0;
      const middles: number[] = [];
      for (const look of shown) {
        const unit = statusMarkParts(look);
        const mine = parts.slice(from, from + unit.length);
        from += unit.length;
        const x = mine[0]!.x - unit[0]!.x * SIZE;
        middles.push(x);
        mine.forEach((p, i) => {
          expect(p.x).toBeCloseTo(x + unit[i]!.x * SIZE, 12);
          expect(p.y).toBeCloseTo(foot - SIZE / 2 + unit[i]!.y * SIZE, 12);
        });
      }
      expect(from).toBe(parts.length);
      // Since MARKS 160 the row is `even`: the rooms of the row with their middle over the body (tests/world/marks/status-row-even.test.ts holds the rule).
      const places = statusRowPlaces(shown, AT.x, SIZE);
      middles.forEach((x, i) => expect(x).toBeCloseTo(places[i]!.x, 12));
      const ends = [places[0]!.x + statusRowRoom(shown[0]!).x0 * SIZE, places[n - 1]!.x + statusRowRoom(shown[n - 1]!).x1 * SIZE];
      expect((ends[0]! + ends[1]!) / 2).toBeCloseTo(AT.x, 12);
      // The row of `step`, kept by name: its middles' middle over the body, a step and the gap from middle to middle.
      const step = statusRowPlaces(shown, AT.x, SIZE, false, STATUS_PIP.look, 'step').map((m) => m.x);
      expect((step[0]! + step[n - 1]!) / 2).toBeCloseTo(AT.x, 12);
      for (let i = 1; i < n; i++) expect(step[i]! - step[i - 1]!).toBeCloseTo(SIZE * (1 + STATUS_MARK.gap), 12);
      // No part of the row lies under its foot.
      for (const p of parts) for (let k = 0; k < 64; k++) {
        const a = (Math.PI * 2 * k) / 64;
        const reach = Math.max(Math.abs(p.sx), Math.abs(p.sy));
        const x = p.x + Math.cos(a) * reach;
        const y = p.y + Math.sin(a) * reach;
        if (inPart(p, x, y)) expect(y).toBeLessThanOrEqual(foot + SIZE / GRID);
      }
    }
    const { sink, parts } = recorder();
    expect(layStatusRow(sink, ['slow', 'frozen'], AT.x, foot, SIZE)).toBe(0);
    expect(layStatusRow(sink, ['bleed'], AT.x, foot, 0)).toBe(0);
    expect(parts).toEqual([]);
  });

  it('has its foot the gap over the head of the body\'s pictures, and over its circle where no box is said', { timeout: LIMIT_MS }, () => {
    const size = 0.5;
    const box = { x0: 1, y0: -9, x1: 2, y1: -7 };
    expect(statusRowFoot({ laidBox: () => box }, 3, -7.5, 0.4, size)).toBeCloseTo(box.y0 - size * STATUS_MARK.gap, 12);
    expect(statusRowFoot({ laidBox: () => null }, 3, -7.5, 0.4, size)).toBeCloseTo(-7.5 - 0.4 * STATUS_MARK.above - size * STATUS_MARK.gap, 12);
    expect(statusRowFoot({}, 3, -7.5, 0.4, size)).toBeCloseTo(-7.5 - 0.4 * STATUS_MARK.above - size * STATUS_MARK.gap, 12);
    // The sink is asked of the body's own id.
    let asked = -1;
    statusRowFoot({ laidBox: (id) => { asked = id; return null; } }, 41, 0, 1, size);
    expect(asked).toBe(41);
  });
});
