// MARKS 206. THE TWO SIGNS OF THE TOLL RETURNS (numbers.ts, TOLL_SIGNS, PICK 88; toll.ts). A WORKING LOOK
// under the guard.
// THE PLAN: game-plan/ENEMIES-lords.md l.264, card B5 The Toll Returns of the Drowned Baron ("Two-way
// Shockwave ring with a fixed dry notch, 1.55 s. Give the first outward wake one stripe and the second inward
// drain surge two dotted stripes, both visible from lock"); game-plan/ENEMIES-behaviours.md l.46 (way A:
// "Both keep the full danger footprint visible and fixed from the start"); game-plan/GAME-PLAN-settings.md
// l.137 ("Every pale line is `Bright interior motion` at full strength, with the dark surround ... All of it
// lies inside the two edge lines. The order of painting is wash, fill, surround, pale lines, dark edge, pale
// edge"), l.103 (Reduce Motion: "a steady positional step at 0%, 50% and 90% of the authored tell ... with
// the endpoint reached at the same release event").
// THE RULING (the lead's mp41 of Dec 9, 2026, 11:53 PM MT): "the one mark of the ring says no beat (it
// strikes on both); the picture lays BOTH signs on the one ring from the lock, read by the marks card
// (Hazard.card), not by a new key: one stripe for the outward wake, two dotted stripes for the inward surge."
//
// THE LAW:
//   - a row of kind hazard that says the card, on a disk with a notch (a fan wider than a half turn, no
//     hole), wears in its TELL no growing fill, no head's arc and no glow: the wash and the two edge lines
//     stay what they are without the card (the whole footprint, fixed), and nothing but the dark and the
//     pale is laid over the wash, the darks first;
//   - THE ONE STRIPE: one pale line of the game's own weight, an arc about the mark's middle, in a dark
//     stripe that holds it with the surround's breadth on both sides, from side to side of the print and
//     none of it in the notch; at the lock it stands at `fromL`, and it runs outward evenly with the tell to
//     its stop, `rowGapL` inside the inner dotted stripe; it is laid before the strike alone;
//   - THE TWO DOTTED STRIPES: two rows of pale dots `dotL` across, `stepL` apart along the row, one on the
//     mark's own way, the outer row touching the card's own edge with its surround and the inner `rowGapL`
//     inside it; each row on a dark stripe as broad as a dot and its surround on both sides; every dot with
//     its surround inside the two edge lines, none in the notch; the same at every share of the tell, in the
//     drop between the two beats (a tell again, past `liveAt`) and in the strike, over its fill;
//   - Reduce Motion: the one stripe stands at the data's three steps of its run, at its stop at release;
//   - every other row is as without the card: another card's code, no card, a row that is no hazard, a
//     cone narrower than a half turn, a fan with a hole, a mark too small for the run.
//
// Written BEFORE the painter (red first). The rows carry the card by hand: NO BUILDER WRITES IT ON A MARK'S
// ROW YET (the lords' frame writes own.card, the scene's hazard row writes no card, the contract's sentence
// of WorldItem.card names bodies: told to the lead at 12:05 AM MT, Dec 10). No picture is read.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { attackCards, enemyCards } from '../../../src/data/index';
import { enemyCardNumber } from '../../../src/data/enemy-card-measures';
import { REDUCE_MOTION_BIT, TOLL_SIGNS, chevronStep, paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, hazard, widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { inPart, item, outline, outside, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, how near two numbers are one. */
const POINT_L = 1 / 96;
const EPS = 1e-6;
const TURN = Math.PI * 2;
const RAD = Math.PI / 180;
const AT = { x: 10.3, y: 8.1 } as const;

const n = paintNumbers();
const w = widths(n, POINT_L);
const BRIGHT = n.palette.bright;
const DARK = n.edge;
const CORE = n.palette.core;
const S = TOLL_SIGNS;
/** An arc laid as straight pieces lies off its circle by no more than this share of its width (src/world/marks/shapes.ts, arcLine). */
const ARC_OFF = 1 / 8;

/** The Toll's ring by its card: a disk of the card's radius about the seal, the card's notch left out. */
const REACH = enemyCardNumber(S.heading, 'Strike', 'radius_L');
const NOTCH = enemyCardNumber(S.heading, 'When', 'angle_deg') * RAD;
/** The mark's own way: away from the notch (src/sim/boss/lords/baron.ts, gapped). The notch looks down the screen and a little aside. */
const DIR = -1.9;
const TOLL: Partial<WorldItem> = { look: 'sector.Crushing', size: REACH, size2: 0, angle: DIR, arc: Math.PI - NOTCH / 2, mark: 'cone.front' };
/** The rules' ticks of the mark, and the pictures' moments: in the tell, in the drop between the two beats. */
const LIVE_AT = 400;
const END_AT = 463;

function mark(t: number, more: Partial<WorldItem> = {}): WorldItem {
  return item('hazard', { form: 'tell', t, ...AT, ...TOLL, card: S.card, liveAt: LIVE_AT, endAt: END_AT, ...more } as Partial<WorldItem>);
}

/** What the game's painter lays of an item at a moment of the rules' clock: its wash apart from the rest. */
function laid(it: WorldItem, now = LIVE_AT - 50): { parts: Part[]; wash: Part[] } {
  const rec = recorder(POINT_L, now);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  const wash: Part[] = [];
  sink.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { wash.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
  hazard(it, sink);
  return { parts: rec.parts, wash };
}

const key = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.alpha, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');
const keys = (parts: readonly Part[]): string[] => parts.map(key);
/** An angle held to (-pi, pi]. */
const near = (a: number): number => { const v = ((a + Math.PI) % TURN + TURN) % TURN - Math.PI; return v === -Math.PI ? Math.PI : v; };

/** The two edge lines of a mark: the parts both a mark with the card and the same without it end in. */
function tail(a: readonly Part[], b: readonly Part[]): number {
  let k = 0;
  while (k < a.length && k < b.length && key(a[a.length - 1 - k]!) === key(b[b.length - 1 - k]!)) k++;
  return k;
}

/** The signs of a row: what it lays before its two edge lines that the same row without the card does not. */
function signsOf(it: WorldItem, now?: number): { dark: Part[]; dots: Part[]; line: Part[]; rest: Part[]; edges: number; first: number } {
  const said = laid(it, now);
  const plain = laid({ ...it, card: undefined } as WorldItem, now);
  const edges = tail(said.parts, plain.parts);
  const front = said.parts.slice(0, said.parts.length - edges);
  const mine = front.filter((p) => p.colour === DARK || p.colour === BRIGHT);
  return {
    dark: mine.filter((p) => p.colour === DARK),
    dots: mine.filter((p) => p.colour === BRIGHT && p.shape === 'disc'),
    line: mine.filter((p) => p.colour === BRIGHT && p.shape !== 'disc'),
    rest: front.filter((p) => p.colour !== DARK && p.colour !== BRIGHT),
    edges,
    first: front.findIndex((p) => p.colour === BRIGHT),
  };
}

const radius = (p: { x: number; y: number }): number => Math.hypot(p.x - AT.x, p.y - AT.y);
const way = (p: { x: number; y: number }): number => Math.atan2(p.y - AT.y, p.x - AT.x);

/** The law's radii on a card: the dotted rows from the outmost in, and the one stripe's first and last place. */
function places(card: Card): { rows: number[]; from: number; stop: number } {
  const q = S.dotL / 2 + w.surround;
  const rows: number[] = [];
  for (let k = 0; k < S.back; k++) rows.push(card.r - q - k * S.rowGapL);
  return { rows, from: S.fromL, stop: card.r - q - S.back * S.rowGapL };
}

/** The rows of an item's dots, the outmost first: each its radius and its dots. */
function rowsOf(dots: readonly Part[]): { r: number; dots: Part[] }[] {
  const out: { r: number; dots: Part[] }[] = [];
  for (const d of [...dots].sort((a, b) => radius(b) - radius(a))) {
    const last = out[out.length - 1];
    if (last && Math.abs(last.r - radius(d)) < 1e-7) last.dots.push(d);
    else out.push({ r: radius(d), dots: [d] });
  }
  return out;
}

/** Where the one stripe's pale line stands: the one radius its pieces' middles share, and the ways they cover. */
function lineOf(line: readonly Part[]): { r: number; from: number; to: number } | null {
  if (line.length === 0) return null;
  const rs = line.map(radius);
  const r = rs[0]!;
  for (const v of rs) if (Math.abs(v - r) > 1e-7) return null;
  const offs = line.map((p) => near(way(p) - DIR));
  return { r, from: Math.min(...offs), to: Math.max(...offs) };
}

/** Whether a place lies in the dark of a row's signs. */
const inDark = (dark: readonly Part[], x: number, y: number): boolean => dark.some((p) => inPart(p, x, y));

describe('MARKS 206: the two signs of The Toll Returns, one stripe and two dotted stripes on the one ring (numbers.ts, TOLL_SIGNS; toll.ts)', () => {
  it('the card is the plan\'s, and its words name the two signs', () => {
    const cards = enemyCards.filter((c) => c.heading === S.heading);
    expect(cards.length).toBe(1);
    const tell = cards[0]!.fields['Tell']!.raw;
    expect(tell).toContain('Give the first outward wake one stripe and the second inward drain surge two dotted stripes, both visible from lock');
    expect(S.out).toBe(1);
    expect(S.back).toBe(2);
    // The code the row says is the code of that card in the data, and of no other of the lords' cards.
    const coded = attackCards.cards.filter((c) => c.code === S.card);
    expect(coded.map((c) => c.card)).toEqual([S.heading]);
    expect(S.heading.startsWith(`${S.card}. `)).toBe(true);
    // The numbers of the look: my own (PICK 88). The rows and the stripe stand clear of one another.
    expect(S.fromL).toBe(0.8);
    expect(S.rowGapL).toBe(0.24);
    expect(S.dotL).toBe(0.07);
    expect(S.stepL).toBe(0.16);
    expect(S.rowGapL - S.dotL - w.surround * 2).toBeGreaterThan(w.pale);
    expect(S.stepL - S.dotL).toBeGreaterThan(S.dotL);
  });

  it('the tell is the fixed footprint: the wash and the two edge lines as without the card, no fill, and over the wash the dark and the pale alone, the darks first', () => {
    for (const t of [0, 0.3, 0.8, 1]) {
      const plain = laid({ ...mark(t), card: undefined } as WorldItem);
      const said = laid(mark(t));
      expect(keys(said.wash), `at ${t}: the wash`).toEqual(keys(plain.wash));
      if (t > 0) expect(plain.parts.some((p) => p.colour === CORE), `at ${t}: a fill without the card`).toBe(true);
      for (const p of said.parts) {
        expect([DARK, BRIGHT], `at ${t}: a colour that is neither the dark nor the pale`).toContain(p.colour);
        expect(p.alpha, `at ${t}: a part under full strength`).toBe(1);
      }
      const s = signsOf(mark(t));
      expect(s.edges, `at ${t}: the two edge lines`).toBeGreaterThanOrEqual(2);
      expect(s.first, `at ${t}: a pale sign`).toBeGreaterThan(0);
      const front = said.parts.slice(0, said.parts.length - s.edges);
      expect(front.slice(0, s.first).every((p) => p.colour === DARK), `at ${t}: the surrounds first`).toBe(true);
      expect(front.slice(s.first).every((p) => p.colour === BRIGHT), `at ${t}: then the pale alone`).toBe(true);
    }
  });

  it('the one stripe: one pale line of the game\'s weight, seen from the lock at its first place, running outward evenly with the tell to its stop inside the dotted stripes', () => {
    const card = cardOf(mark(0));
    const at = places(card);
    expect(at.stop - at.from).toBeGreaterThan(S.rowGapL);
    let before = 0;
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const s = signsOf(mark(t));
      const line = lineOf(s.line);
      expect(line, `at ${t}: one pale line on one circle`).not.toBeNull();
      expect(line!.r, `at ${t}: its radius`).toBeCloseTo(at.from + (at.stop - at.from) * t, 9);
      expect(line!.r, `at ${t}: outward`).toBeGreaterThan(before);
      before = line!.r;
      // Its weight is the pale line's own; its pieces are straight boxes across the circle.
      for (const p of s.line) {
        expect(p.shape, `at ${t}`).toBe('box');
        expect(Math.min(Math.abs(p.sx), Math.abs(p.sy)), `at ${t}: the weight`).toBeCloseTo(w.pale, 9);
      }
      // From side to side of the print: on the mark's own way and at both sides of the card's angle, and none in the notch's middle.
      const on = (off: number): boolean => s.line.some((p) => inPart(p, AT.x + Math.cos(DIR + off) * line!.r, AT.y + Math.sin(DIR + off) * line!.r));
      const half = Math.PI - NOTCH / 2;
      for (const off of [0, half / 2, -half / 2, half - 0.01, -(half - 0.01)]) expect(on(off), `at ${t}: the line at ${off.toFixed(2)} of the mark's way`).toBe(true);
      expect(on(Math.PI), `at ${t}: the line in the notch's middle`).toBe(false);
      // The dark holds it: the surround's breadth to both sides of it, all along (less what a straight piece of the dark lies off its circle: it is laid as truly as the pale line, toll.ts).
      const reach = w.pale / 2 + w.surround - w.pale * ARC_OFF;
      expect(reach - w.pale / 2).toBeGreaterThan(w.surround / 2);
      for (let k = 0; k <= 60; k++) {
        const a = DIR + line!.from + ((line!.to - line!.from) * k) / 60;
        for (const off of [-reach, reach]) {
          expect(inDark(s.dark, AT.x + Math.cos(a) * (line!.r + off), AT.y + Math.sin(a) * (line!.r + off)), `at ${t}: the dark beside the line at ${a.toFixed(2)}`).toBe(true);
        }
      }
    }
  });

  it('the two dotted stripes: two rows of pale dots at the card\'s own rim, standing from the lock, each dot with its surround inside the two edge lines and none in the notch', () => {
    const card = cardOf(mark(0));
    const at = places(card);
    const q = S.dotL / 2 + w.surround;
    // How far outside the card a dot's middle may lie: its surround inside the two edge lines.
    const most = n.outsetL - w.dark - w.pale - q;
    const first = keys(signsOf(mark(0)).dots);
    expect(first.length).toBeGreaterThan(0);
    // How far about a dot's middle the dark holds it: its surround, less what a straight piece of the dark lies off its circle
    // (the dotted stripes' dark is laid as truly as a line of a dot's breadth: toll.ts).
    const held = q - S.dotL * ARC_OFF;
    expect(held - S.dotL / 2).toBeGreaterThan(w.surround / 2);
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const s = signsOf(mark(t));
      // Standing: the same dots at every share of the tell.
      expect(keys(s.dots), `at ${t}: the dots stand`).toEqual(first);
      const rows = rowsOf(s.dots);
      expect(rows.length, `at ${t}: two rows`).toBe(S.back);
      rows.forEach((row, k) => {
        expect(row.r, `at ${t}: the radius of row ${k}`).toBeCloseTo(at.rows[k]!, 9);
        const offs = row.dots.map((d) => near(way(d) - DIR)).sort((a, b) => a - b);
        // One on the mark's own way, and the others a step apart along the row, to both sides alike.
        expect(offs.some((o) => Math.abs(o) < 1e-9), `at ${t}: a dot of row ${k} on the mark's own way`).toBe(true);
        for (let i = 1; i < offs.length; i++) expect((offs[i]! - offs[i - 1]!) * row.r, `at ${t}: the step of row ${k}`).toBeCloseTo(S.stepL, 9);
        expect(offs[0]! + offs[offs.length - 1]!, `at ${t}: row ${k} lies alike to both sides`).toBeCloseTo(0, 9);
        // As many as the print holds: one more at either end would leave the two edge lines.
        const next = offs[offs.length - 1]! + S.stepL / row.r;
        expect(outside(card, AT.x + Math.cos(DIR + next) * row.r, AT.y + Math.sin(DIR + next) * row.r), `at ${t}: row ${k} holds one dot more`).toBeGreaterThan(most);
        for (const d of row.dots) {
          expect(d.sx, `at ${t}: a dot's size`).toBeCloseTo(S.dotL / 2, 9);
          expect(d.sy, `at ${t}: a dot's size`).toBeCloseTo(S.dotL / 2, 9);
          expect(outside(card, d.x, d.y), `at ${t}: a dot of row ${k} with its surround inside the two edge lines`).toBeLessThanOrEqual(most + EPS);
          // The dark holds it whole: the surround's breadth all about it.
          for (const o of outline({ ...d, sx: held, sy: held }, 24)) expect(inDark(s.dark, o.x, o.y), `at ${t}: the dark about a dot of row ${k}`).toBe(true);
        }
        // The outmost row touches the card's own edge with its surround.
        if (k === 0) expect(row.r + q).toBeCloseTo(card.r, 9);
      });
      // The one stripe never crosses them: its dark ends short of the inner row's.
      const line = lineOf(s.line)!;
      expect(at.rows[S.back - 1]! - q - (line.r + w.pale / 2 + w.surround), `at ${t}: floor between the one stripe and the dotted`).toBeGreaterThan(0);
    }
  });

  it('nothing of the signs shows outside the two edge lines (a dark ends under them, the pale line under the pale one), and no dark in the notch\'s middle', () => {
    const card = cardOf(mark(0));
    // Where the pale edge line ends toward the outline, and the outline itself: the two edge lines are laid after, at full strength.
    const paleEnd = n.outsetL - w.dark;
    for (const t of [0, 0.5, 1]) {
      const s = signsOf(mark(t));
      expect(s.dots.length, `at ${t}: dots`).toBeGreaterThan(0);
      expect(s.line.length, `at ${t}: a line`).toBeGreaterThan(0);
      for (const p of s.dark) for (const o of outline(p, 16)) expect(outside(card, o.x, o.y), `at ${t}: a dark ${p.shape} of the signs`).toBeLessThanOrEqual(n.outsetL + EPS);
      for (const p of s.line) for (const o of outline(p, 16)) expect(outside(card, o.x, o.y), `at ${t}: a piece of the pale line`).toBeLessThanOrEqual(paleEnd + EPS);
      for (const r of [1.2, 2, 2.8]) expect(inDark(s.dark, AT.x + Math.cos(DIR + Math.PI) * r, AT.y + Math.sin(DIR + Math.PI) * r), `at ${t}: dark in the notch at ${r}`).toBe(false);
    }
  });

  it('the drop between the two beats (a tell again, past liveAt): the wash and the two dotted stripes, and no stripe of the first beat', () => {
    const tell = signsOf(mark(0.4));
    const drop = signsOf(mark(1), LIVE_AT + 30);
    expect(keys(drop.dots)).toEqual(keys(tell.dots));
    expect(drop.line.length).toBe(0);
    expect(drop.rest.length, 'a fill in the drop').toBe(0);
    expect(drop.dark.length).toBeGreaterThan(0);
    expect(drop.dark.length).toBeLessThan(tell.dark.length);
  });

  it('the strike: the whole footprint filled as without the card, and the two dotted stripes over it', () => {
    for (const now of [LIVE_AT, LIVE_AT + 10, END_AT - 1]) {
      const it = mark(1, { form: 'live' });
      const plain = laid({ ...it, card: undefined } as WorldItem, now);
      const said = laid(it, now);
      const s = signsOf(it, now);
      expect(keys(said.wash)).toEqual(keys(plain.wash));
      expect(keys(s.rest), `at ${now}: the strike's fill`).toEqual(keys(plain.parts.slice(0, plain.parts.length - s.edges)));
      expect(s.dots.length, `at ${now}: dots`).toBeGreaterThan(0);
      expect(keys(s.dots), `at ${now}: the dots`).toEqual(keys(signsOf(mark(0.4)).dots));
      expect(s.line.length, `at ${now}: no stripe of the first beat`).toBe(0);
      // The fill first, then the darks, then the dots.
      const front = said.parts.slice(0, said.parts.length - s.edges);
      const firstDark = front.findIndex((p) => p.colour === DARK);
      expect(front.slice(0, firstDark).every((p) => p.colour === CORE)).toBe(true);
      expect(front.slice(firstDark).every((p) => p.colour === DARK || p.colour === BRIGHT)).toBe(true);
    }
  });

  it('Reduce Motion: the one stripe stands at the data\'s three steps of its run, at its stop at release; the dots as they are', () => {
    const at = places(cardOf(mark(0)));
    for (const t of [0, 0.2, 0.49, 0.5, 0.7, 0.9, 0.99]) {
      const s = signsOf(mark(t, { flags: REDUCE_MOTION_BIT }));
      expect(lineOf(s.line)!.r, `at ${t}`).toBeCloseTo(at.from + (at.stop - at.from) * chevronStep(t), 9);
      expect(keys(s.dots)).toEqual(keys(signsOf(mark(t)).dots));
    }
    expect(lineOf(signsOf(mark(1, { flags: REDUCE_MOTION_BIT })).line)!.r).toBeCloseTo(at.stop, 9);
  });

  it('every other row is as without the card', () => {
    const others: Record<string, WorldItem> = {
      'another card of the Baron': mark(0.4, { card: 'B2' }),
      'the code in other letters': mark(0.4, { card: 'b5' }),
      'a row that is no hazard': { ...mark(0.4), kind: 'warning', look: 'warning.neutral', shape: 'sector' } as WorldItem,
      'a cone narrower than a half turn': mark(0.4, { arc: 40 * RAD }),
      'a fan with a hole': mark(0.4, { size2: 1 }),
      'a mark too small for the run': mark(0.4, { size: S.fromL + S.rowGapL * S.back }),
      'a whole disk': mark(0.4, { look: 'circle.Crushing' }),
      'the strike of a cone narrower than a half turn': mark(1, { arc: 40 * RAD, form: 'live' }),
    };
    for (const [name, it] of Object.entries(others)) {
      const said = laid(it);
      const plain = laid({ ...it, card: undefined } as WorldItem);
      expect(keys(said.parts), name).toEqual(keys(plain.parts));
      expect(keys(said.wash), name).toEqual(keys(plain.wash));
    }
  });

  it('a row with no clock wears both signs in its tell and the dotted stripes in its strike', () => {
    const tell = mark(0.4, { liveAt: undefined, endAt: undefined });
    const s = signsOf(tell);
    expect(s.line.length).toBeGreaterThan(0);
    expect(rowsOf(s.dots).length).toBe(S.back);
    const live = signsOf(mark(1, { form: 'live', liveAt: undefined, endAt: undefined }));
    expect(live.line.length).toBe(0);
    expect(rowsOf(live.dots).length).toBe(S.back);
  });
});
