// Every card of the named elites that lays a shape that hurts begins only while that whole shape is to be read
// (the mapper's row O925; the manager's BUILD-44, 3: "ALL CARDS AND THE CROWD'S: ... all in the end, staged,
// red first, the count by card"; game-plan/ENEMIES-behaviours.md l.37: "A tell starts only when the full hurt
// shape is readable along the rider's reachable escape route. ... Attack attempts blocked by walls, obscured
// by UI, or denied room do not enter wind-up"). The Heavy Cleave was bound first (./cleave-window.test.ts, row
// O879 b); this file holds the same of every card, the Heavy Cleave with them, and the HUD's parts that lie
// over the field (the contract's hudOverGround, R82) beside the window's sides and the top strip.
// What the rules hold of the window: State.view, the rectangle shown; base.hudTop, the top strip's height at
// 1.00x; base.hudOver, the parts over the field (work/CAMERA.md; src/sim/contract/README.md, R82).
// The shape is the shape as it is painted: "Every floor mark that can hurt the rider is painted as the card's
// shape grown outward by `mark_paint_outset_L` on every side, as a true offset (round corners)"
// (game-plan/BALANCE-feel.md l.189).
// Each case moves the window alone: the body, the rider and the card stay as they are. The shapes are read
// off what the card lays and asks its way out for on the tick it begins with the whole ground in sight; no
// number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { wholeOf } from '../../../../src/sim/contract/index';
import type { Hazard, HazardShape, HudRect, State } from '../../../../src/sim/contract/index';
import { attackCardLaysMark, settingNumber } from '../../../../src/data/index';
import { eliteHas, eliteNumber, elites } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, NEVER, PLAYS } from './bed';
import type { EliteBed, Play } from './bed';

/** The time limit of a test of this file, in milliseconds: a count of the test, of its own (it reads the data's cards in a bed, no ride of the loop). */
const LIMIT_MS = 60_000;
/** How far the paint of a mark lies past the shape that hurts (BALANCE-feel.md l.189). */
const PAINT = settingNumber('mark_paint_outset_L');

interface Box { x0: number; y0: number; x1: number; y1: number }
type Side = keyof Box;
const SIDES: readonly Side[] = ['x0', 'y0', 'x1', 'y1'];

/** The box round a shape of the contract, a hole filled: the test's own measure, apart from the hand's. */
function boxOf(shape: HazardShape): Box {
  const s = wholeOf(shape);
  if (s.kind === 'circle') return { x0: s.x - s.r, y0: s.y - s.r, x1: s.x + s.r, y1: s.y + s.r };
  if (s.kind === 'ring') return { x0: s.x - s.rOuter, y0: s.y - s.rOuter, x1: s.x + s.rOuter, y1: s.y + s.rOuter };
  if (s.kind === 'capsule') return { x0: Math.min(s.x0, s.x1) - s.r, y0: Math.min(s.y0, s.y1) - s.r, x1: Math.max(s.x0, s.x1) + s.r, y1: Math.max(s.y0, s.y1) + s.r };
  const points: { x: number; y: number }[] = [];
  if (s.kind === 'box') {
    const len = Math.hypot(s.hx, s.hy);
    const nx = len > 0 ? (-s.hy / len) * s.w : 0;
    const ny = len > 0 ? (s.hx / len) * s.w : s.w;
    for (const a of [1, -1]) for (const b of [1, -1]) points.push({ x: s.x + a * s.hx + b * nx, y: s.y + a * s.hy + b * ny });
  } else {
    // A count of the test, not of the game: the arc is walked in steps a body's radius never notices.
    const steps = 720;
    for (const r of [s.rInner, s.rOuter]) {
      for (let i = 0; i <= steps; i++) {
        const a = s.dir - s.halfAngle + (2 * s.halfAngle * i) / steps;
        points.push({ x: s.x + r * Math.cos(a), y: s.y + r * Math.sin(a) });
      }
    }
  }
  return {
    x0: Math.min(...points.map((p) => p.x)), y0: Math.min(...points.map((p) => p.y)),
    x1: Math.max(...points.map((p) => p.x)), y1: Math.max(...points.map((p) => p.y)),
  };
}

