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
import { eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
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

/** The card's elite with the rider where the card's "When" has him (./bed, PLAYS), nothing begun. */
function set(p: Play): EliteBed {
  const bed = makeEliteBed(eliteOf(p.heading));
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
