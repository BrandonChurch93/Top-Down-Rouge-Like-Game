// THE WING SWEEP (the lead's two rows of Dec 7, 2026, 5:29 AM MT, on the effects' painter's film, offer A:
// "the light rides and turns with the knight while the wing is open"):
//  (1) "the two boxes of the look mutation_holy are listed on after they leave the rules list, not for
//      SHAPE_KEPT_S but to the step the knights wing begins to close: the steps of the riders cue of the wing
//      less its closing share, read by name from the riders rig wing ..., counted from the tick of the rules
//      event weaponFired whose weapon is mutation_holy, on the scenes own clock as a short show; on each step
//      each box is listed anew as the rules would lay it on that step: at the knights shown place, across his
//      way of that step, as CHARGE_BLOCK follows him; stateSince the sweeps tick; t the share of that life
//      gone; in the layer under the marks, outside the cap."
//  (2) "the riders item says the tick of the last weaponFired of mutation_holy."
//  "Under Reduced and Off nothing of this is listed (the paint whole, no light laid: his words)."
// No number of the game is typed: the boxes are laid by the line's own row of the data and the knight's
// radius, the life is read from the rider's rig by name, the short kept time from the scene's own name.
// The rule reads no view: the bed is laid at no view BY NAME (ZOOM_NONE).
import { describe, expect, it } from 'vitest';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { ZOOM_NONE, shapeBox, ticksOf, wayForward } from '../../../src/sim/contract/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import type { SimEvent, State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLASHING, SHAPE_KEPT_S, SHAPE_LIVE, WING_LOOK, WING_SHAPE, isGroundShape, wingOpenSteps } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';

import rig from '../../../src/world/rider/rig.json';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;
const NONE: SimEvent[] = [];
type Fired = Extract<SimEvent, { type: 'weaponFired' }>;

/** The steps the knight's wing is open, by the rig's own names: the cue's steps less the share of its last beat, and the first whole step the closing picture is laid on. */
const CUE = rig.wing.cueS * stepHz();
const BEAT = rig.wing.beat as [string, number][];
const OPEN = BEAT.slice(0, -1).reduce((to, [, share]) => to + share * CUE, 0);
const LIFE = Math.ceil(OPEN);
const KEPT = ticksOf(SHAPE_KEPT_S);
/** The line's own row of the data (src/sim/weapons/mutation.ts, holy: period, reach, width, ...) and the knight's body. */
const [, REACH, WIDTH] = settingNumbers('mutation_holy_wings_of_light') as [number, number, number];
const LONG = settingNumber('rider_body_radius_L') + REACH;
const SIDES = [1, -1] as const;

