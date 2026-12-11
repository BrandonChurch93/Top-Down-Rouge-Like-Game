// MARKS 211. THE GROWING FILL OF A DISK WITH A NOTCH: NO BARE DIAMOND ABOVE THE NOTCH'S POINT (the keeper's
// row O2573; my own fault 10 of MARKS 206, seen beside the Toll's signs and older than them).
//
// THE FAULT (MEASURED on a tool's raster of the painter's own parts, out/work/marks/a18/): a fan wider than a
// half turn with no hole (a disk with a notch) is painted with its notch CLOSED near the apex, where the two
// grown sides lie nearer each other than the paint is broad (shapes.ts, wedgeBuild: `closing`): a kite from
// the apex to the grown apex. The footprint's wash holds the kite, the strike's fill holds it; the tell's
// GROWING fill laid the fan and the two sides' boxes and left the kite out, so a diamond of bare wash stood
// in the fill above the notch's point from the lock to the release. In the game: the Drowned Baron's B5 The
// Toll Returns (src/sim/boss/lords/baron.ts, `tollReturns`: a disk about the seal less a notch), as long as
// its card does not reach the mark and it wears the shockwave's fill.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.136 (a shockwave's radial fill: "the same share of the painted
// footprint's ... radius as the fixture's is of the card's"), l.132 (the footprint is the card's shape grown
// by the outset); game-plan/ENEMIES-lords.md l.263 ("Keep a 75-degree notch dry from seal to outside").
//
// THE LAW, on the tell of a disk with a notch that wears the growing fill:
//   - where the head of the fill stands short of the grown apex, the notch is closed as far as the head
//     stands and the fill is the whole circle: every place of the notch's angle nearer the middle than the
//     head is laid once;
//   - from the grown apex on, the kite is laid whole, once, and it is the strike's own kite, piece for
//     piece, so nothing of it moves at release;
//   - behind the head's line (its dark surround's inner edge) the fill is whole: every place of the grown
//     shape there, as far out as the card's own rim, is laid once. So the two grown sides beside the kite
//     are filled as far as the line hides their ends;
//   - no place of the mark is laid twice by the fill, none ahead of the head, none outside the footprint;
//   - the head's line runs round the whole circle where the notch is closed at it, and not through the
//     notch where it is open;
//   - where the head stands short of the grown apex the brightening toward the head runs round the whole
//     circle with it.
//
// NOT ASKED, AND SAID: what lies under the head's line itself; the round corners beyond the card's rim, which
// the fill reaches at the tell's last ticks; a cone that is no disk with a notch (the end of each grown
// side's box short of the head's arc is as it was there: paint.ts, front; older than this piece); the
// brightening toward the head once the head is past the grown apex, which is laid on the fan's own angle
// alone and not in the kite; a fan wider than a half turn whose hole stays open but too narrow for the
// paint (fill-join.test.ts says the same of it); a mark the room's wall or a standing stone cuts; the drop
// between the Toll's two beats (the record, PICK 102).
// Written BEFORE the cure (red first). No picture is read.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { enemyCardNumber } from '../../../src/data/enemy-card-measures';
import { fill, wedgeBuild, type Card, type Lay } from '../../../src/world/marks/index';
import { TOLL_SIGNS, paintNumbers, shockShare } from '../../../src/world/marks/numbers';
import { cardOf, hazard, widths } from '../../../src/world/marks/paint';
import { READ_LIMIT_MS } from './limits';
import { count, grid, item, recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const RAD = Math.PI / 180;
/** The test's own: the length of a point in L; how fine the places are asked (L); how near a border a place is not asked (L). */
const POINT_L = 1 / 96;
const STEP = 0.0137;
const WIDE_STEP = 0.0313;
const AWAY = 0.004;
/** The rules' tick the row goes live on, and the picture's moment, before it (the test's own). */
const LIVE_AT = 400;
const NOW = 350;

const n = paintNumbers();
const w = widths(n, POINT_L, true);
const CORE = n.palette.core;
const BRIGHT = n.palette.bright;
/** What a wash and a core are grown by (paint.ts, paintDanger: to the middle of the pale edge). */
const under = n.outsetL - w.dark - w.pale / 2;

/** The Toll's ring by its card: a disk of the card's radius, the card's notch left out (toll-signs.test.ts). */
const REACH = enemyCardNumber(TOLL_SIGNS.heading, 'Strike', 'radius_L');
const NOTCH = enemyCardNumber(TOLL_SIGNS.heading, 'When', 'angle_deg') * RAD;

interface Disk { readonly r: number; readonly notch: number; readonly dir: number; readonly x: number; readonly y: number }
// The game's one, and the test's own: a narrow notch, a broad one on a small disk, one near a half turn.
const DISKS: Record<string, Disk> = {
  "the Toll's ring by its card": { r: REACH, notch: NOTCH, dir: -1.9, x: 10.3, y: 8.1 },
  "a notch of 30 degrees on a disk of the Toll's reach": { r: REACH, notch: 30 * RAD, dir: 0.4, x: -2.2, y: 1.7 },
  'a notch of 120 degrees on a small disk': { r: 1.4, notch: 120 * RAD, dir: 2.6, x: 0.3, y: -0.9 },
  'a notch of 170 degrees on a small disk': { r: 1.2, notch: 170 * RAD, dir: -0.6, x: 5.5, y: 3.5 },
};
/** The shares of the tell asked: the lock, the release, and so many between. */
const SHARES = Array.from({ length: 41 }, (_, i) => i / 40);

function row(d: Disk, t: number, form: 'tell' | 'live' = 'tell'): WorldItem {
  return item('hazard', { form, t, x: d.x, y: d.y, look: 'sector.Crushing', size: d.r, size2: 0, angle: d.dir, arc: Math.PI - d.notch / 2, mark: 'cone.front', liveAt: LIVE_AT, endAt: LIVE_AT + 60 } as Partial<WorldItem>);
}

/** What the game's painter lays of a row, its wash kept apart. */
function laid(it: WorldItem, now = NOW): Part[] {
  const rec = recorder(POINT_L, now);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  hazard(it, sink);
  return rec.parts;
}

/** The footprint of the fill: the card grown as the wash and the core are (shapes.ts, fill). */
function print(card: Card): Part[] {
  const { sink, parts } = recorder();
  const lay: Lay = (shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1);
  fill(lay, card, under);
  return parts;
}

/** The numbers of a disk's closed notch: its half angle, the feet of the grown apex on the two sides, the grown apex. */
function closed(d: Disk): { b: number; foot: number; apex: number } {
  const b = d.notch / 2;
  return { b, foot: under / Math.tan(b), apex: under / Math.sin(b) };
}

/** The head of the growing fill at a share of the tell (paint.ts, front: a shockwave's fill). */
function headOf(d: Disk, t: number): number {
  return Math.min(d.r + under, shockShare(t) * (d.r + n.outsetL));
}

/** A place in the notch's own frame: how far from the middle, the angle from the notch's middle line (0 to pi). */
function inNotch(d: Disk, x: number, y: number): { rho: number; phi: number } {
  const dx = x - d.x;
  const dy = y - d.y;
  let phi = Math.atan2(dy, dx) - (d.dir + Math.PI);
  while (phi > Math.PI) phi -= Math.PI * 2;
  while (phi < -Math.PI) phi += Math.PI * 2;
  return { rho: Math.hypot(dx, dy), phi: Math.abs(phi) };
}

const core = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === CORE);
const key = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');