const grown = (b: Box, by: number): Box => ({ x0: b.x0 - by, y0: b.y0 - by, x1: b.x1 + by, y1: b.y1 + by });
const round = (boxes: readonly Box[]): Box => ({
  x0: Math.min(...boxes.map((b) => b.x0)), y0: Math.min(...boxes.map((b) => b.y0)),
  x1: Math.max(...boxes.map((b) => b.x1)), y1: Math.max(...boxes.map((b) => b.y1)),
});

/** The window is laid so that the ground it shows clear of the top strip is this box; `strip` is the strip's height on the ground. */
function show(state: State, clear: Box, strip = 0, over?: HudRect[]): void {
  const v = state.view;
  v.zoom = 1;
  v.w = clear.x1 - clear.x0;
  v.h = clear.y1 - clear.y0 + strip;
  v.x = half(clear.x0 + clear.x1);
  v.y = half(clear.y0 - strip + clear.y1);
  v.base = { w: v.w, h: v.h, hudTop: strip, ...(over ? { hudOver: over } : {}) };
}

const eliteOf = (heading: string): string => heading.slice(heading.indexOf(',') + 1).trim();

/** The card's elite, plain or with a veteran's trim, with the rider where the card's "When" has him (./bed, PLAYS), nothing begun. */
function set(p: Play, veteran = false): EliteBed {
  const bed = makeEliteBed(eliteOf(p.heading), false, veteran);
  const n = (key: string): number => (eliteHas(p.heading, key) ? eliteNumber(p.heading, key) : 0);
  p.setup?.(bed, n);
  const spot = p.rider(n);
  bed.rider(spot.x, spot.y);
  return bed;
}

/** The card is the one free to begin: one tick, and whether it began. */
function begins(bed: EliteBed, heading: string): boolean {
  const at = bed.cards.findIndex((c) => c.heading === heading);
  const bag = bed.bag();
  bag.cds = bag.cds.map((_, i) => (i === at ? 0 : NEVER));
  bed.step();
  return bag.card === at;
}

const hurts = (bed: EliteBed, heading: string): Hazard[] => bed.hazards().filter((h) => h.card === heading && h.own['harm'] === true);

/**
 * The ground the bed shows before a case moves its window, as a box: the open, wide enough for every card
 * (each case's control says so: the card begins in it).
 */
function open(bed: EliteBed): Box {
  const v = bed.state.view;
  return { x0: v.x - half(v.w), y0: v.y - half(v.h), x1: v.x + half(v.w), y1: v.y + half(v.h) };
}

/** The shapes that hurt which the card lays on the tick it begins, in the open: the box round each as it hurts. */
function firstOf(p: Play): Box[] {
  const bed = set(p);
  expect(begins(bed, p.heading), `${p.heading} begins in the open`).toBe(true);
  return hurts(bed, p.heading).map((h) => boxOf(h.shape));
}

/**
 * Every shape of the card's first tell that hurts, as it would lie were it laid on the tick the card begins:
 * the shapes the hand hands the frame for the rider's way out on that tick (../../../../src/sim/enemies/frame.ts,
 * Host.place; the bed keeps each asking, ./bed `asked`), a mark laid later in the tell with them (a split
 * orb, a later ring). The box round each as it hurts.
 */
function toldOf(p: Play): Box[] {
  const bed = set(p);
  expect(begins(bed, p.heading), `${p.heading} begins in the open`).toBe(true);
  const first = bed.asked.find((a) => a.how === 'place' && a.body === bed.e.id);
  expect(first, `${p.heading} asks its way out as it begins`).toBeDefined();
  return first!.laid.map((l) => boxOf(l.shape));
}

/** The open with one side moved to `to`. */
const sideAt = (b: Box, side: Side, to: number): Box => ({ ...b, [side]: to });
/** Inward of a side by `by`. */
const inward = (b: Box, side: Side, by: number): number => b[side] + (side === 'x0' || side === 'y0' ? by : -by);

