// The knight's weapons' shapes as items of their own kind (kit/REQUESTS.md R24): the scene lists each of the
// rules' `state.shapes` (src/sim/contract/types.ts, WeaponShape) with its geometry, its weapon, its share of
// life and the sense of a sector's sweep, between two ticks as the knight it follows is, and keeps one that
// left the list on for the scene's short time. Every number is read from the data, from the state or from
// the contract's own words of the ground (leftOf, rightOf, CLOCKWISE); a place is the test's own.
import { afterEach, describe, expect, it } from 'vitest';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { CLOCKWISE, leftOf, rightOf, shapeBox, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GROUND_SHAPE_LOOKS, SHAPE_KEPT_S, SHAPE_LIVE, WEAPON_SHAPES, WEAPON_SHAPE_PHASES, isGroundShape, isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { DRAW_TABLE, STAND_IN_NOT_LIVE, layItem, rowOf } from '../../../src/scenes/level/table';
import { censer } from '../../../src/sim/weapons/censer';
import { mutationId } from '../../../src/sim/weapons/mutation';
import { ANY, register, unregister } from '../../../src/world/index';
import { ALPHA, COLOUR, LINE_SHARE, RATIO } from '../../../src/scenes/level/standin-style';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts, groundPhase, recorder, rideLevel } from './run';
import type { Part } from './run';

let painted: string | null = null;
afterEach(() => {
  if (painted !== null) unregister('shape', painted, ANY);
  painted = null;
});

const ALPHAS = [0, 0.25, 0.5, 1];
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** A shape of the starter weapon in slot 0, live for a span of the data, of a geometry of the test's. */
function laid(state: State, id: number, shape: AnyShape, over: Partial<WeaponShape> = {}): WeaponShape {
  const tick = state.clock.tick;
  const span = ticksOf(settingNumber('arrival_grace_s'));
  const sh: WeaponShape = { id, slot: 0, weapon: state.meta.start.loadout.starter, form: 'base', from: tick, until: tick + span, phase: 'live', shape, ...over };
  state.shapes.push(sh);
  return sh;
}
const shapesOf = (model: SceneModel, state: State, alpha: number): DrawItem[] => firsts(copy(model.list(state, alpha))).filter((it) => it.kind === 'shape');
const facingAngle = (state: State): number => (state.rider.facing === 1 ? 0 : Math.PI);

/** The slack of a sum of floats, no number of the game. */
const EDGE_SLACK = 1e-9;
/** How many places a side the test's grid over a shape holds: no number of the game. */
const GRID = 160;

/** A turn brought into (-PI, PI]. */
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** True where a part of the stand-in covers a place: a box by its length and width, a band of a round or of a cut of one. */
function covers(p: Part, x: number, y: number): boolean {
  const dx = x - p.x;
  const dy = y - p.y;
  if (p.shape === 'box') {
    const along = dx * Math.cos(p.rot) + dy * Math.sin(p.rot);
    const across = -dx * Math.sin(p.rot) + dy * Math.cos(p.rot);
    return Math.abs(along) <= p.sx / 2 && Math.abs(across) <= p.sy / 2;
  }
  const d = Math.hypot(dx, dy);
  if (p.shape === 'annulus') return d <= p.sx && d >= p.sx * p.p0;
  if (p.shape === 'sector') return d <= p.sx && d >= p.sx * p.p1 && Math.abs(wrap(Math.atan2(dy, dx) - p.rot)) <= p.p0;
  throw new Error(`The test has no reading of the part "${p.shape}"`);
}

