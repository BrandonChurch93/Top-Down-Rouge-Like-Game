// THE CENSER'S CURLS LAID ONE BY ONE, THE OFFERS OF A SHEET ON THE DEV PAGE, NOTHING OF IT IN THE GAME (the lead's order of
// Dec 8, 2026, 2:32 PM MT: "ONE sheet first, nothing built: the game as it is beside two or three offers in which the curls
// differ (in size, in strength, in where they stand on the ring, or by a slow drift) ... The setting of 0.45 and the cap stay
// as they are."). What the sheet's script measures on the drawn stills (assets-src/fx-censer/drift_sheet.py) is held here on
// the offers' own calls (src/world/effects/dev/drift.ts), over the curls as assets-src/fx-censer/drift_pack.py measured them
// on the pack's frame (assets-src/fx-censer/drift-curls.json, read; typed by no hand): every curl's far end where the game's
// one frame has it; no curl stronger than the game's; no two curls touching at any tick; and what each offer says of itself.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { CENSER_DRIFT, censerDrift, curlAt, roomOf, spanAt } from '../../../src/world/effects/dev/drift';
import type { DriftCurl, DriftOffer } from '../../../src/world/effects/dev/drift';
import { CENSER } from '../../../src/world/effects/open';
import type { FrameBook, SettingsOf } from '../../../src/world/effects/steel';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const SAID = JSON.parse(readFileSync('assets-src/fx-censer/drift-curls.json', 'utf8')) as { radiusL: number; curls: (DriftCurl & { endShare: number })[] };
const CURLS: readonly DriftCurl[] = SAID.curls;
// This file's own numbers, none of the game: a frame of every curl (the anchor is its far end, anywhere in the box), the ticks and the strength handed in.
const FRAME = { wL: 0.9, hL: 0.8, ax: 0.3, ay: 0.7 };
const book: FrameBook = (name) => (CURLS.some((c) => c.frame === name) ? FRAME : null);
const settings = (() => ({ brightness: 1 })) as unknown as SettingsOf;
const TURN_TICKS = 960, TICK_TICKS = 60, MOST = 0.5;
const HIS = { x: 5, y: 7 };
/** Every tick of this many is looked at: longer than every beat of the offers and the game's turn together. */
const TICKS = 4000, STEP = 7;
const OFFERS: readonly DriftOffer[] = [0, 1, 2, 3];
const DEG = Math.PI / 180;

type Call = { frame: string; x: number; y: number; w: number; h: number; angle: number; alpha: number; ax: number; ay: number; added: boolean };
function lay(offer: DriftOffer, now: number, size = SAID.radiusL): Call[] {
  const calls: Call[] = [];
  const item = { kind: 'shape', id: 1, look: 'censer', form: 'base', shape: 'circle', x: HIS.x, y: HIS.y, x2: 0, y2: 0, size, size2: 0, angle: 0, arc: 0, facing: 1, t: 0, value: 0, flags: 0, state: 'live' } as unknown as WorldItem;
  const sink = {
    now,
    picture: (frame: string, x: number, y: number, w: number, h: number, angle: number, _tint: unknown, alpha: number, ax: number, ay: number, added: boolean) => { calls.push({ frame, x, y, w, h, angle, alpha, ax, ay, added: added === true }); },
  } as unknown as WorldSink;
  censerDrift(book, settings, SAID.radiusL, TURN_TICKS, TICK_TICKS, MOST, CURLS, offer)(item, sink);
  return calls;
}
/** Where a curl's far end is laid, round the knight: its turn in degrees and how far out, in L. */
const endOf = (c: Call): { deg: number; far: number } => ({ deg: Math.atan2(c.y - HIS.y, c.x - HIS.x) / DEG, far: Math.hypot(c.x - HIS.x, c.y - HIS.y) });
const round = (deg: number): number => ((deg % 360) + 360) % 360;
/** A turn as the shortest way round, in degrees to either side of nought. */
const off = (deg: number): number => ((round(deg) + 180) % 360) - 180;