/** The cards whose plan line names a ground mark (pipeline/GROUND-MARKS.tsv, as M9 reads it) and that lay a shape that hurts on the tick they begin. */
const BOUND = PLAYS.filter((p) => attackCardLaysMark('elites', p.heading) && firstOf(p).length > 0);

describe('a card of a named elite begins only with its whole painted shape in the window, clear of the top strip and of the HUD\'s parts over the field (ENEMIES-behaviours.md l.37; O925)', () => {
  it('the cards held here are the cards that lay a shape that hurts on the tick they begin, and the Heavy Cleave is one', () => {
    expect(BOUND.length).toBeGreaterThan(half(PLAYS.length));
    expect(BOUND.map((p) => p.heading)).toContain('Heavy Cleave, Ironclad Captain');
    // Every other card of the hand lays none on that tick: nothing of it is asked here.
    for (const p of PLAYS) if (!BOUND.includes(p)) expect(firstOf(p), p.heading).toEqual([]);
    // What a card lays on the tick it begins lies inside what it is asked for: no shape of that tick is left out.
    for (const p of BOUND) {
      const told = round(toldOf(p));
      for (const b of firstOf(p)) {
        expect(b.x0, p.heading).toBeGreaterThanOrEqual(told.x0);
        expect(b.y0, p.heading).toBeGreaterThanOrEqual(told.y0);
        expect(b.x1, p.heading).toBeLessThanOrEqual(told.x1);
        expect(b.y1, p.heading).toBeLessThanOrEqual(told.y1);
      }
    }
  }, LIMIT_MS);

  for (const p of BOUND) {
    describe(p.heading, () => {
      for (const side of SIDES) {
        it(`the window's side ${side} cuts the shape, and no tell begins; with the shape whole in sight it begins`, () => {
          const shape = grown(round(toldOf(p)), PAINT);
          const bed = set(p);
          const hair = bed.e.radius;
          const whole = open(bed);
          // The side lies a hair inside the painted shape's own side.
          show(bed.state, sideAt(whole, side, inward(shape, side, hair)));
          expect(begins(bed, p.heading), 'the card does not begin').toBe(false);
          expect(hurts(bed, p.heading), 'no mark of it is laid').toEqual([]);
          expect(bed.keys().st, 'no wind-up').toBe('move');
          expect(bed.held, 'no place of the land\'s count is taken').toBe(false);
          // The window moves on, and the same body begins the card.
          show(bed.state, whole);
          expect(begins(bed, p.heading), 'with the shape whole in sight it begins').toBe(true);
        }, LIMIT_MS);
      }

      it('the window holds every shape that hurts, but a side cuts the paint: no tell begins', () => {
        const hurt = round(toldOf(p));
        for (const side of SIDES) {
          const bed = set(p);
          // The side lies between the shape that hurts and the outline of its paint: half the outset past the shape.
          show(bed.state, sideAt(open(bed), side, grown(hurt, half(PAINT))[side]));
          expect(begins(bed, p.heading), `the side ${side}`).toBe(false);
          expect(hurts(bed, p.heading)).toEqual([]);
        }
      }, LIMIT_MS);

      it('the window is wide enough, but the top strip lies over a part of the shape: no tell begins', () => {
        const shape = grown(round(toldOf(p)), PAINT);
        const bed = set(p);
        const hair = bed.e.radius;
        const whole = open(bed);
        // The strip reaches from the window's top to a hair inside the shape's top.
        const strip = shape.y0 + hair - whole.y0;
        expect(strip).toBeGreaterThan(0);
        show(bed.state, sideAt(whole, 'y0', shape.y0 + hair), strip);
        // The window itself holds the whole shape: only the strip hides a part.
        expect(bed.state.view.y - half(bed.state.view.h)).toBeLessThan(shape.y0);
        expect(begins(bed, p.heading), 'the card does not begin').toBe(false);
        expect(hurts(bed, p.heading)).toEqual([]);
        // The strip's lower edge a hair above the shape: it begins.
        show(bed.state, sideAt(whole, 'y0', shape.y0 - hair), shape.y0 - hair - whole.y0);
        expect(begins(bed, p.heading)).toBe(true);
      }, LIMIT_MS);

      it('a part of the HUD over the field lies over a corner of a painted shape: no tell begins; a hair off it, it begins', () => {
        const boxes = toldOf(p).map((b) => grown(b, PAINT));
        const bed = set(p);
        const hair = bed.e.radius;
        const whole = open(bed);
        // The part: a rectangle from the window's upper left corner, as the rows of slots lie (R82), whose
        // lower right corner lies a hair inside the upper left corner of the uppermost painted box.
        const first = boxes.reduce((a, b) => (b.y0 < a.y0 ? b : a));
        const part = (w: number, h: number): HudRect[] => [{ part: 'weapons', x: 0, y: 0, w, h }];
        expect(first.x0).toBeGreaterThan(whole.x0);
        expect(first.y0).toBeGreaterThan(whole.y0);
        show(bed.state, whole, 0, part(first.x0 + hair - whole.x0, first.y0 + hair - whole.y0));
        expect(begins(bed, p.heading), 'the card does not begin').toBe(false);
        expect(hurts(bed, p.heading)).toEqual([]);
        expect(bed.held, 'no place of the land\'s count is taken').toBe(false);
        // The same part a hair short of the box on both sides: it lies over nothing of the shape.
        show(bed.state, whole, 0, part(first.x0 - hair - whole.x0, first.y0 - hair - whole.y0));
        expect(begins(bed, p.heading)).toBe(true);
      }, LIMIT_MS);
    });
  }
});

