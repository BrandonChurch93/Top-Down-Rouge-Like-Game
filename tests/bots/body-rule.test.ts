// The riders' judging of a body on the way to a place (bots/policy.ts, placeCost and bodyGap): a body is charged
// by the nearest the two come over the look ahead, each holding its course, and not by the gap at a few read
// places alone. The fault it cures is a rider's, not the game's (work/reports/riders_builder.md, RIDERS-AG: the
// bare rider of LA1.1, seed 3, turned into a hound whose course crossed his own between his place and the first
// place he read). Places, speeds and counts laid here are the test's own scene, in multiples of lengths and
// times the data and the riders' own weights (OWN) hold; they are not numbers of the game. The rule reads no
// view, and what he SEES does (the window): the beds lie at a view of 1 by name (armed()), and one test more
// rides the scene at the closest start the data lets a ride choose.
import { describe, expect, it } from 'vitest';
import { STEER_GRID, ZOOM_NONE, addEnemy, fieldZoomChoices, makeFixture } from '../../src/sim/contract/index';
import type { Enemy, State, Vec } from '../../src/sim/contract/index';
import { OWN, bodyGap, makeMind, steerOf } from '../../bots/policy';
import type { Mind } from '../../bots/policy';
import { readCardScore, readRecipes } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { buildText, data, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
const starter = data.tables.catalogue['Armoury and build IDs']!.order[0]!;

const mindOf = (): Mind => makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false });
/** A knight with the weapon he starts with, at its first rank, on a field at a view of 1, or at the start named. */
function armed(start: number = ZOOM_NONE): State {
  const state = makeFixture({ start: { fieldZoomStart: start } }).state;
  state.build.weapons.push({ item: starter, rank: 1, form: 'base', since: 0, own: {} });
  return state;
}

/** A body of a radius at a place, riding a course in L a second (its last place is where that course had it one tick ago); it touches or not as told. */
function body(state: State, at: Vec, course: Vec, hz: number, contact: boolean, radius: number): Enemy {
  const prev = { x: at.x - course.x / hz, y: at.y - course.y / hz };
  return addEnemy(state, {
    body: 'test_body', role: 'test', hpClass: 'test', form: 'regular', owner: 'enemies', pos: { ...at }, prev, vel: { ...course },
    radius, hurtRadius: radius, hp: 1, maxHp: 1, spawnTick: 0, onScreenTick: 0,
    targetable: true, contact, contactClass: 'Hit', slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  } as Omit<Enemy, 'id'>);
}

/** The gap between him and a body at a moment of the look ahead, he riding straight to a place, the body holding its course. */
function gapAt(from: Vec, to: Vec, b: { x: number; y: number; vx: number; vy: number; r: number }, s: number, mind: Mind): number {
  const t = s / mind.senses.lookS;
  return Math.hypot(from.x + (to.x - from.x) * t - (b.x + b.vx * s), from.y + (to.y - from.y) * t - (b.y + b.vy * s)) - b.r - mind.senses.bodyR;
}

/** The moments of the look ahead the old rule read a body at: the places of OWN.pathSamples. */
function readMoments(mind: Mind): number[] {
  return Array.from({ length: OWN.pathSamples }, (_, i) => ((i + 1) / OWN.pathSamples) * mind.senses.lookS);
}

/**
 * The scene of the fault: he stands at the field's middle and the place one look ahead to his right is where
 * he would ride. A body comes down across that way and is at his own place of the moment `crossS`, half way
 * between his next thought and the first moment the old rule read: the two meet there. It rides `times` his
 * own speed, the least whole multiple that has it clear of him by his own width (`clear`) at the first read
 * place (a bound of the loop: SEARCH), so that the old four places read it as a body that passes him by.
 * The body is a thin one, his own radius over SEARCH: in the time to the meeting he rides less than his own
 * radius, and a body as wide as he is would meet him on every heading and leave the rule nothing to choose.
 */
