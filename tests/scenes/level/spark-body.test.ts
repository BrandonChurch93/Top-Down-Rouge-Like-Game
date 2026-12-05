// A hit's spark names the body it struck (the lead's ruling of Dec 5, 2026, 2:58 AM MT, on the effects' painter's
// finding on the giants' sheets: "a guarded hit's spark ... and a hit's spark are handed to the painter with the
// struck body's GROUND place and a loose thing's size, the same for every body; on a giant the guard's ring so
// lies over his feet and shins ... ONE WORD OF YOURS is needed on the spark's item: my pick the struck body's
// FORM and its RADIUS ... as of the event's step, stamped when the item is made, not the body's id (a spark can
// outlive its body by a step) ... a red-first test that the item of a spark on a giant carries the two words and
// that a regular's item draws as today"). The two words: `form` (the body's form) and `size2` (its radius, in L).
// Nothing here is a number of the game.
import { afterEach, describe, expect, it } from 'vitest';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SPARK_GUARD, SPARK_LOOKS, SPARK_SMITE } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { rowOf } from '../../../src/scenes/level/table';
import { ANY, lookFor, register, unregister } from '../../../src/world/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';
import type { Part } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
type Hit = Extract<SimEvent, { type: 'enemyHit' }>;
/** The three hits a spark has a look for (kinds.ts, SPARK_LOOKS): plain, halved by a guard, with the Smite bonus. */
const HITS: readonly { look: string; with: Partial<Hit> }[] = [
  { look: '', with: {} },
  { look: SPARK_GUARD, with: { guarded: true } },
  { look: SPARK_SMITE, with: { smite: true } },
];
function hitOn(state: State, id: number, at: { x: number; y: number }, more: Partial<Hit>): Hit {
  return { type: 'enemyHit', tick: state.clock.tick, id, weapon: state.meta.start.loadout.starter, amount: 1, crit: false, pos: { ...at }, ...more };
}
const sparks = (model: SceneModel, state: State): DrawItem[] => copy(model.list(state, 0).filter((it) => it.kind === 'spark'));
const partsOf = (it: DrawItem): Part[] => { const rec = recorder(); rowOf(it.kind).parts(it, rec.sink); return rec.parts; };
function bed(): { state: State; model: SceneModel; of(form: Enemy['form']): Enemy } {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, of: (form) => state.enemies.find((e) => !e.gone && e.form === form)! };
}
/** An id no body of the state bears: the spark of a hit on it is the spark as it was before the two words. */
const nobody = (state: State): number => Math.max(...state.enemies.map((e) => e.id)) + 1;

let painted = false;
afterEach(() => {
  if (painted) for (const look of SPARK_LOOKS) unregister('spark', look, ANY);
  painted = false;
});

describe('a hit\'s spark carries the struck body\'s form and radius, stamped when it is made', () => {
  it('has the three looks of a spark, and a giant, a boss and a regular in the demo scene', () => {
    expect(HITS.map((h) => h.look).sort()).toEqual([...SPARK_LOOKS].sort());
    const b = bed();
    for (const form of ['regular', 'giant', 'boss'] as const) expect(b.of(form), form).toBeDefined();
    expect(b.of('giant').radius).toBeGreaterThan(b.of('regular').radius);
  }, TEST_MS);

  it('on a giant, a boss, an elite and a regular: `form` is the body\'s form and `size2` its radius, for each of the three looks', () => {
    for (const form of ['giant', 'boss', 'elite', 'namedElite', 'regular'] as const) for (const hit of HITS) {
      const b = bed();
      const body = b.of(form);
      b.state.clock.tick++;
      b.model.tick(b.state, [hitOn(b.state, body.id, body.pos, hit.with)]);
      const got = sparks(b.model, b.state);
      expect(got.length, `${form} ${hit.look}`).toBe(1);
      expect(got[0]!.look).toBe(hit.look);
      expect(got[0]!.form, `${form} ${hit.look}`).toBe(body.form);
      expect(got[0]!.size2, `${form} ${hit.look}`).toBe(body.radius);
    }
  }, TEST_MS);

  it('everything else of the item is as it was: the place, the loose size, the look, the blow\'s way, the share', () => {
    for (const form of ['giant', 'regular'] as const) for (const hit of HITS) {
      const b = bed();
      const body = b.of(form);
      b.state.clock.tick++;
      // Two hits at the same place on the same step: one on the body, one on nobody (the item as it was).
      b.model.tick(b.state, [hitOn(b.state, body.id, body.pos, hit.with), hitOn(b.state, nobody(b.state), body.pos, hit.with)]);
      const [struck, bare] = sparks(b.model, b.state);
      expect(bare!.form).toBe('');
      expect(bare!.size2).toBe(0);
      expect({ ...struck!, id: 0, form: '', size2: 0 }).toEqual({ ...bare!, id: 0 });
      expect(struck!.x).toBe(body.pos.x);
      expect(struck!.y).toBe(body.pos.y);
    }
  }, TEST_MS);

  it('the words are the body\'s as of the event\'s step: a body that grows, changes its form or is gone a step later moves nothing of them', () => {
    const b = bed();
    const body = b.of('giant');
    const form = body.form;
    const radius = body.radius;
    b.state.clock.tick++;
    b.model.tick(b.state, [hitOn(b.state, body.id, body.pos, { guarded: true })]);
    body.radius = radius / 2;
    body.form = 'regular';
    b.state.clock.tick++;
    b.model.tick(b.state, []);
    let got = sparks(b.model, b.state);
    expect(got.length).toBe(1);
    expect(got[0]!.form).toBe(form);
    expect(got[0]!.size2).toBe(radius);
    // The body is taken from the state: the spark outlives it and still names it.
    b.state.enemies.splice(b.state.enemies.indexOf(body), 1);
    b.state.clock.tick++;
    b.model.tick(b.state, []);
    got = sparks(b.model, b.state);
    expect(got.length).toBe(1);
    expect(got[0]!.form).toBe(form);
    expect(got[0]!.size2).toBe(radius);
  }, TEST_MS);

  it('a regular\'s spark draws as today: the stand-in lays the same parts as for the item without the two words, in each look', () => {
    for (const hit of HITS) {
      const b = bed();
      const body = b.of('regular');
      b.state.clock.tick++;
      b.model.tick(b.state, [hitOn(b.state, body.id, body.pos, hit.with)]);
      const [it] = sparks(b.model, b.state);
      expect(it!.form).toBe('regular');
      expect(partsOf(it!)).toEqual(partsOf({ ...it!, form: '', size2: 0 }));
      expect(partsOf(it!).length).toBeGreaterThan(0);
    }
  }, TEST_MS);

  it('a painter registered for a spark\'s look and every form answers a spark of every form: the same painter as for no form', () => {
    painted = true;
    const painters = new Map<string, WorldPainter>();
    for (const look of SPARK_LOOKS) {
      const painter: WorldPainter = () => {};
      painters.set(look, painter);
      register('spark', look, ANY, painter);
    }
    for (const look of SPARK_LOOKS) for (const form of ['', 'regular', 'elite', 'namedElite', 'giant', 'boss', 'helper', 'event']) expect(lookFor('spark', look, form), `${look} ${form}`).toBe(painters.get(look));
  }, TEST_MS);
});
