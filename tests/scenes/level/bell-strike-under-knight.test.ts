// A RED FOR ROW O2656 of what is owed (work/OWED.md rev 248, 40c2f970, on agent/phase2-map), written on main
// 57b00891 by floor reader 4, Dec 10, 2026. The row: "THE THUNDER BELL'S STRIKE IS DRAWN OVER THE KNIGHT WHERE THE
// FOE IT STRIKES STANDS AT HIM, AND HIS HORSE READS DARK BLUE UNDER THE LIGHTNING: A FAULT OF THE FIRST TEN
// MINUTES, SEEN BY THE EFFECTS' PAINTER ON TWO GAME STILLS, RULED BY THE LEAD", and the ruled cure as the row
// gives it: "the pair `thunder_bell` and `circle` is to be listed in `SHAPES_UNDER_THE_KNIGHT` of
// `src/scenes/level/kinds.ts`, under the knight and over every enemy and its marks, the failing test first".
//
// WHAT IS HELD HERE, on the list the scene gives a picture (src/scenes/level/model.ts, `list`), as
// tests/scenes/level/under-knight-shapes.test.ts holds the steel pulse and the frost breath: the Bell's strike
// circle (src/sim/weapons/thunder_bell.ts l.105, `show(f, 'bolt<n>', { kind: 'circle', ... })`), laid on a foe
// who stands at the knight, is listed UNDER the knight and OVER every enemy and its marks, live and kept
// alike, in every window of Phase 1. RED CONTROLS, green on main and to stay: a shape of the Bell's look that
// is no circle (the rules lay none) and another weapon's circle stay over the knight; a ground look stays
// under every enemy.
// ON MAIN 57b00891 (MEASURED by reading): `SHAPES_UNDER_THE_KNIGHT` (kinds.ts l.2128) holds five pairs and
// not this one, so the strike is listed after the rider's item.
// NOT HELD HERE: the pixels (the horse dark blue under the lightning); those are the effects' painter's
// picture of the same two places after the cure. The state is the scene's demo state with shapes laid by
// hand; every length is the knight's radius or a named time. No number of the game is typed.
// FOR THE BUILDER: tests/scenes/level/under-knight-shapes.test.ts l.93 lists the pairs of the row "alone";
// the cure adds a pair, so that line is his to move with it. Not touched here.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GROUND_SHAPE_LOOKS, isKnight, isShapeUnderTheKnight, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts } from './run';

/** The Bell's look: the weapon's own id (src/sim/weapons/thunder_bell.ts l.134). */
const BELL = 'thunder_bell';
/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
/** What the strike lies over: every body and the marks a body carries. */
const UNDER_IT: readonly ItemKind[] = ['gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health'];
const R = riderRadius();
/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const ORDER_TEST_MS = 60_000;

/** The ids of the shapes laid here, by what each is. */
const ID = { strike: 1, second: 2, bellCapsule: 3, starter: 4, ground: 5 } as const;
const STRIKES = [ID.strike, ID.second] as const;

function laid(state: State, id: number, weapon: string, shape: AnyShape): void {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: 'live', shape };
  state.shapes.push(sh);
}

/** The demo scene with a foe at the knight and the Bell's strike on him, a second strike beside, and three shapes that are not of the row. */
function begin(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(name));
  const state = dev.state;
  const { x, y } = state.rider.pos;
  // The foe the Bell strikes stands at the knight: the nearest living body is put a knight's radius from him.
  const foe = state.enemies[0]!;
  foe.pos = { x: x + R, y };
  foe.prev = { x: x + R, y };
  state.shapes = [];
  laid(state, ID.strike, BELL, { kind: 'circle', x: foe.pos.x, y: foe.pos.y, r: R * 2 });
  laid(state, ID.second, BELL, { kind: 'circle', x, y: y + R, r: R * 2 });
  laid(state, ID.bellCapsule, BELL, { kind: 'capsule', x0: x, y0: y, x1: x + R * 2, y1: y, r: R });
  laid(state, ID.starter, state.meta.start.loadout.starter, { kind: 'circle', x, y, r: R });
  laid(state, ID.ground, GROUND_SHAPE_LOOKS[0]!, { kind: 'circle', x, y, r: R });
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { state, model };
}

