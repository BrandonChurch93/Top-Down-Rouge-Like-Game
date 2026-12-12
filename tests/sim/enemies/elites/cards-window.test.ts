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
// off what the card lays and asks its way out for on the tick it begins in the open; no number of the game is
// typed here.
// THE VIEW (the lead's rule of Dec 5, 2026, 7:55 PM MT, i and ii; his ruling of 8:13 PM MT: "the bed of
// cards-window is mended to the window about the RIDER as the camera has it (the games own), at 1.00 and at the
// closer view, no rule moved"). This file is about the view. Every case is held at each view a ride may start
// at: the window itself (the contract's ZOOM_NONE), the data's `field_zoom_start` and every row of the data's
// `field_zoom_start_choices`, each once (VIEWS). "The open" of a case is the window as the game's camera lays
// it about the rider where the card's "When" has him: the rectangle the rider's own module shows on its first
// tick at that start, moved with him (cameraOf). No figure of a view is typed: the window's sides, its top
// strip and the HUD's parts are reckoned from the zoom the bed's view stands at (show).
import { describe, expect, it } from 'vitest';
import { buildData, fieldZoomChoices, fieldZoomStart, firstRideStart, hudOverGround, makeFixture, wholeOf, ZOOM_NONE } from '../../../../src/sim/contract/index';
import type { Hazard, HazardShape, HudRect, State } from '../../../../src/sim/contract/index';
import { attackCardLaysMark, settingNumber } from '../../../../src/data/index';
import { eliteHas, eliteNumber, elites } from '../../../../src/sim/enemies/elites/index';
import { rider as riderModule } from '../../../../src/sim/rider/index';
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

/**
 * The views held: the window itself, the data's start and every row a ride may give, each once, the widest
 * first. As the data stands and with another start laid over it, the same file holds at each.
 */
const DATA = buildData();
const VIEWS: readonly number[] = [...new Set([ZOOM_NONE, fieldZoomStart(firstRideStart(DATA), DATA), ...fieldZoomChoices(DATA)])].sort((a, b) => b - a);
/** The views a ride of the data's start shows as its field widens: the rows from the data's start to the window itself. */
const RIDDEN: readonly number[] = VIEWS.filter((zoom) => zoom >= fieldZoomStart(firstRideStart(DATA), DATA));
/** A view's name in a test's title: the row as the data writes it. */
const viewName = (zoom: number): string => (zoom === ZOOM_NONE ? `the window itself (${zoom})` : `a start of ${zoom}`);

/**
 * The window as the game's camera lays it about a rider at rest, at a start of `zoom`: the rectangle the
 * rider's own module shows on its first tick (src/sim/rider/index.ts init: the knight at his rest place in the
 * window, BALANCE-feel.md l.172; the sides the window's times the start, src/sim/contract/state.ts
 * viewAtStart), and how far its centre lies from him. Made once a view.
 */
const cameras = new Map<number, { view: State['view']; dx: number; dy: number }>();
function cameraOf(zoom: number): { view: State['view']; dx: number; dy: number } {
  let cam = cameras.get(zoom);
  if (!cam) {
    const f = makeFixture({ start: { fieldZoomStart: zoom }, modules: { rider: riderModule } });
    cam = { view: f.state.view, dx: f.state.view.x - f.state.rider.pos.x, dy: f.state.view.y - f.state.rider.pos.y };
    cameras.set(zoom, cam);
  }
  return cam;
}
/** The bed's window laid as the camera has it at a start of `zoom`, about the place `about`. */
function lay(state: State, zoom: number, about: { x: number; y: number }): void {
  const cam = cameraOf(zoom);
  state.view = { ...cam.view, base: { ...cam.view.base }, x: about.x + cam.dx, y: about.y + cam.dy };
}

/**
 * The window is laid so that the ground it shows clear of the top strip is this box; `strip` is the strip's
 * height on the ground and `over` the HUD's parts over the field, on the ground from the window's upper left
 * corner. The zoom the bed's view stands at stays: the base is the window at 1.00x that shows this ground at
 * that zoom, as the rule reads it (base.hudTop and the parts times the zoom, src/sim/contract/state.ts).
 */
function show(state: State, clear: Box, strip = 0, over?: HudRect[]): void {
  const v = state.view;
  const zoom = v.zoom;
  v.w = clear.x1 - clear.x0;
  v.h = clear.y1 - clear.y0 + strip;
  v.x = half(clear.x0 + clear.x1);
  v.y = half(clear.y0 - strip + clear.y1);
  v.base = { w: v.w / zoom, h: v.h / zoom, hudTop: strip / zoom, ...(over ? { hudOver: over.map((p) => ({ part: p.part, x: p.x / zoom, y: p.y / zoom, w: p.w / zoom, h: p.h / zoom })) } : {}) };
}

const eliteOf = (heading: string): string => heading.slice(heading.indexOf(',') + 1).trim();

