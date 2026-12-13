// A DEAD BODY'S ITEM SAYS THE WAY IT MOVED ON ITS LAST STEP ALIVE (the lead's sc192 of Dec 10, 2026, 7:20 PM MT,
// a row for kit/REQUESTS.md, asked by the giants' painter: "the dead item of an enemy carries moveAngle, the
// direction the body moved on its last step alive; absent where it stood"). Before it the word was written of
// a living body alone, so a big body killed going down or up the screen stood upright for the freeze of its
// death where it leaned on its last step alive (his tests/world/bodies/big/died-in.test.ts at c87470f7).
// What is held here, on the scene's demo state with velocities made by hand:
//  - a dead body says the word its living item said at the last tick the scene saw it alive, at every picture
//    it is listed, of every form of the demo scene; not the way of an older step;
//  - a way straight to the right is said as 0, not as none;
//  - CONTROL: a body that stood on its last living tick says none, though it moved the tick before;
//  - a part that died with its boss (bodies.ts, partsFell) says the way its living item last said.
// THE WORD'S NAME is read here by one name (WORD), as tests/scenes/level/move-way.test.ts reads it.
// No number of the game is typed: a made speed is the body's own radius in a second.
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
/** The name of the word on the item. */
const WORD = 'moveAngle';
/** The form of a part of a boss (src/sim/contract/types.ts, Enemy.form), and its radius as a share of its boss's: the test's own. */
const PART = 'part';
const PART_OF_RADIUS = 0.5;
/** A way a made body moves: across and down, each -1, 0 or 1; both nought: it stands. */
type Way = readonly [across: number, down: number];
const STANDS: Way = [0, 0];
/** The eight ways a made body moves. */
const WAYS: readonly Way[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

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

/** The word an item says, or undefined. */
const said = (it: DrawItem): unknown => (it as unknown as Record<string, unknown>)[WORD];
/** A velocity of the way, as long as the body's own radius in a second: a made speed. */
const velOf = (e: Enemy, way: Way): { x: number; y: number } => ({ x: way[0] * e.radius, y: way[1] * e.radius });
/** The word a living item says of that velocity (model.ts, the living bodies): none where it stands. */
const wordOf = (e: Enemy, way: Way): number | undefined => (way[0] !== 0 || way[1] !== 0 ? Math.atan2(velOf(e, way).y, velOf(e, way).x) : undefined);

const itemOf = (model: SceneModel, state: State, id: number, alpha: number, dead: boolean): DrawItem | undefined =>
  copy(model.list(state, alpha)).find((d) => d.kind === 'enemy' && d.id === id && (d.deadAt !== undefined) === dead);

/**
 * The body lives as many ticks as `ways`, moving the way of each, and is killed on the next. Gives the word
 * its living item said at each living tick, and its dead item's at the tick of its death, at a picture between
 * two ticks, and a tick after.
 */
function dies(state: State, one: Enemy, ways: readonly Way[]): { living: unknown[]; dead: unknown[] } {
  paintAll();
  delete one.act;
  const model = new SceneModel();
  const living: unknown[] = [];
  for (const way of ways) {
    state.clock.tick++;
    one.vel = velOf(one, way);
    model.tick(state, []);
    const it = itemOf(model, state, one.id, 0, false);
    expect(it, 'the living body is listed').toBeDefined();
    living.push(said(it!));
  }
  state.clock.tick++;
  const killed: SimEvent = { type: 'enemyKilled', tick: state.clock.tick, id: one.id, body: one.body, form: one.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...one.pos } };
  state.enemies = state.enemies.filter((e) => e.id !== one.id);
  model.tick(state, [killed]);
  const dead: unknown[] = [];
  const find = (alpha: number): void => {
    const it = itemOf(model, state, one.id, alpha, true);
    expect(it, 'the dead body is listed').toBeDefined();
    dead.push(said(it!));
  };
  find(0);
  find(0.5);
  state.clock.tick++;
  model.tick(state, []);
  find(0);
  return { living, dead };
}

const window0 = (): State => demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
/** The forms of the demo scene's living bodies, each once. */
const FORMS = [...new Set(window0().enemies.filter((e) => !e.gone && e.hp > 0).map((e) => e.form))];
const bodyOf = (state: State, form: Enemy['form']): Enemy => state.enemies.find((e) => e.form === form && !e.gone && e.hp > 0)!;

describe('a dead body\'s item says the way it moved on its last step alive (the lead\'s sc192 of Dec 10, 2026, 7:20 PM MT)', () => {
  it('the demo scene holds bodies of more forms than one, a body of no fight among them', () => {
    expect(FORMS.length).toBeGreaterThan(1);
    expect(FORMS).toContain('regular');
  }, TEST_MS);

  it.each(FORMS)('a dead body of the form %s says the way its living item said at its last living tick, in each of the eight ways, at every picture it is listed; not the way of an older step', (form) => {
    for (let k = 0; k < WAYS.length; k++) {
      const last = WAYS[k]!;
      const before = WAYS[(k + 1) % WAYS.length]!;
      const state = window0();
      const one = bodyOf(state, form);
      const want = wordOf(one, last);
      const { living, dead } = dies(state, one, [before, last]);
      expect(living[0], String(last)).toBe(wordOf(one, before));
      expect(living[1], String(last)).toBe(want);
      expect(want, String(last)).not.toBe(wordOf(one, before));
      for (const word of dead) expect(word, String(last)).toBe(want);
    }
  }, TEST_MS);

  it('a way straight to the right is said as 0, not as none', () => {
    const state = window0();
    const { dead } = dies(state, bodyOf(state, 'regular'), [WAYS[2]!, WAYS[0]!]);
    for (const word of dead) expect(word).toBe(0);
  }, TEST_MS);

  it.each(FORMS)('CONTROL: a dead body of the form %s that stood on its last living tick says none, though it moved the tick before', (form) => {
    const state = window0();
    const { living, dead } = dies(state, bodyOf(state, form), [WAYS[2]!, STANDS]);
    expect(living[0]).toBeDefined();
    expect(living[1]).toBeUndefined();
    for (const word of dead) expect(word).toBeUndefined();
  }, TEST_MS);

  it('a part that died with its boss (bodies.ts, partsFell) says the way its living item last said', () => {
    paintAll();
    const state = window0();
    const boss = state.enemies.find((e) => e.id === state.boss!.enemyId)!;
    state.enemies = [boss];
    state.departed = [];
    // The part as the rules make one (src/sim/boss/role.ts, addPart; dead-angle.test.ts), beside its boss.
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
    p.vel = velOf(p, WAYS[3]!);
    model.tick(state, []);
    const living = itemOf(model, state, p.id, 0, false);
    expect(living, 'the living part is listed').toBeDefined();
    expect(said(living!)).toBe(wordOf(p, WAYS[3]!));
    state.clock.tick++;
    // As the frame writes them: the part's record first (clearMade), the boss's after; the kill is told of the boss alone.
    noteDeparture(state, p, false, null);
    noteDeparture(state, boss, true, null);
    state.enemies = [];
    model.tick(state, [{ type: 'enemyKilled', tick: state.clock.tick, id: boss.id, body: boss.body, form: boss.form, weapon: null, credit: true, pos: { ...boss.pos } }]);
    const dead = itemOf(model, state, p.id, 0, true);
    expect(dead, 'the dead part is listed').toBeDefined();
    expect(said(dead!)).toBe(said(living!));
  }, TEST_MS);
});