const shapeAt = (list: DrawItem[], id: number): number => list.findIndex((it) => it.kind === 'shape' && it.id === id);

/** The ruling's terms on one picture's list. */
function held(list: DrawItem[], where: string): void {
  const knight = list.findIndex(isKnight);
  expect(knight, where).toBeGreaterThanOrEqual(0);
  // The picture is a full one: bodies and a health mark.
  for (const kind of ['enemy', 'health'] as const) expect(list.some((it) => it.kind === kind), `${where}: ${kind}`).toBe(true);
  // Every shape laid is listed, each once.
  expect(list.filter((it) => it.kind === 'shape').map((it) => it.id).sort(), where).toEqual(Object.values(ID).sort());
  for (const id of STRIKES) {
    const at = shapeAt(list, id);
    expect(at, `${where}: the Bell's strike ${id} under the knight`).toBeLessThan(knight);
    for (const kind of UNDER_IT) for (const it of list.filter((i) => i.kind === kind)) {
      // The striking part of a body that winds up is laid over the knight (model.ts): it is no body under him.
      if (it.windPart === true) continue;
      expect(list.indexOf(it), `${where}: the Bell's strike ${id} over ${kind} ${it.id}`).toBeLessThan(at);
    }
  }
}

/** RED CONTROL: what is not of the ruled pair stays where it is. */
function controls(list: DrawItem[], where: string): void {
  const knight = list.findIndex(isKnight);
  expect(knight, where).toBeGreaterThanOrEqual(0);
  for (const id of [ID.bellCapsule, ID.starter]) expect(shapeAt(list, id), `${where}: shape ${id} over the knight`).toBeGreaterThan(knight);
  const ground = shapeAt(list, ID.ground);
  expect(ground, where).toBeGreaterThanOrEqual(0);
  for (const it of list.filter((i) => i.kind === 'enemy')) expect(list.indexOf(it), `${where}: the ground look under enemy ${it.id}`).toBeGreaterThan(ground);
}

describe('row O2656: the Thunder Bell\'s strike is listed under the knight and over every enemy and its marks', () => {
  it('the ruled pair: the Bell\'s look with a circle is a shape under the knight; the Bell\'s look with another kind is not', () => {
    expect(isShapeUnderTheKnight(BELL, 'circle')).toBe(true);
    expect(isShapeUnderTheKnight(BELL, 'capsule')).toBe(false);
    expect(isShapeUnderTheKnight(BELL, 'sector')).toBe(false);
  }, ORDER_TEST_MS);

  it('LIVE: the strike on a foe who stands at the knight is listed under the knight and over every enemy and its marks, in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      for (const alpha of ALPHAS) {
        const list = firsts(copy(model.list(state, alpha)));
        const where = `${name}, alpha ${alpha}`;
        held(list, where);
        for (const it of list) if (it.kind === 'shape') expect(it.keptUntil, where).toBeUndefined();
      }
    }
  }, ORDER_TEST_MS);

  it('KEPT: in the same place on the tick after it left the rules\' list', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      state.shapes = [];
      state.clock.tick++;
      state.run.gateTick++;
      model.tick(state, []);
      for (const alpha of ALPHAS) {
        const list = firsts(copy(model.list(state, alpha)));
        const where = `${name}, kept, alpha ${alpha}`;
        held(list, where);
        for (const it of list) if (it.kind === 'shape') expect(it.keptUntil, where).toBeGreaterThanOrEqual(state.clock.tick);
      }
    }
  }, ORDER_TEST_MS);

  it('RED CONTROL, green on main and to stay: a shape of the Bell\'s look that is no circle and another weapon\'s circle stay over the knight, a ground look under every enemy, live and kept', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      for (const alpha of ALPHAS) controls(firsts(copy(model.list(state, alpha))), `${name}, alpha ${alpha}`);
      state.shapes = [];
      state.clock.tick++;
      state.run.gateTick++;
      model.tick(state, []);
      for (const alpha of ALPHAS) controls(firsts(copy(model.list(state, alpha))), `${name}, kept, alpha ${alpha}`);
    }
  }, ORDER_TEST_MS);
});