/** How deep inside a shape of the rules a place lies: its distance to the shape's edge, under 0 outside it. */
function depthIn(shape: AnyShape, x: number, y: number): number {
  switch (shape.kind) {
    case 'circle':
      return shape.r - Math.hypot(x - shape.x, y - shape.y);
    case 'capsule': {
      const ax = shape.x1 - shape.x0;
      const ay = shape.y1 - shape.y0;
      const len2 = ax * ax + ay * ay;
      const t = len2 === 0 ? 0 : Math.min(1, Math.max(0, ((x - shape.x0) * ax + (y - shape.y0) * ay) / len2));
      return shape.r - Math.hypot(x - shape.x0 - ax * t, y - shape.y0 - ay * t);
    }
    case 'ring': {
      const d = Math.hypot(x - shape.x, y - shape.y);
      return Math.min(shape.rOuter - d, d - shape.rInner);
    }
    case 'sector': {
      const dx = x - shape.x;
      const dy = y - shape.y;
      const d = Math.hypot(dx, dy);
      const off = Math.abs(wrap(Math.atan2(dy, dx) - shape.dir));
      // To a straight side: across it, where the place lies within a quarter turn of it.
      const side = shape.halfAngle - off;
      const toSide = side >= Math.PI / 2 ? d : d * Math.sin(side);
      return Math.min(shape.rOuter - d, d - shape.rInner, toSide);
    }
    case 'box': {
      const half = Math.hypot(shape.hx, shape.hy);
      const ux = shape.hx / half;
      const uy = shape.hy / half;
      const along = (x - shape.x) * ux + (y - shape.y) * uy;
      const across = -(x - shape.x) * uy + (y - shape.y) * ux;
      return Math.min(half - Math.abs(along), shape.w - Math.abs(across));
    }
    default:
      throw new Error(`The test has no reading of the shape "${(shape as { kind: string }).kind}"`);
  }
}