// THE RECTANGLE A LANE PRINTS (O925; BUILD-36, the lead's order of Dec 3, 2026, 5:27 PM MT, point 1: "a lane, a
// lash and a strip print their card's rectangle as the contract's box"). The shape such a card is told with and
// asked its way out for is the stand-in inside that rectangle (a capsule, round at its ends); the mark on the
// ground is the rectangle (Hazard.mark.shape), square at its ends. Along the ground's axes the two fill one box.
// On a slant the rectangle's corners lie past the stand-in's round ends, and the card's shape, "the full hurt
// shape" of l.37, is the rectangle: "Charge lane", "Fissure strip" (ENEMIES-elites.md l.86, l.109, l.252). The
// second measure of O925 (32 rides) found one such start: a Glamour Spear-Vault whose printed lane alone lay
// under the top strip. So each card that prints a rectangle is played on a slant, and the window is laid between
// the stand-in's paint and the rectangle's.

/** An eighth of a turn: a count of the test, not of the game (the slant on which a rectangle's corners lie farthest past a round end). */
const EIGHTH = Math.PI / 4;
/** The play with the rider turned an eighth of a turn round the body (the bed lays the body at the ground's origin). */
const slant = (p: Play): Play => ({
  ...p,
  rider: (n) => {
    const s = p.rider(n);
    return { x: s.x * Math.cos(EIGHTH) - s.y * Math.sin(EIGHTH), y: s.x * Math.sin(EIGHTH) + s.y * Math.cos(EIGHTH) };
  },
});
/** The marks that hurt which the card lays on the tick it begins, each as it is printed on the ground: its footprint where it says one, its shape where it says none. */
function printOf(p: Play): Box[] {
  const bed = set(p);
  expect(begins(bed, p.heading), `${p.heading} begins in the open`).toBe(true);
  return hurts(bed, p.heading).map((h) => boxOf(h.mark?.shape ?? h.shape));
}
/** How far `a` lies past `b` on a side, outward. */
const past = (side: Side, a: Box, b: Box): number => (side === 'x0' || side === 'y0' ? b[side] - a[side] : a[side] - b[side]);
/** The sides on which the printed paint lies past the paint of the shapes the card is told with. */
const pastOn = (p: Play): Side[] => {
  const told = round(toldOf(p));
  const print = round(printOf(p));
  return SIDES.filter((side) => past(side, print, told) > 0);
};
/** The cards that begin on the slant and whose printed footprint lies past their told shape there. */
const PRINTS = BOUND.map(slant).filter((p) => begins(set(p), p.heading) && pastOn(p).length > 0);

