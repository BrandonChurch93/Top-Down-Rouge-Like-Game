// THE WAY THE KNIGHT'S FORWARD WEAPONS GO, in the scene (Brandon's word of Dec 5, 2026, 9:31 PM MT: "The
// character can only face left and right, and so many moves just come out in front of you. So I have no way
// to know where my attack is coming from"; the lead's order of 10:01 PM MT, (a), (b) and (c), and its ruling
// of 10:10 PM MT: "State tells it as rider.dir, a Vec of length 1, the last direction ridden, kept at a
// standstill, (1, 0) at a runs start"; game-plan/GAME-PLAN-systems.md l.92).
//  (a) the Lance's beam is listed under the knight and over every enemy, whichever way it lies;
//  (b) the places of the model that knew two sides read a direction of any angle: the sense a sweep turns
//      in, the flash of the Charge's block, a blow and a hit that have no way of their own;
//  (c) the quiet mark of his facing: one item, laid from the direction the state tells.
// The state is the scene's demo state with shapes laid by hand. A direction is a pair of length 1 made of
// 0, 1 and the root of a half: no number of the game. No number of the game is typed.
import { afterEach, describe, expect, it } from 'vitest';
import { atan2 } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { ticksOf, wayForward } from '../../../src/sim/contract/index';
import type { AnyShape, Barrier, Bounds, Overlay, SimEvent, State, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { aimAngle, angleOfWay } from '../../../src/scenes/level/aim';
import * as aim from '../../../src/scenes/level/aim';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import {
  BARRIER, BREATH_FROM_THE_MUZZLE, CHARGE_BLOCK, CHARGE_LOOK, CHARGE_SHIELD_SHAPE, DAMAGE_CLASSES, FACING_MARK, FACING_MARK_LOOK, HORN_LOOK, MAP_WALL,
  SHAPES_UNDER_THE_KNIGHT,
  asWorldItem, isKnight, isShapeUnderTheKnight, riderRadius,
} from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { BARRIER_FOOT_FORM, STONE_FOOT_CLASSES, STONE_FOOT_FORM, WALL_FOOT_FORM } from '../../../src/scenes/level/wall-foot';
import { ANY, register, unregister } from '../../../src/world/index';
import { aimAt, muzzleAt } from '../../../src/world/rider/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts } from './run';

/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const AIM_TEST_MS = 60_000;
/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
const R = riderRadius();
/** How near two places worked two ways are held: the digits after the point. No number of the game. */
const CLOSE = 12;
/** The Lance's look: its id among the weapons (src/sim/weapons/knight_lance.ts). A name, no number. */
const LANCE = 'knight_lance';
const H = Math.SQRT1_2;
/** The ways he rides: along the field's width, up, down, and the four aslant. Each of length 1. */
const WAYS: readonly (readonly [name: string, way: Vec])[] = [
  ['right', { x: 1, y: 0 }], ['left', { x: -1, y: 0 }], ['up', { x: 0, y: -1 }], ['down', { x: 0, y: 1 }],
  ['up and right', { x: H, y: -H }], ['up and left', { x: -H, y: -H }], ['down and right', { x: H, y: H }], ['down and left', { x: -H, y: H }],
];
/** The ways that are not along the field's width: what two sides could not say. */
const NOT_LEVEL = WAYS.filter(([, w]) => w.y !== 0);
/** What the beam lies over: every body and the marks a body carries. */
const UNDER_IT: readonly ItemKind[] = ['gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health'];

/** A direction turned a quarter: another way than `way`, of the same length. */
const turned = (way: Vec): Vec => ({ x: -way.y, y: way.x });
/**
 * The state told a direction as the rules tell it: by State's word `rider.dir` (kit/addenda/036, rule 1). The
 * rider's private pair is laid ANOTHER way, a quarter turned: no reader reads it, and a reading that did
 * would be seen. His picture's side follows as the rider's step sets it; no side is told.
 */
function ride(state: State, way: Vec): void {
  const r = state.rider;
  r.dir = { ...way };
  const other = turned(way);
  r.own['dirX'] = other.x;
  r.own['dirY'] = other.y;
  if (way.x !== 0) r.facing = way.x > 0 ? 1 : -1;
  delete r.faceTold;
}

function laid(state: State, id: number, weapon: string, shape: AnyShape, phase: WeaponShape['phase'] = 'live'): void {
  const tick = state.clock.tick;
  state.shapes.push({ id, slot: 0, weapon, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase, shape });
}

function begin(name: (typeof PHASE_1_WINDOWS)[number] = PHASE_1_WINDOWS[0]): { state: State; model: SceneModel; events: SimEvent[] } {
  const dev = demoScene(aspectOf(name));
  dev.state.shapes = [];
  return { state: dev.state, model: new SceneModel(), events: dev.events };
}

const knightAt = (list: readonly DrawItem[]): number => list.findIndex(isKnight);
const shapeAt = (list: readonly DrawItem[], id: number): number => list.findIndex((it) => it.kind === 'shape' && it.id === id);
const marks = (list: readonly DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'warning' && it.look === FACING_MARK_LOOK);

const painted: [kind: 'warning' | 'rider', look: string, form: string][] = [];
/** A painter of a test's own for the quiet mark: the model lists the mark only where one of that very look answers. */
function paintTheMark(): void {
  const nothing: WorldPainter = () => undefined;
  register('warning', FACING_MARK_LOOK, '', nothing);
  painted.push(['warning', FACING_MARK_LOOK, '']);
}
afterEach(() => { for (const p of painted.splice(0)) unregister(...p); });

const feetPainted: [look: string, form: string][] = [];
/**
 * Painters of a test's own for the feet (the keeper's row O4052): the model lists the foot of a standing
 * stone and of a raised barrier only where a painter of the foot's own answers, another one than the look's
 * (model.ts; wall-foot.ts). Each is a function of its own; no painter of the look itself is named. The foot
 * of a map's wall asks no painter: it is listed where the field has a legal ground.
 */
function paintTheFeet(): void {
  for (const cls of STONE_FOOT_CLASSES) {
    register('solid', cls, STONE_FOOT_FORM, () => undefined);
    feetPainted.push([cls, STONE_FOOT_FORM]);
  }
  register('solid', BARRIER, BARRIER_FOOT_FORM, () => undefined);
  feetPainted.push([BARRIER, BARRIER_FOOT_FORM]);
}
afterEach(() => { for (const [look, form] of feetPainted.splice(0)) unregister('solid', look, form); });

describe('the direction the knight\'s forward weapons take, as the scene reads it (aim.ts)', () => {
  it('reads State\'s word rider.dir and never the rider\'s private pair (addendum 036, rule 1); a side the player tells stands over it, level (rules 2 and 5)', () => {
    for (const [name, way] of WAYS) {
      const { state } = begin();
      ride(state, way);
      // RED CONTROL of the bed: the private pair says another way.
      expect({ x: state.rider.own['dirX'], y: state.rider.own['dirY'] }, `${name}: the pair`).not.toEqual(way);
      expect(aimAngle(state), name).toBe(way.y === 0 ? (way.x > 0 ? 0 : Math.PI) : atan2(way.y, way.x));
      // The player tells a side (R101; GAME-PLAN-systems.md l.93): that side, level, whatever was ridden and
      // whichever side his picture shows on this tick.
      for (const side of [1, -1] as const) {
        for (const shown of [1, -1] as const) {
          state.rider.faceTold = side;
          state.rider.facing = shown;
          expect(aimAngle(state), `${name}, the side ${side} told, his picture's side ${shown}`).toBe(side > 0 ? 0 : Math.PI);
        }
      }
    }
  }, AIM_TEST_MS);

  it('is the contract\'s ONE function of the way forward (addendum 036, rule 5; src/sim/contract/state.ts, wayForward): in every state the scene\'s angle is its angle, a told bearing too, and aim.ts keeps no rule of its own', () => {
    for (const [name, way] of WAYS) {
      const { state } = begin();
      ride(state, way);
      expect(aimAngle(state), name).toBe(angleOfWay(wayForward(state)));
      // A bearing told beside the side (Rider.faceToldDir, T51): every way of WAYS that lies on the told side.
      for (const [told, bearing] of WAYS) {
        if (bearing.x === 0) continue;
        state.rider.faceTold = bearing.x > 0 ? 1 : -1;
        state.rider.faceToldDir = { ...bearing };
        expect(wayForward(state), `${name}, ${told} told`).toEqual(bearing);
        expect(aimAngle(state), `${name}, ${told} told`).toBe(angleOfWay(bearing));
        delete state.rider.faceToldDir;
        expect(aimAngle(state), `${name}, the side of ${told} told alone`).toBe(bearing.x > 0 ? 0 : Math.PI);
        delete state.rider.faceTold;
        expect(aimAngle(state), `${name}, nothing told again`).toBe(angleOfWay(way));
      }
    }
    // No rule of the way stands in aim.ts beside the contract's: what it gives is the angle alone.
    expect(Object.keys(aim).sort()).toEqual(['aimAngle', 'angleOfWay']);
  }, AIM_TEST_MS);
});

describe('(a) the Lance\'s beam is listed under the knight, whichever way it lies', () => {
  const ID = { lance: 1, tell: 2, charge: 3, other: 4 } as const;
  const UNDER_HIM = [ID.lance, ID.tell, ID.charge] as const;

  function held(list: DrawItem[], where: string): void {
    const knight = knightAt(list);
    expect(knight, where).toBeGreaterThanOrEqual(0);
    for (const kind of ['enemy', 'health'] as const) expect(list.some((it) => it.kind === kind), `${where}: ${kind}`).toBe(true);
    expect(list.filter((it) => it.kind === 'shape').map((it) => it.id).sort(), where).toEqual(Object.values(ID).sort());
    for (const id of UNDER_HIM) {
      const at = shapeAt(list, id);
      expect(at, `${where}: shape ${id} under the knight`).toBeLessThan(knight);
      for (const kind of UNDER_IT) for (const it of list.filter((i) => i.kind === kind)) {
        // The striking part of a body that winds up is laid over the knight (model.ts): it is no body under him.
        if (it.windPart === true) continue;
        expect(list.indexOf(it), `${where}: shape ${id} over ${kind} ${it.id}`).toBeLessThan(at);
      }
    }
    // RED CONTROL: a capsule of another weapon stays over the knight.
    expect(shapeAt(list, ID.other), `${where}: another weapon's capsule over the knight`).toBeGreaterThan(knight);
  }

  it('names the Lance\'s capsule and the Charge\'s capsule in the row, and not their circles', () => {
    expect(isShapeUnderTheKnight(LANCE, 'capsule')).toBe(true);
    expect(isShapeUnderTheKnight(CHARGE_LOOK, 'capsule')).toBe(true);
    expect(SHAPES_UNDER_THE_KNIGHT.filter(([look]) => look === LANCE || look === CHARGE_LOOK).map(([look, shape]) => `${look} ${shape}`).sort()).toEqual([`${LANCE} capsule`, `${CHARGE_LOOK} capsule`].sort());
    // The Sunder's burst at the line's far end and the Charge's wave are no beam through his picture.
    expect(isShapeUnderTheKnight(LANCE, 'circle')).toBe(false);
    expect(isShapeUnderTheKnight(CHARGE_LOOK, 'circle')).toBe(false);
    expect(isShapeUnderTheKnight(CHARGE_LOOK, CHARGE_SHIELD_SHAPE)).toBe(false);
  }, AIM_TEST_MS);

  it('lists the beam LIVE and KEPT under the knight and over every enemy and its marks, riding every way, in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      for (const [wayName, way] of WAYS) {
        const { state, model, events } = begin(name);
        ride(state, way);
        const { x, y } = state.rider.pos;
        // The lane as the rules lay it: from his place on the ground, along the way he rides.
        const lane: AnyShape = { kind: 'capsule', x0: x, y0: y, x1: x + way.x * R * 4, y1: y + way.y * R * 4, r: R / 2 };
        laid(state, ID.lance, LANCE, lane);
        laid(state, ID.tell, LANCE, lane, 'tell');
        laid(state, ID.charge, CHARGE_LOOK, lane);
        laid(state, ID.other, state.meta.start.loadout.starter === LANCE ? 'longbow' : state.meta.start.loadout.starter, lane);
        model.tick(state, events);
        for (const alpha of ALPHAS) held(firsts(copy(model.list(state, alpha))), `${name}, riding ${wayName}, live, alpha ${alpha}`);
        state.shapes = [];
        state.clock.tick++;
        state.run.gateTick++;
        model.tick(state, []);
        for (const alpha of ALPHAS) {
          const list = firsts(copy(model.list(state, alpha)));
          const where = `${name}, riding ${wayName}, kept, alpha ${alpha}`;
          // The Charge's armed capsule is not kept (kinds.ts, CHARGE_ARMED); every shape here is live or kept as its look has it.
          for (const id of [ID.lance, ID.charge] as const) {
            const at = shapeAt(list, id);
            if (at < 0) continue;
            expect(at, `${where}: shape ${id} under the knight`).toBeLessThan(knightAt(list));
          }
          expect(shapeAt(list, ID.lance), `${where}: the beam is kept on`).toBeGreaterThanOrEqual(0);
        }
      }
    }
  }, AIM_TEST_MS);
});