const SEARCH = 64;
function crossing(start: number = ZOOM_NONE): { state: State; mind: Mind; from: Vec; to: Vec; seen: { x: number; y: number; vx: number; vy: number; r: number }; crossS: number; reach: number; clear: number } {
  const state = armed(start);
  const mind = mindOf();
  const mount = state.build.derived.mountSpeed;
  const reach = mount * mind.senses.lookS;
  const from = { ...state.rider.pos };
  const to = { x: from.x + reach, y: from.y };
  const thinkS = 1 / OWN.thinksPerS;
  const firstS = readMoments(mind)[0]!;
  const crossS = (thinkS + firstS) / 2;
  const clear = mind.senses.bodyR + mind.senses.bodyR;
  const thin = mind.senses.bodyR / SEARCH;
  let seen = { x: 0, y: 0, vx: 0, vy: 0, r: thin };
  for (let times = 1; times <= SEARCH; times++) {
    const speed = mount * times;
    seen = { x: from.x + mount * crossS, y: from.y - speed * crossS, vx: 0, vy: speed, r: thin };
    if (gapAt(from, to, seen, firstS, mind) >= clear) break;
  }
  body(state, { x: seen.x, y: seen.y }, { x: seen.vx, y: seen.vy }, mind.senses.hz, true, thin);
  return { state, mind, from, to, seen, crossS, reach, clear };
}

