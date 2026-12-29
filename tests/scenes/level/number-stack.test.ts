// THE NUMBERS' STACK (the lead's ruling of Dec 5, 2026, 2:55 PM MT, on the second eye's four crops of damage
// numbers laid over one another in a crowd): "(a) a number born where its laid box would meet the box of a
// number not yet half faded is laid above that number, clear of its box by 2 px; (b) at most two such steps,
// so a stack of three; where the third place is taken as well, the OLDEST of that stack lets go at once and
// the new one takes the lowest free place; (c) no number moves after it is born (no sliding) and none is
// summed with another; (d) where a big hit and a plain hit contest a place, the plain one is the one let go;
// (e) a number never climbs into the HUDs top strip: there it is laid beside, not above."
// What is laid for a number is read here from the parts that are LAID, by the painter registered or by the
// stand-in, never from a painter's sums. No number of the game is typed: the window is config/showcase.json's,
// the strip is the app's own (src/ui/hud-top.ts), the sizes of a figure are the data's
// (src/app/field-numbers.ts), the ruling's three numbers are kinds.ts's named ones.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { capRowOf } from '../../../src/sim/contract/index';
import { fieldNumbersPt } from '../../../src/app/field-numbers';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { DAMAGE_NUMBERS, FLAG, MOUNT_HALF_LENGTH_L, NUMBER_CLEAR_PX, NUMBER_HALF_FADED, NUMBER_STEPS_MOST } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { hudTopShareOf } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { ANY, unregister } from '../../../src/world/index';
import { installField } from '../../../src/world/marks/index';
import type { PackJson } from '../../../src/world/sheets/pack';
import { drop, hold } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder, windowPx } from './run';

/**
 * The windows the cases ride: the three of Phase 1 and the sideways phone (row O2146 of the keeper's list: "the
 * game's own floating number reads as 1212 on the sideways phone's darkest cut"; the lead's word of Dec 12, 2026,
 * 6:45 PM MT: "a measure first (a test that two numbers born close on the sideways phone do not lie on one
 * another: a count, no look)"). By its name in config/showcase.json.
 */
const SIDEWAYS = 'phoneSideways';
const WINDOWS: readonly string[] = [...PHASE_1_WINDOWS, SIDEWAYS];
/** Two bodies one widest number's laid width apart: their numbers stand side by side at their own places. */
const APART_BESIDE = 1;

/** A test's own limit: a demo state and its lists laid by hand, nothing rides the loop. */
const TEST_MS = 60_000;
/** A share as the per cent the Text size is asked in (a unit, no number of the game). */
const PER_CENT = 100;
/** How near two lengths in L are one (a rounding of the sums, no number of the game). */
const NEAR = 1e-6;
/** The stand-in's shapes that are one wide and one tall about their middle (shapes.ts); every other is of radius 1. */
const HALF_SHAPES = /^(box|d[0-9])$/;
/**
 * The test's own framing of the crowd (no number of the game): where the bodies stand under the strip's edge
 * (FAR: in the view's middle from top to bottom, where in the three windows of Phase 1 a whole stack has
 * room under the strip through its whole rise; else a count of their radii under the edge), and how far apart two neighbours
 * stand from left to right, in the width of the widest number's laid box (so that the numbers of a whole row,
 * a plain hit's among big hits' too, meet at their own places).
 */
const FAR = null;
const APART_OF_BOX = 1 / 8;
/**
 * LOW: three quarters down the view, for a window whose middle has no room for a whole stack under the strip
 * (the sideways phone, MEASURED by the case "in the sideways phone's middle" below): there the cases that
 * need a whole stack ride. The test's own framing, no number of the game.
 */
const LOW = 'low';
const LOW_SHARE = 1 / 4;
type Under = number | null | typeof LOW;
/** Where a whole stack has room in a window: its middle, or LOW in the sideways phone. */
const roomy = (key: string): Under => (key === SIDEWAYS ? LOW : FAR);

interface Box { x0: number; y0: number; x1: number; y1: number }