describe('(a) and the Frost Horn\'s cone with it (the lead\'s ruling of Dec 5, 2026, 11:55 PM MT: "Frost Horns cone joins the shapes under the knight in T51, yes")', () => {
  const ID = { cone: 1, evolved: 2, ring: 3, other: 4 } as const;
  const UNDER_HIM = [ID.cone, ID.evolved] as const;
  /** A cone's half opening: a share of a turn, no number of the game. */
  const HALF = Math.PI / 6;

  function held(list: DrawItem[], where: string, kept: boolean): void {
    const knight = knightAt(list);
    expect(knight, where).toBeGreaterThanOrEqual(0);
    for (const kind of ['enemy', 'health'] as const) expect(list.some((it) => it.kind === kind), `${where}: ${kind}`).toBe(true);
    if (!kept) expect(list.filter((it) => it.kind === 'shape').map((it) => it.id).sort(), where).toEqual(Object.values(ID).sort());
    for (const id of UNDER_HIM) {
      const at = shapeAt(list, id);
      expect(at, `${where}: the cone ${id} is listed`).toBeGreaterThanOrEqual(0);
      expect(at, `${where}: the cone ${id} under the knight`).toBeLessThan(knight);
      for (const kind of UNDER_IT) for (const it of list.filter((i) => i.kind === kind)) {
        // The striking part of a body that winds up is laid over the knight (model.ts): it is no body under him.
        if (it.windPart === true) continue;
        expect(list.indexOf(it), `${where}: the cone ${id} over ${kind} ${it.id}`).toBeLessThan(at);
      }
    }
    // RED CONTROL: the Horn's shape of another kind and another weapon's cone stay over the knight.
    for (const id of [ID.ring, ID.other] as const) {
      const at = shapeAt(list, id);
      if (kept && at < 0) continue;
      expect(at, `${where}: shape ${id} over the knight`).toBeGreaterThan(knight);
    }
  }

  it('names the Horn\'s sector in the row, and no other shape of it', () => {
    expect(isShapeUnderTheKnight(HORN_LOOK, 'sector')).toBe(true);
    expect(SHAPES_UNDER_THE_KNIGHT.filter(([look]) => look === HORN_LOOK).map(([look, shape]) => `${look} ${shape}`)).toEqual([`${HORN_LOOK} sector`]);
    expect(isShapeUnderTheKnight(HORN_LOOK, 'circle')).toBe(false);
    expect(isShapeUnderTheKnight(HORN_LOOK, 'capsule')).toBe(false);
  }, AIM_TEST_MS);

  it('lists the cone, plain and evolved, LIVE and KEPT under the knight and over every enemy and its marks, riding every way, in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      for (const [wayName, way] of WAYS) {
        const { state, model, events } = begin(name);
        ride(state, way);
        const { x, y } = state.rider.pos;
        // The cone as the rules lay it (src/sim/weapons/frost_horn.ts): from his place on the ground, about the way he rides.
        const cone: AnyShape = { kind: 'sector', x, y, rInner: 0, rOuter: R * 4, dir: angleOfWay(way), halfAngle: HALF };
        laid(state, ID.cone, HORN_LOOK, cone);
        laid(state, ID.evolved, HORN_LOOK, cone);
        state.shapes[state.shapes.length - 1]!.form = 'evolved';
        laid(state, ID.ring, HORN_LOOK, { kind: 'circle', x, y, r: R * 2 });
        laid(state, ID.other, state.meta.start.loadout.starter === HORN_LOOK ? LANCE : state.meta.start.loadout.starter, cone);
        model.tick(state, events);
        for (const alpha of ALPHAS) held(firsts(copy(model.list(state, alpha))), `${name}, riding ${wayName}, live, alpha ${alpha}`, false);
        state.shapes = [];
        state.clock.tick++;
        state.run.gateTick++;
        model.tick(state, []);
        for (const alpha of ALPHAS) held(firsts(copy(model.list(state, alpha))), `${name}, riding ${wayName}, kept, alpha ${alpha}`, true);
      }
    }
  }, AIM_TEST_MS);
});