interface Bed { state: State; model: SceneModel; shapes: WeaponShape[] }
function begin(flashing: string = FLASHING.on): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE).state;
  state.shapes = [];
  const model = new SceneModel();
  model.setFlashing(flashing);
  model.tick(state, NONE);
  return { state, model, shapes: [] };
}
let ids = 1;
/** The wing's box of one side as the rules lay it on this tick (mutation.ts, holy): from the knight out, across his way. */
function boxOf(state: State, side: 1 | -1): WeaponShape['shape'] {
  const r = state.rider.pos;
  const way = wayForward(state);
  const across = { x: -way.y, y: way.x };
  return shapeBox(r.x, r.y, r.x + across.x * side * LONG, r.y + across.y * side * LONG, WIDTH / 2);
}
function fired(state: State): Fired {
  return { type: 'weaponFired', tick: state.clock.tick, slot: 0, weapon: WING_LOOK, form: 'base', beat: 'fire', pos: { ...state.rider.pos } };
}
/** One more tick of the rules; `sweep`: the line's two boxes on it, for that one tick, and its event; `glory`: the event alone, with a circle (the Radiant Glory's flash). */
function step(bed: Bed, what: 'sweep' | 'glory' | 'boxes' | null = null): void {
  const s = bed.state;
  s.clock.tick++;
  s.run.gateTick++;
  const now = s.clock.tick;
  if (what === 'sweep' || what === 'boxes') for (const side of SIDES) bed.shapes.push({ id: ids++, slot: 0, weapon: WING_LOOK, form: 'base', from: now, until: now, phase: 'live', show: true, shape: boxOf(s, side) });
  if (what === 'glory') bed.shapes.push({ id: ids++, slot: 0, weapon: WING_LOOK, form: 'base', from: now, until: now, phase: 'live', show: true, shape: { kind: 'circle', x: s.rider.pos.x, y: s.rider.pos.y, r: LONG } });
  s.shapes = bed.shapes.filter((sh) => sh.from <= now && now <= sh.until);
  bed.model.tick(s, what === 'sweep' || what === 'glory' ? [fired(s)] : NONE);
}
/** One more step of the game with the world held: the gate's tick goes on, the world's stands. */
function held(bed: Bed): void {
  bed.state.run.gateTick++;
  bed.model.tick(bed.state, NONE);
}
const listOf = (bed: Bed, a = 0): DrawItem[] => copy(bed.model.list(bed.state, a));
const boxes = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'shape' && it.look === WING_LOOK && it.shape === WING_SHAPE);
const knight = (list: DrawItem[]): DrawItem => list.filter((it) => it.kind === 'rider').pop()!;
/** The knight ridden on by a length of the state's own, and his way turned up the screen or level. */
function ride(state: State, dx: number, dy: number, way: { x: number; y: number }): void {
  const r = state.rider;
  r.prev = { ...r.pos };
  r.pos = { x: r.pos.x + dx, y: r.pos.y + dy };
  r.dir = { ...way };
  if (way.x !== 0) r.facing = way.x > 0 ? 1 : -1;
}
/** What a box of that side is at the knight's place `at`, across the state's way: the item's words. */
function wanted(state: State, at: { x: number; y: number }, side: 1 | -1): { x: number; y: number; x2: number; y2: number; size: number; angle: number } {
  const way = wayForward(state);
  const across = { x: -way.y, y: way.x };
  const hx = (across.x * side * LONG) / 2;
  const hy = (across.y * side * LONG) / 2;
  return { x: at.x + hx, y: at.y + hy, x2: at.x + 2 * hx, y2: at.y + 2 * hy, size: WIDTH / 2, angle: Math.atan2(hy, hx) };
}
function near(got: DrawItem, want: ReturnType<typeof wanted>, where: string): void {
  for (const key of ['x', 'y', 'x2', 'y2', 'size'] as const) expect(got[key], `${where}: ${key}`).toBeCloseTo(want[key], 9);
  // The way of its long side, as an angle: the same direction (a half turn is told two ways).
  expect(Math.cos(got.angle), `${where}: angle`).toBeCloseTo(Math.cos(want.angle), 9);
  expect(Math.sin(got.angle), `${where}: angle`).toBeCloseTo(Math.sin(want.angle), 9);
}
/** The two boxes of a picture, the one out to that side of his way first. */
function bySide(state: State, list: DrawItem[]): [DrawItem, DrawItem] {
  const got = boxes(list);
  expect(got.length).toBe(SIDES.length);
  const k = knight(list);
  const way = wayForward(state);
  const out = (it: DrawItem): number => (it.x - k.x) * -way.y + (it.y - k.y) * way.x;
  const [a, b] = got as [DrawItem, DrawItem];
  return out(a) > 0 ? [a, b] : [b, a];
}

