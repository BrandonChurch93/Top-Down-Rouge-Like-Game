// THE SUMMONER'S INNER SCREEN EDGE IS THE VIEW LESS THE TOP STRIP (row O1957; the lead's ruling en44 of
// Dec 10, 2026, 3:24 PM MT: "the inner screen edge of a Summoner is the view less the top strip
// (ENEMIES-behaviours.md l.362 and l.37: the cast is to be seen, and an attack obscured by the interface does
// not begin); build it in stepInView").
//
// The plan's lines: game-plan/ENEMIES-behaviours.md l.362, "Walk along the inner screen edge on free ground,
// preferring `RitualBand` 3.20 to 5.00 L from the rider ... A staff, horn or lifted hand sells the cast, with
// no off-screen conjuring"; l.37, "Attack attempts blocked by walls, obscured by UI, or denied room do not
// enter wind-up."
//
// THE FAULT: the walk kept the body's box inside the whole rectangle shown, the ground under the top HUD
// strip with it. A Summoner whose band lay under the strip walked there, and under the strip its cast does
// not begin (the module's `underHud`): it stood hidden and did nothing for as long as the knight stood.
//
// HELD HERE, on the enemies' bed with the view the camera gives the upright phone and a strip laid over its
// top (the strip is the window's own: `state.view.base.hudTop`, its height at 1.00x, times the zoom on the
// ground, under the view's top line; up is the lesser y). The rule reads the view, so each ride is ridden at
// the view of 1 by name and at each closer view the data names:
//  1. stepInView: a step that would end with a part of the box under the strip ends with the box's top on
//     the strip's lower line, and there the body is not under the HUD; with no strip the same step comes back
//     as it was given;
//  2. a Summoner set in its band with half its box under the strip walks out from under it, a stride of its
//     Walk a tick and no more;
//  3. and on a whole way round the rider after that no part of its box is under the strip on any tick, and
//     it does walk.
// No number of the game is typed: a length is the card's, the body's or the window's.
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { setViewBase, viewAtStart, viewOf } from '../../../src/sim/contract/index';
import type { Enemy, State, Vec } from '../../../src/sim/contract/index';
import { GAITS, bodyId, gaitSpeed } from '../../../src/sim/enemies/bodies';
import { handOf } from '../../../src/sim/enemies/hands';
import { underHud } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { stepInView } from '../../../src/sim/enemies/summoner';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, closerViews, makeBed } from './driver';
import type { Bed } from './driver';

/** The time limit of a test that reads the data and rides nothing, in milliseconds. */
const READ_LIMIT_MS = 60_000;
/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
const ROLE = 'Summoner';
const WALK = 'Walk' as const;
/** The judged window whose view the rides take: a key of config/showcase.json. */
const UPRIGHT = 'phoneUpright';

const dist = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

/** A bed whose view is the camera's of the upright phone at a start value, the rider at its middle. */
function bedOf(zoom: number): Bed {
  const bed = makeBed(undefined, zoom);
  const size = (showcase.windows as unknown as Record<string, { width: number; height: number }>)[UPRIGHT]!;
  bed.state.view = viewAtStart(viewOf(size.width / size.height, bed.data), zoom);
  return bed;
}

/** A regular Summoner of the roster's first land that holds one, set at a place. */
function put(bed: Bed, pos: Vec): Enemy {
  for (const land of bed.data.tables.rosters) {
    for (const b of land.bodies) {
      if (b.fields['Behaviour']?.raw === ROLE && b.fields['Stats']?.classes?.['health']?.class !== 'Elite') return bed.put(bodyId(bed.data, land.code, b.name), 'regular', pos);
    }
  }
  throw new Error(`The rosters hold no ${ROLE}`);
}

/** The band's far edge and its near one, by a Summoner's own card. */
function bandOf(): { from: number; to: number; radius: number } {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const e = put(bed, { x: 0, y: 0 });
  const heading = handOf(e)?.card?.(bed.ctx, e);
  if (heading === undefined) throw new Error(`No hand names a card for the ${ROLE}`);
  return { from: num(heading, 'rangeFrom_L'), to: num(heading, 'range_L'), radius: e.radius };
}

const BAND = bandOf();
const DATA = makeBed(undefined, VIEW_OF_ONE);
const VIEWS = [...closerViews(DATA.data), VIEW_OF_ONE];

/** A tick's stride of the body at the Walk. */
const stride = (bed: Bed): number => gaitSpeed(bed.data, GAITS.indexOf(WALK)) / bed.data.stepHz;

/** The ticks of one whole way round the rider at the band's far edge, by the body's Walk: a bound of the ride. */
const wayRound = (bed: Bed): number => Math.ceil((2 * Math.PI * BAND.to) / stride(bed)) + 1;

/** The strip's lower line on the ground: the view's top and the strip's height at the zoom that stands. */
const lineOf = (state: State): number => state.view.y - state.view.h / 2 + state.view.base.hudTop * state.view.zoom;

