// kit/REQUESTS.md R112 and R122 (the knight's painter's MUZZLE 2; the lead's order of Dec 4, 2026, 4:00 PM
// MT): "The muzzle's point is handed with the breath, so that the frost breath is laid from the mount's
// muzzle as the knight's pictures name it (the scene's word is `muzzleAt`)." The breath's painter reads it
// in the item's second place (src/world/effects/mutations.ts, frostBreath: "x2, y2 = THE MUZZLE'S POINT in
// the picture where the scene names one (another place than x, y), else the knight's place").
// The state is the scene's demo state with the breath laid by hand; every length is the knight's radius or
// a named time, and the muzzle's point is the knight's painter's own answer (src/world/rider/index.ts,
// muzzleAt) for the rider's item of the same list. No number of the game is typed.
import { afterEach, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { BREATH_FROM_THE_MUZZLE, asWorldItem, isKnight, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { muzzleAt } from '../../../src/world/rider/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A made-up state that reads no file: the machine's time for it. No number of the game. */
const TEST_MS = 60_000;
/** Places a picture is asked at between two ticks. No number of the game. */
const ALPHAS = [0, 1 / 2, 1] as const;
const R = riderRadius();
const [FROST, SECTOR] = BREATH_FROM_THE_MUZZLE;
const BREATH_ID = 1;

let painted = false;
function paintRider(): void {
  register('rider', ANY, ANY, () => {});
  painted = true;
}
afterEach(() => {
  if (painted) unregister('rider', ANY, ANY);
  painted = false;
});

function begin(): { state: State; model: SceneModel; breath: WeaponShape } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  const { x, y } = state.rider.pos;
  const tick = state.clock.tick;
  // A made-up opening: no number of the game.
  const breath: WeaponShape = { id: BREATH_ID, slot: 0, weapon: FROST, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: 'live', shape: { kind: SECTOR, x, y, rInner: 0, rOuter: R * 2, dir: 0, halfAngle: Math.PI / 4 } };
  state.shapes = [breath];
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { state, model, breath };
}

const breathOf = (list: readonly DrawItem[]): DrawItem => list.find((o) => o.kind === 'shape' && o.id === BREATH_ID)!;

/** The breath's second place is its own point moved by the muzzle's offset from the knight's shown place. */
function held(list: readonly DrawItem[], now: number, where: string): void {
  const knight = list.find(isKnight)!;
  const breath = breathOf(list);
  expect(breath, where).toBeDefined();
  const muzzle = muzzleAt(asWorldItem(knight), now);
  expect(muzzle, where).not.toBeNull();
  // The muzzle is no point of the ground under him: it stands ahead of his place and over it.
  expect(Math.hypot(muzzle!.x - knight.x, muzzle!.y - knight.y), where).toBeGreaterThan(0);
  expect(breath.x2 - breath.x, `${where}: along`).toBeCloseTo(muzzle!.x - knight.x, 12);
  expect(breath.y2 - breath.y, `${where}: down the screen`).toBeCloseTo(muzzle!.y - knight.y, 12);
}

describe('the breath\'s second place is the mount\'s muzzle (R112, R122)', () => {
  it('LIVE: at every share between two ticks the breath names the muzzle of the knight\'s item of the same list, as the knight\'s painter answers it; with the knight turned the other way too', () => {
    paintRider();
    const { state, model, breath } = begin();
    for (const facing of [1, -1] as const) {
      state.rider.facing = facing;
      // The breath goes the way he faces, as the rules lay it (src/sim/weapons/mutation.ts, `frost`): since the
      // lead's word of Dec 5, 2026, 10:08 PM MT it begins by its own direction (aim-way.test.ts), which along
      // the field's width, to the side he faces, is the muzzle as painted.
      if (breath.shape.kind === SECTOR) breath.shape.dir = facing > 0 ? 0 : Math.PI;
      state.clock.tick++;
      model.tick(state, []);
      for (const alpha of ALPHAS) held(copy(model.list(state, alpha)), state.clock.tick + alpha, `facing ${facing}, alpha ${alpha}`);
    }
  }, TEST_MS);

  it('KEPT: a breath that left the rules\' list names the muzzle on the ticks the scene lists it on', () => {
    paintRider();
    const { state, model } = begin();
    state.clock.tick++;
    model.tick(state, []);
    state.shapes = [];
    state.clock.tick++;
    model.tick(state, []);
    const list = copy(model.list(state, 0));
    expect(breathOf(list).keptUntil, 'the breath is a kept one').toBeDefined();
    held(list, state.clock.tick, 'kept');
  }, TEST_MS);

  it('CONTROLS: with no painter of the knight (the stand-in has no horse) the second place is the breath\'s own point, as before; so it is after the run\'s end, where the rules fire nothing; and no other shape is moved', () => {
    const { state, model } = begin();
    const plain = breathOf(copy(model.list(state, 0)));
    expect([plain.x2, plain.y2]).toEqual([plain.x, plain.y]);
    paintRider();
    // A circle of the same line is not the breath: its second place is the knight's shown place (R48).
    const { x, y } = state.rider.pos;
    state.shapes.push({ id: BREATH_ID + 1, slot: 0, weapon: FROST, form: 'base', from: state.clock.tick, until: state.clock.tick + 1, phase: 'live', shape: { kind: 'circle', x, y, r: R } });
    state.clock.tick++;
    model.tick(state, []);
    const list = copy(model.list(state, 1));
    const knight = list.find(isKnight)!;
    const circle = list.find((o) => o.kind === 'shape' && o.id === BREATH_ID + 1)!;
    expect([circle.x2, circle.y2]).toEqual([knight.x, knight.y]);
    held(list, state.clock.tick + 1, 'painted');
  }, TEST_MS);
});