describe('a card whose mark prints its card\'s rectangle begins only with that whole painted rectangle in the window, clear of the top strip and of the HUD\'s parts (ENEMIES-behaviours.md l.37; BUILD-36; O925)', () => {
  it('the cards held here: a rush, a lash and a strip are among them, and the Spear-Vault the measure found', () => {
    const names = PRINTS.map((p) => p.heading);
    expect(names).toContain('Glamour Spear-Vault, Huntsman of the Glade');
    expect(names).toContain('Chain-Collar Lash, Houndmaster');
    expect(names).toContain('Horn-Toss Fissure, Obsidian Scarab-Guard');
    // Along the ground's axes no card's print lies past its told shape: the cases above never met it.
    for (const p of BOUND) expect(pastOn(p), p.heading).toEqual([]);
  }, LIMIT_MS);

  for (const p of PRINTS) {
    describe(`${p.heading}, on a slant`, () => {
      /** The told shapes' paint and the print's paint, and a side of the window between the two and one as far past the print. */
      const lines = (side: Side): { between: number; beyond: number } => {
        const told = grown(round(toldOf(p)), PAINT);
        const print = grown(round(printOf(p)), PAINT);
        const gap = half(past(side, print, told));
        expect(gap).toBeGreaterThan(0);
        return { between: inward(print, side, gap), beyond: inward(print, side, -gap) };
      };

      for (const side of pastOn(p)) {
        it(`the window's side ${side} holds the stand-in's paint and cuts the printed rectangle's: no tell begins; with the rectangle whole in sight it begins`, () => {
          const l = lines(side);
          const bed = set(p);
          const whole = open(bed);
          show(bed.state, sideAt(whole, side, l.between));
          expect(begins(bed, p.heading), 'the card does not begin').toBe(false);
          expect(hurts(bed, p.heading), 'no mark of it is laid').toEqual([]);
          expect(bed.keys().st, 'no wind-up').toBe('move');
          expect(bed.held, 'no place of the land\'s count is taken').toBe(false);
          show(bed.state, sideAt(whole, side, l.beyond));
          expect(begins(bed, p.heading), 'with the rectangle whole in sight it begins').toBe(true);
        }, LIMIT_MS);
      }

      if (pastOn(p).includes('y0')) {
        it('the top strip lies over the printed rectangle alone: no tell begins; above it, it begins', () => {
          const l = lines('y0');
          const bed = set(p);
          const whole = open(bed);
          show(bed.state, sideAt(whole, 'y0', l.between), l.between - whole.y0);
          // The window itself holds the whole print: only the strip hides a part.
          expect(bed.state.view.y - half(bed.state.view.h)).toBeLessThan(l.beyond);
          expect(begins(bed, p.heading), 'the card does not begin').toBe(false);
          expect(hurts(bed, p.heading)).toEqual([]);
          show(bed.state, sideAt(whole, 'y0', l.beyond), l.beyond - whole.y0);
          expect(begins(bed, p.heading)).toBe(true);
        }, LIMIT_MS);

        it('a part of the HUD lies over the printed rectangle alone: no tell begins; clear of it, it begins', () => {
          const l = lines('y0');
          const bed = set(p);
          const whole = open(bed);
          // The part: from the window's upper left corner across its whole width, down to between the two paints.
          const part = (h: number): HudRect[] => [{ part: 'weapons', x: 0, y: 0, w: whole.x1 - whole.x0, h }];
          show(bed.state, whole, 0, part(l.between - whole.y0));
          expect(begins(bed, p.heading), 'the card does not begin').toBe(false);
          expect(hurts(bed, p.heading)).toEqual([]);
          expect(bed.held, 'no place of the land\'s count is taken').toBe(false);
          show(bed.state, whole, 0, part(l.beyond - whole.y0));
          expect(begins(bed, p.heading)).toBe(true);
        }, LIMIT_MS);
      }
    });
  }
});

