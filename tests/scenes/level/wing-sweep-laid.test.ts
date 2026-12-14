// THE LIGHT OF THE WING SWEEP LIES WHERE THE RULES LAID IT (row O2121 of work/OWED.md; the lead's fx174 (1)
// of Dec 13, 2026, 6:16 AM MT, and his scene242 of 6:45 AM MT):
//  (a) "with Flashing on the two boxes of the look mutation_holy are listed through their life WHERE THE
//      RULES LAID THEM ON THE SWEEPS TICK, from the knights place and way of that tick, the same on every
//      picture of that life, and no longer anew from his shown place across his way of each step"
//  (b) "TWO WORDS MORE on the sweeps boxes in both listings (Flashing on; the one-tick box of reduced and
//      off): his facing as drawn and his way on the ground, both of the sweeps tick", under the names of
//      scene242: "sweepFacing (1 or -1, his facing as drawn) and sweepAngle (his way on the ground, in
//      radians as angle is) ... absent on every other look and every other kind ... a reader asks whether
//      the word is there, never whether it is nought".
// It turns the older row's "listed anew ... at the knights shown place, across his way of that step"
// (tests/scenes/level/wing-sweep.test.ts, which keeps every other word of the light).
// No number of the game is typed: the boxes are laid by the line's own row of the data and the knight's
// radius, the life is read from the rider's rig by name, the short kept time from the scene's own name.
// The rule reads no view: the bed is laid at no view BY NAME (ZOOM_NONE).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { ZOOM_NONE, shapeBox, ticksOf, wayForward } from '../../../src/sim/contract/index';
import type { SimEvent, State, WeaponShape } from '../../../src/sim/contract/index';
import { aimAngle } from '../../../src/scenes/level/aim';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLASHING, SHAPE_KEPT_S, WING_LOOK, WING_SHAPE, wingOpenSteps } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';

import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;
const NONE: SimEvent[] = [];
type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
/** One: a count of the test, no number of the game. */
const ONE = [WING_LOOK].length;

const LIFE = wingOpenSteps();
const KEPT = ticksOf(SHAPE_KEPT_S);
/** The line's own row of the data (src/sim/weapons/mutation.ts, holy: period, reach, width, ...) and the knight's body. */
const [, REACH, WIDTH] = settingNumbers('mutation_holy_wings_of_light') as [number, number, number];
const LONG = settingNumber('rider_body_radius_L') + REACH;
const SIDES = [1, -1] as const;
/** The shares of a step a picture is asked at: half way from his last place to his new one, and at the new one. */
const SHARES = [0.5, 1];
/** His ways on the ground: to the right, up the screen, to the left. */
const RIGHT = { x: 1, y: 0 };
const UP = { x: 0, y: -1 };
const LEFT = { x: -1, y: 0 };

