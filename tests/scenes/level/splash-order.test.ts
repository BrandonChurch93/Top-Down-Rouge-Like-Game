// Where a line's splash at a death lies in the list (kit/REQUESTS.md R108; the lead's mail of Dec 4, 2026,
// 11:16 AM MT: the Rot's splash at a rotted body's death "is listed UNDER the living bodies and OVER the
// floor"). The splash is the death's burst that says a mutation line in `state` (burst-line.test.ts): it lies
// on the floor, under every danger mark, every body and the knight; a burst that says no line lies with the
// bodies, by the place of its death (the lead's fx57, row (b), of Dec 10, 2026, 7:06 AM MT;
// spark-with-body.test.ts): over the danger marks on the ground and under the knight. Until that order it lay
// over them all. Every place is read from the run; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, WeaponShape } from '../../../src/sim/contract/index';
import { isKnight, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { copy, madeRun } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The steps of the made run a test rides: the run's own count (it kills a body every sixth step), no number of the game. */
const STEPS = 60;
/** The Blight line's id as the rules name its shapes (src/sim/weapons/frame.ts, mutationId). */
const BLIGHT = 'mutation_blight';
/** What lies under a splash, and what lies over it. */
const UNDER: readonly ItemKind[] = ['ground'];
const OVER: readonly ItemKind[] = ['warning', 'hazard', 'gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'health', 'shot'];

describe('a line\'s splash at a death in the list (R108)', () => {
  it('the burst that says a line lies over the floor and under every danger mark, every body and the knight; a burst that says none lies with the bodies, over the danger marks on the ground and under the knight (the other sort), on one run', () => {
    const run = madeRun();
    const model = new SceneModel();
    const state = run.dev.state;
    const r = riderRadius();
    let kills = 0;
    let splashes = 0;
    let plain = 0;
    let marks = 0;
    let bodies = 0;
    for (let n = 0; n < STEPS; n++) {
      const events: SimEvent[] = run.step();
      // The rules write the list whole on every tick: a shape of one tick is gone on the next.
      const shapes: WeaponShape[] = [];
      for (const e of events) {
        if (e.type !== 'enemyKilled') continue;
        if (kills % 2 === 0) shapes.push({ id: kills, slot: -1, weapon: BLIGHT, form: 'base', from: e.tick, until: e.tick, phase: 'live', shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r } });
        kills++;
      }
      state.shapes = shapes;
      // A danger mark on the knight at every tick, so a mark is in every picture.
      if (state.hazards.length === 0) addHazard(state, { ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase: 'live', shape: { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r }, liveAt: state.clock.tick, endAt: state.clock.tick + ticksOf(1), once: false, own: {} });
      model.tick(state, events);
      const list: DrawItem[] = copy(model.list(state, 0.5));
      const knight = list.findIndex(isKnight);
      for (const b of list.filter((it) => it.kind === 'burst')) {
        const at = list.indexOf(b);
        if (b.state === BLIGHT) {
          splashes++;
          for (const it of list) {
            if (UNDER.includes(it.kind)) expect(list.indexOf(it), it.kind).toBeLessThan(at);
            if (OVER.includes(it.kind)) expect(list.indexOf(it), it.kind).toBeGreaterThan(at);
          }
          expect(knight).toBeGreaterThan(at);
          marks += list.filter((it) => it.kind === 'hazard' || it.kind === 'warning').length;
          bodies += list.filter((it) => it.kind === 'enemy').length;
        } else {
          plain++;
          expect(b.state).toBeUndefined();
          // Since the lead's fx57, row (b), of Dec 10, 2026, 7:06 AM MT, it lies with the bodies, by the place
          // of the death (spark-with-body.test.ts): over every danger mark on the ground, under the knight.
          for (const it of list) if (it.kind === 'hazard' && it.edges !== true && it.line !== true) expect(list.indexOf(it), it.kind).toBeLessThan(at);
          expect(knight).toBeGreaterThan(at);
        }
      }
    }
    // Both sorts were met, beside marks and bodies: the order was asked, not passed over.
    expect(splashes).toBeGreaterThan(0);
    expect(plain).toBeGreaterThan(0);
    expect(marks).toBeGreaterThan(0);
    expect(bodies).toBeGreaterThan(0);
  }, TEST_MS);
});