// THE TELLS THAT BEGIN LATER IN A CARD (O925, the second stage; BUILD-44, 3: "then the rest card by card, each
// with its count"). A card under way begins tells after its first: a later act (a second lunge, a second orb, a
// veteran's added strike), a mark with a tell of its own laid when a strike ends (the Sun-Priestess's split, "the
// orb pauses 0.76 s projecting its two locked perpendicular 2.20 L Bolt lines", ENEMIES-elites.md l.286; the
// Jarl's splinters, "0.78 s tell", l.309; a veteran's Cinder Burst, "a separately warned ... Landing ring (0.80 s
// tell", l.411; a veteran Countess's inward ring), a Troll's pool ("each legal pool locks a fixed 1.00 L diameter
// ... Landing ring with a 0.74 s tell", l.177; a veteran's spill, l.192), the finish a rush chains into (l.376),
// and the ring a veteran Champion leaves where a kill felled him (l.390, "warns a 1.10 L radius ... Landing ring
// (0.90 s tell"). Each is a tell, and "A tell starts only when the full hurt shape is readable" (l.37) names no
// first one: none of them begins with a part of its painted shape outside the window, under the top strip or
// under a part of the HUD.
// What is held, of every such tell the cards of ./bed PLAYS show in the open, plain and with the veteran's trim:
//  - the window moved on the tick before the tell would begin so that it hides a part of the paint: no shape that
//    hurts is laid on that tick outside what is shown, and to the card's end none is; the card still ends;
//  - a tell of marks of one cast (every one but a Troll's pools, each of which the card warns "separately") is
//    all or none: none of them is laid;
//  - the control: the window moved as far, a hair short of the paint: every shape of the open is laid.

/** The shapes that hurt of the bed's elite, whatever card they bear (a chained finish bears its own heading). */
const harms = (bed: EliteBed): Hazard[] => bed.hazards().filter((h) => h.own['harm'] === true);

/** One tick of the bed; the shapes that hurt laid on it. */
function tickOf(bed: EliteBed): Hazard[] {
  const known = new Set(harms(bed).map((h) => h.id));
  bed.step();
  return harms(bed).filter((h) => !known.has(h.id));
}

/** The test's own read of "to be read": the painted box inside the window, below the strip, off every part. */
function readable(state: State, shape: HazardShape): boolean {
  const v = state.view;
  const b = grown(boxOf(shape), PAINT);
  const left = v.x - half(v.w);
  const top = v.y - half(v.h);
  if (b.x0 < left || b.x1 > left + v.w || b.y0 < top + v.base.hudTop * v.zoom || b.y1 > top + v.h) return false;
  for (const p of v.base.hudOver ?? []) {
    if (b.x1 > left + p.x * v.zoom && b.x0 < left + (p.x + p.w) * v.zoom && b.y1 > top + p.y * v.zoom && b.y0 < top + (p.y + p.h) * v.zoom) return false;
  }
  return true;
}

/** A bound of the test, not of the game: no card runs as long as the elite's two cooldowns together (./bed runOut). */
const most = (bed: EliteBed): number => bed.cards.reduce((sum, c) => sum + c.cooldown, 0);
const under = (bed: EliteBed): boolean => bed.bag().card >= 0 || bed.bag().later.length > 0;

/** A tell that begins `after` ticks after its card began: the boxes of its shapes as they hurt, in the open. */
interface Late { play: Play; veteran: boolean; after: number; boxes: Box[]; pools: boolean }

/** The tells a card begins after its first, in the open, to its end. */
function lateOf(p: Play, veteran: boolean): Late[] {
  const bed = set(p, veteran);
  expect(begins(bed, p.heading), `${p.heading} begins in the open`).toBe(true);
  const out: Late[] = [];
  for (let after = 1; after <= most(bed) && under(bed); after++) {
    const laid = tickOf(bed);
    if (laid.length > 0) out.push({ play: p, veteran, after, boxes: laid.map((h) => boxOf(h.shape)), pools: laid.every((h) => h.own['form'] === 'pool') });
  }
  expect(under(bed), `${p.heading} ends`).toBe(false);
  return out;
}