/** The box about everything laid for an item, in L on the ground (y runs down), and the strongest it is laid with. */
function laid(item: DrawItem, point: number, pts: { big: number; plain: number }): Box & { alpha: number } {
  const rec = recorder();
  layItem(item, { ...rec.sink, pointL: point, numbersPt: pts });
  expect(rec.parts.length + rec.pictures.length).toBeGreaterThan(0);
  const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity, alpha: 0 };
  const take = (x0: number, y0: number, x1: number, y1: number, alpha: number): void => {
    b.x0 = Math.min(b.x0, x0); b.y0 = Math.min(b.y0, y0); b.x1 = Math.max(b.x1, x1); b.y1 = Math.max(b.y1, y1);
    b.alpha = Math.max(b.alpha, alpha);
  };
  for (const p of rec.pictures) {
    const ax = p.ax ?? 0.5;
    const ay = p.ay ?? 0.5;
    const x0 = p.x - Math.abs(p.sx) * (p.sx < 0 ? 1 - ax : ax);
    const y0 = p.y - Math.abs(p.sy) * (p.sy < 0 ? 1 - ay : ay);
    take(x0, y0, x0 + Math.abs(p.sx), y0 + Math.abs(p.sy), p.alpha);
  }
  for (const p of rec.parts) {
    const k = HALF_SHAPES.test(p.shape) ? 0.5 : 1;
    take(p.x - Math.abs(p.sx) * k, p.y - Math.abs(p.sy) * k, p.x + Math.abs(p.sx) * k, p.y + Math.abs(p.sy) * k, p.alpha);
  }
  return b;
}

const meet = (a: Box, b: Box): boolean => a.x0 < b.x1 - NEAR && b.x0 < a.x1 - NEAR && a.y0 < b.y1 - NEAR && b.y0 < a.y1 - NEAR;

/** A number as a picture lists it: its item, its laid box, the body it stands over (by the hit's order). */
interface Seen { item: DrawItem; box: Box & { alpha: number }; body: Enemy; big: boolean }

/** A crowd of plain bodies in a row, a model that numbers every hit, and the reading of a picture. */
interface Bed {
  state: State;
  model: SceneModel;
  bodies: Enemy[];
  /** The strip's lower edge, the view's two sides, the room of the ruling between two numbers, the width of the widest number, in L. */
  wide: number;
  edge: number;
  left: number;
  right: number;
  clear: number;
  /** The tick goes on by one; the bodies of `hits` are hit in it, a big hit (a crit) where `big` says so. */
  step(hits?: readonly number[], big?: readonly boolean[]): void;
  /** The numbers of the picture after the last step, by the body's place in the row. */
  seen(): Map<number, Seen>;
}

/**
 * `count` plain bodies in a row whose middle is the view's (or `at`, a share of the view's width from its
 * middle), `under` of their radius under the strip's edge (null: in the view's middle from top to bottom), `apart` of a number's laid width from one another.
 */