describe('the knight\'s weapons\' shapes in the scene (R24)', () => {
  it('lists a shape that lies on the ground under the bodies, a body on a trail over it; every other shape over them (R60)', () => {
    // The looks are the rules' own ids: the fire line and the holy line of the mutations, and the Censer.
    // The blight's puff with them (kit/REQUESTS.md R84; the lead's mail of Dec 4, 2026, 3:40 AM MT, the effects'
    // painter's ask: "mutation_blight is listed with the ground looks ... so that the blight puff lies in your
    // one capped layer"; BALANCE-weapons.md l.1211, "never draw above this opacity anywhere").
    // The Iron Snares' snare and the Plague Mire's pool with them (the effects' painter's ask of Dec 9, 2026,
    // 7:43 AM MT; BALANCE-weapons.md l.1211 names both; ground-snares-pools.test.ts reads the rules' own shapes).
    expect([...GROUND_SHAPE_LOOKS].sort()).toEqual([mutationId('fire'), mutationId('holy'), mutationId('blight'), censer.id, 'iron_snares', 'plague_mire'].sort());
    // A solid that stands lies among the bodies (R93; solid-anchor.test.ts): over a shape of the ground.
    const UNDER = ['ground', 'prop', 'arena', 'warning', 'hazard'];
    const OVER = ['gem', 'coin', 'pickup', 'chest', 'solid', 'enemy', 'health', 'rider', 'shot'];
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const state = dev.state;
      const model = new SceneModel();
      const rider = state.rider;
      const r = settingNumber('rider_body_radius_L');
      state.shapes = [];
      // A body stands on the trail: the trail's capsule runs through its place.
      const body = state.enemies.find((e) => !e.gone)!;
      const trail = laid(state, 1, { kind: 'capsule', x0: body.pos.x - r * 2, y0: body.pos.y, x1: body.pos.x + r * 2, y1: body.pos.y, r }, { weapon: mutationId('fire'), slot: -1 });
      const smoke = laid(state, 2, { kind: 'circle', x: rider.pos.x, y: rider.pos.y, r: r * 3 }, { weapon: censer.id });
      const cut = laid(state, 3, { kind: 'sector', x: rider.pos.x, y: rider.pos.y, rInner: 0, rOuter: r * 2, dir: 0, halfAngle: 1 });
      expect([isGroundShape(trail.weapon), isGroundShape(smoke.weapon), isGroundShape(cut.weapon)]).toEqual([true, true, false]);
      model.tick(state, dev.events);
      const check = (): void => {
        for (const alpha of ALPHAS) {
          const list = firsts(copy(model.list(state, alpha)));
          const at = (id: number): number => list.findIndex((it) => it.kind === 'shape' && it.id === id);
          const onBody = list.findIndex((it) => it.kind === 'enemy' && it.id === body.id && it.deadAt === undefined);
          expect(onBody).toBeGreaterThanOrEqual(0);
          // The body on the trail is listed after the trail: it is laid over it.
          expect(at(trail.id)).toBeGreaterThanOrEqual(0);
          expect(at(trail.id)).toBeLessThan(onBody);
          // The two of the ground keep the rules' order between them.
          expect(at(trail.id)).toBeLessThan(at(smoke.id));
          const kinds = new Set(list.map((it) => it.kind));
          for (const kind of ['hazard', 'enemy', 'rider']) expect(kinds.has(kind as DrawItem['kind']), kind).toBe(true);
          for (const [i, it] of list.entries()) {
            if (UNDER.includes(it.kind) && it.line !== true) expect(i, it.kind).toBeLessThan(at(trail.id));
            if (OVER.includes(it.kind)) {
              expect(i, it.kind).toBeGreaterThan(at(smoke.id));
              // Every other shape stays over the bodies and the knight; a shot lies over it (the lead's
              // ruling of Dec 12, 2026, 9:12 PM MT, scene227 (i)).
              if (it.kind === 'shot') expect(i, it.kind).toBeGreaterThan(at(cut.id));
              else expect(i, it.kind).toBeLessThan(at(cut.id));
            }
          }
        }
      };
      check();
      // Gone from the rules' list and kept on for the scene's short time: each still in its own layer.
      state.shapes = [];
      state.clock.tick++;
      model.tick(state, []);
      check();
    }
  });

  it('gives a circle the knight\'s shown place of the same picture as its second place (R48), between two ticks and on a kept one; every other shape keeps its own', () => {
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const state = dev.state;
      const model = new SceneModel();
      const rider = state.rider;
      const r = settingNumber('rider_body_radius_L');
      const stride = settingNumber('knight_ride_speed_L_s') / settingNumber('sim_step_hz');
      state.shapes = [];
      // A ball out on its chain and a fall's landing place: two circles away from the knight, which do not follow him.
      const ball = laid(state, 1, { kind: 'circle', x: rider.pos.x + r * 5, y: rider.pos.y - r * 2, r });
      const fall = laid(state, 2, { kind: 'circle', x: rider.pos.x - r * 7, y: rider.pos.y + r * 3, r: r * 2 }, { phase: 'tell' });
      const others: WeaponShape[] = [
        laid(state, 3, { kind: 'capsule', x0: rider.pos.x, y0: rider.pos.y, x1: rider.pos.x + r * 3, y1: rider.pos.y - r, r: r / 2 }),
        laid(state, 4, { kind: 'sector', x: rider.pos.x + r, y: rider.pos.y, rInner: 0, rOuter: r * 2, dir: 0, halfAngle: 1 }),
        laid(state, 5, { kind: 'ring', x: rider.pos.x - r, y: rider.pos.y, rInner: r, rOuter: r * 2 }),
        laid(state, 6, shapeBox(rider.pos.x + r, rider.pos.y, r * 2, -r, r / 2)),
      ];
      expect([ball, fall, ...others].map((m) => m.shape.kind).sort()).toEqual([...WEAPON_SHAPES, 'circle'].sort());
      model.tick(state, dev.events);
      const check = (kept: readonly number[]): void => {
        for (const alpha of ALPHAS) {
          const list = firsts(copy(model.list(state, alpha)));
          const knight = list.find(isKnight)!;
          expect([knight.x, knight.y]).toEqual([lerp(rider.prev.x, rider.pos.x, alpha), lerp(rider.prev.y, rider.pos.y, alpha)]);
          const shapes = list.filter((it) => it.kind === 'shape');
          expect(shapes.map((it) => it.id).sort()).toEqual([ball.id, fall.id, ...others.map((o) => o.id)]);
          for (const sh of [ball, fall]) {
            const it = shapes.find((o) => o.id === sh.id)!;
            const s = sh.shape as { x: number; y: number; r: number };
            // Its own place and size are the rules'; its second place is the knight as this picture shows him.
            expect([it.shape, it.x, it.y, it.size]).toEqual(['circle', s.x, s.y, s.r]);
            expect([it.x2, it.y2]).toEqual([knight.x, knight.y]);
            expect([it.x2, it.y2]).not.toEqual([it.x, it.y]);
            expect(it.endAt !== undefined).toBe(kept.includes(sh.id));
          }
          // Every other shape keeps the second place the contract names for it, or its own middle.
          for (const sh of others) {
            const it = shapes.find((o) => o.id === sh.id)!;
            const s = sh.shape;
            if (s.kind === 'capsule') expect([it.x2, it.y2]).toEqual([s.x1, s.y1]);
            else if (s.kind === 'box') expect([it.x2, it.y2]).toEqual([s.x + s.hx, s.y + s.hy]);
            else expect([it.x2, it.y2]).toEqual([it.x, it.y]);
          }
        }
      };
      check([]);
      // The knight rides on, the shapes stay where the rules laid them: the second place rides with him.
      for (let n = 0; n < 3; n++) {
        state.clock.tick++;
        rider.prev = { ...rider.pos };
        rider.pos = { x: rider.pos.x - stride, y: rider.pos.y + stride / (n + 2) };
        model.tick(state, []);
        check([]);
      }
      // The ball leaves the rules' list and is kept on for the scene's short time: its second place is still
      // the knight as shown now, who has ridden on since.
      state.shapes = state.shapes.filter((sh) => sh.id !== ball.id);
      state.clock.tick++;
      rider.prev = { ...rider.pos };
      rider.pos = { x: rider.pos.x - stride, y: rider.pos.y };
      model.tick(state, []);
      check([ball.id]);
    }
  });

  it('lists each shape of the rules\' list with its geometry, its weapon and its ticks, under the shots and the scene\'s own marks', () => {
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const state = dev.state;
      const model = new SceneModel();
      // No shape in the state: none in the list.
      state.shapes = [];
      model.tick(state, dev.events);
      expect(shapesOf(model, state, 0)).toEqual([]);
      const at = state.rider.pos;
      const r = settingNumber('rider_body_radius_L');
      const quarter = rightOf(0) - 0;
      const made: WeaponShape[] = [
        laid(state, 1, { kind: 'circle', x: at.x, y: at.y, r }),
        laid(state, 2, { kind: 'capsule', x0: at.x, y0: at.y, x1: at.x + r * 3, y1: at.y - r, r: r / 2 }, { phase: 'tell', flight: true }),
        laid(state, 3, { kind: 'sector', x: at.x, y: at.y, rInner: r / 2, rOuter: r * 2, dir: quarter / 2, halfAngle: quarter / 3 }, { form: 'evolved', slot: 1 }),
        laid(state, 4, { kind: 'ring', x: at.x, y: at.y, rInner: r, rOuter: r * 2 }, { phase: 'armed', slot: -1, weapon: 'mutation_test_line' }),
        laid(state, 5, shapeBox(at.x + r, at.y, r * 2, -r, r / 2), { form: 'fusion' }),
      ];
      expect(made.map((m) => m.shape.kind).sort()).toEqual([...WEAPON_SHAPES].sort());
      expect(new Set(made.map((m) => m.phase))).toEqual(new Set(WEAPON_SHAPE_PHASES));
      model.tick(state, []);
      const list = firsts(copy(model.list(state, 0)));
      const items = list.filter((it) => it.kind === 'shape');
      // In the rules' own order, each with its weapon, its form, its slot, its phase and its two ticks.
      expect(items.map((it) => it.id)).toEqual(made.map((m) => m.id));
      for (const [i, sh] of made.entries()) {
        const it = items[i]!;
        expect([it.look, it.form, it.value, it.shape, it.state, it.stateSince, it.until]).toEqual([sh.weapon, sh.form, sh.slot, sh.shape.kind, sh.phase, sh.from, sh.until]);
        expect([it.endAt, it.liveAt, it.t]).toEqual([undefined, undefined, 0]);
        const s = sh.shape;
        if (s.kind === 'circle') expect([it.x, it.y, it.size, it.size2, it.arc]).toEqual([s.x, s.y, s.r, 0, 0]);
        if (s.kind === 'capsule') expect([it.x, it.y, it.x2, it.y2, it.size]).toEqual([s.x0, s.y0, s.x1, s.y1, s.r]);
        if (s.kind === 'sector') expect([it.x, it.y, it.size, it.size2, it.angle, it.arc]).toEqual([s.x, s.y, s.rOuter, s.rInner, s.dir, s.halfAngle]);
        if (s.kind === 'ring') expect([it.x, it.y, it.size, it.size2]).toEqual([s.x, s.y, s.rOuter, s.rInner]);
        if (s.kind === 'box') {
          expect([it.x, it.y, it.x2, it.y2, it.size]).toEqual([s.x, s.y, s.x + s.hx, s.y + s.hy, s.w]);
          expect(Math.cos(it.angle) * Math.hypot(s.hx, s.hy)).toBeCloseTo(s.hx, 12);
          expect(Math.sin(it.angle) * Math.hypot(s.hx, s.hy)).toBeCloseTo(s.hy, 12);
        }
      }
      // Over the bodies and the knight; under every mark of the scene's own, under the edges of every danger
      // mark (kinds.ts, DrawItem.edges: "draw marks above weapon effects", ENEMIES-lords.md l.31) and under
      // every shot (the lead's ruling of Dec 12, 2026, 9:12 PM MT, scene227 (i): "a shot that can hurt the
      // knight is listed after every weapon shape"; shot-over-shapes.test.ts holds a shot that crosses one).
      const first = list.findIndex((it) => it.kind === 'shape');
      const last = list.length - 1 - [...list].reverse().findIndex((it) => it.kind === 'shape');
      for (const [i, it] of list.entries()) {
        if (it.kind === 'hazard' && it.edges === true) { expect(i, 'a mark\'s edges').toBeGreaterThan(last); continue; }
        if (['ground', 'solid', 'prop', 'arena', 'warning', 'hazard', 'enemy', 'health', 'rider'].includes(it.kind)) expect(i, it.kind).toBeLessThan(first);
        if (['trace', 'ring', 'number', 'shot'].includes(it.kind)) expect(i, it.kind).toBeGreaterThan(last);
        // A foe's spark and the burst of its death lie with the bodies since the lead's fx57, row (b), of
        // Dec 10, 2026, 7:06 AM MT (spark-with-body.test.ts), and so under the weapons' shapes.
        if (['spark', 'burst'].includes(it.kind)) expect(i, it.kind).toBeLessThan(first);
      }
      // The share of its life runs by the rules' ticks, between two ticks too, and stops at 1.
      const sh = made[0]!;
      const span = sh.until - sh.from;
      for (let n = 1; n <= span + 1; n++) {
        state.clock.tick++;
        model.tick(state, []);
        for (const alpha of ALPHAS) expect(shapesOf(model, state, alpha)[0]!.t).toBeCloseTo(Math.min(1, (n + alpha) / span), 12);
      }
      // A state the model was never ticked with is listed as it stands.
      expect(shapesOf(new SceneModel(), state, 0).map((it) => [it.id, it.shape])).toEqual(made.map((m) => [m.id, m.shape.kind]));
    }
  });

  it('tells the sense of a sector\'s sweep by its middle beside the knight\'s facing: a cut on his left turns with the clock, the mirror against it, a whole round with it', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const at = state.rider.pos;
    const r = settingNumber('rider_body_radius_L');
    const quarter = Math.abs(rightOf(0));
    const half = quarter * 2;
    // The sense a painter reads on `facing`: 1 is a turn the player sees as clockwise.
    const withClock = CLOCKWISE === 1 ? 1 : -1;
    for (const facing of [1, -1] as const) {
      rideLevel(state, facing);
      const face = facingAngle(state);
      const share = quarter / 3;
      // The middle of a cut on his left lies between his facing and his left hand; its mirror on his right.
      const left = face + (leftOf(face) - face) * (share / quarter);
      const right = face + (rightOf(face) - face) * (share / quarter);
      state.shapes = [];
      const sector = (dir: number, halfAngle: number): AnyShape => ({ kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: r * 3, dir, halfAngle });
      laid(state, 1, sector(left, share * 2));
      laid(state, 2, sector(right, share * 2));
      laid(state, 3, sector(face + half, half));
      laid(state, 4, sector(face, share));
      laid(state, 5, { kind: 'circle', x: at.x, y: at.y, r });
      // The same whether the scene was ticked with the state or sees it as it stands.
      const ticked = new SceneModel();
      ticked.tick(state, []);
      for (const model of [ticked, new SceneModel()]) {
        expect(shapesOf(model, state, 0).map((it) => it.facing)).toEqual([withClock, -withClock, withClock, withClock, 1]);
      }
      // A cut keeps its sense when the knight turns under it after it was laid and it left the list.
      state.clock.tick++;
      state.shapes = [];
      rideLevel(state, facing === 1 ? -1 : 1);
      ticked.tick(state, []);
      expect(shapesOf(ticked, state, 0).map((it) => it.facing)).toEqual([withClock, -withClock, withClock, withClock, 1]);
    }
  });

  it('lays a shape that follows the knight between two ticks as he is, and keeps one that left the list for the scene\'s short time', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const model = new SceneModel();
    const rider = state.rider;
    const r = settingNumber('rider_body_radius_L');
    const stride = settingNumber('knight_ride_speed_L_s') / settingNumber('sim_step_hz');
    state.shapes = [];
    const cut = laid(state, 1, { kind: 'sector', x: rider.pos.x, y: rider.pos.y, rInner: 0, rOuter: r * 3, dir: 0, halfAngle: 1 });
    const lane = laid(state, 2, { kind: 'capsule', x0: rider.pos.x, y0: rider.pos.y, x1: rider.pos.x + r * 4, y1: rider.pos.y, r });
    model.tick(state, dev.events);
    // Its first tick: it lies where the rules hold it.
    for (const alpha of ALPHAS) expect(shapesOf(model, state, alpha).map((it) => [it.x, it.y])).toEqual([[rider.pos.x, rider.pos.y], [rider.pos.x, rider.pos.y]]);
    let lastTick = state.clock.tick;
    for (let n = 0; n < 3; n++) {
      state.clock.tick++;
      rider.prev = { ...rider.pos };
      rider.pos = { x: rider.pos.x + stride, y: rider.pos.y - stride / (n + 2) };
      // The rules write the list whole on each tick: new objects with the same ids, centred on the knight.
      state.shapes = [
        { ...cut, shape: { ...cut.shape, x: rider.pos.x, y: rider.pos.y } as AnyShape },
        { ...lane, shape: { kind: 'capsule', x0: rider.pos.x, y0: rider.pos.y, x1: rider.pos.x + r * 4, y1: rider.pos.y, r } },
      ];
      model.tick(state, []);
      lastTick = state.clock.tick;
      for (const alpha of ALPHAS) {
        const list = firsts(copy(model.list(state, alpha)));
        const knight = list.find(isKnight)!;
        const [a, b] = list.filter((it) => it.kind === 'shape') as [DrawItem, DrawItem];
        expect(knight.x).toBeCloseTo(lerp(rider.prev.x, rider.pos.x, alpha), 12);
        // The cut's centre and the lane's near end are the knight's place in this picture; the far end keeps its reach.
        for (const it of [a, b]) {
          expect(it.x).toBeCloseTo(knight.x, 12);
          expect(it.y).toBeCloseTo(knight.y, 12);
        }
        expect(b.x2 - b.x).toBeCloseTo(r * 4, 12);
        expect(b.y2 - b.y).toBeCloseTo(0, 12);
      }
    }
    // The lane leaves the rules' list: it is listed on where it last lay, ended at its last tick, its share whole.
    const kept = ticksOf(SHAPE_KEPT_S);
    expect(kept).toBeGreaterThan(0);
    const where = { x: rider.pos.x, y: rider.pos.y };
    state.shapes = [state.shapes[0]!];
    for (let n = 1; n <= kept; n++) {
      state.clock.tick++;
      model.tick(state, []);
      for (const alpha of ALPHAS) {
        const items = shapesOf(model, state, alpha);
        expect(items.map((it) => it.id)).toEqual([cut.id, lane.id]);
        expect([items[0]!.endAt, items[1]!.endAt]).toEqual([undefined, lastTick]);
        expect(items[1]).toMatchObject({ x: where.x, y: where.y, x2: where.x + r * 4, y2: where.y, size: r, t: 1, shape: 'capsule', look: lane.weapon, form: lane.form, value: lane.slot, state: lane.phase, stateSince: lane.from, until: lane.until });
      }
    }
    // Past the scene's short time it is gone; the one still in the list stands.
    state.clock.tick++;
    model.tick(state, []);
    expect(shapesOf(model, state, 0).map((it) => it.id)).toEqual([cut.id]);
    // A reset forgets the kept ones.
    state.shapes = [];
    state.clock.tick++;
    model.tick(state, []);
    expect(shapesOf(model, state, 0).map((it) => it.id)).toEqual([cut.id]);
    model.reset();
    expect(shapesOf(model, state, 0)).toEqual([]);
  });

  it('draws every geometry of a shape over the bodies by its edge alone, a thin line inside the shape with no fill (the lead\'s ruling of Dec 3, 10:31 AM MT); a shape on the ground keeps its faint wash; both fainter before live and once ended; a painter of the weapon is handed the item', () => {
    expect(DRAW_TABLE.shape.standIns).toEqual(DRAW_TABLE.trace.standIns);
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const at = state.rider.pos;
    const r = settingNumber('rider_body_radius_L');
    const turn = Math.PI / 5;
    const made = (weapon: string): { items: DrawItem[]; shapes: AnyShape[]; parts: Part[][] } => {
      state.shapes = [];
      const shapes: AnyShape[] = [
        { kind: 'circle', x: at.x, y: at.y, r },
        { kind: 'capsule', x0: at.x, y0: at.y, x1: at.x + r * 3 * Math.cos(turn), y1: at.y + r * 3 * Math.sin(turn), r: r / 2 },
        { kind: 'sector', x: at.x, y: at.y, rInner: r, rOuter: r * 2, dir: turn, halfAngle: 1 },
        { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: r * 2, dir: -turn, halfAngle: 1 },
        { kind: 'ring', x: at.x, y: at.y, rInner: r, rOuter: r * 2 },
        shapeBox(at.x, at.y, at.x + r * 4 * Math.cos(turn), at.y + r * 4 * Math.sin(turn), r / 2),
      ];
      // Each in the phase it is laid on the ground in (run.ts, groundPhase: a snare's while it waits).
      for (const [i, shape] of shapes.entries()) laid(state, i + 1, shape, { weapon, phase: groundPhase(weapon) });
      const model = new SceneModel();
      model.tick(state, []);
      const items = shapesOf(model, state, 0);
      expect(items.length).toBe(shapes.length);
      return { items, shapes, parts: items.map((it) => { const rec = recorder(); expect(layItem(it, rec.sink)).toBe(false); return rec.parts; }) };
    };
    const starter = state.meta.start.loadout.starter;
    expect(isGroundShape(starter)).toBe(false);
    const over = made(starter);
    // No fill: no part is a whole disc or half disc, every round part is a thin band, every box a thin line.
    expect(over.parts.map((parts) => parts.map((p) => p.shape))).toEqual([['annulus'], ['box', 'box', 'sector', 'sector'], ['sector', 'sector', 'box', 'box'], ['sector', 'box', 'box'], ['annulus', 'annulus'], ['box', 'box', 'box', 'box']]);
    for (const [i, parts] of over.parts.entries()) {
      const it = over.items[i]!;
      const w = it.size * LINE_SHARE.edgeThin;
      // The line never under its width, and over it by one step of the band's share at the most.
      const step = it.size / (RATIO.lineSteps * RATIO.lineSteps);
      for (const p of parts) {
        expect([p.colour, p.alpha]).toEqual([COLOUR.weapon[0], ALPHA.tellEdge]);
        if (p.shape === 'box') expect(Math.min(p.sx, p.sy)).toBeCloseTo(w, 12);
        else {
          const band = p.sx * (1 - (p.shape === 'annulus' ? p.p0 : p.p1));
          expect(band).toBeGreaterThanOrEqual(w - EDGE_SLACK);
          expect(band).toBeLessThanOrEqual(w + step + EDGE_SLACK);
        }
      }
      // By the places themselves, over a grid about the shape: a place the stand-in covers lies inside the
      // shape and no farther from its edge than the line is wide; and the line is there (some place is covered).
      const reach = it.size * 4;
      let covered = 0;
      let deep = 0;
      for (let gx = 0; gx <= GRID; gx++) {
        for (let gy = 0; gy <= GRID; gy++) {
          const x = at.x - reach + (2 * reach * gx) / GRID;
          const y = at.y - reach + (2 * reach * gy) / GRID;
          const depth = depthIn(over.shapes[i]!, x, y);
          if (depth > w + step + EDGE_SLACK) deep++;
          if (!parts.some((p) => covers(p, x, y))) continue;
          covered++;
          expect(depth, `${it.shape} at ${gx},${gy}`).toBeGreaterThanOrEqual(-EDGE_SLACK);
          expect(depth, `${it.shape} at ${gx},${gy}`).toBeLessThanOrEqual(w + step + EDGE_SLACK);
        }
      }
      expect(covered, String(it.shape)).toBeGreaterThan(0);
      // The test bites: the grid holds places deep inside the shape, where a fill would lie.
      expect(deep, String(it.shape)).toBeGreaterThan(0);
    }
    // At a picture that knows its screen, the line holds the floor of a mark's line.
    const far = recorder();
    const pointL = over.items[0]!.size;
    layItem(over.items[0]!, { ...far.sink, pointL });
    expect(far.parts[0]!.sx * (1 - far.parts[0]!.p0)).toBeGreaterThan(over.items[0]!.size * LINE_SHARE.edgeThin + EDGE_SLACK);
    // A shape that lies on the ground (listed under the bodies) keeps its faint wash over its whole area.
    for (const look of GROUND_SHAPE_LOOKS) {
      const ground = made(look);
      expect(ground.parts.map((parts) => parts.map((p) => p.shape))).toEqual([['discBig'], ['box', 'half', 'half'], ['sector'], ['sector'], ['annulus'], ['box']]);
      // A look laid while it waits (a snare) at the stand-in's share of a shape that does not hit (table.ts).
      const share = ground.items[0]!.state === SHAPE_LIVE ? 1 : STAND_IN_NOT_LIVE;
      for (const parts of ground.parts) for (const p of parts) expect(p.alpha).toBe(ALPHA.tellFill * share);
      expect(ground.parts[2]![0]).toMatchObject({ x: at.x, y: at.y, sx: r * 2, sy: r * 2, rot: turn, p0: 1, p1: r / (r * 2) });
      expect(ground.parts[4]![0]).toMatchObject({ sx: r * 2, p0: r / (r * 2) });
      const b = ground.shapes[5] as Extract<AnyShape, { kind: 'box' }>;
      expect(ground.parts[5]![0]).toMatchObject({ x: b.x, y: b.y, sx: 2 * Math.hypot(b.hx, b.hy), sy: 2 * b.w, rot: Math.atan2(b.hy, b.hx) });
    }
    // Fainter before it is live, and once it left the list: over the bodies and on the ground alike.
    const items = made(starter).items;
    for (const first of [items[0]!, made(GROUND_SHAPE_LOOKS[0]!).items[0]!]) {
      const liveRec = recorder();
      layItem(first, liveRec.sink);
      const live = liveRec.parts[0]!.alpha;
      for (const phase of WEAPON_SHAPE_PHASES) {
        const rec = recorder();
        layItem({ ...first, state: phase }, rec.sink);
        expect(rec.parts.length).toBeGreaterThan(0);
        for (const p of rec.parts) {
          if (phase === 'live') expect(p.alpha).toBe(live);
          else expect(p.alpha).toBeLessThan(live);
        }
      }
      const ended = recorder();
      layItem({ ...first, endAt: state.clock.tick }, ended.sink);
      for (const p of ended.parts) expect(p.alpha).toBeLessThan(live);
    }
    // A geometry the scene has no row for is refused by name.
    expect(() => rowOf('shape').parts({ ...items[0]!, shape: 'no_such_shape' }, recorder().sink)).toThrow(/no_such_shape/);
    // A painter named for the weapon is handed the item, and the stand-in lays nothing of it.
    const weapon = state.meta.start.loadout.starter;
    const got: WorldItem[] = [];
    register('shape', weapon, ANY, (it) => { got.push({ ...it }); });
    painted = weapon;
    const rec = recorder();
    expect(layItem(items[2]!, rec.sink)).toBe(true);
    expect(rec.parts).toEqual([]);
    expect(got).toEqual([items[2]]);
  });
});