const same = (a: Late[], b: Late[]): boolean => JSON.stringify(a.map((l) => [l.after, l.boxes])) === JSON.stringify(b.map((l) => [l.after, l.boxes]));
/** Every later tell of every card: the plain card's, and the veteran's where its trim lays another. */
const LATE: Late[] = PLAYS.flatMap((p) => {
  const plain = lateOf(p, false);
  const trimmed = lateOf(p, true);
  return same(plain, trimmed) ? plain : [...plain, ...trimmed];
});

/** The card under way to the tick before the tell, the window as `lay` sets it from then; what is laid on the tell's tick. */
function upTo(l: Late, lay: (bed: EliteBed, whole: Box) => void): { bed: EliteBed; laid: Hazard[] } {
  const bed = set(l.play, l.veteran);
  expect(begins(bed, l.play.heading)).toBe(true);
  const whole = open(bed);
  bed.step(l.after - 1);
  lay(bed, whole);
  return { bed, laid: tickOf(bed) };
}

/** To the card's end under the window as it stands: every shape that hurts laid on the way is to be read; the card ends. */
function toEnd(bed: EliteBed): void {
  for (let i = 0; i < most(bed) && under(bed); i++) for (const h of tickOf(bed)) expect(readable(bed.state, h.shape), `a shape laid ${i + 1} ticks on is whole in the window`).toBe(true);
  expect(under(bed), 'the card ends').toBe(false);
}

/** The tell is hidden by the window as `cut` lays it and whole in the window as `clear` lays it. */
function held(l: Late, cut: (bed: EliteBed, whole: Box) => void, clear: (bed: EliteBed, whole: Box) => void): void {
  const hid = upTo(l, cut);
  for (const h of hid.laid) expect(readable(hid.bed.state, h.shape), 'no shape that hurts is laid outside what is shown').toBe(true);
  if (!l.pools) expect(hid.laid, 'none of the tell\'s marks is laid').toEqual([]);
  else expect(hid.laid.length, 'the pool whose paint is hidden is not laid').toBeLessThan(l.boxes.length + 1);
  toEnd(hid.bed);
  const shown = upTo(l, clear);
  expect(shown.laid.length, 'with the paint whole in sight every shape of the open is laid').toBe(l.boxes.length);
  for (const h of shown.laid) expect(readable(shown.bed.state, h.shape)).toBe(true);
}

describe('a tell that begins later in a card begins only with its whole painted shape in the window, clear of the top strip and of the HUD\'s parts (ENEMIES-behaviours.md l.37; O925, the second stage)', () => {
  it('the later tells held here: more than one card shows one, and a pool, a chained finish and a mark laid as a strike ends are among them', () => {
    expect(new Set(LATE.map((l) => l.play.heading)).size).toBeGreaterThan(1);
    expect(LATE.some((l) => l.pools)).toBe(true);
    expect(LATE.some((l) => l.play.heading === 'Twin-Blade Rush, Dread Champion')).toBe(true);
    expect(LATE.some((l) => l.play.heading === 'Glacial Cleave, Frost Giant Jarl')).toBe(true);
    expect(LATE.some((l) => l.play.heading === 'Sunburst Split-Orb, Sun-Priestess')).toBe(true);
  }, LIMIT_MS);

  for (const l of LATE) {
    describe(`${l.play.heading}${l.veteran ? ', a veteran' : ''}: the tell ${l.after} ticks after the card began${l.pools ? ' (pools)' : ''}`, () => {
      const shape = (): Box => grown(round(l.boxes), PAINT);
      for (const side of SIDES) {
        it(`the window's side ${side} cuts the paint as the tell would begin: it does not; a hair short of the paint, it does`, () => {
          const s = shape();
          held(l,
            (bed, whole) => show(bed.state, sideAt(whole, side, inward(s, side, bed.e.radius))),
            (bed, whole) => show(bed.state, sideAt(whole, side, inward(s, side, -bed.e.radius))));
        }, LIMIT_MS);
      }

      it('the top strip lies over a part of the paint as the tell would begin: it does not; a hair above it, it does', () => {
        const s = shape();
        held(l,
          (bed, whole) => show(bed.state, sideAt(whole, 'y0', s.y0 + bed.e.radius), s.y0 + bed.e.radius - whole.y0),
          (bed, whole) => show(bed.state, sideAt(whole, 'y0', s.y0 - bed.e.radius), s.y0 - bed.e.radius - whole.y0));
      }, LIMIT_MS);

      it('a part of the HUD lies over a corner of the paint as the tell would begin: it does not; a hair off it, it does', () => {
        // The part: from the window's upper left corner to a hair inside the upper left corner of the uppermost painted box.
        const first = l.boxes.map((b) => grown(b, PAINT)).reduce((a, b) => (b.y0 < a.y0 ? b : a));
        const part = (w: number, h: number): HudRect[] => [{ part: 'weapons', x: 0, y: 0, w, h }];
        held(l,
          (bed, whole) => show(bed.state, whole, 0, part(first.x0 + bed.e.radius - whole.x0, first.y0 + bed.e.radius - whole.y0)),
          (bed, whole) => show(bed.state, whole, 0, part(first.x0 - bed.e.radius - whole.x0, first.y0 - bed.e.radius - whole.y0)));
      }, LIMIT_MS);
    });
  }
});