function bed(key: string, count: number, under: Under, apart = APART_OF_BOX, at = 0, stacked = true): Bed {
  const win = referenceWindow(key, windowPx(key));
  const pts = fieldNumbersPt(layoutWindow(win));
  const state = demoScene(aspectOf(key)).state;
  const v = state.view;
  v.base.hudTop = v.base.h * hudTopShareOf(win, textScales()[0]! * PER_CENT);
  const edge = v.y - v.h / 2 + v.base.hudTop * v.zoom;
  const widthPt = win.width / win.deviceScale;
  const heightPt = win.height / win.deviceScale;
  // One point of the screen in L, as the view sums it at a picture (view.ts, lay: the larger scale holds).
  const point = 1 / Math.max(widthPt / v.w, heightPt / v.h);
  const first = state.enemies.find((e) => !e.gone && e.form === 'regular')!;
  const model = new SceneModel();
  model.setScreen(widthPt, heightPt, pts, win.deviceScale);
  model.setDamageNumbers(DAMAGE_NUMBERS.all);
  model.numbersUnstacked = !stacked;
  const weapon = state.meta.start.loadout.starter;
  // The width of a number's laid box, by a number of its own on a body alone (thrown away after).
  const probe = bed0(state, first, 1);
  state.enemies = probe;
  // A hit's amount: the body's own health a hundredfold and its place in the row, so that every number of a
  // row has as many digits as the next and names its body.
  const amountOf = (e: Enemy, i: number): number => Math.round(e.maxHp) * PER_CENT + i;
  const hit = (i: number, big: boolean): SimEvent => {
    const e = state.enemies[i]!;
    return { type: 'enemyHit', tick: state.clock.tick, id: e.id, weapon, amount: amountOf(e, i), crit: big, pos: { ...e.pos } };
  };
  const width = (big: boolean): number => {
    const m = new SceneModel();
    m.setScreen(widthPt, heightPt, pts, win.deviceScale);
    m.setDamageNumbers(DAMAGE_NUMBERS.all);
    m.tick(state, [hit(0, big)]);
    const n = copy(m.list(state, 0)).find((o) => o.kind === 'number')!;
    const b = laid(n, point, pts);
    return b.x1 - b.x0;
  };
  probe[0]!.pos = { x: v.x, y: v.y };
  probe[0]!.prev = { ...probe[0]!.pos };
  const wide = Math.max(width(true), width(false));
  const bodies = bed0(state, first, count);
  bodies.forEach((e, i) => {
    e.pos = { x: v.x + v.w * at + (i - (count - 1) / 2) * wide * apart, y: under === null ? v.y : under === LOW ? v.y + v.h * LOW_SHARE : edge + first.radius * under };
    e.prev = { ...e.pos };
  });
  state.enemies = bodies;
  state.hazards = [];
  let begun = false;
  return {
    state, model, bodies, wide, edge, left: v.x - v.w / 2, right: v.x + v.w / 2, clear: (NUMBER_CLEAR_PX / win.deviceScale) * point,
    step(hits = [], big = []): void {
      if (begun) state.clock.tick++;
      begun = true;
      model.tick(state, hits.map((i, k) => hit(i, big[k] ?? true)));
    },
    seen(): Map<number, Seen> {
      const out = new Map<number, Seen>();
      for (const item of copy(model.list(state, 0))) {
        if (item.kind !== 'number') continue;
        const i = bodies.findIndex((e, k) => Math.round(amountOf(e, k)) === item.value);
        expect(i, `a number of the value ${item.value} is the one hit of one body: none is summed with another`).toBeGreaterThanOrEqual(0);
        expect(out.has(i), `one number over the body ${i}`).toBe(false);
        out.set(i, { item, box: laid(item, point, pts), body: bodies[i]!, big: (item.flags & FLAG.big) !== 0 });
      }
      return out;
    },
  };
}

/** `count` copies of a body, each with an id of its own over every id of the state. */
function bed0(state: State, first: Enemy, count: number): Enemy[] {
  const over = state.enemies.reduce((m, e) => Math.max(m, e.id), 0);
  return Array.from({ length: count }, (_, i) => ({ ...structuredClone(first), id: over + 1 + i }));
}

/**
 * (d): the stack's three from the oldest, then the new one (true: a big hit); and the body whose number is
 * let go. The test's own table, no number of the game.
 */
const CONTESTS: readonly (readonly [readonly boolean[], number])[] = [
  [[true, false, true, true], 1],
  [[true, true, true, false], 3],
  [[true, false, false, false], 1],
  [[false, true, false, true], 0],
  [[false, false, false, false], 0],
  [[true, true, true, true], 0],
];
/** How many times over a whole group is born after the first, in the cases of the row beside. The test's own framing. */
const ROUNDS = 2;

/** No two numbers of a picture meet. */
function noneMeet(seen: Map<number, Seen>, at: string): void {
  const all = [...seen.entries()];
  for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
    expect(meet(all[a]![1].box, all[b]![1].box), `${at}: the numbers over the bodies ${all[a]![0]} and ${all[b]![0]} meet`).toBe(false);
  }
}