describe('the growing fill of a disk with a notch: the cases', () => {
  it('a guard: every disk is a fan wider than a half turn that is painted closed at its apex, with no hole', () => {
    for (const d of Object.values(DISKS)) {
      const card = cardOf(row(d, 0));
      expect(card.kind).toBe('wedge');
      if (card.kind !== 'wedge') continue;
      expect(card.hole).toBe(0);
      expect(card.half).toBeGreaterThan(Math.PI / 2);
      expect(wedgeBuild(card, under)).toBe('closing');
      expect(wedgeBuild(card, n.outsetL)).toBe('closing');
    }
  });
  it("a guard: the Toll's head stands past the grown apex from the lock; on the three others it stands short of it at the lock and past it at release", () => {
    for (const [name, d] of Object.entries(DISKS)) {
      const { apex } = closed(d);
      if (name.startsWith('the Toll')) expect(headOf(d, 0)).toBeGreaterThan(apex);
      else expect(headOf(d, 0), name).toBeLessThan(apex - AWAY);
      expect(headOf(d, 1), name).toBeGreaterThan(apex + AWAY);
    }
  });
  it('a guard: the tell wears the growing fill (a fill of the core that is larger at a later share), and no other colour than the dark and the pale over it', () => {
    for (const d of Object.values(DISKS)) {
      const early = core(laid(row(d, 0.1)));
      const late = core(laid(row(d, 0.8)));
      expect(early.length).toBeGreaterThan(0);
      expect(Math.max(...late.map((p) => p.sx))).toBeGreaterThan(Math.max(...early.map((p) => p.sx)));
    }
  });
});

