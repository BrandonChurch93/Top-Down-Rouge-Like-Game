// THE SUMMONER AND THE SCREEN'S EDGE (OWED O34's rest; the lead's order of Dec 7, 2026, 12:28 AM MT: "MEASURE
// the smallest half view in lengths (the upright phone and the sideways phone at the closer start value, by
// the cameras own numbers) against the RitualBands 5.00 L and say the two figures; if the band can lie
// outside the view the row stays open with your pick").
// The plan's line, game-plan/ENEMIES-behaviours.md l.362: "Walk along the inner screen edge on free ground,
// preferring `RitualBand` 3.20 to 5.00 L from the rider; retreat at Walk inside 2.40 L; targetable
// throughout. A staff, horn or lifted hand sells the cast, with no off-screen conjuring."
//
// THE MEASURE (the first block): the view of each judged window of config/showcase.json as the camera makes
// it (the contract's viewOf by the window's own sides, viewAtStart at a row of `field_zoom_start_choices`;
// src/ui/hud-top.ts windowView makes the ground of a window by the same viewOf), its lesser half against the
// band's far edge (the card's `range_L`). The figures stand in the tests' names, reckoned and not typed.
//
// THE RULE (the second block), on the real module with the view the camera gives the upright phone: a
// Summoner that walks by its hand keeps its whole box inside the view, along the edge where its band lies
// past it; it steps no farther in a tick than its Walk; where the band lies inside the view no step of its
// moves. The rule reads the view, so it is ridden at the view of 1 by name and at each closer view the data
// names. No number of the game is typed here: a length is the card's, the body's or the window's, a count of
// ticks is of a way's length by the body's own stride.
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { viewAtStart, viewOf } from '../../../src/sim/contract/index';
import type { Enemy, State, Vec } from '../../../src/sim/contract/index';
import { GAITS, bodyId, gaitSpeed } from '../../../src/sim/enemies/bodies';
import { handOf } from '../../../src/sim/enemies/hands';
import { num } from '../../../src/sim/enemies/reads';
import { stepInView } from '../../../src/sim/enemies/summoner';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, closerViews, makeBed } from './driver';
import type { Bed } from './driver';

/** The time limit of a test that reads the data and a carried file and rides nothing, in milliseconds: the test machine's. */
const READ_LIMIT_MS = 60_000;
/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
/** The places a figure is said to in a test's name: the name's own, no number of the game. */
const PLACES = 3;
/** The role, by the roster's word. */
const ROLE = 'Summoner';
/** The gait of the hand's walk (ENEMIES-behaviours.md l.362, "retreat at Walk"). */
const WALK = 'Walk' as const;
/** The judged windows whose view the lead names: keys of config/showcase.json. */
const UPRIGHT = 'phoneUpright';
const SIDEWAYS = 'phoneSideways';

const dist = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

/** The judged windows that have two sides, by their keys. */
const WINDOWS: Record<string, { width: number; height: number }> = Object.fromEntries(
  Object.entries(showcase.windows as unknown as Record<string, unknown>).filter((row): row is [string, { width: number; height: number }] => {
    const size = row[1] as { width?: unknown; height?: unknown };
    return typeof size === 'object' && size !== null && typeof size.width === 'number' && typeof size.height === 'number';
  }),
);

/** The view the camera gives a judged window at a start value of the field's zoom, round the origin. */
function viewAt(bed: Bed, name: string, zoom: number): State['view'] {
  const size = WINDOWS[name]!;
  return viewAtStart(viewOf(size.width / size.height, bed.data), zoom);
}

/** The lesser half of a view: how far its nearest edge lies from its middle. */
const lesserHalf = (v: State['view']): number => Math.min(v.w, v.h) / 2;

/** The lands' regular Summoners, by the roster's word: a land and a body's name each. */
function summoners(bed: Bed): { land: string; name: string }[] {
  const out: { land: string; name: string }[] = [];
  for (const land of bed.data.tables.rosters) {
    for (const b of land.bodies) {
      if (b.fields['Behaviour']?.raw === ROLE && b.fields['Stats']?.classes?.['health']?.class !== 'Elite') out.push({ land: land.code, name: b.name });
    }
  }
  return out;
}

/** A Summoner of the roster's first land that holds one, set at a place as a level's own body. */
function put(bed: Bed, pos: Vec): Enemy {
  const row = summoners(bed)[0];
  if (!row) throw new Error(`The rosters hold no ${ROLE}`);
  return bed.put(bodyId(bed.data, row.land, row.name), 'regular', pos);
}