/** The cases, the same whoever lays the number. */
function cases(): void {
  it('keeps a heavy desktop sweep clear of the melee fighters flanking the mount', () => {
    const b = bed('wide', 8, FAR);
    b.state.meta.capRow = capRowOf('computer');
    const rider = b.state.rider.pos;
    b.bodies.forEach((body, i) => {
      body.pos = { x: rider.x + (i - 3.5) * b.wide, y: rider.y + MOUNT_HALF_LENGTH_L };
      body.prev = { ...body.pos };
    });
    b.step(b.bodies.map((_, i) => i));
    const numbers = b.seen();
    expect(numbers.size).toBe(b.bodies.length);
    noneMeet(numbers, 'desktop sweep');
    for (const { body, box } of numbers.values()) {
      if (body.pos.x < rider.x) expect(box.x1).toBeLessThan(rider.x - 2 * MOUNT_HALF_LENGTH_L);
      else expect(box.x0).toBeGreaterThan(rider.x + 2 * MOUNT_HALF_LENGTH_L);
    }
  });

  it('keeps a phone sweep readable on both sides of the mounted knight', () => {
    const b = bed('phoneUpright', 4, FAR);
    b.state.meta.capRow = capRowOf('phone');
    const rider = b.state.rider.pos;
    b.bodies.forEach((body, i) => {
      body.pos = { x: rider.x + (i - 1.5) * b.wide / 8, y: rider.y + MOUNT_HALF_LENGTH_L };
      body.prev = { ...body.pos };
    });
    b.step([0, 1, 2, 3]);
    const numbers = b.seen();
    expect(numbers.size).toBe(4);
    noneMeet(numbers, 'phone sweep');
    for (const { body, box } of numbers.values()) {
      if (body.pos.x < rider.x) expect(box.x1).toBeLessThan(rider.x - MOUNT_HALF_LENGTH_L);
      else expect(box.x0).toBeGreaterThan(rider.x + MOUNT_HALF_LENGTH_L);
    }
  });

  it('RED CONTROL: unstacked (the picture before the ruling), two numbers born a tick apart over two near bodies MEET', () => {
    for (const key of WINDOWS) {
      const b = bed(key, 2, FAR, APART_OF_BOX, 0, false);
      b.step([0]);
      b.step([1]);
      const s = b.seen();
      expect(s.size, key).toBe(2);
      expect(meet(s.get(0)!.box, s.get(1)!.box), key).toBe(true);
      expect(b.model.numbersLetGo, key).toBe(0);
    }
  }, TEST_MS);

  it('(a) a number born where its laid box would meet a number\'s is laid ABOVE that number, clear of its box by the ruling\'s pixels, over its own body from left to right; (c) and neither moves after', () => {
    for (const key of WINDOWS) {
      const b = bed(key, 2, FAR);
      b.step([0]);
      const alone = b.seen().get(0)!;
      // The first stands at its own place: over its body, at the body's own height.
      expect([alone.item.x, alone.item.y], key).toEqual([alone.body.pos.x, alone.body.pos.y]);
      b.step([1]);
      let s = b.seen();
      expect(s.size, key).toBe(2);
      const lifted = s.get(1)!.body.pos.y - s.get(1)!.item.y;
      expect(lifted, key).toBeGreaterThan(0);
      let pictures = 0;
      while (s.size === 2) {
        const [first, second] = [s.get(0)!, s.get(1)!];
        const at = `${key}, picture ${pictures}`;
        expect(meet(first.box, second.box), at).toBe(false);
        // Clear of the first's box by the ruling's pixels: its foot that far over the first's top.
        expect(Math.abs(first.box.y0 - second.box.y1 - b.clear), at).toBeLessThan(NEAR);
        // Not sideways, and no sliding: each at the one place it was born at.
        expect(Math.abs(second.item.x - second.body.pos.x), at).toBeLessThan(NEAR);
        expect(Math.abs(second.body.pos.y - second.item.y - lifted), at).toBeLessThan(NEAR);
        expect([first.item.x, first.item.y], at).toEqual([first.body.pos.x, first.body.pos.y]);
        pictures++;
        b.step();
        s = b.seen();
      }
      expect(pictures, key).toBeGreaterThan(1);
      expect(b.model.numbersLetGo, key).toBe(0);
    }
  }, TEST_MS);

  it('A STACK MOVES AS ONE: a number laid above another stands by that one, not by its own body: where the two bodies part (a blow throws one, the other walks), the two numbers keep the ruling\'s room and never meet', () => {
    for (const key of WINDOWS) {
      const b = bed(key, 2, FAR);
      b.step([0]);
      b.step([1]);
      let s = b.seen();
      const [walker, thrown] = [b.bodies[0]!, b.bodies[1]!];
      const aside = s.get(1)!.item.x - s.get(0)!.item.x;
      // The test's own motion (no number of the game): a share of the body's radius a tick, the first body
      // to the right, the second straight down, onto where the first's number stands.
      const PACE = 1 / 5;
      let pictures = 0;
      while (s.size === 2) {
        const [first, second] = [s.get(0)!, s.get(1)!];
        const at = `${key}, picture ${pictures}`;
        expect(meet(first.box, second.box), at).toBe(false);
        expect(Math.abs(first.box.y0 - second.box.y1 - b.clear), at).toBeLessThan(NEAR);
        // The lower one over its own body still (O1633; a picture at the tick's start shows the body's place
        // of the tick before); the upper one beside it as it was born.
        expect([first.item.x, first.item.y], at).toEqual([walker.prev.x, walker.prev.y]);
        expect(Math.abs(second.item.x - first.item.x - aside), at).toBeLessThan(NEAR);
        pictures++;
        walker.prev = { ...walker.pos };
        walker.pos.x += walker.radius * PACE;
        thrown.prev = { ...thrown.pos };
        thrown.pos.y += thrown.radius * PACE;
        b.step();
        s = b.seen();
      }
      expect(pictures, key).toBeGreaterThan(1);
    }
  }, TEST_MS);

  it('O2146, A COUNT: of every two numbers born a tick apart over a row of near bodies, in the view\'s middle and under the strip, NONE lies on another at any picture of their lives', () => {
    for (const key of WINDOWS) for (const under of [FAR, 1]) for (const apart of [APART_OF_BOX, APART_BESIDE]) {
      const count = NUMBER_STEPS_MOST + 1;
      const b = bed(key, count, under, apart);
      for (let i = 0; i < count; i++) b.step([i]);
      let pictures = 0;
      let lying = 0;
      for (let s = b.seen(); s.size > 0; b.step(), s = b.seen()) {
        const all = [...s.values()];
        for (let i = 0; i < all.length; i++) for (let k = i + 1; k < all.length; k++) if (meet(all[i]!.box, all[k]!.box)) lying++;
        pictures++;
      }
      expect(pictures, `${key}, under ${under}, apart ${apart}`).toBeGreaterThan(1);
      expect(lying, `${key}, under ${under}, apart ${apart}: pairs of numbers that lie on one another, over ${pictures} pictures`).toBe(0);
    }
  }, TEST_MS);

  it('O2146, A MEASURE and no ruling: two numbers born a tick apart over two bodies one number\'s width apart stand SIDE BY SIDE at their own places, neither lifted, with LESS room between them than the ruling gives a stack', () => {
    for (const key of WINDOWS) {
      const b = bed(key, 2, FAR, APART_BESIDE);
      b.step([0]);
      b.step([1]);
      const s = b.seen();
      expect(s.size, key).toBe(2);
      const [first, second] = [s.get(0)!, s.get(1)!];
      expect(meet(first.box, second.box), key).toBe(false);
      // Each at its own place: the stack's rule lifts neither, since their boxes do not meet.
      expect([second.item.x, second.item.y], key).toEqual([second.body.pos.x, second.body.pos.y]);
      // THE MEASURE: the room from the one's right side to the other's left. To turn when the lead rules on it.
      const room = second.box.x0 - first.box.x1;
      expect(room, key).toBeGreaterThan(-NEAR);
      expect(room, key).toBeLessThan(b.clear);
    }
  }, TEST_MS);

  it('O2146, THE CAP OF THE ROW BESIDE (the lead, Dec 12, 2026, 8:04 PM MT): in the sideways phone\'s middle a stack has no room under the strip for its steps and numbers are laid BESIDE; steps up and steps beside are counted together, so a group is the ruling\'s stack of three at most; one more: the OLDEST lets go at once and the new one takes its own place; and so for every one more', () => {
    // The lead's word, scene225: "in the sideways phone the row beside follows the rule of the stack: at most
    // NUMBER_STEPS_MOST steps ..., and the oldest is let go when one more is born, as in the other three
    // windows. If steps up and steps beside can mix in one group, the count is of the group." And: "The
    // count of 0 pairs lying on one another stays the bar."
    const group = NUMBER_STEPS_MOST + 1;
    const count = group * ROUNDS + 1;
    const b = bed(SIDEWAYS, count, FAR);
    let up = 0;
    let beside = 0;
    for (let i = 0; i < group; i++) {
      b.step([i]);
      const s = b.seen();
      expect(s.size, `${i + 1} numbers`).toBe(i + 1);
      noneMeet(s, `${SIDEWAYS}, ${i + 1} numbers`);
      if (i === 0) continue;
      const [before, n] = [s.get(i - 1)!, s.get(i)!];
      if (Math.abs(before.box.y0 - n.box.y1 - b.clear) < NEAR && Math.abs(n.item.x - n.body.pos.x) < NEAR) up++;
      if (Math.abs(n.box.y0 - before.box.y0) < NEAR && Math.abs(n.box.x0 - before.box.x1 - b.clear) < NEAR) beside++;
    }
    // Under the cap none is let go; every number after the first is a step up or a step beside, and the
    // middle of this window is where a step beside is taken (no room for the ruling's steps up).
    expect(b.model.numbersLetGo, 'under the cap').toBe(0);
    expect(up + beside, 'each a step up or a step beside').toBe(group - 1);
    expect(beside, 'a step beside is taken').toBeGreaterThan(0);
    // One more, and one more: the group never holds more than the ruling's stack, the oldest is the one
    // let go, one for each number born, and none lies on another.
    for (let i = group; i < count; i++) {
      b.step([i]);
      const s = b.seen();
      const at = `${SIDEWAYS}, the number ${i} born`;
      expect([...s.keys()].sort((x, y) => x - y), `${at}: the oldest is gone at once, the youngest stand`).toEqual(Array.from({ length: group }, (_, k) => i - group + 1 + k));
      expect(b.model.numbersLetGo, at).toBe(i - group + 1);
      noneMeet(s, at);
      for (const [k, n] of s) expect(n.box.y0, `${at}: the number ${k} under the strip's edge`).toBeGreaterThanOrEqual(b.edge - NEAR);
      // The first one more takes the lowest free place: its own, where the oldest stood.
      if (i === group) expect([s.get(i)!.item.x, s.get(i)!.item.y], at).toEqual([s.get(i)!.body.pos.x, s.get(i)!.body.pos.y]);
    }
  }, TEST_MS);

  it('O2146, THE CAP OF THE ROW BESIDE, (d): in the sideways phone\'s middle, where a big hit and a plain hit contest a place at the cap, a PLAIN one is let go, as in a stack', () => {
    for (const [bigs, gone] of CONTESTS) {
      const at = `${SIDEWAYS}, the middle, ${bigs.map((x) => (x ? 'big' : 'plain')).join(', ')}`;
      const b = bed(SIDEWAYS, bigs.length, FAR);
      bigs.forEach((big, i) => b.step([i], [big]));
      const s = b.seen();
      expect([...s.keys()].sort((x, y) => x - y), at).toEqual(bigs.map((_, i) => i).filter((i) => i !== gone));
      for (const [i, n] of s) expect(n.big, `${at}: the number ${i}`).toBe(bigs[i]);
      expect(b.model.numbersLetGo, at).toBe(1);
      noneMeet(s, at);
    }
  }, TEST_MS);

  it('O2146, THE CAP OF THE ROW BESIDE, under the strip in every window: numbers born one a tick over near bodies right under the strip stand in a ROW, the ruling\'s three at most; one more: the OLDEST lets go at once; none lies on another, none over the strip\'s edge', () => {
    const group = NUMBER_STEPS_MOST + 1;
    for (const key of WINDOWS) {
      // The bodies stand as in (e): a number at its own place stays under the edge for its whole rise, by
      // half its height, and one a step higher would not.
      const probe = bed(key, 1, FAR);
      probe.step([0]);
      const birth = probe.seen().get(0)!;
      const over = birth.body.pos.y - birth.box.y0;
      const tall = birth.box.y1 - birth.box.y0;
      let top = birth.box.y0;
      for (let n = probe.seen().get(0); n; n = probe.seen().get(0)) { top = Math.min(top, n.box.y0); probe.step(); }
      const under = (over + (birth.box.y0 - top) + tall / 2) / birth.body.radius;
      const count = group * ROUNDS + 1;
      const b = bed(key, count, under);
      for (let i = 0; i < count; i++) {
        b.step([i]);
        const s = b.seen();
        const at = `${key}, under the strip, the number ${i} born`;
        const first = Math.max(0, i - group + 1);
        expect([...s.keys()].sort((x, y) => x - y), `${at}: the youngest ${group} at most stand`).toEqual(Array.from({ length: i - first + 1 }, (_, k) => first + k));
        expect(b.model.numbersLetGo, at).toBe(first);
        noneMeet(s, at);
        for (const [k, n] of s) {
          expect(n.box.y0, `${at}: the number ${k} under the strip's edge`).toBeGreaterThanOrEqual(b.edge - NEAR);
          // In a row: no number is lifted over its own body's height.
          expect(Math.abs(n.item.y - n.body.pos.y), `${at}: the number ${k} at its own height`).toBeLessThan(NEAR);
        }
      }
    }
  }, TEST_MS);

  it('(a) a number that is half faded is met by nothing: one born a tick before that is laid above it, one born then at its own place', () => {
    for (const key of WINDOWS) {
      // The tick at which the first number is laid at half its strength at birth or under, read from what is laid.
      const probe = bed(key, 1, roomy(key));
      probe.step([0]);
      const born = probe.seen().get(0)!.box.alpha;
      expect(born, key).toBeGreaterThan(0);
      let half = 0;
      for (;;) {
        const n = probe.seen().get(0);
        expect(n, `${key}: the number is half faded before it is gone`).toBeDefined();
        if (n!.box.alpha <= born * NUMBER_HALF_FADED) break;
        half++;
        probe.step();
      }
      expect(half, key).toBeGreaterThan(1);
      // How far the first has risen by then, read from what is laid: the second body stands that much higher,
      // so that its number is born onto the first's wherever the first has risen to.
      const risen = (ticks: number): number => {
        const p = bed(key, 1, roomy(key));
        p.step([0]);
        const y0 = p.seen().get(0)!.box.y0;
        for (let k = 0; k < ticks; k++) p.step();
        return y0 - p.seen().get(0)!.box.y0;
      };
      for (const [wait, stacked] of [[half - 1, true], [half, false]] as const) {
        const b = bed(key, 2, roomy(key));
        const up = risen(wait);
        b.bodies[1]!.pos.y -= up;
        b.bodies[1]!.prev.y -= up;
        b.step([0]);
        for (let k = 1; k < wait; k++) b.step();
        b.step([1]);
        const s = b.seen();
        expect(s.size, `${key}, ${wait} ticks after`).toBe(2);
        expect(s.get(1)!.item.y < s.get(1)!.body.pos.y - NEAR, `${key}, ${wait} ticks after the first: laid above it`).toBe(stacked);
      }
    }
  }, TEST_MS);

  it('(b) two steps at most, a stack of three; a fourth: the OLDEST lets go at once and the new one takes the lowest free place; (c) each number stays its one hit', () => {
    expect(NUMBER_STEPS_MOST).toBeGreaterThan(0);
    for (const key of WINDOWS) {
      const b = bed(key, NUMBER_STEPS_MOST + 2, roomy(key));
      // One a tick: each is born onto the one before, and stands a step higher.
      for (let i = 0; i <= NUMBER_STEPS_MOST; i++) {
        b.step([i]);
        const s = b.seen();
        expect(s.size, `${key}, ${i + 1} numbers`).toBe(i + 1);
        noneMeet(s, `${key}, ${i + 1} numbers`);
        if (i > 0) expect(Math.abs(s.get(i - 1)!.box.y0 - s.get(i)!.box.y1 - b.clear), `${key}: the number ${i} over the number ${i - 1}`).toBeLessThan(NEAR);
        expect(Math.abs(s.get(i)!.item.x - s.get(i)!.body.pos.x), `${key}: the number ${i} over its own body`).toBeLessThan(NEAR);
      }
      expect(b.model.numbersLetGo, key).toBe(0);
      // One more: the third place is taken as well.
      const last = NUMBER_STEPS_MOST + 1;
      b.step([last]);
      const s = b.seen();
      expect([...s.keys()].sort(), `${key}: the oldest is gone at once, the others stand`).toEqual(Array.from({ length: last }, (_, i) => i + 1));
      expect(b.model.numbersLetGo, key).toBe(1);
      noneMeet(s, `${key}, after the cap`);
      // The lowest free place: its own, where the oldest stood.
      expect([s.get(last)!.item.x, s.get(last)!.item.y], key).toEqual([s.get(last)!.body.pos.x, s.get(last)!.body.pos.y]);
    }
  }, TEST_MS);

  it('(d) where a big hit and a plain hit contest a place at the cap, a PLAIN one is let go: the oldest plain of the stack, the new one where it is the only plain', () => {
    for (const key of WINDOWS) for (const [bigs, gone] of CONTESTS) {
      const at = `${key}, ${bigs.map((x) => (x ? 'big' : 'plain')).join(', ')}`;
      const b = bed(key, bigs.length, roomy(key));
      bigs.forEach((big, i) => b.step([i], [big]));
      const s = b.seen();
      expect([...s.keys()].sort(), at).toEqual(bigs.map((_, i) => i).filter((i) => i !== gone));
      for (const [i, n] of s) expect(n.big, `${at}: the number ${i}`).toBe(bigs[i]);
      expect(b.model.numbersLetGo, at).toBe(1);
      noneMeet(s, at);
    }
  }, TEST_MS);

  it('(e) under the strip a number never climbs into it: it is laid BESIDE the one it meets, clear of its box, inside the view, and no number is ever laid over the strip\'s edge', () => {
    for (const key of WINDOWS) {
      // How far a number's top stands over its body at its birth, how far it rises in its life and how tall
      // it is, read from what is laid for a number alone.
      const probe = bed(key, 1, FAR);
      probe.step([0]);
      const birth = probe.seen().get(0)!;
      const over = birth.body.pos.y - birth.box.y0;
      const tall = birth.box.y1 - birth.box.y0;
      let top = birth.box.y0;
      for (let n = probe.seen().get(0); n; n = probe.seen().get(0)) { top = Math.min(top, n.box.y0); probe.step(); }
      const rises = birth.box.y0 - top;
      const radius = birth.body.radius;
      // The bodies stand so that a number at its own place stays under the edge for its whole rise, by half
      // its height, and one a step higher would not.
      const under = (over + rises + tall / 2) / radius;
      // In the view's middle the one beside goes to the right; at the view's right side, to the left.
      for (const [atX, side] of [[0, 1], [1 / 2, -1]] as const) {
        const count = NUMBER_STEPS_MOST + 1;
        const b = bed(key, count, under, APART_OF_BOX, 0);
        if (atX !== 0) {
          // The row's last body a number's width inside the view's right side: every number at its own place
          // is inside the view, and one more beside the first on its right would not be.
          const shift = b.right - b.wide - b.bodies[count - 1]!.pos.x;
          for (const e of b.bodies) { e.pos.x += shift; e.prev.x += shift; }
        }
        for (let i = 0; i < count; i++) b.step([i]);
        let s = b.seen();
        const at = `${key}, ${side > 0 ? 'the view\'s middle' : 'the view\'s right side'}`;
        expect(s.size, at).toBe(count);
        const [first, second] = [s.get(0)!, s.get(1)!];
        // Beside, not above: at its own height, its box clear of the first's by the ruling's pixels.
        expect(Math.abs(second.item.y - second.body.pos.y), at).toBeLessThan(NEAR);
        const room = side > 0 ? second.box.x0 - first.box.x1 : first.box.x0 - second.box.x1;
        expect(Math.abs(room - b.clear), at).toBeLessThan(NEAR);
        let pictures = 0;
        while (s.size > 0) {
          noneMeet(s, `${at}, picture ${pictures}`);
          for (const [i, n] of s) {
            expect(n.box.y0, `${at}, picture ${pictures}: the number ${i} under the strip's edge`).toBeGreaterThanOrEqual(b.edge - NEAR);
            expect(n.box.x0 >= b.left - NEAR && n.box.x1 <= b.right + NEAR, `${at}, picture ${pictures}: the number ${i} inside the view`).toBe(true);
          }
          pictures++;
          b.step();
          s = b.seen();
        }
        expect(pictures, at).toBeGreaterThan(1);
      }
    }
  }, TEST_MS);
}

describe('the numbers\' stack (the lead\'s ruling of Dec 5, 2026, 2:55 PM MT): laid by the stand-in', () => {
  cases();
});

describe('the numbers\' stack (the lead\'s ruling of Dec 5, 2026, 2:55 PM MT): laid by the field\'s painter of the committed pack', () => {
  const COMMON: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  beforeAll(() => {
    hold(COMMON);
    expect(installField()).toBe(true);
  });
  afterAll(() => {
    unregister('number', ANY, ANY);
    unregister('health', ANY, ANY);
    drop(COMMON);
  });
  cases();
});