// The Censer's item is sized to the hit shape (the manager's BUILD-37, point 4, as the lead mailed it on Dec 3,
// 2026, 10:48 PM MT: "you size it to the hit shape"; the weapons' builder, 10:57 PM MT: the rules say the very
// radius that hits on a tick as the circle of state.shapes, src/sim/weapons/censer.ts l.41 to l.51).
describe('the Censer\'s item is sized to the hit shape', () => {
  it('carries the circle\'s own radius and middle, at the radius of every rank, the evolved one and one past it, at every share of the tick', () => {
    const ranks = settingNumbers('w_censer_radius_L');
    const evolved = settingNumber('w_censer_radius_L_evolved');
    expect(ranks.length).toBeGreaterThan(1);
    for (const r of ranks) expect(evolved).toBeGreaterThan(r);
    // The plan's radius of every rank, the evolved one, and one past it as Area widens it.
    const radii = [...ranks, evolved, evolved + (evolved - ranks[0]!)];
    for (const [k, r] of radii.entries()) {
      const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
      const state = dev.state;
      const model = new SceneModel();
      state.shapes = [];
      const smoke = laid(state, k + 1, { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r }, { weapon: censer.id });
      model.tick(state, dev.events);
      for (const alpha of ALPHAS) {
        const items = shapesOf(model, state, alpha).filter((it) => it.id === smoke.id);
        expect(items.length).toBe(1);
        const it = items[0]!;
        expect(it.look).toBe(censer.id);
        expect(it.size).toBe(r);
        // The rules' middle of the circle, and with it the knight's place as this picture draws him (R48):
        // a painter lays the smoke round him between two ticks too.
        expect([it.x, it.y]).toEqual([state.rider.pos.x, state.rider.pos.y]);
        const rider = copy(model.list(state, alpha)).find(isKnight)!;
        expect([it.x2, it.y2]).toEqual([rider.x, rider.y]);
      }
    }
  });
});