describe('Ashen Finality, the ring a veteran Dread Champion leaves where a kill felled him, is a tell (ENEMIES-elites.md l.390; ENEMIES-behaviours.md l.37)', () => {
  const FINISH = 'X-Cleave Finish, Dread Champion';
  /** A veteran killed where he stands, the window as `lay` sets it; the rings he leaves. */
  const felled = (lay: (bed: EliteBed, whole: Box) => void): { bed: EliteBed; rings: Hazard[] } => {
    const bed = makeEliteBed(eliteOf(FINISH), false, true);
    bed.rider(NEVER, NEVER);
    lay(bed, open(bed));
    elites.died!(bed.state, bed.ctx, bed.e, bed.host, null);
    return { bed, rings: harms(bed).filter((h) => h.phase !== 'spent') };
  };
  const ring = (): Box => {
    const { rings } = felled(() => undefined);
    expect(rings.length, 'in the open the ring is shown').toBe(1);
    return grown(boxOf(rings[0]!.shape), PAINT);
  };

  for (const side of SIDES) {
    it(`the window's side ${side} cuts the ring's paint on the lethal tick: no ring, and no place asked for one; a hair short of the paint, the ring`, () => {
      const s = ring();
      const hid = felled((bed, whole) => show(bed.state, sideAt(whole, side, inward(s, side, bed.e.radius))));
      expect(hid.rings).toEqual([]);
      expect(hid.bed.asked, 'nothing is asked of the frame').toEqual([]);
      expect(felled((bed, whole) => show(bed.state, sideAt(whole, side, inward(s, side, -bed.e.radius)))).rings.length).toBe(1);
    }, LIMIT_MS);
  }

  it('the top strip lies over a part of the ring\'s paint: no ring; a hair above it, the ring', () => {
    const s = ring();
    expect(felled((bed, whole) => show(bed.state, sideAt(whole, 'y0', s.y0 + bed.e.radius), s.y0 + bed.e.radius - whole.y0)).rings).toEqual([]);
    expect(felled((bed, whole) => show(bed.state, sideAt(whole, 'y0', s.y0 - bed.e.radius), s.y0 - bed.e.radius - whole.y0)).rings.length).toBe(1);
  }, LIMIT_MS);

  it('a part of the HUD lies over a corner of the ring\'s paint: no ring; a hair off it, the ring', () => {
    const s = ring();
    const part = (w: number, h: number): HudRect[] => [{ part: 'weapons', x: 0, y: 0, w, h }];
    expect(felled((bed, whole) => show(bed.state, whole, 0, part(s.x0 + bed.e.radius - whole.x0, s.y0 + bed.e.radius - whole.y0))).rings).toEqual([]);
    expect(felled((bed, whole) => show(bed.state, whole, 0, part(s.x0 - bed.e.radius - whole.x0, s.y0 - bed.e.radius - whole.y0))).rings.length).toBe(1);
  }, LIMIT_MS);
});