describe('the growing fill of a disk with a notch: the closed notch is filled as far as the head stands', () => {
  for (const [name, d] of Object.entries(DISKS)) {
    it(`${name}: every place of the closed notch behind the head is laid once, none ahead of it`, () => {
      const { b, foot, apex } = closed(d);
      let asked = 0;
      let short = 0;
      let past = 0;
      for (const t of SHARES) {
        const head = headOf(d, t);
        const whole = head * Math.sin(b) < under;
        if (whole) short++; else past++;
        const parts = core(laid(row(d, t)));
        const reach = Math.max(apex, head) + 0.05;
        const bad: string[] = [];
        for (let y = d.y - reach; y <= d.y + reach; y += STEP) {
          for (let x = d.x - reach; x <= d.x + reach; x += STEP) {
            const { rho, phi } = inNotch(d, x, y);
            // The notch's own angle alone, clear of its two sides.
            if (phi >= b || rho * Math.sin(b - phi) < AWAY || Math.abs(rho - head) < AWAY) continue;
            const along = rho * Math.cos(b - phi);
            if (Math.abs(along - foot) < AWAY) continue;
            const c = count(parts, x, y);
            if (rho > head) { if (c !== 0) bad.push(`${c} ahead of the head at ${x.toFixed(3)}, ${y.toFixed(3)}`); continue; }
            // Behind the head: the whole notch where it is closed at the head; else the kite (short of the feet).
            if (!whole && along > foot) continue;
            asked++;
            if (c !== 1) bad.push(`${c} at ${x.toFixed(3)}, ${y.toFixed(3)} (share ${t.toFixed(3)}, ${(rho).toFixed(3)} L from the middle, the head at ${head.toFixed(3)} L)`);
          }
        }
        expect(bad.slice(0, 5), `share ${t.toFixed(3)}: ${bad.length} places`).toEqual([]);
      }
      expect(asked).toBeGreaterThan(2000);
      // Both states were asked, but on the Toll's own ring, whose head is past the grown apex from the lock.
      expect(past).toBeGreaterThan(0);
      if (!name.startsWith('the Toll')) expect(short).toBeGreaterThan(0);
    });
  }
});

describe('the growing fill of a disk with a notch: laid once, behind the head, inside the footprint', () => {
  for (const [name, d] of Object.entries(DISKS)) {
    it(`${name}: no place is laid twice, none ahead of the head, none outside the grown shape`, () => {
      const card = cardOf(row(d, 0));
      const shape = print(card);
      for (const t of [0, 0.05, 0.1, 0.2, 0.35, 0.5, 0.75, 0.95, 1]) {
        const head = headOf(d, t);
        const parts = core(laid(row(d, t)));
        const bad: string[] = [];
        let on = 0;
        for (const [x, y] of grid(card, under + 0.2, WIDE_STEP)) {
          const c = count(parts, x, y);
          if (c === 0) continue;
          on++;
          const rho = Math.hypot(x - d.x, y - d.y);
          if (c > 1) bad.push(`${c} at ${x.toFixed(3)}, ${y.toFixed(3)}`);
          else if (rho > head + AWAY) bad.push(`ahead of the head at ${x.toFixed(3)}, ${y.toFixed(3)}`);
          else if (count(shape, x, y) === 0) bad.push(`outside the grown shape at ${x.toFixed(3)}, ${y.toFixed(3)}`);
        }
        expect(on).toBeGreaterThan(50);
        expect(bad.slice(0, 5), `share ${t.toFixed(2)}: ${bad.length} places`).toEqual([]);
      }
    });
  }
});

describe("the growing fill of a disk with a notch: whole behind the head's line", () => {
  for (const [name, d] of Object.entries(DISKS)) {
    it(`${name}: every place of the grown shape nearer the middle than the line's dark inner edge, as far out as the card's rim, is laid once`, () => {
      const card = cardOf(row(d, 0));
      const shape = print(card);
      let asked = 0;
      let sides = 0;
      for (const t of SHARES) {
        const head = headOf(d, t);
        const far = Math.min(head - w.pale - w.surround, d.r) - AWAY;
        if (!(far > 0)) continue;
        const parts = core(laid(row(d, t)));
        const step = Math.max(STEP, far / 110);
        const bad: string[] = [];
        for (let y = d.y - far; y <= d.y + far; y += step) {
          for (let x = d.x - far; x <= d.x + far; x += step) {
            const rho = Math.hypot(x - d.x, y - d.y);
            if (rho > far || count(shape, x, y) === 0) continue;
            asked++;
            // A place of a grown side beyond the kite: in the notch's angle, past the foot of the grown apex.
            const at = inNotch(d, x, y);
            if (at.phi < closed(d).b && at.rho * Math.cos(closed(d).b - at.phi) > closed(d).foot) sides++;
            const c = count(parts, x, y);
            if (c !== 1) bad.push(`${c} at ${x.toFixed(3)}, ${y.toFixed(3)} (${rho.toFixed(3)} L from the middle, the head at ${head.toFixed(3)} L)`);
          }
        }
        expect(bad.slice(0, 5), `share ${t.toFixed(3)}: ${bad.length} places`).toEqual([]);
      }
      expect(asked).toBeGreaterThan(20000);
      expect(sides).toBeGreaterThan(200);
    });
  }
});

