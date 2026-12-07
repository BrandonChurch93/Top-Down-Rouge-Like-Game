// THE PICTURE OF A BODY BY ITS OWN WORD (the lead's order of Dec 7, 2026, 9:40 AM MT, made the first row at
// 2:56 PM MT: "the scene still sets the tougher picture by the number of the level, so a plain body of levels
// 6 to 10 would wear the tougher picture"). The word: src/sim/contract/types.ts, Enemy.tougher ("true on a
// body that came in its tougher form ... Absent = plain ... Read bare by the enemies' rules, the scene and
// the bodies' pictures: `enemy.tougher === true`"). From the tier's first level on the tougher forms "arrive
// by the clock, one learned role at a time beside plain ones" (SpawnRequest.tougher), so plain and tougher
// bodies of one look stand on one field, and the level's number says nothing of a single body.
// Held here: the item of a body says the further picture where the body carries the word and none where it
// does not, on a level under the tier, on its first and on the land's last; while it lives, and in each
// record the scene keeps of a body that is no longer on the state's list (the dead, the one that perished at
// its own blast, the ash of a cleared field, the one that left through a gate).
// No number of the game is typed: the levels are read from the data, every place from the made state.
import { afterEach, describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { parseLevelId } from '../../../src/sim/contract/index';
import type { Departure, Enemy, EnemyForm, SimEvent, State } from '../../../src/sim/contract/index';
import { deadBodyListedTicks } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FURTHER_PICTURE } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test's own limit: a demo state and a list, nothing rides the loop. */
const TEST_MS = 60_000;
/** The level from which a land's tougher forms come (game-plan/BALANCE.md l.958). */
const FROM = settingNumber('tier2_from_level');
/** How far inside a bound's line a body stands that leaves through it, as a share of its radius: no number of the game. */
const NEAR_SHARE = 0.25;

let painted = false;
/** The dead, the blasted and the ash are listed for a painter alone (model.ts): one stands in. */
function paint(): void {
  register('enemy', ANY, ANY, () => {});
  painted = true;
}
afterEach(() => {
  if (painted) unregister('enemy', ANY, ANY);
  painted = false;
});

interface Bed { state: State; model: SceneModel; events: readonly SimEvent[]; tough: Enemy; plain: Enemy }

/** The levels held: the one under the tier's first, the tier's first and the land's last. */
function heldLevels(): number[] {
  const land = parseLevelId(demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.meta.start.level).land;
  const last = Math.max(...levels.find((l) => l.number === land)!.levels.map((l) => l.level));
  expect(last).toBeGreaterThan(FROM);
  return [FROM - 1, FROM, last];
}

/**
 * The demo state on a level of its own land, two living bodies of the form `form` on it: `tough` carries the
 * word, `plain` does not. Not looked at by the model yet.
 */
function bed(level: number, form: EnemyForm = 'regular'): Bed {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  state.meta.start.level = `LA${parseLevelId(state.meta.start.level).land}.${level}`;
  const fightBody = state.boss !== null ? state.boss.enemyId : -1;
  const two = state.enemies.filter((e) => !e.gone && e.owner === 'enemies' && e.form === 'regular' && e.id !== fightBody).slice(0, 2);
  expect(two.length).toBe(2);
  const [tough, plain] = two as [Enemy, Enemy];
  tough.form = form;
  plain.form = form;
  tough.tougher = true;
  expect(plain.tougher).toBeUndefined();
  return { state, model: new SceneModel(), events: dev.events, tough, plain };
}

const itemOf = (b: Bed, e: Enemy): DrawItem | undefined => copy(b.model.list(b.state, 0)).find((it) => it.kind === 'enemy' && it.id === e.id && it.windPart !== true);
const recordOf = (e: Enemy, tick: number, credit: boolean): Departure => ({ enemyId: e.id, body: e.body, form: e.form, owner: e.owner, tick, credit, helper: false, weapon: null, pos: { x: e.pos.x, y: e.pos.y } });

/** The two bodies leave the state's list at the next tick; `records` and `events` are what the rules say of it. */
function leave(b: Bed, records: (tick: number) => Departure[], events: (tick: number) => SimEvent[]): void {
  b.state.clock.tick += 1;
  const tick = b.state.clock.tick;
  b.state.enemies = b.state.enemies.filter((e) => e !== b.tough && e !== b.plain);
  b.state.departed = records(tick);
  b.model.tick(b.state, events(tick));
}

/** The two items say: the further picture on the one with the word, none on the plain one. */
function expectByWord(b: Bed, level: number, check: (it: DrawItem) => void = () => {}): void {
  const tough = itemOf(b, b.tough);
  const plain = itemOf(b, b.plain);
  expect(tough, `level ${level}, the body with the word`).toBeDefined();
  expect(plain, `level ${level}, the plain body`).toBeDefined();
  check(tough!);
  check(plain!);
  expect([level, 'tougher', tough!.picture]).toEqual([level, 'tougher', FURTHER_PICTURE]);
  expect([level, 'plain', plain!.picture]).toEqual([level, 'plain', undefined]);
}