describe('(b) the places of the model that knew two sides read a direction of any angle', () => {
  /** A sweep's half opening, and how far its middle lies to a side of the way he rides: shares of a turn, no number of the game. */
  const HALF = Math.PI / 4;
  const ASIDE = Math.PI / 3;

  /** The sense the model gives a sector whose middle lies `turn` from the way he rides. */
  function senseOf(way: Vec, turn: number): 1 | -1 {
    const { state, model, events } = begin();
    ride(state, way);
    const { x, y } = state.rider.pos;
    laid(state, 1, 'greatsword', { kind: 'sector', x, y, rInner: 0, rOuter: R * 3, dir: angleOfWay(way) + turn, halfAngle: HALF });
    model.tick(state, events);
    const live = firsts(copy(model.list(state, 0))).find((it) => it.kind === 'shape' && it.id === 1)!;
    // Kept on after it left the rules' list, the sense is the one it had.
    state.shapes = [];
    state.clock.tick++;
    state.run.gateTick++;
    model.tick(state, []);
    const kept = firsts(copy(model.list(state, 0))).find((it) => it.kind === 'shape' && it.id === 1);
    if (kept) expect(kept.facing).toBe(live.facing);
    return live.facing;
  }

  it('A SWEEP: a cut whose middle lies to one side of the way he rides turns one way, to the other side the other way, as riding to the right has it', () => {
    const right = WAYS[0]![1];
    const toOne = senseOf(right, ASIDE);
    const toOther = senseOf(right, -ASIDE);
    // RED CONTROL: riding to the right, the two sides turn two ways.
    expect(toOne).not.toBe(toOther);
    for (const [name, way] of WAYS) {
      expect(senseOf(way, ASIDE), `riding ${name}, the cut to one side`).toBe(toOne);
      expect(senseOf(way, -ASIDE), `riding ${name}, the cut to the other side`).toBe(toOther);
    }
  }, AIM_TEST_MS);

  it('THE CHARGE\'S BLOCK: the flash\'s angle is the way he rides', () => {
    for (const [name, way] of WAYS) {
      const { state, model, events } = begin();
      ride(state, way);
      model.tick(state, events);
      state.clock.tick++;
      model.tick(state, [{ type: 'weaponFired', tick: state.clock.tick, slot: 1, weapon: CHARGE_LOOK, form: 'fusion', beat: CHARGE_BLOCK, pos: { ...state.rider.pos } }]);
      const got = copy(model.list(state, 0)).filter((it) => it.kind === 'shape' && it.look === CHARGE_LOOK && it.shape === CHARGE_SHIELD_SHAPE);
      expect(got.length, `riding ${name}`).toBe(1);
      expect(got[0]!.state, `riding ${name}`).toBe(CHARGE_BLOCK);
      expect(got[0]!.angle, `riding ${name}`).toBe(angleOfWay(way));
    }
  }, AIM_TEST_MS);

  it('A BLOW THAT LANDED ON HIS OWN PLACE has the way he rides; A HIT NO BODY DEALT throws him against it', () => {
    for (const [name, way] of WAYS) {
      const { state, model, events } = begin();
      ride(state, way);
      model.tick(state, events);
      state.clock.tick++;
      const tick = state.clock.tick;
      const body = state.enemies.find((e) => !e.gone)!;
      model.tick(state, [
        { type: 'enemyHit', tick, id: body.id, weapon: state.meta.start.loadout.starter, amount: 1, crit: false, pos: { ...state.rider.pos } },
        { type: 'riderHit', tick, class: DAMAGE_CLASSES[0]!, raw: 1, taken: 1, attack: '', from: -1 },
      ]);
      const list = copy(model.list(state, 0));
      const spark = list.find((it) => it.kind === 'spark' && it.x === state.rider.pos.x && it.y === state.rider.pos.y);
      expect(spark, `riding ${name}: the spark`).toBeDefined();
      expect(spark!.angle, `riding ${name}: the spark's way`).toBe(angleOfWay(way));
      const knight = list[knightAt(list)]!;
      expect(knight.hitAt, `riding ${name}`).toBe(tick);
      expect(knight.angle, `riding ${name}: the hit's throw`).toBe(angleOfWay({ x: -way.x, y: -way.y }));
    }
  }, AIM_TEST_MS);
});