describe('a body judged along the way: the nearest the two come, each holding its course', () => {
  it('reads a meeting that falls between his next thought and the first place the old rule read', () => {
    const { mind, from, to, seen, crossS, clear } = crossing();
    // The scene is what it says: the meeting lies after his next thought and before the first read moment, and
    // at every read moment the body is clear of him by his own width or more.
    expect(crossS).toBeGreaterThan(1 / OWN.thinksPerS);
    expect(crossS).toBeLessThan(readMoments(mind)[0]!);
    for (const s of readMoments(mind)) expect(gapAt(from, to, seen, s, mind), `at ${s} s`).toBeGreaterThanOrEqual(clear);
    expect(gapAt(from, to, seen, crossS, mind)).toBeLessThan(0);
    // The rule reads the meeting itself: the two middles on one place.
    expect(bodyGap(from, to, seen, mind.senses, 0)).toBeCloseTo(-seen.r - mind.senses.bodyR);
  }, LOOP_MS);

  it('is never more than the gap at a moment the old rule read, on any course', () => {
    const { mind, from, to, seen } = crossing();
    const mount = Math.hypot(to.x - from.x, to.y - from.y) / mind.senses.lookS;
    const courses: Vec[] = [{ x: 0, y: 0 }, { x: mount, y: 0 }, { x: -mount, y: 0 }, { x: 0, y: mount }, { x: mount, y: -mount }, { x: seen.vx, y: seen.vy }];
    const places: Vec[] = [{ x: to.x, y: to.y }, { x: from.x, y: from.y - (to.x - from.x) }, { x: (from.x + to.x) / 2, y: from.y + (to.x - from.x) / 2 }, { x: seen.x, y: seen.y }];
    for (const at of places) {
      for (const c of courses) {
        const b = { x: at.x, y: at.y, vx: c.x, vy: c.y, r: seen.r };
        const least = bodyGap(from, to, b, mind.senses, 0);
        // Up to the rounding of two sums of the same lengths: SEARCH steps of the least a number of their size holds.
        for (const s of readMoments(mind)) expect(least - gapAt(from, to, b, s, mind), `a body at ${at.x}, ${at.y} on ${c.x}, ${c.y}, read at ${s} s`).toBeLessThan(Number.EPSILON * SEARCH * SEARCH);
      }
    }
  }, LOOP_MS);

  it('charges nothing of a meeting his grace covers: a body counts from the moment the grace is over, and the place at the end always', () => {
    const { mind, from, to, seen, crossS } = crossing();
    const look = mind.senses.lookS;
    // A grace that ends after the meeting: the body is read from the grace's end on, where it has passed.
    const after = (crossS + readMoments(mind)[0]!) / 2;
    expect(bodyGap(from, to, seen, mind.senses, after)).toBeCloseTo(gapAt(from, to, seen, after, mind));
    expect(bodyGap(from, to, seen, mind.senses, after)).toBeGreaterThan(bodyGap(from, to, seen, mind.senses, 0));
    // A grace longer than the look ahead: the place at the end counts all the same.
    expect(bodyGap(from, to, seen, mind.senses, look + look)).toBeCloseTo(gapAt(from, to, seen, look, mind));
  }, LOOP_MS);

  it('reads a body that stands, with him standing, at the gap there is', () => {
    const { mind, from, seen } = crossing();
    const still = { x: seen.x, y: seen.y, vx: 0, vy: 0, r: seen.r };
    expect(bodyGap(from, from, still, mind.senses, 0)).toBeCloseTo(Math.hypot(still.x - from.x, still.y - from.y) - still.r - mind.senses.bodyR);
  }, LOOP_MS);

  it('does not ride into the meeting: with the body on that course he takes another way than the one he takes without it', () => {
    // A lone body that cannot touch him stands one look ahead to his right: his goal, and nothing else stands.
    const alone = crossing();
    alone.state.enemies.length = 0;
    body(alone.state, alone.to, { x: 0, y: 0 }, alone.mind.senses.hz, false, alone.mind.senses.bodyR);
    const free = steerOf(alone.state, alone.mind);
    expect(free).toEqual({ x: STEER_GRID, y: 0 });
    // The same with the body that crosses his way: the heading he takes meets no body on the look ahead.
    const { state, mind, from, to, seen, reach } = crossing();
    body(state, to, { x: 0, y: 0 }, mind.senses.hz, false, mind.senses.bodyR);
    const steer = steerOf(state, mind);
    const way = { x: from.x + (steer.x / STEER_GRID) * reach, y: from.y + (steer.y / STEER_GRID) * reach };
    expect(steer).not.toEqual(free);
    expect(bodyGap(from, way, seen, mind.senses, 0)).toBeGreaterThan(0);
  }, LOOP_MS);

  it('does not ride into it at the closest start the data lets a ride choose either (field_zoom_start_choices)', () => {
    const start = Math.min(...fieldZoomChoices(data));
    expect(start).toBeLessThan(ZOOM_NONE);
    const { state, mind, from, to, seen, reach } = crossing(start);
    expect(state.view.zoom).toBe(start);
    body(state, to, { x: 0, y: 0 }, mind.senses.hz, false, mind.senses.bodyR);
    const steer = steerOf(state, mind);
    const way = { x: from.x + (steer.x / STEER_GRID) * reach, y: from.y + (steer.y / STEER_GRID) * reach };
    expect(steer).not.toEqual({ x: STEER_GRID, y: 0 });
    expect(bodyGap(from, way, seen, mind.senses, 0)).toBeGreaterThan(0);
  }, LOOP_MS);

  it('charges nothing of a meeting past the look ahead: he rides to the place and no farther', () => {
    const { mind, from, to, seen } = crossing();
    const look = mind.senses.lookS;
    // A body that stands one reach past the place: held on past it, his course would have him on it at twice the look ahead.
    const far = { x: to.x + (to.x - from.x), y: to.y + (to.y - from.y), vx: 0, vy: 0, r: seen.r };
    expect(gapAt(from, to, far, look + look, mind)).toBeCloseTo(-far.r - mind.senses.bodyR);
    // The rule reads it where the look ahead ends: he at the place, the body one reach off.
    expect(bodyGap(from, to, far, mind.senses, 0)).toBeCloseTo(gapAt(from, to, far, look, mind));
  }, LOOP_MS);
});