/** The two words as an item says them. Read through this shape, since the test is laid first on a tree whose item has no such words. */
interface Swept { sweepFacing?: 1 | -1 | undefined; sweepAngle?: number | undefined }
const said = (it: DrawItem): Swept => it as unknown as Swept;
const label = (it: DrawItem): string => `${it.kind} ${it.look} ${it.id}`;
/** The items of a picture that say either word, by their labels in order. */
const saying = (list: DrawItem[]): string[] => list.filter((it) => said(it).sweepFacing !== undefined || said(it).sweepAngle !== undefined).map(label).sort();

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
/** One more tick of the rules; `sweep`: the line's two boxes on it, for that one tick, and its event; `glory`: the event alone, with a circle (the Radiant Glory's flash); `boxes`: the two boxes and no event. */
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
const listOf = (bed: Bed, a = 0): DrawItem[] => copy(bed.model.list(bed.state, a));
const knight = (list: DrawItem[]): DrawItem => list.filter((it) => it.kind === 'rider').pop()!;
/** The boxes of the look in a picture, in the order the rules gave them their ids: the side of SIDES' first first. */
const boxes = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'shape' && it.look === WING_LOOK && it.shape === WING_SHAPE).sort((p, q) => p.id - q.id);
/** The knight ridden on by a length of the state's own, and his way turned. */
function ride(state: State, dx: number, dy: number, way: { x: number; y: number }): void {
  const r = state.rider;
  r.prev = { ...r.pos };
  r.pos = { x: r.pos.x + dx, y: r.pos.y + dy };
  r.dir = { ...way };
  if (way.x !== 0) r.facing = way.x > 0 ? 1 : -1;
}
/** The words of a box as an item says them: its middle, the middle of its far short side, its half width, the way of its long side as a direction (a half turn is told two ways). */
type Laid = [number, number, number, number, number, number, number];
const laid = (it: { x: number; y: number; x2: number; y2: number; size: number; angle: number }): Laid => [it.x, it.y, it.x2, it.y2, it.size, Math.cos(it.angle), Math.sin(it.angle)];
/** What the box of that side is as the rules lay it at the knight's place `at`, across the state's way. */
function ruled(state: State, at: { x: number; y: number }, side: 1 | -1): Laid {
  const way = wayForward(state);
  const hx = (-way.y * side * LONG) / 2;
  const hy = (way.x * side * LONG) / 2;
  return laid({ x: at.x + hx, y: at.y + hy, x2: at.x + 2 * hx, y2: at.y + 2 * hy, size: WIDTH / 2, angle: Math.atan2(hy, hx) });
}
/** How far an item's box lies from a wanted one: the greatest of the differences of their words. */
const off = (it: DrawItem, want: Laid): number => Math.max(...laid(it).map((v, i) => Math.abs(v - want[i]!)));
/** The two boxes of the look in a picture, the side of SIDES' first first. */
function two(list: DrawItem[], where: string): [DrawItem, DrawItem] {
  const got = boxes(list);
  expect(got.length, `${where}: the two boxes are listed`).toBe(SIDES.length);
  return got as [DrawItem, DrawItem];
}