describe('where a forward weapon\'s picture begins: the breath leaves the muzzle turned to the way it goes (the lead\'s word of Dec 5, 2026, 10:08 PM MT)', () => {
  const [FROST, SECTOR] = BREATH_FROM_THE_MUZZLE;
  const BREATH = 1;

  it('LIVE and KEPT: the breath\'s second place is the knight\'s painter\'s aimAt for the breath\'s own direction, riding every way; along the field\'s width it is the muzzle as painted', () => {
    register('rider', ANY, ANY, () => undefined);
    painted.push(['rider', ANY, ANY]);
    for (const [name, way] of WAYS) {
      const { state, model, events } = begin();
      ride(state, way);
      const { x, y } = state.rider.pos;
      // The breath as the rules lay it: rooted at his place on the ground, its middle the way he rides.
      laid(state, BREATH, FROST, { kind: SECTOR, x, y, rInner: 0, rOuter: R * 2, dir: angleOfWay(way), halfAngle: Math.PI / 6 });
      model.tick(state, events);
      const held = (list: readonly DrawItem[], now: number, where: string): void => {
        const knight = list[knightAt(list)]!;
        const breath = list.find((o) => o.kind === 'shape' && o.id === BREATH)!;
        expect(breath, where).toBeDefined();
        const start = aimAt(asWorldItem(knight), now, way, 'muzzle');
        expect(start, where).not.toBeNull();
        expect(breath.x2 - breath.x, `${where}: along`).toBeCloseTo(start!.x - knight.x, CLOSE);
        expect(breath.y2 - breath.y, `${where}: down the screen`).toBeCloseTo(start!.y - knight.y, CLOSE);
        // Along the field's width, to the side he faces: the muzzle as painted, as before.
        const muzzle = muzzleAt(asWorldItem(knight), now)!;
        if (way.y === 0 && way.x === knight.facing) {
          expect(start!.x, `${where}: level`).toBeCloseTo(muzzle.x, CLOSE);
          expect(start!.y, `${where}: level`).toBeCloseTo(muzzle.y, CLOSE);
        } else {
          // RED CONTROL: ridden up, down or aslant, or gone to the side he no longer faces, it is another place than the muzzle at his side.
          expect(Math.hypot(start!.x - muzzle.x, start!.y - muzzle.y), `${where}: not at his side`).toBeGreaterThan(0);
        }
      };
      for (const alpha of ALPHAS) held(copy(model.list(state, alpha)), state.clock.tick + alpha, `riding ${name}, live, alpha ${alpha}`);
      // Kept on after it left the rules' list, it begins where its own direction says, whichever way he rides now.
      state.shapes = [];
      state.clock.tick++;
      model.tick(state, []);
      ride(state, WAYS[0]![1]);
      const list = copy(model.list(state, 0));
      expect(list.find((o) => o.kind === 'shape' && o.id === BREATH)!.keptUntil, `riding ${name}: the breath is a kept one`).toBeDefined();
      held(list, state.clock.tick, `riding ${name}, kept`);
    }
  }, AIM_TEST_MS);
});