/** A play at a view: the card, the rider's place, and the start the window stands at. */
interface At extends Play { zoom: number }
const at = (zoom: number): At[] => PLAYS.map((p) => ({ ...p, zoom }));

/**
 * The card's elite, plain or with a veteran's trim, with the rider where the card's "When" has him (./bed,
 * PLAYS), nothing begun, and the window as the camera has it about that rider at the play's view.
 */
function set(p: At, veteran = false): EliteBed {
  const bed = makeEliteBed(eliteOf(p.heading), false, veteran);
  const n = (key: string): number => (eliteHas(p.heading, key) ? eliteNumber(p.heading, key) : 0);
  p.setup?.(bed, n);
  const spot = p.rider(n);
  bed.rider(spot.x, spot.y);
  lay(bed.state, p.zoom, bed.state.rider.pos);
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
 * The ground the bed shows before a case moves its window, as a box: the open, the window about the rider at
 * the play's view (each case's control says that the card begins in it).
 */
function open(bed: EliteBed): Box {
  const v = bed.state.view;
  return { x0: v.x - half(v.w), y0: v.y - half(v.h), x1: v.x + half(v.w), y1: v.y + half(v.h) };
}

/** The shapes that hurt which the card lays on the tick it begins, in the open: the box round each as it hurts. */
function firstOf(p: At): Box[] {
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
function toldOf(p: At, veteran = false): Box[] {
  const bed = set(p, veteran);
  expect(begins(bed, p.heading), `${p.heading} begins in the open`).toBe(true);
  const first = bed.asked.find((a) => a.how === 'place' && a.body === bed.e.id);
  expect(first, `${p.heading} asks its way out as it begins`).toBeDefined();
  return first!.laid.map((l) => boxOf(l.shape));
}

/** The open with one side moved to `to`. */
const sideAt = (b: Box, side: Side, to: number): Box => ({ ...b, [side]: to });
/** Inward of a side by `by`. */
const inward = (b: Box, side: Side, by: number): number => b[side] + (side === 'x0' || side === 'y0' ? by : -by);

/** Whether the card begins in the open of its view, on a bed of its own. */
const opens = (p: At, veteran = false): boolean => begins(set(p, veteran), p.heading);
/**
 * The cards whose plan line names a ground mark (pipeline/GROUND-MARKS.tsv, as M9 reads it) and that lay a
 * shape that hurts on the tick they begin, at a view.
 */
const boundAt = (zoom: number): At[] => at(zoom).filter((p) => attackCardLaysMark('elites', p.heading) && opens(p) && firstOf(p).length > 0);
/** The same at every view held. */
const BOUND: At[] = VIEWS.flatMap(boundAt);

/**
 * The cases of one card, the rider where the play has him: each side of the window, the paint's outset, the top
 * strip and a part of the HUD, laid over the card's painted shape alone.
 */
function windowCases(p: At): void {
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

  // The case above lays a part from the window's upper left, so that its right side and its foot alone come
  // near a shape. A part along the window's right side, or along its foot, comes near with its LEFT side or
  // its top (a sweep of small changes over the hand, Dec 10, 2026: the paint's outset on those two sides
  // was held by no case). It lies over the paint alone, half the outset past the shape that hurts.
  it('a part of the HUD along the window\'s right side, or along its foot, lies over the paint alone of the shape nearest it: no tell begins; a hair clear of the paint, it begins', () => {
    const hurt = toldOf(p);
    for (const side of ['x1', 'y1'] as const) {
      const bed = set(p);
      const hair = bed.e.radius;
      // The shape that hurts farthest that way, and the window wide enough for a part a hair clear of its paint.
      const far = Math.max(...hurt.map((b) => b[side]));
      const clear = far + PAINT + hair;
      const whole = sideAt(open(bed), side, Math.max(open(bed)[side], clear + hair));
      // The part: from `from` on the ground to the window's side, the whole window across.
      const part = (from: number): HudRect[] => [side === 'x1'
        ? { part: 'weapons', x: from - whole.x0, y: 0, w: whole.x1 - from, h: whole.y1 - whole.y0 }
        : { part: 'weapons', x: 0, y: from - whole.y0, w: whole.x1 - whole.x0, h: whole.y1 - from }];
      show(bed.state, whole, 0, part(far + half(PAINT)));
      expect(begins(bed, p.heading), `the side ${side}: the card does not begin`).toBe(false);
      expect(hurts(bed, p.heading), `the side ${side}`).toEqual([]);
      expect(bed.held, 'no place of the land\'s count is taken').toBe(false);
      show(bed.state, whole, 0, part(clear));
      expect(begins(bed, p.heading), `the side ${side}: a hair clear of the paint it begins`).toBe(true);
    }
  }, LIMIT_MS);
}

describe('a card of a named elite begins only with its whole painted shape in the window, clear of the top strip and of the HUD\'s parts over the field (ENEMIES-behaviours.md l.37; O925)', () => {
  it('the views held here: the window itself, the data\'s start and every row a ride may give', () => {
    expect(VIEWS).toContain(ZOOM_NONE);
    expect(VIEWS).toContain(fieldZoomStart(firstRideStart(DATA), DATA));
    for (const row of fieldZoomChoices(DATA)) expect(VIEWS).toContain(row);
    // The window of each is the camera's own: the window's sides times the start, the rider inside it.
    for (const zoom of VIEWS) {
      const { view, dx, dy } = cameraOf(zoom);
      expect(view.zoom, viewName(zoom)).toBe(zoom);
      expect(view.w, viewName(zoom)).toBe(view.base.w * zoom);
      expect(view.h, viewName(zoom)).toBe(view.base.h * zoom);
      expect(Math.abs(dx), viewName(zoom)).toBeLessThan(half(view.w));
      expect(Math.abs(dy), viewName(zoom)).toBeLessThan(half(view.h));
    }
  }, LIMIT_MS);

  it.each(VIEWS)('at a view of %s, a card begins in the open about the rider if and only if the paint of every shape it is told with lies whole in that open, plain and with the veteran\'s trim', (zoom) => {
    // The rule at the view, whole: what a card is told with is read at the window itself, where it begins; the
    // closer window about the same rider shows that paint whole, and the card begins, or cuts it, and it does not.
    for (const p of at(zoom)) {
      for (const veteran of [false, true]) {
        const told = toldOf({ ...p, zoom: ZOOM_NONE }, veteran).map((b) => grown(b, PAINT));
        const whole = open(set(p, veteran));
        const inOpen = told.every((b) => b.x0 >= whole.x0 && b.y0 >= whole.y0 && b.x1 <= whole.x1 && b.y1 <= whole.y1);
        expect(opens(p, veteran), `${p.heading}${veteran ? ', a veteran' : ''}, ${viewName(zoom)}`).toBe(inOpen);
      }
    }
  }, LIMIT_MS);

  it.each(RIDDEN)('at a view of %s, a view a ride of the data\'s start shows, every card of the hand begins in the open about the rider, plain and with the veteran\'s trim', (zoom) => {
    // From the data's start to the window itself the rule that reads the view denies no card its start in the
    // window the camera shows about a rider who stands where the card's "When" has him.
    for (const p of at(zoom)) {
      expect(opens(p), `${p.heading}, ${viewName(zoom)}`).toBe(true);
      expect(opens(p, true), `${p.heading}, a veteran, ${viewName(zoom)}`).toBe(true);
    }
  }, LIMIT_MS);

  it.each(VIEWS)('at a view of %s, the cards held are the cards that lay a shape that hurts on the tick they begin, and the Heavy Cleave is one', (zoom) => {
    const bound = BOUND.filter((p) => p.zoom === zoom);
    expect(bound.length).toBeGreaterThan(half(PLAYS.length));
    expect(bound.map((p) => p.heading)).toContain('Heavy Cleave, Ironclad Captain');
    // The cards of the window itself, less those the closer window does not let begin in the open (the test above).
    expect(bound.map((p) => p.heading)).toEqual(BOUND.filter((p) => p.zoom === ZOOM_NONE && opens({ ...p, zoom })).map((p) => p.heading));
    // Every other card of the hand that begins lays none on that tick: nothing of it is asked here.
    for (const p of at(zoom)) if (opens(p) && !bound.some((b) => b.heading === p.heading)) expect(firstOf(p), p.heading).toEqual([]);
    // What a card lays on the tick it begins lies inside what it is asked for: no shape of that tick is left out.
    for (const p of bound) {
      const told = round(toldOf(p));
      for (const b of firstOf(p)) {
        expect(b.x0, p.heading).toBeGreaterThanOrEqual(told.x0);
        expect(b.y0, p.heading).toBeGreaterThanOrEqual(told.y0);
        expect(b.x1, p.heading).toBeLessThanOrEqual(told.x1);
        expect(b.y1, p.heading).toBeLessThanOrEqual(told.y1);
      }
    }
  }, LIMIT_MS);

  for (const p of BOUND) describe(`${p.heading}, ${viewName(p.zoom)}`, () => windowCases(p));
});

// A PART THAT ONLY TOUCHES (a sweep of small changes over the hand, seed 28, Dec 11, 2026: "b.x1 + paint > p.x"
// with ">=" was caught by no case; the cases above lay a part a hair over the paint or a hair clear of it).
// The hand's PICK, ../../../../src/sim/enemies/elites/play.ts `inFull`: "(l.37 gives "obscured" no measure,
// and the parts are rectangles): the box round the painted shape against each rectangle, a box that only
// touches one being clear". The touch is made to the last bit, so the window is laid by sums the float keeps
// whole: its middle ON the line the part's edge is to lie on and its half width the part's own distance from
// the window's left side, so that the window's left side is the line less that distance and the part's edge
// that side plus the same distance again. The line is read off a shape whose box the hand and this file reckon
// by one and the same sum (a circle, a ring, a capsule: `boxOf` above, the hand's `boxRound`); a card told
// with a shape of another kind is left to the cases above, and each view holds one card at the least.
/** The shape of the contract is one whose box is a sum of its own fields alone. */
const plainBox = (shape: HazardShape): boolean => ['circle', 'ring', 'capsule'].includes(wholeOf(shape).kind);
/** How many widths of the window are tried for a touch the float keeps whole: a count of the test, not of the game. */
const TOUCH_TRIES = 64;
/**
 * The window laid about the paint `paint`, a hair to spare on three sides, with a part of the HUD along its
 * right side, the window's whole height, whose left edge lies at `to` on the ground. Whether that edge is
 * there to the last bit, as the hand reads it (the contract's hudOverGround).
 */
function touch(state: State, to: number, paint: Box, hair: number): boolean {
  const v = state.view;
  const zoom = v.zoom;
  v.y = half(paint.y0 + paint.y1);
  v.h = paint.y1 - paint.y0 + hair + hair;
  v.x = to;
  for (let i = 1; i <= TOUCH_TRIES; i++) {
    // The part's place at 1.00x from the window's left side, and that distance on the ground as the hand reckons it.
    const x = (to - paint.x0 + i * hair) / zoom;
    const far = x * zoom;
    v.w = far + far;
    v.base = { w: v.w / zoom, h: v.h / zoom, hudTop: 0, hudOver: [{ part: 'weapons', x, y: 0, w: v.w / zoom - x, h: v.h / zoom }] };
    if (hudOverGround(state)[0]!.x === to) return true;
  }
  return false;
}

/**
 * THE OTHER THREE SIDES (the same sweep's seed 35, Dec 11, 2026: "b.x0 - paint < p.x + p.w" with "<=" was
 * caught by no case; the touch above is of a part to the paint's right. The line's two readings up and down
 * the screen, "b.y1 + paint > p.y" with ">=" and "b.y0 - paint < p.y + p.h" with "<=", made by hand beside
 * that sweep, were caught by none either: every part above lies the window's whole height).
 * The window laid about the paint with a strip of the HUD along one of its sides, the whole length of that
 * side, whose edge toward the paint lies at `to` on the ground:
 *  - 'left', a strip along the window's left side whose RIGHT edge is at `to`; 'above', one along its top
 *    whose LOWER edge is at `to` (y runs down the screen). The strip is some hairs wide, so that the
 *    window's side lies near the line and the float keeps the two sums whole more often: that side is the
 *    line less the strip's width as the hand reckons it, and the window's middle that side plus its half.
 *  - 'below', a strip along the window's bottom whose UPPER edge is at `to`: laid as `touch` lays its part,
 *    turned (the window's middle ON the line).
 * Whether the edge is there to the last bit, as the hand reads it (the contract's hudOverGround: the part's
 * `x` plus its `w`, its `y` plus its `h`, its `y`).
 */
type Strip = 'left' | 'above' | 'below';
function strip(state: State, side: Strip, to: number, paint: Box, hair: number): boolean {
  const v = state.view;
  const zoom = v.zoom;
  if (side === 'left') {
    v.y = half(paint.y0 + paint.y1);
    v.h = paint.y1 - paint.y0 + hair + hair;
  } else {
    v.x = half(paint.x0 + paint.x1);
    v.w = paint.x1 - paint.x0 + hair + hair;
  }
  if (side === 'below') {
    v.y = to;
    for (let i = 1; i <= TOUCH_TRIES; i++) {
      // The strip's place at 1.00x from the window's top, and that distance on the ground as the hand reckons it.
      const y = (to - paint.y0 + i * hair) / zoom;
      const far = y * zoom;
      v.h = far + far;
      v.base = { w: v.w / zoom, h: v.h / zoom, hudTop: 0, hudOver: [{ part: 'weapons', x: 0, y, w: v.w / zoom, h: v.h / zoom - y }] };
      if (hudOverGround(state)[0]!.y === to) return true;
    }
    return false;
  }
  for (let i = 1; i <= TOUCH_TRIES; i++) {
    // The strip's width at 1.00x, that width on the ground as the hand reckons it, and the window's side it lies along.
    const w = (i * hair) / zoom;
    const from = to - w * zoom;
    for (let k = 1; k <= TOUCH_TRIES; k++) {
      const far = (side === 'left' ? paint.x1 : paint.y1) - from + k * hair;
      if (side === 'left') {
        v.x = from + far;
        v.w = far + far;
        v.base = { w: v.w / zoom, h: v.h / zoom, hudTop: 0, hudOver: [{ part: 'weapons', x: 0, y: 0, w, h: v.h / zoom }] };
      } else {
        v.y = from + far;
        v.h = far + far;
        v.base = { w: v.w / zoom, h: v.h / zoom, hudTop: 0, hudOver: [{ part: 'weapons', x: 0, y: 0, w: v.w / zoom, h: w }] };
      }
      const part = hudOverGround(state)[0]!;
      if (side === 'left' ? part.x === from && part.x + part.w === to : part.y === from && part.y + part.h === to) return true;
    }
  }
  return false;
}
/** The edge of the strip that lies toward the paint, as the hand reads it. */
const stripEdge = (state: State, side: Strip): number => {
  const part = hudOverGround(state)[0]!;
  return side === 'left' ? part.x + part.w : side === 'above' ? part.y + part.h : part.y;
};

describe('a part of the HUD whose edge only touches the paint of a shape hides nothing of it (the hand\'s PICK, play.ts `inFull`: "a box that only touches one being clear"; ENEMIES-behaviours.md l.37)', () => {
  it.each(VIEWS)('at a view of %s, a part along the window\'s right side whose left edge lies ON the right side of the paint: the card begins; the float\'s least step over the paint, it does not', (zoom) => {
    let made = 0;
    for (const p of boundAt(zoom)) {
      const first = set(p);
      expect(begins(first, p.heading), `${p.heading} begins in the open`).toBe(true);
      const told = first.asked.find((a) => a.how === 'place' && a.body === first.e.id)!.laid.map((l) => l.shape);
      if (!told.every(plainBox)) continue;
      const paint = round(told.map((shape) => grown(boxOf(shape), PAINT)));
      // The line: the right side of the paint that lies farthest that way; and the float next below it.
      const on = paint.x1;
      const over = on - Math.abs(on) * half(Number.EPSILON);
      expect(over, p.heading).toBeLessThan(on);
      const beds = [set(p), set(p)] as const;
      const hair = beds[0].e.radius;
      // A touch the float does not keep whole at this card's ground is no touch: the card is left out.
      if (!touch(beds[0].state, on, paint, hair) || !touch(beds[1].state, over, paint, hair)) continue;
      made += 1;
      for (const bed of beds) {
        const part = hudOverGround(bed.state)[0]!;
        // The window holds the whole paint, and the part lies level with all of it.
        expect(bed.state.view.x - half(bed.state.view.w), p.heading).toBeLessThan(paint.x0);
        expect(part.x + part.w, p.heading).toBeGreaterThan(on);
        expect(part.y, p.heading).toBeLessThan(paint.y0);
        expect(part.y + part.h, p.heading).toBeGreaterThan(paint.y1);
      }
      expect(hudOverGround(beds[0].state)[0]!.x, `${p.heading}: the part's edge is on the paint's side`).toBe(on);
      expect(begins(beds[0], p.heading), `${p.heading}: a part that only touches the paint hides none of it`).toBe(true);
      expect(hudOverGround(beds[1].state)[0]!.x, `${p.heading}: the part's edge is the least step over the paint`).toBe(over);
      expect(begins(beds[1], p.heading), `${p.heading}: the least step over the paint, the card does not begin`).toBe(false);
      expect(hurts(beds[1], p.heading), p.heading).toEqual([]);
      expect(beds[1].held, `${p.heading}: no place of the land's count is taken`).toBe(false);
    }
    expect(made, `the cards the touch is made on, ${viewName(zoom)}`).toBeGreaterThan(0);
  }, LIMIT_MS);

  for (const side of ['left', 'above', 'below'] as const) {
    it.each(VIEWS)(`at a view of %s, a strip along the window's side ${side} of the paint whose edge lies ON the paint's own side: the card begins; a hair of the float over the paint, it does not`, (zoom) => {
      let made = 0;
      for (const p of boundAt(zoom)) {
        const first = set(p);
        expect(begins(first, p.heading), `${p.heading} begins in the open`).toBe(true);
        const told = first.asked.find((a) => a.how === 'place' && a.body === first.e.id)!.laid.map((l) => l.shape);
        if (!told.every(plainBox)) continue;
        const paint = round(told.map((shape) => grown(boxOf(shape), PAINT)));
        // The line: the paint's own side that way; and a float a hair past it, into the paint.
        const on = side === 'left' ? paint.x0 : side === 'above' ? paint.y0 : paint.y1;
        const over = side === 'below' ? on - Math.abs(on) * half(Number.EPSILON) : on + Math.abs(on) * Number.EPSILON;
        if (over === on) continue;
        const beds = [set(p), set(p)] as const;
        const hair = beds[0].e.radius;
        // A touch the float does not keep whole at this card's ground is no touch: the card is left out.
        if (!strip(beds[0].state, side, on, paint, hair) || !strip(beds[1].state, side, over, paint, hair)) continue;
        made += 1;
        for (const bed of beds) {
          const v = bed.state.view;
          const part = hudOverGround(bed.state)[0]!;
          // The window holds the whole paint, and the strip lies along all of the paint's side, off it.
          expect(v.x - half(v.w) < paint.x0 && v.x + half(v.w) > paint.x1 && v.y - half(v.h) < paint.y0 && v.y + half(v.h) > paint.y1, `${p.heading}: the window holds the paint`).toBe(true);
          if (side === 'left') expect(part.x < paint.x0 && part.y < paint.y0 && part.y + part.h > paint.y1, p.heading).toBe(true);
          else expect(part.x < paint.x0 && part.x + part.w > paint.x1 && (side === 'above' ? part.y < paint.y0 : part.y + part.h > paint.y1), p.heading).toBe(true);
        }
        expect(stripEdge(beds[0].state, side), `${p.heading}: the strip's edge is on the paint's side`).toBe(on);
        expect(begins(beds[0], p.heading), `${p.heading}: a strip that only touches the paint hides none of it`).toBe(true);
        expect(stripEdge(beds[1].state, side), `${p.heading}: the strip's edge is a hair over the paint`).toBe(over);
        expect(begins(beds[1], p.heading), `${p.heading}: a hair over the paint, the card does not begin`).toBe(false);
        expect(hurts(beds[1], p.heading), p.heading).toEqual([]);
        expect(beds[1].held, `${p.heading}: no place of the land's count is taken`).toBe(false);
      }
      expect(made, `the cards the touch is made on, ${viewName(zoom)}`).toBeGreaterThan(0);
    }, LIMIT_MS);
  }
});

// A WINDOW'S SIDE THAT ONLY TOUCHES (a sweep of small changes over the hand, seed 31, Dec 11, 2026: "b.y1 +
// paint > v.y + v.h / 2" with ">=" was caught by no case; the cases above lay a side inside the paint or a
// hair clear of it). The hand's PICK, play.ts `inFull`: "(l.37 and the ruling name no margin past the paint):
// the painted outline itself: a painted fan that touches the edge from inside begins". Held of each of the
// window's four sides, to the last bit: the window is laid by sums the float keeps whole (its half length
// that way given twice, its middle the line less or plus that half), with no strip and no part of the HUD,
// and it is asked that the side the hand reads IS the line. The same kinds of shape as for a part that only
// touches, and each view holds one card a side at the least.
/**
 * The window laid about the paint `paint`, wider than it by a hair and more on three sides, with its side
 * `side` at `to` on the ground; no top strip, no part of the HUD. Whether that side is there to the last bit,
 * as the hand reckons it (the window's middle less or plus the half of its length).
 */
function edge(state: State, side: Side, to: number, paint: Box, hair: number): boolean {
  const v = state.view;
  const zoom = v.zoom;
  const across = side === 'x0' || side === 'x1';
  // The length the window has to span from the line to the paint's far side.
  const span = side === 'x0' ? paint.x1 - to : side === 'x1' ? to - paint.x0 : side === 'y0' ? paint.y1 - to : to - paint.y0;
  const low = side === 'x0' || side === 'y0';
  for (let i = 1; i <= TOUCH_TRIES; i++) {
    const far = span + i * hair;
    const mid = low ? to + far : to - far;
    if (across) {
      v.x = mid;
      v.w = far + far;
      v.y = half(paint.y0 + paint.y1);
      v.h = paint.y1 - paint.y0 + hair + hair;
    } else {
      v.y = mid;
      v.h = far + far;
      v.x = half(paint.x0 + paint.x1);
      v.w = paint.x1 - paint.x0 + hair + hair;
    }
    v.base = { w: v.w / zoom, h: v.h / zoom, hudTop: 0 };
    const at = across ? (low ? v.x - v.w / 2 : v.x + v.w / 2) : (low ? v.y - v.h / 2 : v.y + v.h / 2);
    if (at === to) return true;
  }
  return false;
}

describe('a side of the window that only touches the paint of a shape cuts nothing of it (the hand\'s PICK, play.ts `inFull`: "a painted fan that touches the edge from inside begins"; ENEMIES-behaviours.md l.37)', () => {
  it.each(VIEWS)('at a view of %s, each of the window\'s four sides ON the paint\'s own side: the card begins; the float\'s step inside the paint, it does not', (zoom) => {
    const made: Record<Side, number> = { x0: 0, y0: 0, x1: 0, y1: 0 };
    for (const p of boundAt(zoom)) {
      const first = set(p);
      expect(begins(first, p.heading), `${p.heading} begins in the open`).toBe(true);
      const told = first.asked.find((a) => a.how === 'place' && a.body === first.e.id)!.laid.map((l) => l.shape);
      if (!told.every(plainBox)) continue;
      const paint = round(told.map((shape) => grown(boxOf(shape), PAINT)));
      for (const side of SIDES) {
        // The line: the paint's own side that way; and a float's step inside the paint from it.
        const on = paint[side];
        const step = Math.abs(on) * Number.EPSILON;
        const cut = side === 'x0' || side === 'y0' ? on + step : on - step;
        if (cut === on) continue;
        const beds = [set(p), set(p)] as const;
        const hair = beds[0].e.radius;
        // A touch the float does not keep whole at this card's ground is no touch: the side is left out.
        if (!edge(beds[0].state, side, on, paint, hair) || !edge(beds[1].state, side, cut, paint, hair)) continue;
        made[side] += 1;
        for (const bed of beds) {
          // The window holds the whole paint on its three other sides, and nothing of the HUD lies over the field.
          const whole = open(bed);
          for (const other of SIDES) {
            if (other === side) continue;
            if (other === 'x0' || other === 'y0') expect(whole[other], `${p.heading}, the side ${side}: the side ${other}`).toBeLessThan(paint[other]);
            else expect(whole[other], `${p.heading}, the side ${side}: the side ${other}`).toBeGreaterThan(paint[other]);
          }
          expect(hudOverGround(bed.state), p.heading).toEqual([]);
          expect(bed.state.view.base.hudTop, p.heading).toBe(0);
        }
        expect(begins(beds[0], p.heading), `${p.heading}, the side ${side}: a side that only touches the paint cuts none of it`).toBe(true);
        expect(begins(beds[1], p.heading), `${p.heading}, the side ${side}: a step inside the paint, the card does not begin`).toBe(false);
        expect(hurts(beds[1], p.heading), `${p.heading}, the side ${side}`).toEqual([]);
        expect(beds[1].held, `${p.heading}, the side ${side}: no place of the land's count is taken`).toBe(false);
      }
    }
    for (const side of SIDES) expect(made[side], `the cards the touch is made on, the side ${side}, ${viewName(zoom)}`).toBeGreaterThan(0);
  }, LIMIT_MS);
});

// THE RECTANGLE OF A LANE (O925; BUILD-36, the manager, Dec 3, 2026, 4:54 PM MT: "a lane hurts, is checked for a
// way out and is painted as its card's rectangle, square at its two ends"; the lead's order of Dec 4, 2026,
// 9:30 PM MT, row O785: "the boxes in the stand-ins place"). The shape a rush, a lash and a strip is told with,
// hurts with and asks its way out for IS its card's rectangle, the contract's box, and the mark on the ground
// (Hazard.mark.shape) is that same box: no round stand-in lies inside it. Along the ground's axes a rectangle
// and a round-ended lane fill one box, so the cases above cannot tell the two apart; on a slant the rectangle's
// corners lie past a round end. The second measure of O925 (32 rides) found one such start: a Glamour
// Spear-Vault whose printed lane alone lay under the top strip. So each card that prints a rectangle is played
// on a slant: what it is told with is what it prints, and the window is bound by that rectangle's paint.

/** An eighth of a turn: a count of the test, not of the game (the slant on which a rectangle's corners lie farthest past a round end). */
const EIGHTH = Math.PI / 4;
/** The play with the rider turned an eighth of a turn round the body (the bed lays the body at the ground's origin). */
const slant = (p: At): At => ({
  ...p,
  rider: (n) => {
    const s = p.rider(n);
    return { x: s.x * Math.cos(EIGHTH) - s.y * Math.sin(EIGHTH), y: s.x * Math.sin(EIGHTH) + s.y * Math.cos(EIGHTH) };
  },
});
/** The marks that hurt which the card lays on the tick it begins and that print a footprint of the contract's box. */
function boxesOf(p: At): Hazard[] {
  const bed = set(p);
  if (!begins(bed, p.heading)) return [];
  return hurts(bed, p.heading).filter((h) => h.mark?.shape.kind === 'box');
}
/** The cards that begin on the slant and print a rectangle there. */
const PRINTS = BOUND.map(slant).filter((p) => boxesOf(p).length > 0);

describe('a card whose mark is its card\'s rectangle is told with that rectangle, and begins only with it whole and painted in the window, clear of the top strip and of the HUD\'s parts (ENEMIES-behaviours.md l.37; BUILD-36; O925; O785)', () => {
  it.each(VIEWS)('at a view of %s, the cards held: a rush, a lash and a strip are among them, and the Spear-Vault the measure found', (zoom) => {
    const names = PRINTS.filter((p) => p.zoom === zoom).map((p) => p.heading);
    expect(names).toContain('Glamour Spear-Vault, Huntsman of the Glade');
    expect(names).toContain('Chain-Collar Lash, Houndmaster');
    expect(names).toContain('Horn-Toss Fissure, Obsidian Scarab-Guard');
  }, LIMIT_MS);

  for (const p of PRINTS) {
    describe(`${p.heading}, on a slant, ${viewName(p.zoom)}`, () => {
      it('the shape that is told and hurts is the printed rectangle itself, and the way out is asked for it', () => {
        const marks = boxesOf(p);
        for (const h of marks) expect(h.shape, 'the shape of the tell is the box it prints').toEqual(h.mark!.shape);
        // The box round what the way out is asked for holds the box round every printed rectangle: no corner
        // of a print lies past what is told, on any side.
        const told = round(toldOf(p));
        const print = round(marks.map((h) => boxOf(h.mark!.shape)));
        for (const side of SIDES) expect(side === 'x0' || side === 'y0' ? told[side] - print[side] : print[side] - told[side], `how far the print lies past what is told on the side ${side}`).toBeLessThanOrEqual(0);
      }, LIMIT_MS);

      windowCases(p);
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
interface Late { play: At; veteran: boolean; after: number; boxes: Box[]; pools: boolean }

/** The tells a card begins after its first, in the open, to its end. */
function lateOf(p: At, veteran: boolean): Late[] {
  const bed = set(p, veteran);
  // A card that does not begin in the open of its view shows no later tell here; the test of the views says which.
  if (!begins(bed, p.heading)) return [];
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
const LATE: Late[] = VIEWS.flatMap(at).flatMap((p) => {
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
  it.each(VIEWS)('at a view of %s, the later tells held: more than one card shows one, and a pool, a chained finish and a mark laid as a strike ends are among them', (zoom) => {
    const late = LATE.filter((l) => l.play.zoom === zoom);
    expect(new Set(late.map((l) => l.play.heading)).size).toBeGreaterThan(1);
    expect(late.some((l) => l.pools)).toBe(true);
    expect(late.some((l) => l.play.heading === 'Twin-Blade Rush, Dread Champion')).toBe(true);
    expect(late.some((l) => l.play.heading === 'Glacial Cleave, Frost Giant Jarl')).toBe(true);
    expect(late.some((l) => l.play.heading === 'Sunburst Split-Orb, Sun-Priestess')).toBe(true);
    // The later tells of a view a ride of the data's start shows are those of the window itself, on the same
    // ticks of their cards: the closer window about the rider takes none of them away.
    const names = (ls: Late[]): string[] => ls.map((l) => `${l.play.heading}${l.veteran ? ', a veteran' : ''}, ${l.after}`);
    if (RIDDEN.includes(zoom)) expect(names(late)).toEqual(names(LATE.filter((l) => l.play.zoom === ZOOM_NONE)));
  }, LIMIT_MS);

  for (const l of LATE) {
    describe(`${l.play.heading}${l.veteran ? ', a veteran' : ''}, ${viewName(l.play.zoom)}: the tell ${l.after} ticks after the card began${l.pools ? ' (pools)' : ''}`, () => {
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
  /**
   * A veteran killed where he stands, the window as `move` sets it; the rings he leaves. The open of this
   * block is the window as the camera has it at the view about the place he fell: the rider is nowhere near
   * (the ring's rule reads the window, not him), and each case moves the window from there.
   */
  const felled = (zoom: number, move: (bed: EliteBed, whole: Box) => void): { bed: EliteBed; rings: Hazard[] } => {
    const bed = makeEliteBed(eliteOf(FINISH), false, true);
    bed.rider(NEVER, NEVER);
    lay(bed.state, zoom, bed.e.pos);
    move(bed, open(bed));
    elites.died!(bed.state, bed.ctx, bed.e, bed.host, null);
    return { bed, rings: harms(bed).filter((h) => h.phase !== 'spent') };
  };
  const ring = (zoom: number): Box => {
    const { rings } = felled(zoom, () => undefined);
    expect(rings.length, 'in the open the ring is shown').toBe(1);
    return grown(boxOf(rings[0]!.shape), PAINT);
  };

  for (const zoom of VIEWS) {
    describe(viewName(zoom), () => {
      for (const side of SIDES) {
        it(`the window's side ${side} cuts the ring's paint on the lethal tick: no ring, and no place asked for one; a hair short of the paint, the ring`, () => {
          const s = ring(zoom);
          const hid = felled(zoom, (bed, whole) => show(bed.state, sideAt(whole, side, inward(s, side, bed.e.radius))));
          expect(hid.rings).toEqual([]);
          expect(hid.bed.asked, 'nothing is asked of the frame').toEqual([]);
          expect(felled(zoom, (bed, whole) => show(bed.state, sideAt(whole, side, inward(s, side, -bed.e.radius)))).rings.length).toBe(1);
        }, LIMIT_MS);
      }

      it('the top strip lies over a part of the ring\'s paint: no ring; a hair above it, the ring', () => {
        const s = ring(zoom);
        expect(felled(zoom, (bed, whole) => show(bed.state, sideAt(whole, 'y0', s.y0 + bed.e.radius), s.y0 + bed.e.radius - whole.y0)).rings).toEqual([]);
        expect(felled(zoom, (bed, whole) => show(bed.state, sideAt(whole, 'y0', s.y0 - bed.e.radius), s.y0 - bed.e.radius - whole.y0)).rings.length).toBe(1);
      }, LIMIT_MS);

      it('a part of the HUD lies over a corner of the ring\'s paint: no ring; a hair off it, the ring', () => {
        const s = ring(zoom);
        const part = (w: number, h: number): HudRect[] => [{ part: 'weapons', x: 0, y: 0, w, h }];
        expect(felled(zoom, (bed, whole) => show(bed.state, whole, 0, part(s.x0 + bed.e.radius - whole.x0, s.y0 + bed.e.radius - whole.y0))).rings).toEqual([]);
        expect(felled(zoom, (bed, whole) => show(bed.state, whole, 0, part(s.x0 - bed.e.radius - whole.x0, s.y0 - bed.e.radius - whole.y0))).rings.length).toBe(1);
      }, LIMIT_MS);
    });
  }
});