/** The heading of the card the Summoner plays, asked of its hand. */
function headingOf(bed: Bed, e: Enemy): string {
  const heading = handOf(e)?.card?.(bed.ctx, e);
  if (heading === undefined) throw new Error(`No hand names a card for the ${ROLE}`);
  return heading;
}

/** The band's far edge and its near one, by a Summoner's own card, read on a bed of its own. */
function bandOf(): { from: number; to: number; radius: number } {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const e = put(bed, { x: 0, y: 0 });
  const heading = headingOf(bed, e);
  return { from: num(heading, 'rangeFrom_L'), to: num(heading, 'range_L'), radius: e.radius };
}

/** A tick's stride of the body at the Walk. */
const stride = (bed: Bed): number => gaitSpeed(bed.data, GAITS.indexOf(WALK)) / bed.data.stepHz;

/** How far the body's box lies past the nearest edge of the view (above 0: some of it is outside). */
function past(state: State, e: Enemy): number {
  const v = state.view;
  return Math.max(Math.abs(e.pos.x - v.x) + e.radius - v.w / 2, Math.abs(e.pos.y - v.y) + e.radius - v.h / 2);
}

/** The ticks of one whole way round the rider at the band's far edge, by the body's Walk: a bound of the ride. */
const wayRound = (bed: Bed, to: number): number => Math.ceil((2 * Math.PI * to) / stride(bed)) + 1;

const BAND = bandOf();
const DATA = makeBed(undefined, VIEW_OF_ONE);
/** The start value: the setting `field_zoom_start` as the data holds it (0.75 as the plan stands; 1 under the overlay of the view of 1). */
const START = DATA.data.number('field_zoom_start');
/** The closest view the data names: the least row of `field_zoom_start_choices`. */
const CLOSEST = closerViews(DATA.data)[0] ?? VIEW_OF_ONE;

describe('THE MEASURE: the lesser half of a judged window\'s view against the RitualBand\'s far edge', () => {
  it('the start value the data holds is a row of the choices, the data names a closer view, and the judged windows hold the two phones', () => {
    expect([...closerViews(DATA.data), VIEW_OF_ONE]).toContain(START);
    expect(CLOSEST).toBeLessThan(VIEW_OF_ONE);
    expect(WINDOWS[UPRIGHT]).toBeDefined();
    expect(WINDOWS[SIDEWAYS]).toBeDefined();
  }, READ_LIMIT_MS);

  for (const name of [UPRIGHT, SIDEWAYS]) {
    // The test holds at either start value the game is tested at (the lead's rule of the closer view): at a
    // closer one the band's far edge lies past the phone's view, at the view of 1 the band lies inside it.
    const half = lesserHalf(viewAt(DATA, name, START));
    const closer = START < VIEW_OF_ONE;
    it(`${name} at the start value the data holds, ${START}: the lesser half view is ${half.toFixed(PLACES)} L, the band's far edge ${BAND.to.toFixed(PLACES)} L, its near edge ${BAND.from.toFixed(PLACES)} L: ${closer ? 'the band\'s far edge lies OUTSIDE the view' : 'the band lies inside the view'}`, () => {
      if (closer) expect(half).toBeLessThan(BAND.to);
      else expect(half).toBeGreaterThan(BAND.to + BAND.radius);
      expect(half - BAND.radius).toBeGreaterThan(BAND.from);
    }, READ_LIMIT_MS);

    const least = lesserHalf(viewAt(DATA, name, CLOSEST));
    it(`${name} at the closest view the data names, ${CLOSEST}: the lesser half view is ${least.toFixed(PLACES)} L: the band's far edge lies OUTSIDE the view`, () => {
      expect(least).toBeLessThan(BAND.to);
    }, READ_LIMIT_MS);

    const whole = lesserHalf(viewAt(DATA, name, VIEW_OF_ONE));
    it(`${name} at the view of 1: the lesser half view is ${whole.toFixed(PLACES)} L: the band lies inside it, a body on its far edge whole (its radius ${BAND.radius.toFixed(PLACES)} L)`, () => {
      expect(whole).toBeGreaterThan(BAND.to + BAND.radius);
    }, READ_LIMIT_MS);
  }

  for (const name of Object.keys(WINDOWS)) {
    for (const zoom of [...closerViews(DATA.data), VIEW_OF_ONE]) {
      const half = lesserHalf(viewAt(DATA, name, zoom));
      const says = half < BAND.to ? 'the far edge outside the view' : half < BAND.to + BAND.radius ? 'a body on the far edge partly outside' : 'the band inside';
      it(`the figure of ${name} at ${zoom}: lesser half ${half.toFixed(PLACES)} L against ${BAND.to.toFixed(PLACES)} L: ${says}; a body kept whole inside the view still reaches the band`, () => {
        // The one thing the rule below needs of every judged window: an edge's inner line is no nearer than the band's near edge.
        expect(half - BAND.radius).toBeGreaterThan(BAND.from);
      }, READ_LIMIT_MS);
    }
  }
});