/** The strip laid so that its lower line stands at `y` on the ground. */
function strip(bed: Bed, y: number): void {
  const v = bed.state.view;
  const hudTop = (y - (v.y - v.h / 2)) / v.zoom;
  expect(hudTop, 'the strip has a height').toBeGreaterThan(0);
  expect(hudTop, 'the strip ends above the rider').toBeLessThan(v.base.h / 2);
  setViewBase(bed.state, v.base.w, v.base.h, hudTop);
}

/** No new tell on the ride: the walk alone is read. */
const holdBack = (bed: Bed, e: Enemy, ticks: number): void => void (e.holdAttackUntil = bed.state.clock.tick + ticks + 1);

/** A Summoner straight above the rider on its band's far edge, the strip's lower line through its middle: half its box under the strip. */
function underStrip(bed: Bed): Enemy {
  const rider = bed.state.rider.pos;
  const e = put(bed, { x: rider.x, y: rider.y - BAND.to });
  strip(bed, e.pos.y);
  expect(underHud(bed.state, e.pos, e.radius), 'it is set under the strip').toBe(true);
  // The band's far edge lies inside the view above the rider: the strip, not the view's edge, is what holds it.
  expect(e.pos.y - e.radius).toBeGreaterThan(bed.state.view.y - bed.state.view.h / 2);
  return e;
}

describe('O1957: the step as the view less its top strip lets it be taken (stepInView; ENEMIES-behaviours.md l.362, l.37)', () => {
  it.each(VIEWS.map((zoom) => ({ zoom })))('at the view $zoom: a step up that would end under the strip ends with the box\'s top on the strip\'s lower line, not under the HUD; with no strip the same step is the very step', ({ zoom }) => {
    const bed = bedOf(zoom);
    const rider = bed.state.rider.pos;
    const s = stride(bed);
    const e = put(bed, { x: rider.x, y: rider.y - BAND.from });
    // With no strip: the step up is the step given.
    const free = stepInView(bed.state, e, 0, -(s + s), s + s);
    expect(free.x).toBe(0);
    expect(free.y).toBe(-(s + s));
    // The strip's lower line one stride above the box's top: a step of two strides up would end a stride under it.
    strip(bed, e.pos.y - e.radius - s);
    expect(underHud(bed.state, e.pos, e.radius)).toBe(false);
    expect(underHud(bed.state, { x: e.pos.x, y: e.pos.y - (s + s) }, e.radius), 'the step as given ends under the strip').toBe(true);
    const out = stepInView(bed.state, e, 0, -(s + s), s + s);
    const at = { x: e.pos.x + out.x, y: e.pos.y + out.y };
    expect(Math.abs(at.y - e.radius - lineOf(bed.state)), 'the box\'s top on the strip\'s lower line').toBeLessThanOrEqual(ROUND + ROUND);
    expect(underHud(bed.state, at, e.radius), 'on the line it is not under the HUD').toBe(false);
    expect(out.y, 'it did step up, to the line').toBeLessThan(0);
  }, READ_LIMIT_MS);
});

describe('O1957: a Summoner walks along the inner edge of the view less the top strip', () => {
  it.each(VIEWS.map((zoom) => ({ zoom })))('at the view $zoom: set in its band with half its box under the strip, it walks out from under it, a stride of its Walk a tick and no more', ({ zoom }) => {
    const bed = bedOf(zoom);
    const e = underStrip(bed);
    // The way out is not straight (the walk round the band goes on beside it): twice the gap's own strides.
    const ticks = (Math.ceil(e.radius / stride(bed)) + 1) * 2;
    holdBack(bed, e, ticks);
    let before = { ...e.pos };
    let longest = 0;
    bed.step(ticks, () => {
      longest = Math.max(longest, dist(before, e.pos));
      before = { ...e.pos };
    });
    expect(longest).toBeLessThanOrEqual(stride(bed) + ROUND);
    expect(longest).toBeGreaterThan(0);
    expect(underHud(bed.state, e.pos, e.radius), 'out from under the strip').toBe(false);
  }, RIDE_LIMIT_MS);

  it.each(VIEWS.map((zoom) => ({ zoom })))('at the view $zoom: once out, on a whole way round the rider no part of its box is under the strip on any tick, and it walks', ({ zoom }) => {
    const bed = bedOf(zoom);
    const e = underStrip(bed);
    const out = (Math.ceil(e.radius / stride(bed)) + 1) * 2;
    const round = wayRound(bed);
    holdBack(bed, e, out + round);
    bed.step(out);
    let under = 0;
    let went = 0;
    bed.step(round, () => {
      if (underHud(bed.state, e.pos, e.radius)) under += 1;
      went += dist({ x: 0, y: 0 }, e.vel) / bed.data.stepHz;
    });
    expect(under, 'ticks with a part of its box under the strip').toBe(0);
    expect(went).toBeGreaterThan(BAND.from);
  }, RIDE_LIMIT_MS);
});
