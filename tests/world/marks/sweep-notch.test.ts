// THE ORDER NOTCHES, A HEAD'S STRIKE AND THE EDGE THAT FADES INTO THE RIM (the Ashen Monarch's A6 Hung Chain;
// the lead's ruling of Dec 6, 2026, 4:36 AM MT: "A6 Hung Chain's cone: SWEPT, the strike's blade decides, the
// card's two notches kept on it; say on its sheet how the two notches read beside the moving edge at 100
// percent on the upright phone"; "a sheet first for each and nothing wired before my look at it"; his word of
// 6:58 AM MT on the swept cone's sheet: "the edge's line beside the far rim at 95 of 100 reading as a doubled
// rim (offer one cure on the next sheet: the edge's line fades into the rim over the last tenth, or the rim
// yields where the edge stands on it)").
//
// THE PLAN (game-plan/ENEMIES-lords.md l.530, A6: "Put a radius 1.4 L disk at the rider and a 100-degree cone
// to 3.1 L on the opposite side of his facing"; l.531: "Tell: One Landing ring and one reverse Cone, 1.50 s.
// FX6-7 closes on the disk and a separate crescent builds in the fan. One notch marks the disk, two the
// sweep"; l.533: "At 0.85 s he swings the lance from the hip and its leading head, a 13 degree wedge (0.7 L of
// arc at the 3.1 L rim ...), enters the marked fan. At 1.35 s the opposite elbow catches the shaft at the far
// edge, ending damage"; game-plan/GAME-PLAN-settings.md l.136: "a landing ring's notch and three ticks ...
// What the fixture keeps at a set distance from the shape's edge keeps that distance, in L, from the painted
// outline. A glyph's own size (a chevron's arms, a tick's length) and every line weight are not scaled";
// l.137: "Every pale line is `Bright interior motion` at full strength, with the dark surround ... All of it
// lies inside the two edge lines").
//
// NO ORDER NOTCH IS PAINTED TODAY (READ: no line of src/world/marks lays one), so the card's notches are built here.
//
// THE LAW ASKED (src/world/marks/numbers.ts, ORDER_NOTCH, SWEEP.asHead, SWEEP.fadeOf):
//   THE NOTCHES. An item whose `mark` carries, after a point where other words stand before it, the word of
//   the notch and after a point the word of a count (one, two) wears in its TELL that many notches on its
//   rim, the same at every share of the tell (they say an order, not a time), and none in its strike:
//   - a notch is a short pale line along the rim in its dark surround, round at both ends: as broad as a
//     fuse mark's cord and as far inside the painted outline (numbers.ts, FUSE: the lead's ruling of Dec 5,
//     2026, 5:11 AM MT, on a line beside the rim "read as the rim's line laid twice": "about twice as broad
//     as the rim's pale line and set a little further in"), as long from tip to tip as the fixture's notch
//     (research/round6/tools/mark_paint.py l.292, FX6-6: an arc of 22 degrees on a radius of 1.11 L);
//   - on a round mark they stand about 12 o'clock (the fixture's place), on a cone about its middle line;
//   - two stand a bare length of rim apart, tip to tip (the fixture's ticks stand 17 degrees apart, on the
//     notch's radius);
//   - the mark's other words are read as without it: a swept cone keeps its edge and its fill, a cone with
//     no other word its crescent;
//   - a count the painter does not know, the word with no count, a mark too small to hold them with a gap at
//     each end: the item is painted as without the word. It never throws.
//   THE HEAD'S STRIKE. A swept cone whose word carries the word of the head wears the sweep's own tell, and
//   in its strike, with the head's wedge handed beside the whole fan (`part.angle`, `part.arc`: its middle
//   and its half angle, anywhere inside the card's angle), the whole fan's wash and rim as a swept cone's
//   strike wears them and the core ONCE on the wedge alone, from the apex to under the rim (only the head
//   hurts, l.533). A wedge that reaches outside the card's angle: the strike as without the word.
//   THE FADING EDGE (first asked behind a word of its own; the lead's ruling of Dec 6, 2026, 7:53 AM MT made
//   it the rule of every swept cone, and the word is gone). A swept cone wears the sweep's tell but
//   for the edge's two parts (its dark surround and its pale line), which over the last share `fadeOf` of
//   the tell lose their strength evenly, to none at the tell's end, where no edge is laid at all; the fill
//   is the sweep's own at every share.
//
// Written BEFORE the painter (red first). The items carry the words by hand: no builder writes them. No
// picture is read. The marks' places and sizes are the test's own (A6's as the card says them) and reach no
// picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import * as numbers from '../../../src/world/marks/numbers';
import { FUSE, REDUCE_MOTION_BIT, SWEEP, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { count, item, outside, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The words asked, read so that a tree without them is red and not broken. */
interface NotchWords { word: string; counts: Record<string, number>; spanDeg: number; atL: number; gapDeg: number }
const ORDER_NOTCH = (numbers as unknown as { ORDER_NOTCH?: NotchWords }).ORDER_NOTCH ?? { word: 'NOT-BUILT', counts: { one: 1, two: 2 }, spanDeg: 0, atL: 0, gapDeg: 0 };
const S = SWEEP as unknown as { asHead?: string; fadeOf?: number };
const HEAD = S.asHead ?? 'NOT-BUILT-HEAD';
const FADE_OF = S.fadeOf ?? 0;

/** The test's own: the length of a point in L, how near two numbers are one, how near a line no place is asked. */
const POINT_L = 1 / 96;
const EPS = 1e-6;
const AWAY = 0.004;
const DEG = Math.PI / 180;
const TURN = Math.PI * 2;

interface Cone { x: number; y: number; dir: number; half: number; r: number }
const CONES: Record<string, Cone> = {
  // A6 Hung Chain's fan (l.530: "a 100-degree cone to 3.1 L").
  a6: { x: 0.4, y: -0.7, dir: 2.1, half: 50 * DEG, r: 3.1 },
  // A narrower one, up the screen.
  narrow: { x: -1.3, y: 2.2, dir: -Math.PI / 2 + 0.3, half: 35 * DEG, r: 4.2 },
};
/** A6's disk (l.530: "a radius 1.4 L disk at the rider") and a larger one. */
const DISKS: Record<string, { x: number; y: number; r: number }> = { a6: { x: -0.8, y: 0.9, r: 1.4 }, large: { x: 2.2, y: -1.4, r: 2.6 } };

const word = (...parts: string[]): string => parts.join('.');
const notch = (n: 'one' | 'two'): string => word(ORDER_NOTCH.word, n);

function cone(c: Cone, t: number, mark: string | undefined, more: Record<string, unknown> = {}): WorldItem {
  return item('hazard', { look: 'sector.Heavy', form: 'tell', t, x: c.x, y: c.y, size: c.r, size2: 0, angle: c.dir, arc: c.half, ...(mark === undefined ? {} : { mark }), ...more } as Partial<WorldItem>);
}
function disk(d: { x: number; y: number; r: number }, t: number, mark: string | undefined, more: Record<string, unknown> = {}): WorldItem {
  return item('hazard', { look: 'circle.Heavy', form: 'tell', t, x: d.x, y: d.y, size: d.r, size2: 0, ...(mark === undefined ? {} : { mark }), ...more } as Partial<WorldItem>);
}

/** What the game's painter lays of an item, its wash apart. */
function laid(it: WorldItem): Part[] {
  const rec = recorder(POINT_L, 0);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  hazard(it, sink);
  return rec.parts;
}
const key = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.alpha, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');
const keys = (it: WorldItem): string[] => laid(it).map(key);
/** The parts of `it` that `other` does not lay. */
function own(it: WorldItem, other: WorldItem): Part[] {
  const left = new Map<string, number>();
  for (const p of laid(other)) left.set(key(p), (left.get(key(p)) ?? 0) + 1);
  return laid(it).filter((p) => {
    const n = left.get(key(p)) ?? 0;
    if (n > 0) { left.set(key(p), n - 1); return false; }
    return true;
  });
}

const n = paintNumbers();
const w = widths(n, POINT_L, true);
const isPale = (p: Part): boolean => p.colour === n.palette.bright && Math.abs(p.alpha - 1) < EPS;
const isDark = (p: Part): boolean => p.colour === n.edge && Math.abs(p.alpha - 1) < EPS;
const isCore = (p: Part): boolean => p.colour === n.palette.core;
/** What is translucent ends here outside the card (paint.ts, paintDanger). */
const under = n.outsetL - w.dark - w.pale / 2;

/** A notch's measures: its pale's breadth, its length tip to tip, the bare rim between two, all in L. */
const cord = w.pale * FUSE.cordOfPale;
const long = ORDER_NOTCH.spanDeg * DEG * ORDER_NOTCH.atL;
const gap = ORDER_NOTCH.gapDeg * DEG * ORDER_NOTCH.atL;
/** The radius of the notches' line on a mark of the radius `r`. */
const lineOf = (r: number): number => r + n.outsetL - FUSE.insetL;
/** Where the notch `i` of `many` begins along the line, from the middle (L). */
const begins = (i: number, many: number): number => -(many * long + (many - 1) * gap) / 2 + i * (long + gap);

/** The law of the notches on a rim about (x, y), their line's radius `at`, about the angle `mid`. */
function expectNotches(parts: Part[], x: number, y: number, at: number, mid: number, many: number, what: string): void {
  const pale = parts.filter(isPale);
  const dark = parts.filter(isDark);
  expect(pale.length, `${what}: pale parts`).toBeGreaterThan(0);
  expect(dark.length, `${what}: dark parts`).toBeGreaterThan(0);
  expect(pale.length + dark.length, `${what}: nothing but a pale line and its surround`).toBe(parts.length);
  const place = (s: number, d: number): [number, number] => [x + Math.cos(mid + s / at) * (at + d), y + Math.sin(mid + s / at) * (at + d)];
  // Along the line's middle: pale from tip to tip of each notch, bare between and beyond; the surround a
  // little farther at each tip.
  const whole = many * long + (many - 1) * gap;
  for (let k = 0; k <= 400; k++) {
    const s = -whole / 2 - 0.3 + ((whole + 0.6) * k) / 400;
    let d = Infinity;
    for (let i = 0; i < many; i++) d = Math.min(d, Math.max(begins(i, many) - s, s - begins(i, many) - long));
    if (Math.abs(d) > AWAY) expect(count(pale, ...place(s, 0)) > 0, `${what}: the pale at ${s.toFixed(3)} along`).toBe(d < 0);
    if (Math.abs(d - w.surround) > AWAY) expect(count(dark, ...place(s, 0)) > 0, `${what}: the surround at ${s.toFixed(3)} along`).toBe(d < w.surround);
  }
  // Across the middle of each: the cord's breadth of pale, the surround on either side, nothing beyond.
  for (let i = 0; i < many; i++) {
    const s = begins(i, many) + long / 2;
    for (let k = 0; k <= 80; k++) {
      const d = -0.2 + (0.4 * k) / 80;
      const off = Math.abs(d);
      if (Math.abs(off - cord / 2) > AWAY / 2) expect(count(pale, ...place(s, d)) > 0, `${what}: the pale ${d.toFixed(4)} across`).toBe(off < cord / 2);
      if (Math.abs(off - cord / 2 - w.surround) > AWAY / 2) expect(count(dark, ...place(s, d)) > 0, `${what}: the surround ${d.toFixed(4)} across`).toBe(off < cord / 2 + w.surround);
    }
  }
}

describe('the order notches: the words', () => {
  it("the words are the painter's own, and none another's", () => {
    expect((numbers as unknown as { ORDER_NOTCH?: unknown }).ORDER_NOTCH, 'numbers.ts names ORDER_NOTCH').toBeDefined();
    expect(ORDER_NOTCH.word.length).toBeGreaterThan(0);
    expect(ORDER_NOTCH.word).not.toContain('.');
    expect(ORDER_NOTCH.counts['one']).toBe(1);
    expect(ORDER_NOTCH.counts['two']).toBe(2);
    expect(typeof S.asHead).toBe('string');
    expect(new Set([ORDER_NOTCH.word, FUSE.word, SWEEP.word, SWEEP.asAgainst, SWEEP.asBare, SWEEP.asFilled, SWEEP.asBeam, HEAD, ...Object.keys(ORDER_NOTCH.counts)]).size).toBe(8 + Object.keys(ORDER_NOTCH.counts).length);
    expect(HEAD).not.toContain('.');
    expect(FADE_OF).toBeGreaterThan(0);
    expect(FADE_OF).toBeLessThanOrEqual(0.5);
    expect(long).toBeGreaterThan(cord * 2);
    expect(gap).toBeGreaterThan(cord);
  });
  it('a guard against a green for nothing: a mark without the word lays no such line', () => {
    for (const d of Object.values(DISKS)) expect(own(disk(d, 0.4, notch('one')), disk(d, 0.4, undefined)).length).toBeGreaterThan(0);
    for (const c of Object.values(CONES)) expect(own(cone(c, 0.4, notch('two')), cone(c, 0.4, undefined)).length).toBeGreaterThan(0);
  });
});

describe('the order notches: on a round mark', () => {
  for (const [name, d] of Object.entries(DISKS)) {
    for (const [many, text] of [[1, 'one'], [2, 'two']] as [number, 'one' | 'two'][]) {
      it(`${name}, ${text}: ${many} about 12 o'clock, a cord's breadth of pale in its surround, round ended, the fixture's length from tip to tip`, () => {
        const parts = own(disk(d, 0.4, notch(text)), disk(d, 0.4, undefined));
        expectNotches(parts, d.x, d.y, lineOf(d.r), -Math.PI / 2, many, `${name} ${text}`);
        // Nothing of it outside the two edge lines.
        for (const p of parts) expect(outside({ kind: 'round', x: d.x, y: d.y, r: d.r, hole: 0 }, p.x, p.y)).toBeLessThan(under);
        // The mark's own parts stand as without the word.
        expect(own(disk(d, 0.4, undefined), disk(d, 0.4, notch(text)))).toHaveLength(0);
      });
    }
    it(`${name}: the same at every share of the tell, and none in the strike`, () => {
      const first = own(disk(d, 0, notch('one')), disk(d, 0, undefined)).map(key);
      expect(first.length).toBeGreaterThan(0);
      for (const t of [0.2, 0.5, 0.93, 1]) expect(own(disk(d, t, notch('one')), disk(d, t, undefined)).map(key)).toEqual(first);
      expect(keys(disk(d, 1, notch('one'), { form: 'live' }))).toEqual(keys(disk(d, 1, undefined, { form: 'live' })));
    });
  }
});

describe("the order notches: on a cone's rim", () => {
  for (const [name, c] of Object.entries(CONES)) {
    for (const [many, text] of [[1, 'one'], [2, 'two']] as [number, 'one' | 'two'][]) {
      it(`${name}, ${text}: ${many} about the cone's middle line, on a cone with no other word (its crescent stands)`, () => {
        const parts = own(cone(c, 0.4, notch(text)), cone(c, 0.4, undefined));
        expectNotches(parts, c.x, c.y, lineOf(c.r), c.dir, many, `${name} ${text}`);
        expect(own(cone(c, 0.4, undefined), cone(c, 0.4, notch(text)))).toHaveLength(0);
      });
      it(`${name}, ${text}: on a swept cone the sweep is the sweep's own and the notches the same`, () => {
        for (const sweep of [SWEEP.word, word(SWEEP.word, SWEEP.asAgainst), word(SWEEP.word, HEAD)]) {
          for (const t of [0, 0.31, 0.5, 0.97, 1]) {
            const both = cone(c, t, word(sweep, ORDER_NOTCH.word, text));
            const bare = cone(c, t, sweep);
            expect(own(both, bare).map(key).sort()).toEqual(own(cone(c, t, notch(text)), cone(c, t, undefined)).map(key).sort());
            expect(own(bare, both)).toHaveLength(0);
          }
        }
      });
    }
    it(`${name}: the same at every share of the tell, with the row's bit of Reduce Motion too, and none in the strike`, () => {
      const first = own(cone(c, 0, notch('two')), cone(c, 0, undefined)).map(key);
      expect(first.length).toBeGreaterThan(0);
      for (const t of [0.2, 0.5, 0.93, 1]) {
        expect(own(cone(c, t, notch('two')), cone(c, t, undefined)).map(key)).toEqual(first);
        expect(own(cone(c, t, notch('two'), { flags: REDUCE_MOTION_BIT }), cone(c, t, undefined, { flags: REDUCE_MOTION_BIT })).map(key)).toEqual(first);
      }
      expect(keys(cone(c, 1, notch('two'), { form: 'live' }))).toEqual(keys(cone(c, 1, undefined, { form: 'live' })));
    });
  }
  it('a count it does not know, the word alone, a mark too small: as without the word; a number that is none never throws', () => {
    const c = CONES['a6']!;
    for (const bad of [ORDER_NOTCH.word, word(ORDER_NOTCH.word, 'nine'), word(ORDER_NOTCH.word, 'one', 'two'), word(SWEEP.word, ORDER_NOTCH.word), word(SWEEP.word, ORDER_NOTCH.word, 'nine')]) {
      expect(keys(cone(c, 0.4, bad)), bad).toEqual(keys(cone(c, 0.4, undefined)));
      expect(keys(disk(DISKS['a6']!, 0.4, bad)), bad).toEqual(keys(disk(DISKS['a6']!, 0.4, undefined)));
    }
    const small: Cone = { x: 0, y: 0, dir: 0.3, half: 20 * DEG, r: 0.5 };
    expect(keys(cone(small, 0.4, notch('two')))).toEqual(keys(cone(small, 0.4, undefined)));
    expect(keys(disk({ x: 0, y: 0, r: 0.05 }, 0.4, notch('two')))).toEqual(keys(disk({ x: 0, y: 0, r: 0.05 }, 0.4, undefined)));
    for (const v of [NaN, -1, 0]) {
      expect(() => laid(cone({ ...c, r: v }, 0.4, notch('two')))).not.toThrow();
      expect(() => laid(cone({ ...c, half: v }, 0.4, notch('two')))).not.toThrow();
      expect(() => laid(disk({ x: 0, y: 0, r: v }, 0.4, notch('one')))).not.toThrow();
    }
    expect(() => laid(cone({ ...c, dir: NaN }, 0.4, word(SWEEP.word, HEAD, ORDER_NOTCH.word, 'two')))).not.toThrow();
  });
});

describe("a swept cone's head: the strike", () => {
  const HEAD_WORD = word(SWEEP.word, HEAD);
  /** A6's head (l.533: "a 13 degree wedge"). */
  const wedge = 13 * DEG;
  /** The head's middle at a share of its crossing, with the state's growing angle (src/sim/boss/lords/late.ts, crossing, READ). */
  const midAt = (c: Cone, share: number): number => c.dir - (c.half - wedge / 2) + (2 * c.half - wedge) * share;
  const live = (c: Cone, mark: string | undefined, part: unknown): WorldItem => cone(c, 1, mark, { form: 'live', part });
  for (const [name, c] of Object.entries(CONES)) {
    it(`${name}: the tell is the sweep's own`, () => {
      for (const t of [0, 0.3, 0.77, 1]) expect(keys(cone(c, t, HEAD_WORD))).toEqual(keys(cone(c, t, SWEEP.word)));
    });
    it(`${name}: the core once on the wedge alone, from the apex to under the rim, at every place of its crossing; the fan's rim as a swept cone's strike wears it, no crescent`, () => {
      // A swept cone's strike with its whole fan crossed: its parts but the core's are the rim alone.
      const rim = laid(live(c, SWEEP.word, { angle: c.dir, arc: c.half })).filter((p) => !isCore(p)).map(key);
      for (const share of [0, 0.25, 0.5, 0.8, 1]) {
        const mid = midAt(c, share);
        const parts = laid(live(c, HEAD_WORD, { angle: mid, arc: wedge / 2 }));
        const core = parts.filter(isCore);
        expect(core.length, `share ${share}`).toBeGreaterThan(0);
        for (const p of core) expect(Math.abs(p.alpha - n.coreStrength)).toBeLessThan(EPS);
        // but for the live wedge's own pale lines (the clause below), which the whole fan's strike does not lay
        const rest = parts.filter((p) => !isCore(p)).map(key);
        for (const k of own(live(c, HEAD_WORD, { angle: mid, arc: wedge / 2 }), live(c, SWEEP.word, { angle: c.dir, arc: c.half })).filter((p) => !isCore(p)).map(key)) rest.splice(rest.indexOf(k), 1);
        expect(rest, `share ${share}: the rim`).toEqual(rim);
        for (let i = 0; i <= 60; i++) {
          const a = c.dir - c.half - 0.1 + ((2 * c.half + 0.2) * i) / 60;
          for (let j = 1; j <= 30; j++) {
            const r = ((c.r + under + 0.2) * j) / 30;
            let off = a - mid;
            off -= Math.round(off / TURN) * TURN;
            const across = (Math.abs(off) - wedge / 2) * r;
            const beyond = r - (c.r + under);
            if (Math.abs(across) < AWAY || Math.abs(beyond) < AWAY) continue;
            expect(count(core, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r), `share ${share}, angle ${a.toFixed(3)}, radius ${r.toFixed(3)}`).toBe(across < 0 && beyond < 0 ? 1 : 0);
          }
        }
      }
    });
    // THE BOUND (the lead's ruling of Dec 6, 2026, 10:16 AM MT: "THE PART THAT HURTS NOW is the strongest thing
    // in the mark ... in the strike the live part wears the live look a lane has when it strikes (its fill and
    // its pale line)"). The wedge's rim is the fan's own pale edge already; its two sides wear the line.
    it(`${name}: the live wedge wears a live lane's pale line on its two sides: the rim's pale breadth inward from each, at full strength, over the core, from where the two fit side by side to under the rim, and nothing else of its own`, () => {
      const whole = live(c, SWEEP.word, { angle: c.dir, arc: c.half });
      const arc = wedge / 2;
      const from = w.pale / Math.tan(arc);
      const to = c.r + under;
      expect(to).toBeGreaterThan(from * 2);
      for (const share of [0, 0.25, 0.5, 0.8, 1]) {
        const mid = midAt(c, share);
        const it0 = live(c, HEAD_WORD, { angle: mid, arc });
        const all = laid(it0);
        const mine = own(it0, whole).filter((p) => !isCore(p));
        expect(mine.length, `share ${share}: the wedge's own lines`).toBeGreaterThan(0);
        for (const p of mine) expect(isPale(p), `share ${share}: ${key(p)}`).toBe(true);
        const names = new Set(mine.map(key));
        expect(all.findIndex((p) => names.has(key(p))), `share ${share}`).toBeGreaterThan(all.map(isCore).lastIndexOf(true));
        let on = 0;
        for (const side of [-1, 1]) {
          const e = mid + side * arc;
          for (let i = 0; i <= 120; i++) {
            const along = ((to + 0.1) * i) / 120;
            if (Math.abs(along - from) < AWAY || Math.abs(along - to) < AWAY) continue;
            // across: from a little outside the side to the wedge's middle line
            const most = along * Math.tan(arc);
            for (let j = 0; j <= 60; j++) {
              const d = -0.03 + ((most + 0.03) * j) / 60;
              if (Math.abs(d) < AWAY / 4 || Math.abs(d - w.pale) < AWAY / 4) continue;
              const x = c.x + Math.cos(e) * along + Math.cos(e - side * (Math.PI / 2)) * d;
              const y = c.y + Math.sin(e) * along + Math.sin(e - side * (Math.PI / 2)) * d;
              const is = count(mine, x, y) > 0;
              expect(is, `share ${share}, side ${side}, ${along.toFixed(3)} along, ${d.toFixed(4)} across`).toBe(d > 0 && d < w.pale && along > from && along < to);
              if (is) on++;
            }
          }
        }
        expect(on, `share ${share}: places on the lines`).toBeGreaterThan(0);
      }
    });
    it(`${name}: a wedge that reaches outside the card's angle, or no wedge handed: the strike as without the word`, () => {
      const plain = keys(live(c, undefined, undefined));
      expect(keys(live(c, HEAD_WORD, { angle: c.dir + c.half, arc: wedge / 2 }))).toEqual(plain);
      expect(keys(live(c, HEAD_WORD, { angle: c.dir, arc: c.half + 0.2 }))).toEqual(plain);
      expect(keys(live(c, HEAD_WORD, undefined))).toEqual(plain);
      expect(keys(live(c, HEAD_WORD, { angle: NaN, arc: wedge / 2 }))).toEqual(plain);
    });
    it(`${name}: the sweep without the word keeps its own strike (a part that does not begin at the entering side: as without the word)`, () => {
      expect(keys(live(c, SWEEP.word, { angle: c.dir, arc: wedge / 2 }))).toEqual(keys(live(c, undefined, undefined)));
    });
  }
});

describe("a swept cone's edge that fades into the rim", () => {
  /** The edge's two parts: what a swept cone lays beside its fill that the cone without the word does not. */
  const edgeOf = (c: Cone, t: number, mark: string, more: Record<string, unknown> = {}): Part[] => own(cone(c, t, mark, more), cone(c, t, undefined, more)).filter((p) => !isCore(p));
  const fillOf = (c: Cone, t: number, mark: string): string[] => laid(cone(c, t, mark)).filter(isCore).map(key);
  /** The edge's two parts but for their strength: where they stand and what they are painted in. */
  const placed = (edge: Part[]): string[] => edge.map((p) => key({ ...p, alpha: 1 }));
  for (const [name, c] of Object.entries(CONES)) {
    for (const mark of [SWEEP.word, word(SWEEP.word, HEAD)]) {
      it(`${name}, "${mark}": before the last share the edge is two parts at full strength`, () => {
        for (const t of [0, 0.2, 0.5, 1 - FADE_OF - 0.01]) {
          const edge = edgeOf(c, t, mark);
          expect(edge, `share ${t}`).toHaveLength(2);
          expect(edge.filter(isDark)).toHaveLength(1);
          expect(edge.filter(isPale)).toHaveLength(1);
        }
      });
      it(`${name}, "${mark}": over the last share the edge's two parts lose their strength evenly; at the tell's end no edge is laid; the fill is there to the end`, () => {
        for (const back of [0.9, 0.75, 0.5, 0.25, 0.1]) {
          const t = 1 - FADE_OF * back;
          const faded = edgeOf(c, t, mark);
          expect(faded, `share ${t}`).toHaveLength(2);
          expect(faded.map((p) => p.colour).sort()).toEqual([n.edge, n.palette.bright].sort());
          for (const part of faded) expect(Math.abs(part.alpha - back), `share ${t}: strength ${part.alpha}`).toBeLessThan(1e-6);
          expect(fillOf(c, t, mark).length, `share ${t}: the fill`).toBeGreaterThan(0);
        }
        expect(edgeOf(c, 1, mark)).toHaveLength(0);
        expect(fillOf(c, 1, mark).length).toBeGreaterThan(0);
      });
      it(`${name}, "${mark}": the fading edge keeps the place it would hold (two shares a breath apart, one before the fade and one in it, lay the same two kinds of part)`, () => {
        const before = edgeOf(c, 1 - FADE_OF - 1e-7, mark);
        const within = edgeOf(c, 1 - FADE_OF + 1e-7, mark);
        expect(placed(within).map((k) => k.split(' ')[0])).toEqual(placed(before).map((k) => k.split(' ')[0]));
      });
    }
  }
});