describe('the Censer\'s curls laid one by one, the offers of a sheet (the dev page\'s alone)', () => {
  it('reads eight curls measured on the pack\'s frame, every far end near the circle the part is sized by', () => {
    expect(CURLS.length).toBe(CENSER_DRIFT.size.length);
    for (const c of SAID.curls) {
      expect(c.endShare).toBeGreaterThanOrEqual(CENSER.endsFrom);
      expect(c.endShare).toBeLessThanOrEqual(1);
      expect(c.lowDeg).toBeLessThanOrEqual(0);
      expect(c.highDeg).toBeGreaterThanOrEqual(0);
    }
  });

  it('lays every curl once, as paint, in every offer at every tick, each by its own frame at the frame\'s own anchor', () => {
    for (const offer of OFFERS) {
      for (let now = 0; now < TICKS; now += STEP) {
        const calls = lay(offer, now);
        expect(calls.map((c) => c.frame)).toEqual(CURLS.map((c) => c.frame));
        for (const c of calls) { expect(c.added).toBe(false); expect(c.ax).toBe(FRAME.ax); expect(c.ay).toBe(FRAME.ay); }
      }
    }
  });

  it('keeps the reach: every far end lies as far from the knight as the game\'s one frame has it, in every offer, at every tick and at another radius', () => {
    for (const offer of OFFERS) {
      for (const size of [SAID.radiusL, SAID.radiusL * 0.8]) {
        for (let now = 0; now < TICKS; now += STEP) {
          lay(offer, now, size).forEach((c, i) => {
            expect(endOf(c).far).toBeCloseTo(Math.hypot(CURLS[i]!.endX, CURLS[i]!.endY) * (size / SAID.radiusL), 9);
          });
        }
      }
    }
  });

  it('offer 0 is the game\'s ring in eight pieces: each at its painted size and the game\'s strength, all turned as the game turns its frame', () => {
    for (let now = 0; now < TICKS; now += STEP) {
      const turn = (now / TURN_TICKS) * 2 * Math.PI;
      lay(0, now).forEach((c, i) => {
        expect(c.w).toBeCloseTo(FRAME.wL, 12);
        expect(c.h).toBeCloseTo(FRAME.hL, 12);
        expect(c.alpha).toBeCloseTo(MOST * CENSER.under * CENSER.rest, 12);
        expect(c.angle).toBeCloseTo(turn, 12);
        expect(off(endOf(c).deg - Math.atan2(CURLS[i]!.endY, CURLS[i]!.endX) / DEG - turn / DEG)).toBeCloseTo(0, 6);
      });
    }
  });

  it('lays no curl stronger than the game\'s nor larger than it was painted, in any offer at any tick', () => {
    const game = MOST * CENSER.under * CENSER.rest;
    for (const offer of OFFERS) {
      for (let now = 0; now < TICKS; now += STEP) {
        for (const c of lay(offer, now)) {
          expect(c.alpha).toBeLessThanOrEqual(game + 1e-12);
          expect(c.alpha).toBeGreaterThan(0);
          expect(c.w).toBeLessThanOrEqual(FRAME.wL + 1e-12);
          expect(c.h).toBeLessThanOrEqual(FRAME.hL + 1e-12);
          // shrunk alike both ways: a curl is never stretched
          expect(c.w / FRAME.wL).toBeCloseTo(c.h / FRAME.hL, 12);
        }
      }
    }
  });

  it('offers 1 to 3 hold curls unlike in size and in strength, no two neighbours alike in size', () => {
    for (const offer of [1, 2, 3] as const) {
      const calls = lay(offer, 0);
      expect(new Set(calls.map((c) => c.w.toFixed(6))).size).toBeGreaterThan(CURLS.length / 2);
      expect(new Set(calls.map((c) => c.alpha.toFixed(6))).size).toBeGreaterThan(CURLS.length / 2);
    }
    CENSER_DRIFT.size.forEach((s, i) => { expect(s).not.toBe(CENSER_DRIFT.size[(i + 1) % CENSER_DRIFT.size.length]); });
  });

  it('offers 0 and 1 stand where the take has them; offers 2 and 3 do not, and their clear between neighbours is unlike', () => {
    const gaps = (offer: DriftOffer): number[] => CURLS.map((_, i) => {
      const j = (i + 1) % CURLS.length, s = (k: number): number => (offer >= 1 ? CENSER_DRIFT.size[k] ?? 1 : 1);
      const at = (k: number): number => Math.atan2(CURLS[k]!.endY, CURLS[k]!.endX) / DEG + (offer >= 2 ? CENSER_DRIFT.placeDeg[k] ?? 0 : 0);
      return round(at(j) + spanAt(CURLS[j]!.lowDeg, s(j)) - at(i) - spanAt(CURLS[i]!.highDeg, s(i)));
    });
    for (const offer of [0, 1] as const) lay(offer, 0).forEach((c, i) => { expect(off(endOf(c).deg - Math.atan2(CURLS[i]!.endY, CURLS[i]!.endX) / DEG)).toBeCloseTo(0, 6); });
    const moved = lay(2, 0).filter((c, i) => Math.abs(off(endOf(c).deg - Math.atan2(CURLS[i]!.endY, CURLS[i]!.endX) / DEG)) > 1).length;
    expect(moved).toBeGreaterThanOrEqual(CURLS.length / 2);
    const even = gaps(1), unlike = gaps(2);
    expect(Math.max(...unlike) - Math.min(...unlike)).toBeGreaterThan(Math.max(...even) - Math.min(...even));
    for (const g of [...gaps(0), ...even, ...unlike]) expect(g).toBeGreaterThanOrEqual(CENSER_DRIFT.clearDeg);
  });

  it('no two curls touch at any tick of any offer: the clear between neighbours, by their laid places and sizes, never under the offers\' own', () => {
    for (const offer of OFFERS) {
      for (let now = 0; now < TICKS; now += STEP) {
        const calls = lay(offer, now);
        calls.forEach((c, i) => {
          const j = (i + 1) % calls.length, d = calls[j]!;
          const from = endOf(c).deg + spanAt(CURLS[i]!.highDeg, c.w / FRAME.wL), to = endOf(d).deg + spanAt(CURLS[j]!.lowDeg, d.w / FRAME.wL);
          expect(round(to - from)).toBeGreaterThanOrEqual(CENSER_DRIFT.clearDeg - 1e-6);
          expect(round(to - from)).toBeLessThan(180);
        });
      }
    }
  });

  it('offers 0 to 2 turn as one wheel; in offer 3 the curls move unlike each other, each within its room, and the ring turns slower', () => {
    const moved = (offer: DriftOffer, from: number, to: number): number[] => { const a = lay(offer, from), b = lay(offer, to); return a.map((c, i) => off(endOf(b[i]!).deg - endOf(c).deg)); };
    const third = TICK_TICKS / 3;
    for (const offer of [0, 1, 2] as const) { const m = moved(offer, 100, 100 + third); for (const x of m) expect(x).toBeCloseTo(m[0]!, 6); }
    let unlike = 0;
    for (let now = 0; now < TICKS; now += STEP) { const m = moved(3, now, now + third); if (Math.max(...m) - Math.min(...m) > 1) unlike++; }
    expect(unlike).toBeGreaterThan(TICKS / STEP / 2);
    const room = roomOf(CURLS, 3, CENSER_DRIFT.swayDeg);
    for (let now = 0; now < TICKS; now += STEP) {
      CURLS.forEach((_, i) => {
        const c = curlAt(CURLS, 3, i, now, TURN_TICKS, TICK_TICKS);
        const sway = (c.turn - (now / TURN_TICKS) * 2 * Math.PI * CENSER_DRIFT.turnShare) / DEG - (CENSER_DRIFT.placeDeg[i] ?? 0);
        expect(sway).toBeGreaterThanOrEqual(-room[i]!.before - 1e-9);
        expect(sway).toBeLessThanOrEqual(room[i]!.after + 1e-9);
        expect(c.size).toBeGreaterThanOrEqual((CENSER_DRIFT.size[i] ?? 1) * CENSER_DRIFT.thinSize - 1e-12);
        expect(c.strength).toBeGreaterThanOrEqual((CENSER_DRIFT.strength[i] ?? 1) * CENSER_DRIFT.thinStrength - 1e-12);
      });
    }
    expect(CENSER_DRIFT.turnShare).toBeLessThan(1);
  });

  it('lays nothing where the circle has no size or the strength handed in is nought, and moves by the tick alone', () => {
    expect(lay(3, 50, 0)).toEqual([]);
    const none: Call[] = [];
    censerDrift(book, settings, SAID.radiusL, TURN_TICKS, TICK_TICKS, 0, CURLS, 3)({ x: 0, y: 0, size: 1 } as unknown as WorldItem, { now: 5, picture: () => { none.push({} as Call); } } as unknown as WorldSink);
    expect(none).toEqual([]);
    expect(lay(3, 777)).toEqual(lay(3, 777));
  });
});