describe('(c) the quiet mark of his facing', () => {
  it('is ONE item of kind warning and the look of its own, at the knight\'s shown place, its angle the way he rides, its size his radius; listed before the first danger mark and every body', () => {
    expect(FACING_MARK).toBe(true);
    paintTheMark();
    for (const name of PHASE_1_WINDOWS) {
      for (const [wayName, way] of WAYS) {
        const { state, model, events } = begin(name);
        ride(state, way);
        model.tick(state, events);
        for (const alpha of ALPHAS) {
          const list = copy(model.list(state, alpha));
          const where = `${name}, riding ${wayName}, alpha ${alpha}`;
          const got = marks(list);
          expect(got.length, where).toBe(1);
          const mark = got[0]!;
          const knight = list[knightAt(list)]!;
          expect({ x: mark.x, y: mark.y, size: mark.size }, where).toEqual({ x: knight.x, y: knight.y, size: knight.size });
          expect(mark.angle, where).toBe(angleOfWay(way));
          expect({ id: mark.id, form: mark.form, facing: mark.facing, line: mark.line }, where).toEqual({ id: 0, form: '', facing: 1, line: undefined });
          // Over the floor and what lies flat on it as a foot (a wall's foot, a barrier's foot, the shadow of
          // a block that falls: each a solid with a form of its own); under every danger mark, every warning of
          // another look and everything that stands or lies loose: a body, a solid, a prop, a ring, his own item.
          const at = list.indexOf(mark);
          for (const it of list) {
            if (it === mark) continue;
            const where2 = `${where}: ${it.kind} ${it.id} (${it.look}, ${it.form})`;
            if (it.kind === 'ground') expect(list.indexOf(it), where2).toBeLessThan(at);
            else if (it.kind === 'solid' && it.form !== '') continue;
            else expect(list.indexOf(it), where2).toBeGreaterThan(at);
          }
          // The picture is a full one: danger marks and bodies stand in it.
          for (const kind of ['hazard', 'enemy', 'rider'] as const) expect(list.some((i) => i.kind === kind), `${where}: ${kind}`).toBe(true);
        }
      }
    }
  }, AIM_TEST_MS);

  // THE KEEPER'S ROW O4052 (Dec 14, 2026): the case above steps over every solid that has a form of its
  // own, names no painter of a foot and lays no legal ground, so no line asked the mark against a foot,
  // though the model lays it right after the feet (model.ts: the feet of a map's walls, of the standing
  // stones, of the raised barriers, the shadow of a block that falls; then the mark). Here feet are in the
  // picture and each is asked before the mark:
  //  - the feet of a map's walls, by a legal ground set by hand, the middle half of the view each way, as
  //    edge-order.test.ts and standing-under-clock.test.ts set one;
  //  - the feet of the standing stones, the demo state's own;
  //  - the foot of a raised barrier, laid by hand as the field holds one: its lengths are his radius, it
  //    lasts the stretch a shape of this file lasts (`laid`).
  // PICK (the scene builder's, Dec 14, 2026; the row O4052 says "the feet" and not which): the three feet
  // above are asked, and the shadow of a block that falls is NOT ASKED HERE. It is listed only while a
  // Block Drop is in the state, which takes a ride of the real loop into that fight, and this file reads
  // the list of a state laid by hand and rides no loop. Its home is block-drop-shadow.test.ts, which
  // rides that fight. To undo: floor reader 2's or the lead's word; then a line of the shadow is added.
  it('lies over the feet: the foot of each of the map\'s walls, of each standing stone and of a raised barrier in the picture is listed before the mark (row O4052)', () => {
    expect(FACING_MARK).toBe(true);
    paintTheMark();
    paintTheFeet();
    const isWallFoot = (it: DrawItem): boolean => it.kind === 'solid' && it.look === MAP_WALL && it.form === WALL_FOOT_FORM;
    const isStoneFoot = (it: DrawItem): boolean => it.kind === 'solid' && it.form === STONE_FOOT_FORM && (STONE_FOOT_CLASSES as readonly string[]).includes(it.look);
    for (const name of PHASE_1_WINDOWS) {
      const { state, model, events } = begin(name);
      ride(state, NOT_LEVEL[0]![1]);
      const v = state.view;
      const bounds: Bounds = { x0: v.x - v.w / 4, y0: v.y - v.h / 4, x1: v.x + v.w / 4, y1: v.y + v.h / 4 };
      state.field.bounds = bounds;
      const at0 = state.rider.pos;
      const row: Barrier = {
        id: -1 - (state.field.barriers?.length ?? 0), class: 'barrier', shape: { kind: 'capsule', x: at0.x, y: at0.y + R * 2, hx: R * 6, hy: 0, r: R / 2 },
        until: state.clock.tick + ticksOf(settingNumber('arrival_grace_s')), owner: 'boss',
      };
      state.field.barriers = [row, ...(state.field.barriers ?? [])];
      model.tick(state, events);
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const where = `${name}, alpha ${alpha}`;
        const got = marks(list);
        expect(got.length, where).toBe(1);
        const at = list.indexOf(got[0]!);
        // THE PREMISE: feet of the three kinds are in the picture, so that the line below passes on no empty list.
        const wallFeet = list.filter(isWallFoot);
        const stoneFeet = list.filter(isStoneFoot);
        const barrierFeet = list.filter((it) => it.kind === 'solid' && it.look === BARRIER && it.form === BARRIER_FOOT_FORM && it.id === row.id);
        expect(wallFeet.length, `${where}: the feet of the map's walls`).toBeGreaterThan(0);
        expect(stoneFeet.length, `${where}: the feet of the standing stones`).toBeGreaterThan(0);
        expect(barrierFeet.length, `${where}: the foot of the raised barrier`).toBe(1);
        // THE ROW: every foot lies under the mark.
        for (const foot of [...wallFeet, ...stoneFeet, ...barrierFeet]) expect(list.indexOf(foot), `${where}: the foot of ${foot.look} ${foot.id}`).toBeLessThan(at);
      }
    }
  }, AIM_TEST_MS);

  it('stays with him at a standstill, and follows a side the player tells', () => {
    paintTheMark();
    const { state, model, events } = begin();
    const [, up] = NOT_LEVEL[0]!;
    ride(state, up);
    state.rider.vel = { x: 0, y: 0 };
    state.rider.prev = { ...state.rider.pos };
    model.tick(state, events);
    expect(marks(copy(model.list(state, 0)))[0]!.angle).toBe(angleOfWay(up));
    state.rider.faceTold = -1;
    state.rider.facing = -1;
    expect(marks(copy(model.list(state, 0)))[0]!.angle).toBe(Math.PI);
  }, AIM_TEST_MS);

  it('a told side with a ride straight up: the mark lies level to the told side (the lead\'s order of Dec 5, 2026, 10:44 PM MT; addendum 036, rules 2 and 5)', () => {
    paintTheMark();
    const up = WAYS.find(([, w]) => w.x === 0 && w.y < 0)![1];
    for (const side of [1, -1] as const) {
      // His picture's side on the tick may be the other one: the mark goes by the side told.
      for (const shown of [1, -1] as const) {
        const { state, model, events } = begin();
        ride(state, up);
        model.tick(state, events);
        // RED CONTROL: with no side told the mark points straight up.
        expect(marks(copy(model.list(state, 0)))[0]!.angle, `no side told`).toBe(angleOfWay(up));
        state.rider.faceTold = side;
        state.rider.facing = shown;
        model.tick(state, []);
        for (const alpha of ALPHAS) {
          const mark = marks(copy(model.list(state, alpha)));
          expect(mark.length, `the side ${side} told, his picture's side ${shown}, alpha ${alpha}`).toBe(1);
          expect(mark[0]!.angle, `the side ${side} told, his picture's side ${shown}, alpha ${alpha}`).toBe(side > 0 ? 0 : Math.PI);
        }
      }
    }
  }, AIM_TEST_MS);

  it('is shown where the bar under his mount is shown and hidden where it is hidden (addendum 036, rule 8): none in the death moment, none while the Revive prompt is up, there under a level-up hand; the player\'s choice of the bar does not take it', () => {
    paintTheMark();
    const up = NOT_LEVEL[0]![1];
    const one = (model: SceneModel, state: State): number => marks(copy(model.list(state, 0))).length;
    // The death moment: the run ended by death (the rules' own word), and no health left.
    for (const hp of [0, 1] as const) {
      const { state, model, events } = begin();
      ride(state, up);
      state.rider.hp = state.rider.maxHp * hp;
      model.tick(state, events);
      expect(one(model, state), `alive, health ${hp}`).toBe(hp > 0 ? 1 : 0);
      state.run.end = { route: 'death', tick: state.clock.tick, bankedGold: 0, runLevel: state.xp.level, kills: state.stats.kills };
      expect(one(model, state), `the death moment, health ${hp}`).toBe(0);
    }
    const { state, model, events } = begin();
    ride(state, up);
    model.tick(state, events);
    // RED CONTROL: riding, with no overlay, it is there.
    expect(one(model, state)).toBe(1);
    // The Revive prompt, as the rider's rules lay it (src/sim/rider/index.ts).
    const prompt: Overlay = { kind: 'revive', inputFrom: state.run.gateTick };
    state.run.overlay = prompt;
    expect(one(model, state), 'the Revive prompt').toBe(0);
    state.run.overlay = null;
    expect(one(model, state), 'the prompt closed').toBe(1);
    // A level-up hand, as the cards' rules lay one, with no card: the field stands under it, the mark with it.
    const hand: Overlay = { kind: 'hand', handNo: state.xp.level, level: state.xp.level, cost: state.xp.level, cards: [], inputFrom: state.run.gateTick, banishAsk: null, op: state.run.gateTick };
    state.run.overlay = hand;
    expect(one(model, state), 'a level-up hand').toBe(1);
    state.run.overlay = null;
    // The player's Health bar under mount, off: the bar's own setting, no setting of the mark (rule 8: "No setting for the player is added").
    model.setMountHealthBar(false);
    expect(one(model, state), 'the bar off by the player').toBe(1);
    model.setMountHealthBar(null);
  }, AIM_TEST_MS);

  it('RED CONTROL: is not listed where no painter of that very look answers', () => {
    const { state, model, events } = begin();
    ride(state, NOT_LEVEL[0]![1]);
    model.tick(state, events);
    expect(marks(copy(model.list(state, 0)))).toEqual([]);
    // A painter of every look of the kind is not one of the mark's own.
    const any: WorldPainter = () => undefined;
    register('warning', ANY, ANY, any);
    painted.push(['warning', ANY, ANY]);
    expect(marks(copy(model.list(state, 0)))).toEqual([]);
  }, AIM_TEST_MS);
});