describe('the picture of a body by its own word (Enemy.tougher), not by the level\'s number', () => {
  it('a living regular: the further picture with the word, none without it, on every level', () => {
    for (const level of heldLevels()) {
      const b = bed(level);
      b.model.tick(b.state, b.events);
      expectByWord(b, level);
    }
  }, TEST_MS);

  it('the word is read bare: a body of an event and a child say it as a regular does (no form is asked)', () => {
    for (const form of ['event', 'child'] as const) {
      for (const level of heldLevels()) {
        const b = bed(level, form);
        b.model.tick(b.state, b.events);
        expectByWord(b, level, (it) => expect(it.form).toBe(form));
      }
    }
  }, TEST_MS);

  it('a dead body keeps the picture it lived with', () => {
    paint();
    for (const level of heldLevels()) {
      const b = bed(level);
      b.model.tick(b.state, b.events);
      const weapon = b.state.meta.start.loadout.starter;
      leave(b, () => [], (tick) => [b.tough, b.plain].map((e): SimEvent => ({ type: 'enemyKilled', tick, id: e.id, body: e.body, form: e.form, weapon, credit: true, pos: { ...e.pos } })));
      expectByWord(b, level, (it) => expect(it.deadAt).toBeDefined());
    }
  }, TEST_MS);

  it('a body killed on the tick the scene first sees it (still on the state\'s list, never looked at alive) says its word', () => {
    paint();
    for (const level of heldLevels()) {
      const b = bed(level);
      const tick = b.state.clock.tick;
      const weapon = b.state.meta.start.loadout.starter;
      b.model.tick(b.state, [b.tough, b.plain].map((e): SimEvent => ({ type: 'enemyKilled', tick, id: e.id, body: e.body, form: e.form, weapon, credit: true, pos: { ...e.pos } })));
      b.state.enemies = b.state.enemies.filter((e) => e !== b.tough && e !== b.plain);
      expectByWord(b, level, (it) => expect(it.deadAt).toBeDefined());
    }
  }, TEST_MS);

  it('a body that perished at its own blast keeps the picture it lived with', () => {
    paint();
    for (const level of heldLevels()) {
      const b = bed(level);
      for (const e of [b.tough, b.plain]) e.act = { state: 'tell', since: b.state.clock.tick, until: b.state.clock.tick + 1, card: 'a fuse of the test', dir: { x: 0, y: 1 } };
      b.model.tick(b.state, b.events);
      const strike = deadBodyListedTicks(b.tough.form);
      leave(b, (tick) => [b.tough, b.plain].map((e) => ({ ...recordOf(e, tick, false), blast: { strikeUntil: tick + strike, recoverUntil: tick + strike + strike } })), () => []);
      expectByWord(b, level, (it) => expect(it.deadAt).toBeUndefined());
    }
  }, TEST_MS);

  it('the ash of a body the field\'s clearing took keeps the picture it lived with', () => {
    paint();
    for (const level of heldLevels()) {
      const b = bed(level);
      for (const e of [b.tough, b.plain]) {
        e.pos = { x: b.state.view.x, y: b.state.view.y };
        e.prev = { ...e.pos };
      }
      b.model.tick(b.state, b.events);
      leave(b, (tick) => [b.tough, b.plain].map((e) => recordOf(e, tick, false)), (tick) => [{ type: 'fieldCleared', tick, left: 2, removed: 2 }]);
      expectByWord(b, level, (it) => expect(it.ash).toBeDefined());
    }
  }, TEST_MS);

  it('a body that left through a gate keeps the picture it lived with', () => {
    for (const level of heldLevels()) {
      const b = bed(level);
      // A bound whose line the two stand just inside of, each moving out across it.
      const x1 = b.state.view.x;
      b.state.field.bounds = { x0: null, y0: null, x1, y1: null };
      b.state.field.solids = [];
      const speed = settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s');
      [b.tough, b.plain].forEach((e, k) => {
        e.pos = { x: x1 - e.radius * NEAR_SHARE, y: b.state.view.y + (k === 0 ? -1 : 1) * e.radius * 2 };
        e.prev = { ...e.pos };
        e.vel = { x: speed, y: 0 };
      });
      b.state.enemies = [b.tough, b.plain];
      b.model.tick(b.state, []);
      leave(b, () => [], (tick) => [b.tough, b.plain].map((e): SimEvent => ({ type: 'enemyBeat', tick, id: e.id, body: e.body, beat: 'escape' })));
      expectByWord(b, level, (it) => expect(it.thins).toBeDefined());
    }
  }, TEST_MS);
});