/** A bed whose view is the camera's of a judged window at a start value, the rider at its middle. */
function bedOf(name: string, zoom: number): Bed {
  const bed = makeBed(undefined, zoom);
  bed.state.view = viewAt(bed, name, zoom);
  return bed;
}

/** The side of the rider on which the view's nearest edge lies: along x where the view is the narrower way, else along y. */
const sideways = (state: State): Vec => (state.view.w <= state.view.h ? { x: 1, y: 0 } : { x: 0, y: 1 });

/** No new tell on the ride: the walk alone is read (the cast is held by its own test below). */
const holdBack = (bed: Bed, e: Enemy, ticks: number): void => void (e.holdAttackUntil = bed.state.clock.tick + ticks + 1);

describe('THE RULE: a Summoner walks along the inner edge of the view where its band lies past it (ENEMIES-behaviours.md l.362)', () => {
  const views = closerViews(DATA.data);

  it.each(views.flatMap((zoom) => [UPRIGHT, SIDEWAYS].map((name) => ({ name, zoom }))))('$name at the closer view $zoom: set in its band inside the view, on a whole way round the rider no part of its box leaves the view', ({ name, zoom }) => {
    const bed = bedOf(name, zoom);
    const side = sideways(bed.state);
    // On the far edge of its band, across the view's longer way: whole inside the view.
    const e = put(bed, { x: side.y * BAND.to, y: side.x * BAND.to });
    const ticks = wayRound(bed, BAND.to);
    holdBack(bed, e, ticks);
    expect(past(bed.state, e)).toBeLessThanOrEqual(0);
    let worst = Number.NEGATIVE_INFINITY;
    let went = 0;
    let on = 0;
    const inner = lesserHalf(bed.state.view) - e.radius;
    bed.step(ticks, () => {
      worst = Math.max(worst, past(bed.state, e));
      went += dist({ x: 0, y: 0 }, e.vel) / bed.data.stepHz;
      if (Math.abs(Math.abs(e.pos.x * side.x + e.pos.y * side.y) - inner) <= ROUND) on += 1;
    });
    expect(worst).toBeLessThanOrEqual(ROUND);
    // It did walk, and along the edge itself for a time: the rule is no standing still.
    expect(went).toBeGreaterThan(BAND.from);
    expect(on).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);

  it.each(views.map((zoom) => ({ zoom })))('the upright phone at the closer view $zoom: a Summoner that comes into its band past the view\'s edge walks in to the edge, a stride of its Walk a tick and no more, and is whole inside the view after it', ({ zoom }) => {
    const bed = bedOf(UPRIGHT, zoom);
    const side = sideways(bed.state);
    // Just inside its band's far edge, on the side where the view is narrow: its box past the view's edge.
    const from = BAND.to - stride(bed);
    const e = put(bed, { x: side.x * from, y: side.y * from });
    expect(past(bed.state, e)).toBeGreaterThan(0);
    const gap = past(bed.state, e);
    // The way in is not straight (the walk round the band goes on beside it), so the bound is twice the gap's own strides.
    const ticks = (Math.ceil(gap / stride(bed)) + 1) * 2;
    holdBack(bed, e, ticks);
    let before = { ...e.pos };
    let longest = 0;
    bed.step(ticks, () => {
      longest = Math.max(longest, dist(before, e.pos));
      before = { ...e.pos };
    });
    expect(longest).toBeLessThanOrEqual(stride(bed) + ROUND);
    expect(longest).toBeGreaterThan(0);
    expect(past(bed.state, e)).toBeLessThanOrEqual(ROUND);
  }, RIDE_LIMIT_MS);

  it.each(views.map((zoom) => ({ zoom })))('the upright phone at the closer view $zoom: on the edge it is on screen and casts as on any ground: a tell of its card begins within a whole way round', ({ zoom }) => {
    const bed = bedOf(UPRIGHT, zoom);
    const side = sideways(bed.state);
    const e = put(bed, { x: side.y * BAND.to, y: side.x * BAND.to });
    let told = false;
    let worst = Number.NEGATIVE_INFINITY;
    bed.step(wayRound(bed, BAND.to), () => {
      if (e.ai['st'] === 'tell') told = true;
      worst = Math.max(worst, past(bed.state, e));
    });
    expect(told).toBe(true);
    expect(worst).toBeLessThanOrEqual(ROUND);
  }, RIDE_LIMIT_MS);

  it('at the view of 1 by name on the upright phone, where the band lies inside the view, the walk round the band is the walk of a bed whose view has no edge near: place for place on every tick of a whole way round', () => {
    const narrow = bedOf(UPRIGHT, VIEW_OF_ONE);
    const wide = makeBed(undefined, VIEW_OF_ONE);
    const side = sideways(narrow.state);
    const at = { x: side.x * BAND.to, y: side.y * BAND.to };
    const a = put(narrow, at);
    const b = put(wide, at);
    expect(past(narrow.state, a)).toBeLessThan(0);
    const ticks = wayRound(narrow, BAND.to);
    holdBack(narrow, a, ticks);
    holdBack(wide, b, ticks);
    let unlike = 0;
    for (let i = 0; i < ticks; i++) {
      narrow.step();
      wide.step();
      if (a.pos.x !== b.pos.x || a.pos.y !== b.pos.y) unlike += 1;
    }
    expect(unlike).toBe(0);
    expect(dist(at, a.pos)).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);

  it.each(views.map((zoom) => ({ zoom })))('the upright phone at the closer view $zoom: a Summoner the rider presses against the edge (inside its retreat) goes along the edge and never out of the view', ({ zoom }) => {
    const bed = bedOf(UPRIGHT, zoom);
    const side = sideways(bed.state);
    const inner = lesserHalf(bed.state.view) - BAND.radius;
    const e = put(bed, { x: side.x * inner, y: side.y * inner });
    // The rider beside it, nearer than the retreat's distance, a stride off the line to the edge so the way along it is not nought.
    const near = bed.data.number('summoner_retreat_inside_L') / 2;
    bed.state.rider.pos = { x: side.x * (inner - near) + side.y * stride(bed), y: side.y * (inner - near) + side.x * stride(bed) };
    const ticks = Math.ceil(near / stride(bed));
    holdBack(bed, e, ticks);
    const from = { ...e.pos };
    let worst = Number.NEGATIVE_INFINITY;
    bed.step(ticks, () => {
      worst = Math.max(worst, past(bed.state, e));
    });
    expect(worst).toBeLessThanOrEqual(ROUND);
    expect(dist(from, e.pos)).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);
});

describe('the step as the view lets it be taken (stepInView)', () => {
  it('a step that ends inside the view comes back the very step, the same two numbers; one that would end past the edge ends on its inner line', () => {
    const bed = bedOf(UPRIGHT, CLOSEST);
    const side = sideways(bed.state);
    const inner = lesserHalf(bed.state.view) - BAND.radius;
    const e = put(bed, { x: side.x * BAND.from, y: side.y * BAND.from });
    const s = stride(bed);
    // A step aslant, by the band's own two lengths: no round number.
    const dx = (s * BAND.from) / BAND.to;
    const dy = (s * BAND.radius) / BAND.to;
    const kept = stepInView(bed.state, e, dx, dy, s);
    expect(kept.x).toBe(dx);
    expect(kept.y).toBe(dy);
    // From a stride inside the edge's inner line, a step of two strides outward ends on the line.
    e.pos = { x: side.x * (inner - s), y: side.y * (inner - s) };
    const out = stepInView(bed.state, e, side.x * (s + s), side.y * (s + s), s + s);
    expect(Math.abs((e.pos.x + out.x) * side.x + (e.pos.y + out.y) * side.y - inner)).toBeLessThanOrEqual(ROUND);
    // From past the edge by more than the reach, the step in is the reach long.
    e.pos = { x: side.x * (inner + s + s), y: side.y * (inner + s + s) };
    const back = stepInView(bed.state, e, 0, 0, s);
    expect(Math.abs(dist({ x: 0, y: 0 }, back) - s)).toBeLessThanOrEqual(ROUND);
    expect(back.x * side.x + back.y * side.y).toBeLessThan(0);
  }, READ_LIMIT_MS);
});

describe('the body the tests ride', () => {
  it('is a Summoner of the roster with a hand, and its Walk has a stride', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const e = put(bed, { x: 0, y: 0 });
    expect(e.role).toBe(ROLE);
    expect(handOf(e)).toBeDefined();
    expect(stride(bed)).toBeGreaterThan(0);
  }, READ_LIMIT_MS);
});