describe('the wing sweep: the two boxes of the Wings of Light ride and turn with the knight while his wing is open', () => {
  it('the names: the look and the shape are the rules\' own, the life is the rig\'s (the cue less its closing share), longer than the scene\'s short kept time', () => {
    expect(WING_LOOK.endsWith(rig.wing.word)).toBe(true);
    expect(WING_SHAPE).toBe(boxOf(begin().state, 1).kind);
    expect(isGroundShape(WING_LOOK)).toBe(true);
    expect(BEAT.length).toBeGreaterThan(1);
    expect(OPEN).toBeGreaterThan(0);
    expect(OPEN).toBeLessThan(CUE);
    expect(wingOpenSteps()).toBe(LIFE);
    expect(LIFE).toBeGreaterThan(KEPT + 1);
  }, TEST_MS);

  it('RED CONTROL: boxes with no event of the line are listed as every shape of one tick is (their tick and the short kept time, where the rules laid them); the event with a circle alone (the Radiant Glory\'s flash) lists no box and tells no sweep', () => {
    const b = begin();
    step(b, 'boxes');
    const at = { ...b.state.rider.pos };
    let listed = 0;
    for (let i = 0; i <= KEPT + 1; i++) {
      const got = boxes(listOf(b));
      if (got.length === 0) break;
      listed++;
      expect(got.length).toBe(SIDES.length);
      for (const it0 of got) expect(Math.hypot(it0.x - at.x, it0.y - at.y), `kept step ${i}: where the rules laid it`).toBeCloseTo(LONG / 2, 9);
      ride(b.state, LONG, 0, { x: 1, y: 0 });
      step(b);
    }
    expect(listed).toBe(KEPT + 1);
    expect(knight(listOf(b)).sweepAt).toBeUndefined();
    const g = begin();
    step(g, 'glory');
    expect(boxes(listOf(g))).toEqual([]);
    expect(knight(listOf(g)).sweepAt).toBeUndefined();
  }, TEST_MS);

  it('on the sweep\'s tick: the two boxes as the rules lay them, live, stateSince the sweep\'s tick, t 0, until the step the wing begins to close, no kept word; the rider\'s item says the tick', () => {
    for (const way of [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: -1 }]) {
      const b = begin();
      ride(b.state, 0, 0, way);
      step(b, 'sweep');
      const now = b.state.clock.tick;
      const list = listOf(b);
      const k = knight(list);
      const got = bySide(b.state, list);
      SIDES.forEach((side, i) => {
        const it0 = got[i]!;
        const rules = b.state.shapes!.find((sh) => sh.id === it0.id)!.shape;
        expect(rules.kind).toBe(WING_SHAPE);
        near(it0, wanted(b.state, { x: k.x, y: k.y }, side), `way ${way.x},${way.y} side ${side}`);
        if (rules.kind === 'box') near(it0, { x: rules.x, y: rules.y, x2: rules.x + rules.hx, y2: rules.y + rules.hy, size: rules.w, angle: Math.atan2(rules.hy, rules.hx) }, 'the rules\' own box');
        expect(it0.state).toBe(SHAPE_LIVE);
        expect(it0.stateSince).toBe(now);
        expect(it0.t).toBe(0);
        expect(it0.until).toBe(now + LIFE);
        expect(it0.endAt).toBeUndefined();
        expect(it0.keptUntil).toBeUndefined();
        expect(it0.form).toBe('base');
      });
      expect(k.sweepAt).toBe(now);
    }
  }, TEST_MS);

  it('before the first sweep the rider\'s item says none', () => {
    const b = begin();
    expect(knight(listOf(b)).sweepAt).toBeUndefined();
    step(b);
    expect(knight(listOf(b)).sweepAt).toBeUndefined();
  }, TEST_MS);

  it('lives the steps the wing is open: listed on each of them and on no step after, t the share of that life gone, rising evenly from 0; the rider\'s item keeps the tick', () => {
    const b = begin();
    step(b, 'sweep');
    const since = b.state.clock.tick;
    const ts: number[] = [];
    for (let i = 0; i <= LIFE + 1; i++) {
      const list = listOf(b);
      const got = boxes(list);
      expect(knight(list).sweepAt, `step ${i}`).toBe(since);
      if (got.length === 0) break;
      expect(got.length, `step ${i}`).toBe(SIDES.length);
      for (const it0 of got) {
        expect(it0.t, `step ${i}`).toBeCloseTo(i / LIFE, 12);
        expect(it0.stateSince, `step ${i}`).toBe(since);
        expect(it0.until, `step ${i}`).toBe(since + LIFE);
        expect(it0.endAt, `step ${i}`).toBeUndefined();
      }
      ts.push(got[0]!.t);
      step(b);
    }
    expect(ts.length).toBe(LIFE);
    expect(ts[0]).toBe(0);
    expect(ts[ts.length - 1]!).toBeLessThan(1);
    // Between two ticks it runs on with the picture's share.
    const c = begin();
    step(c, 'sweep');
    step(c);
    for (const it0 of boxes(listOf(c, 0.5))) expect(it0.t).toBeCloseTo(1.5 / LIFE, 12);
  }, TEST_MS);

  it('on each step each box is listed anew at the knight\'s shown place, across his way of that step', () => {
    const b = begin();
    ride(b.state, 0, 0, { x: 1, y: 0 });
    step(b, 'sweep');
    const ways = [{ x: 0, y: -1 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 0 }];
    for (let i = 0; i < Math.min(LIFE - 1, ways.length); i++) {
      ride(b.state, LONG, -LONG / 2, ways[i]!);
      step(b);
      for (const a of [0, 0.5]) {
        const list = listOf(b, a);
        const k = knight(list);
        const got = bySide(b.state, list);
        SIDES.forEach((side, n) => near(got[n]!, wanted(b.state, { x: k.x, y: k.y }, side), `step ${i} share ${a} side ${side}`));
      }
    }
    // Half way between two ticks he is shown between his two places, and so are they.
    const half = knight(listOf(b, 0.5));
    const whole = knight(listOf(b, 1));
    expect(Math.hypot(half.x - whole.x, half.y - whole.y)).toBeGreaterThan(0);
  }, TEST_MS);

  it('each box keeps the id the rules gave it, the slot and the form, and its side of his way', () => {
    const b = begin();
    step(b, 'sweep');
    const first = bySide(b.state, listOf(b));
    ride(b.state, LONG, 0, { x: 0, y: -1 });
    step(b);
    const next = bySide(b.state, listOf(b));
    SIDES.forEach((_, i) => {
      expect(next[i]!.id).toBe(first[i]!.id);
      expect(next[i]!.value).toBe(first[i]!.value);
      expect(next[i]!.form).toBe(first[i]!.form);
    });
    expect(first[0]!.id).not.toBe(first[1]!.id);
  }, TEST_MS);

  it('a second sweep while the first is listed begins again at 0: two boxes, the new tick in the rider\'s item', () => {
    const b = begin();
    step(b, 'sweep');
    step(b);
    step(b, 'sweep');
    const now = b.state.clock.tick;
    const list = listOf(b);
    const got = boxes(list);
    expect(got.length).toBe(SIDES.length);
    for (const it0 of got) { expect(it0.t).toBe(0); expect(it0.stateSince).toBe(now); }
    expect(knight(list).sweepAt).toBe(now);
    // The Glory's flash of the same line, fired between, moves neither.
    step(b, 'glory');
    const after = listOf(b);
    for (const it0 of boxes(after)) expect(it0.stateSince).toBe(now);
    expect(knight(after).sweepAt).toBe(now);
  }, TEST_MS);

  it('is listed on the ground under the danger marks, and outside the ground looks\' capped layer', () => {
    const b = begin();
    step(b, 'sweep');
    step(b);
    const list = listOf(b);
    const got = boxes(list);
    expect(got.length).toBe(SIDES.length);
    const marks = list.filter((it) => it.kind === 'hazard' && it.line !== true);
    expect(marks.length, 'the bed holds a mark').toBeGreaterThan(0);
    expect(list.some((it) => it.kind === 'ground'), 'the bed holds the ground').toBe(true);
    for (const it0 of got) {
      for (const m of marks) expect(list.indexOf(it0), `under mark ${m.id}`).toBeLessThan(list.indexOf(m));
      for (const g of list.filter((i) => i.kind === 'ground')) expect(list.indexOf(it0), 'over the ground').toBeGreaterThan(list.indexOf(g));
      expect(list.indexOf(it0), 'under the knight').toBeLessThan(list.indexOf(knight(list)));
      expect(it0.noCap, 'outside the cap').toBe(true);
    }
  }, TEST_MS);

  it('runs on by the scene\'s own clock where the world stands: the gate\'s ticks age it, its ticks and the rider\'s are earlier by what the world stood, and it ends behind the stand', () => {
    const b = begin();
    step(b, 'sweep');
    const since = b.state.clock.tick;
    step(b);
    let stood = 0;
    for (let i = 2; i < LIFE; i++) {
      held(b);
      stood++;
      const list = listOf(b);
      const got = boxes(list);
      expect(got.length, `held step ${stood}`).toBe(SIDES.length);
      for (const it0 of got) {
        expect(it0.t, `held step ${stood}`).toBeCloseTo(i / LIFE, 12);
        expect(it0.stateSince, `held step ${stood}`).toBe(since - stood);
        expect(it0.until, `held step ${stood}`).toBe(since - stood + LIFE);
      }
      expect(knight(list).sweepAt, `held step ${stood}`).toBe(since - stood);
    }
    held(b);
    expect(boxes(listOf(b))).toEqual([]);
    // The world goes on: nothing of it comes back, and the rider's item keeps the tick as the stand left it.
    step(b);
    expect(boxes(listOf(b))).toEqual([]);
    expect(knight(listOf(b)).sweepAt).toBe(since - stood - 1);
  }, TEST_MS);

  it('under Flashing reduced and off nothing of the row is listed: the boxes as every shape of one tick, where the rules laid them, in the ground looks\' capped layer; the rider\'s item says the tick all the same', () => {
    for (const word of [FLASHING.reduced, FLASHING.off]) {
      const b = begin(word);
      step(b, 'sweep');
      const since = b.state.clock.tick;
      const at = { ...b.state.rider.pos };
      let listed = 0;
      for (let i = 0; i <= LIFE + 1; i++) {
        const list = listOf(b);
        expect(knight(list).sweepAt, `${word} step ${i}`).toBe(since);
        const got = boxes(list);
        if (got.length > 0) {
          listed++;
          expect(i, `${word}: listed on its tick and the short kept time alone`).toBeLessThanOrEqual(KEPT);
          for (const it0 of got) {
            expect(Math.hypot(it0.x - at.x, it0.y - at.y), `${word} step ${i}: where the rules laid it`).toBeCloseTo(LONG / 2, 9);
            expect(it0.noCap, `${word} step ${i}: under the cap`).toBeUndefined();
            if (i > 0) expect(it0.endAt, `${word} step ${i}: kept`).toBe(since);
          }
          const marks = list.filter((it) => it.kind === 'hazard' && it.line !== true);
          for (const it0 of got) for (const m of marks) expect(list.indexOf(it0), `${word}: over mark ${m.id}`).toBeGreaterThan(list.indexOf(m));
        }
        ride(b.state, LONG, 0, { x: 1, y: 0 });
        step(b);
      }
      expect(listed, word).toBe(KEPT + 1);
    }
  }, TEST_MS);
});