describe("the growing fill of a disk with a notch: the kite is the strike's own", () => {
  for (const [name, d] of Object.entries(DISKS)) {
    it(`${name}: from the grown apex on the tell lays the two triangles the strike lays, piece for piece, and none before`, () => {
      const { b } = closed(d);
      const struck = core(laid(row(d, 1, 'live'), LIVE_AT + 1)).filter((p) => p.shape === 'tri').map(key).sort();
      expect(struck.length).toBe(2);
      let before = 0;
      let after = 0;
      for (const t of SHARES) {
        const tris = core(laid(row(d, t))).filter((p) => p.shape === 'tri').map(key).sort();
        if (headOf(d, t) * Math.sin(b) < under) { before++; expect(tris, `share ${t.toFixed(3)}`).toEqual([]); } else { after++; expect(tris, `share ${t.toFixed(3)}`).toEqual(struck); }
      }
      expect(after).toBeGreaterThan(0);
      if (!name.startsWith('the Toll')) expect(before).toBeGreaterThan(0);
    });
  }
});

describe("the growing fill of a disk with a notch: the head's line", () => {
  for (const [name, d] of Object.entries(DISKS)) {
    it(`${name}: it runs round the whole circle where the notch is closed at it, and not through the notch where it is open`, () => {
      const { b } = closed(d);
      const ax = Math.cos(d.dir + Math.PI);
      const ay = Math.sin(d.dir + Math.PI);
      let shut = 0;
      let open = 0;
      for (const t of SHARES) {
        const mid = headOf(d, t) - w.pale / 2;
        // The notch's breadth at the line, beside what the paint closes: clear of the turn between the two.
        const across = mid * Math.sin(b);
        if (Math.abs(across - under) < w.pale + w.surround) continue;
        const pale = laid(row(d, t)).filter((p) => p.colour === BRIGHT && p.alpha === 1 && p.shape === 'box');
        const c = count(pale, d.x + ax * mid, d.y + ay * mid);
        if (across < under) { shut++; expect(c, `share ${t.toFixed(3)}: the line on the notch's middle, ${mid.toFixed(3)} L out`).toBeGreaterThan(0); } else if (mid < d.r) { open++; expect(c, `share ${t.toFixed(3)}: the open notch's middle, ${mid.toFixed(3)} L out`).toBe(0); }
      }
      expect(open).toBeGreaterThan(0);
      if (!name.startsWith('the Toll')) expect(shut).toBeGreaterThan(0);
    });
  }
});

describe('the growing fill of a disk with a notch: the brightening toward the head', () => {
  for (const [name, d] of Object.entries(DISKS)) {
    if (name.startsWith('the Toll')) continue;
    it(`${name}: where the head stands short of the grown apex, the notch's middle is brightened as the fan's middle is`, () => {
      const { b } = closed(d);
      let lit = 0;
      for (const t of SHARES) {
        const head = headOf(d, t);
        if (!(head * Math.sin(b) < under)) continue;
        const glow = laid(row(d, t)).filter((p) => p.colour === BRIGHT && p.alpha < 1);
        const sum = (x: number, y: number): number => glow.reduce((a, p) => a + (count([p], x, y) > 0 ? p.alpha : 0), 0);
        for (let k = 1; k < 40; k++) {
          const rho = (head * k) / 40;
          const fan = sum(d.x + Math.cos(d.dir) * rho, d.y + Math.sin(d.dir) * rho);
          const notch = sum(d.x - Math.cos(d.dir) * rho, d.y - Math.sin(d.dir) * rho);
          if (fan > 0) lit++;
          expect(notch, `share ${t.toFixed(3)}, ${rho.toFixed(3)} L out`).toBeCloseTo(fan, 9);
        }
      }
      // The brightening is on in the numbers: else this says nothing.
      expect(n.glowMost).toBeGreaterThan(0);
      expect(lit).toBeGreaterThan(0);
    });
  }
});
