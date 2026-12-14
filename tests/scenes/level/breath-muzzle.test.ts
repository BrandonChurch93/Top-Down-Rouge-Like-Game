// THE PAINTED MUZZLE ON THE BREATH'S ITEM (row O3849; the effects painter's ask for row O3839, Dec 13, 2026, 7:18 PM MT:
// at a steep aim the breath's second place is turned to the breath's way and is no longer the horse's head,
// so a puff laid there leaves the ground under the mount; the lead's scene254 of 7:24 PM MT, a working pick,
// YES BY PATH: ONE optional word `muzzle` under `lineEnd` in src/contracts/world.ts). On the item of the
// frost breath alone the scene says where the mount's muzzle is DRAWN in that picture: the knight's
// painter's own muzzleAt for his item of that very picture, with no turn to the breath's way. THE GUARD: the
// breath's second place stays as it is (aim-way.test.ts holds it).
// The state is the scene's demo state with shapes laid by hand (the bed of aim-way.test.ts). A direction is
// a pair of length 1 made of 0, 1 and the root of a half: no number of the game is typed.
import { afterEach, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, SimEvent, State, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { angleOfWay } from '../../../src/scenes/level/aim';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { BREATH_FROM_THE_MUZZLE, HORN_LOOK, asWorldItem, isKnight, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { aimAt, muzzleAt } from '../../../src/world/rider/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const TEST_MS = 60_000;
/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
const R = riderRadius();
const H = Math.SQRT1_2;
/** The ways he rides: along the field's width, up, down, and the four aslant. Each of length 1. */
const WAYS: readonly (readonly [name: string, way: Vec])[] = [
  ['right', { x: 1, y: 0 }], ['left', { x: -1, y: 0 }], ['up', { x: 0, y: -1 }], ['down', { x: 0, y: 1 }],
  ['up and right', { x: H, y: -H }], ['up and left', { x: -H, y: -H }], ['down and right', { x: H, y: H }], ['down and left', { x: -H, y: H }],
];
const [FROST, SECTOR] = BREATH_FROM_THE_MUZZLE;
/** The ids of the test's own shapes: names, no numbers of the game. */
const BREATH = 1;
const OTHER = 2;
/** A place as it is compared: nine digits after the point, so two ways of working one place agree. */
const near = (p: { x: number; y: number } | null | undefined): [number, number] | null =>
  p ? [Math.round(p.x * 1e9) / 1e9, Math.round(p.y * 1e9) / 1e9] : null;

/** The state told a direction as the rules tell it (aim-way.test.ts, ride): by State's word `rider.dir`. */
function ride(state: State, way: Vec): void {
  const r = state.rider;
  r.dir = { ...way };
  r.own['dirX'] = -way.y;
  r.own['dirY'] = way.x;
  if (way.x !== 0) r.facing = way.x > 0 ? 1 : -1;
  delete r.faceTold;
}
function laid(state: State, id: number, weapon: string, shape: AnyShape, phase: WeaponShape['phase'] = 'live'): void {
  const tick = state.clock.tick;
  state.shapes.push({ id, slot: 0, weapon, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase, shape });
}
function begin(): { state: State; model: SceneModel; events: SimEvent[] } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  dev.state.shapes = [];
  return { state: dev.state, model: new SceneModel(), events: dev.events };
}
/** The breath as the rules lay it: rooted at his place on the ground, its middle the way he rides. */
function breathe(state: State, way: Vec): void {
  const { x, y } = state.rider.pos;
  laid(state, BREATH, FROST, { kind: SECTOR, x, y, rInner: 0, rOuter: R * 2, dir: angleOfWay(way), halfAngle: Math.PI / 6 });
}
const painted: [kind: 'rider', look: string, form: string][] = [];
/** A painter of the test's own for the knight: the scene asks the muzzle only where one answers for him. */
function paintTheKnight(): void {
  register('rider', ANY, ANY, () => undefined);
  painted.push(['rider', ANY, ANY]);
}
afterEach(() => { for (const p of painted.splice(0)) unregister(...p); });

const isBreath = (o: DrawItem): boolean => o.kind === 'shape' && o.id === BREATH;

describe('the painted muzzle on the item of the frost breath (`muzzle`)', () => {
  it('LIVE and KEPT, riding every way: is the muzzle as the knight\'s painter paints it in that picture, not turned to the breath\'s way', () => {
    paintTheKnight();
    const got: Record<string, unknown> = {};
    const want: Record<string, unknown> = {};
    for (const [name, way] of WAYS) {
      const { state, model, events } = begin();
      ride(state, way);
      // He came from another place: in a picture between two ticks he does not lie on the breath's root.
      state.rider.prev = { x: state.rider.pos.x - 0.25, y: state.rider.pos.y + 0.125 };
      breathe(state, way);
      model.tick(state, events);
      const held = (list: readonly DrawItem[], now: number, where: string): void => {
        const knight = list.find(isKnight);
        const breath = list.find(isBreath);
        if (!knight || !breath) throw new Error(`${where}: no knight or no breath listed: this test has no bed`);
        const drawn = muzzleAt(asWorldItem(knight), now);
        const start = aimAt(asWorldItem(knight), now, way, 'muzzle');
        // The word beside the breath's second place, which stays the start turned to the breath's own way.
        got[where] = { muzzle: near(breath.muzzle), second: near({ x: breath.x2 - breath.x, y: breath.y2 - breath.y }) };
        want[where] = { muzzle: near(drawn), second: near(start ? { x: start.x - knight.x, y: start.y - knight.y } : null) };
      };
      for (const alpha of ALPHAS) held(copy(model.list(state, alpha)), state.clock.tick + alpha, `riding ${name}, live, alpha ${alpha}`);
      // Kept on after it left the rules' list, with him turned another way since: the muzzle of THIS picture.
      state.shapes = [];
      state.clock.tick++;
      model.tick(state, []);
      ride(state, WAYS[0]![1]);
      held(copy(model.list(state, 0)), state.clock.tick, `riding ${name}, kept`);
    }
    expect(got).toEqual(want);
  }, TEST_MS);

  it('is said of the breath alone, and only where a painter answers for the knight', () => {
    const said = (withPainter: boolean): unknown[][] => {
      if (withPainter) paintTheKnight();
      const { state, model, events } = begin();
      const way = WAYS[2]![1];
      ride(state, way);
      breathe(state, way);
      // A second sector of the same make and another look: no breath.
      const { x, y } = state.rider.pos;
      laid(state, OTHER, HORN_LOOK, { kind: SECTOR, x, y, rInner: 0, rOuter: R * 2, dir: angleOfWay(way), halfAngle: Math.PI / 6 });
      model.tick(state, events);
      const list = copy(model.list(state, 0));
      return [[list.some(isBreath), list.some((o) => o.kind === 'shape' && o.id === OTHER)], ...list.filter((o) => o.muzzle !== undefined).map((o) => [o.kind, o.id])];
    };
    expect({ none: said(false), one: said(true) }).toEqual({ none: [[true, true]], one: [[true, true], ['shape', BREATH]] });
  }, TEST_MS);

  it('is not said after the run\'s end, where the breath is listed still', () => {
    paintTheKnight();
    const { state, model, events } = begin();
    const way = WAYS[2]![1];
    ride(state, way);
    breathe(state, way);
    model.tick(state, events);
    const before = copy(model.list(state, 0)).find(isBreath);
    state.run.end = { route: 'death', tick: state.clock.tick, bankedGold: 0, runLevel: state.xp.level, kills: state.stats.kills };
    const listAfter = copy(model.list(state, 0));
    const after = listAfter.find(isBreath);
    // No item of the picture after the end says it: a word once said does not stay on what is listed next.
    const saidAfter = listAfter.filter((o) => o.muzzle !== undefined).length;
    expect({ before: near(before?.muzzle) !== null, listedAfter: after !== undefined, after: near(after?.muzzle), saidAfter })
      .toEqual({ before: true, listedAfter: true, after: null, saidAfter: 0 });
  }, TEST_MS);
});
