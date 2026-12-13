// EVERY DEAD BODY'S `angle` IS ITS LIVING ITEM'S LAST (the lead's ct48 of Dec 10, 2026, 2:57 AM MT, by the
// contract builder's mail of 3:10 AM MT; src/contracts/world.ts at his 50f11079, l.144 to l.148: "On a dead
// body: the `angle` its living item said at the last tick the scene saw it alive, so that a body turned to
// its heading falls the way it flew (src/world/bodies/regular.ts, headingOf) and one that says `diedIn` keeps
// the aim it had at the blow"). Before it a dead body's was 0: a crow killed flying left turned right as it fell.
// The state is the scene's demo state; the acts are written by hand. No number of the game is typed.
import { afterEach, describe, expect, it } from 'vitest';
import { addEnemy, noteDeparture } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The form of a part of a boss (src/sim/contract/types.ts, Enemy.form), and its radius as a share of its boss's: the test's own. */
const PART = 'part';
const PART_OF_RADIUS = 0.5;

let painted = false;
/** The dead are listed for a painter alone (model.ts, the bodies that died): one stands in for every body. */
function paintAll(): void {
  const nothing: WorldPainter = () => undefined;
  register('enemy', ANY, ANY, nothing);
  painted = true;
}
afterEach(() => {
  if (painted) unregister('enemy', ANY, ANY);
  painted = false;
});

/** An act with an aim of the living tick `n`, never to the right (an item with no aim says 0, to the right); `way` false: an act whose way has no length. */
const actAt = (n: number, way = true): NonNullable<Enemy['act']> => ({ state: 'strike', since: n, until: n + 1, card: 'a test', dir: way ? { x: -n, y: 1 } : { x: 0, y: 0 } });

const itemOf = (model: SceneModel, state: State, id: number, alpha: number, dead: boolean): DrawItem | undefined =>
  copy(model.list(state, alpha)).find((d) => d.kind === 'enemy' && d.id === id && (d.deadAt !== undefined) === dead);

/**
 * The body lives two ticks, `acts` its act at each (undefined: none), and is killed on the third. Gives the
 * angle its living item said at each living tick, and its dead item's at the tick of its death, at a picture
 * between two ticks, and a tick after.
 */
function dies(state: State, one: Enemy, acts: readonly (NonNullable<Enemy['act']> | undefined)[]): { living: number[]; dead: number[] } {
  paintAll();
  const model = new SceneModel();
  const living: number[] = [];
  for (const act of acts) {
    state.clock.tick++;
    one.act = act;
    model.tick(state, []);
    const it = itemOf(model, state, one.id, 0, false);
    expect(it, 'the living body is listed').toBeDefined();
    living.push(it!.angle);
  }
  state.clock.tick++;
  const killed: SimEvent = { type: 'enemyKilled', tick: state.clock.tick, id: one.id, body: one.body, form: one.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...one.pos } };
  state.enemies = state.enemies.filter((e) => e.id !== one.id);
  model.tick(state, [killed]);
  const dead: number[] = [];
  const find = (alpha: number): void => {
    const it = itemOf(model, state, one.id, alpha, true);
    expect(it, 'the dead body is listed').toBeDefined();
    dead.push(it!.angle);
  };
  find(0);
  find(0.5);
  state.clock.tick++;
  model.tick(state, []);
  find(0);
  return { living, dead };
}

/** The forms of the demo scene's living bodies, each once. */
const FORMS = [...new Set(demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.enemies.filter((e) => !e.gone && e.hp > 0).map((e) => e.form))];
const bodyOf = (state: State, form: Enemy['form']): Enemy => state.enemies.find((e) => e.form === form && !e.gone && e.hp > 0)!;

describe('a dead body\'s `angle` is its living item\'s last (the lead\'s ct48 of Dec 10, 2026, 2:57 AM MT)', () => {
  it('the demo scene holds bodies of more forms than one, a body of no fight among them', () => {
    expect(FORMS.length).toBeGreaterThan(1);
    expect(FORMS).toContain('regular');
  }, TEST_MS);

  it.each(FORMS)('a dead body of the form %s says the aim its living item said at its last living tick, at every picture it is listed; not an older aim, and not 0', (form) => {
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const { living, dead } = dies(state, bodyOf(state, form), [actAt(1), actAt(2)]);
    expect(living[1]).not.toBe(0);
    expect(living[1]).not.toBe(living[0]);
    for (const angle of dead) expect(angle).toBe(living[1]);
  }, TEST_MS);

  it.each(FORMS)('CONTROL: a dead body of the form %s says 0 where its living item said 0 at its last living tick: an act whose way has no length, and no act, though it aimed the tick before', (form) => {
    for (const last of [actAt(2, false), undefined]) {
      const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
      const { living, dead } = dies(state, bodyOf(state, form), [actAt(1), last]);
      expect(living[0]).not.toBe(0);
      expect(living[1]).toBe(0);
      for (const angle of dead) expect(angle).toBe(0);
    }
  }, TEST_MS);

  it('a part that died with its boss (bodies.ts, partsFell) says the aim its living item last said', () => {
    paintAll();
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const boss = state.enemies.find((e) => e.id === state.boss!.enemyId)!;
    state.enemies = [boss];
    state.departed = [];
    // The part as the rules make one (src/sim/boss/role.ts, addPart; part-stand.test.ts), beside its boss.
    const pos = { x: boss.pos.x + boss.radius * 2, y: boss.pos.y };
    const r = boss.radius * PART_OF_RADIUS;
    const p = addEnemy(state, {
      body: boss.body, role: boss.role, hpClass: '', form: PART, owner: 'boss',
      pos: { ...pos }, prev: { ...pos }, vel: { x: 0, y: 0 }, radius: r, hurtRadius: r, hp: boss.maxHp, maxHp: boss.maxHp,
      spawnTick: state.clock.tick, onScreenTick: state.clock.tick, targetable: false, contact: false, contactClass: 'Hit',
      slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: { part: 'a test' },
    });
    const model = new SceneModel();
    state.clock.tick++;
    p.act = actAt(1);
    model.tick(state, []);
    const living = itemOf(model, state, p.id, 0, false);
    expect(living, 'the living part is listed').toBeDefined();
    expect(living!.angle).not.toBe(0);
    state.clock.tick++;
    // As the frame writes them: the part's record first (clearMade), the boss's after; the kill is told of the boss alone.
    noteDeparture(state, p, false, null);
    noteDeparture(state, boss, true, null);
    state.enemies = [];
    model.tick(state, [{ type: 'enemyKilled', tick: state.clock.tick, id: boss.id, body: boss.body, form: boss.form, weapon: null, credit: true, pos: { ...boss.pos } }]);
    const dead = itemOf(model, state, p.id, 0, true);
    expect(dead, 'the dead part is listed').toBeDefined();
    expect(dead!.angle).toBe(living!.angle);
  }, TEST_MS);
});