describe('the light of the wing sweep lies where the rules laid it on the sweep\'s tick, and says his facing and his way of that tick', () => {
  it('T1 on the sweep\'s tick each box lies as the rules lay it, and says his facing as drawn and his way on the ground', () => {
    for (const way of [RIGHT, UP, LEFT]) {
      const b = begin();
      ride(b.state, 0, 0, way);
      step(b, 'sweep');
      const list = listOf(b);
      const got = two(list, `way ${way.x},${way.y}`);
      SIDES.forEach((side, n) => {
        expect(off(got[n]!, ruled(b.state, b.state.rider.pos, side)), `way ${way.x},${way.y} side ${side}: laid`).toBeCloseTo(0, 9);
        expect(said(got[n]!).sweepFacing, `way ${way.x},${way.y} side ${side}: facing`).toBe(knight(list).facing);
        expect(said(got[n]!).sweepAngle, `way ${way.x},${way.y} side ${side}: way`).toBe(aimAngle(b.state));
      });
    }
  }, TEST_MS);

  it('T2 through its life each box lies where the rules laid it, the same on every picture, while he rides and turns', () => {
    const b = begin();
    ride(b.state, 0, 0, RIGHT);
    step(b, 'sweep');
    const at = { ...b.state.rider.pos };
    const want = SIDES.map((side) => ruled(b.state, at, side));
    const ways = [UP, LEFT, RIGHT];
    for (let i = 1; i < LIFE; i++) {
      ride(b.state, LONG, -LONG / 2, ways[i % ways.length]!);
      step(b);
      for (const a of SHARES) {
        const list = listOf(b, a);
        const k = knight(list);
        expect(Math.hypot(k.x - at.x, k.y - at.y), `step ${i} share ${a}: he is shown away from the sweep's place`).toBeGreaterThan(0);
        const got = two(list, `step ${i} share ${a}`);
        SIDES.forEach((side, n) => expect(off(got[n]!, want[n]!), `step ${i} share ${a} side ${side}: laid`).toBeCloseTo(0, 9));
      }
    }
  }, TEST_MS);

  it('T3 the two words stay those of the sweep\'s tick after he turns about and rides on', () => {
    const b = begin();
    ride(b.state, 0, 0, RIGHT);
    step(b, 'sweep');
    const facing = knight(listOf(b)).facing;
    const angle = aimAngle(b.state);
    ride(b.state, -LONG, 0, LEFT);
    step(b);
    const list = listOf(b);
    expect(knight(list).facing, 'he is drawn turned about').toBe(-facing);
    expect(aimAngle(b.state), 'his way has turned').not.toBe(angle);
    for (const it0 of two(list, 'after the turn')) {
      expect(said(it0).sweepFacing, `box ${it0.id}: facing`).toBe(facing);
      expect(said(it0).sweepAngle, `box ${it0.id}: way`).toBe(angle);
    }
  }, TEST_MS);

  it('T4 a second sweep lies where the rules lay it then and says its own two words', () => {
    const b = begin();
    ride(b.state, 0, 0, RIGHT);
    step(b, 'sweep');
    ride(b.state, -LONG, LONG, LEFT);
    step(b, 'sweep');
    const list = listOf(b);
    const got = two(list, 'the second sweep');
    SIDES.forEach((side, n) => {
      expect(off(got[n]!, ruled(b.state, b.state.rider.pos, side)), `side ${side}: laid`).toBeCloseTo(0, 9);
      expect(said(got[n]!).sweepFacing, `side ${side}: facing`).toBe(knight(list).facing);
      expect(said(got[n]!).sweepAngle, `side ${side}: way`).toBe(aimAngle(b.state));
    });
  }, TEST_MS);

  it('T5 under Flashing reduced and off the one-tick box says the two words on its tick and through the short kept time', () => {
    for (const word of [FLASHING.reduced, FLASHING.off]) {
      const b = begin(word);
      ride(b.state, 0, 0, RIGHT);
      step(b, 'sweep');
      const facing = knight(listOf(b)).facing;
      const angle = aimAngle(b.state);
      for (let i = 0; i <= KEPT; i++) {
        for (const it0 of two(listOf(b), `${word} step ${i}`)) {
          expect(said(it0).sweepFacing, `${word} step ${i} box ${it0.id}: facing`).toBe(facing);
          expect(said(it0).sweepAngle, `${word} step ${i} box ${it0.id}: way`).toBe(angle);
        }
        ride(b.state, -LONG, 0, LEFT);
        step(b);
      }
    }
  }, TEST_MS);

  it('T6 no other item says them: a box of the look with no sweep, the Glory\'s circle, every item beside the sweep\'s boxes, and none after its life', () => {
    for (const word of [FLASHING.on, FLASHING.reduced, FLASHING.off]) {
      const b = begin(word);
      step(b, 'boxes');
      const bare = listOf(b);
      two(bare, `${word}: boxes with no sweep`);
      expect(saying(bare), `${word}: boxes with no sweep`).toEqual([]);
      step(b, 'glory');
      expect(saying(listOf(b)), `${word}: the Glory's flash`).toEqual([]);
      step(b, 'sweep');
      const list = listOf(b);
      expect(saying(list), `${word}: a sweep`).toEqual(boxes(list).slice(-SIDES.length).map(label).sort());
      for (let i = 0; i < LIFE; i++) step(b);
      expect(saying(listOf(b)), `${word}: after the sweep's life`).toEqual([]);
    }
  }, TEST_MS);

  it('T7 the contract holds the two field lines beside sweepAt, their sentences in the one paragraph of the light, and the turned clause', () => {
    const lines = fs.readFileSync(path.resolve(__dirname, '../../../src/contracts/world.ts'), 'utf8').split('\n');
    const fields = ['  readonly sweepFacing?: 1 | -1 | undefined;', '  readonly sweepAngle?: number | undefined;'];
    const at = lines.indexOf('  readonly sweepAt?: number | undefined;');
    expect(lines.slice(at + ONE, at + ONE + fields.length)).toEqual(fields);
    expect(lines.filter((l) => fields.includes(l))).toEqual(fields);
    const open = lines.findIndex((l) => l.includes('THE LIGHT OF THE WING SWEEP'));
    const close = lines.findIndex((l, i) => i > open && l.includes('WHILE THE WORLD STANDS'));
    const light = lines.slice(open, close).map((l) => l.replace(/^\s*\*\s?/, '')).join(' ').replace(/`/g, '');
    for (const bound of [
      'each listed where the rules laid it on the sweep\'s tick, from the knight\'s place and way of that tick, the same on every picture of that life',
      'sweepFacing, his facing as drawn, 1 or -1',
      'sweepAngle, his way on the ground, in radians as angle is',
      'both of the sweep\'s tick',
      'Absent on every other look and every other kind',
      'a reader asks whether the word is there, never whether it is nought',
      'To undo: the two field lines and these sentences.',
    ]) expect(light, bound).toContain(bound);
    expect(light).not.toContain('each listed anew on each picture as the rules would lay it there');
  }, TEST_MS);
});
