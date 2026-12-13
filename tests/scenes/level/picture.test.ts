// O722 (the lead's order of Dec 3, 2026, 8:33 PM MT; the contract's rev e58ffb5d, src/contracts/world.ts,
// WorldItem.picture): the model's row of a body says which picture of its Bestiary entry the body is drawn
// as. Absent = the first. A body that carries the word Enemy.tougher: the further picture (restated Dec 7,
// 2026, by the lead's order of 9:40 AM MT; before it the level's number said it of every regular, and a plain
// body of a tougher level wore the tougher picture; the word itself is held in ./tougher-word.test.ts). A
// lord: the fight's phase. Every other body: absent. The page draws the first picture until a painter has a
// further one, so nothing of the stand-ins is asked here. Every expected number is read from the data, from
// the state or from the scene's own names; none is typed.
// kit/REQUESTS.md R164 (the giants' painter, Dec 5, 2026, 3:27 PM MT; the lead's yes of 3:34 PM MT), the open
// half of O722: a boss that is no lord, in its stronger form (src/sim/contract/types.ts, BossFight.stronger:
// "The scene reads it for the body's further picture"), says the further picture: while he lives, in the box
// of his body as it is laid (body-box.ts), and after his fight is gone from the state (src/sim/boss/index.ts
// ends the fight on the tick of his death), as a tougher regular keeps the picture it lived with.
import { afterEach, describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { enemyById, parseLevelId } from '../../../src/sim/contract/index';
import type { EnemyForm, SimEvent, State } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FIRST_PICTURE, FURTHER_PICTURE, LORD_ROLE } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { laidBodyBoxOf } from '../../../src/scenes/level/body-box';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  register(kind, ANY, ANY, painter);
  lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
});

/** The level from which a land's regulars are of the tougher tier (game-plan/BALANCE.md l.958). */
const FROM = settingNumber('tier2_from_level');
/** The demo state on a level of its own land. */
function onLevel(level: number): { state: State; events: readonly SimEvent[] } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const land = parseLevelId(dev.state.meta.start.level).land;
  dev.state.meta.start.level = `LA${land}.${level}`;
  return dev;
}
/** The last level of the demo state's land. */
function lastLevel(): number {
  const land = parseLevelId(demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.meta.start.level).land;
  return Math.max(...levels.find((l) => l.number === land)!.levels.map((l) => l.level));
}
const bodiesOf = (list: readonly DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'enemy' && !it.windPart);

describe('the picture of a body inside its Bestiary entry (O722)', () => {
  it('names the first picture and the further one as the contract counts them', () => {
    expect(FURTHER_PICTURE).toBe(FIRST_PICTURE + 1);
    expect(FROM).toBeGreaterThan(FIRST_PICTURE);
  });

  it('a regular that carries no word: absent on every level, under the tougher tier and in it; living and dead', () => {
    // The dead are listed for a painter alone (model.ts, the bodies that died): one stands in here.
    paint('enemy', () => {});
    const run = (level: number): { living: (number | undefined)[]; dead: number | undefined } => {
      const dev = onLevel(level);
      const state = dev.state;
      const model = new SceneModel();
      model.tick(state, dev.events);
      const regulars = new Set(state.enemies.filter((e) => e.form === 'regular' && !e.gone).map((e) => e.id));
      expect(regulars.size).toBeGreaterThan(0);
      // The demo state asks for no tougher body: none carries the word.
      expect(state.enemies.some((e) => e.tougher !== undefined)).toBe(false);
      const living = bodiesOf(copy(model.list(state, 0))).filter((it) => regulars.has(it.id));
      expect(living.length).toBeGreaterThan(0);
      const one = state.enemies.find((e) => living.some((it) => it.id === e.id))!;
      state.clock.tick++;
      const killed: SimEvent = { type: 'enemyKilled', tick: state.clock.tick, id: one.id, body: one.body, form: one.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...one.pos } };
      state.enemies = state.enemies.filter((e) => e.id !== one.id);
      model.tick(state, [killed]);
      const dead = model.list(state, 0).find((it) => it.kind === 'enemy' && it.id === one.id && it.deadAt !== undefined)!;
      expect(dead).toBeDefined();
      return { living: living.map((it) => it.picture), dead: dead.picture };
    };
    const last = lastLevel();
    expect(last).toBeGreaterThan(FROM);
    for (const level of [FROM - 1, FROM, last]) {
      const at = run(level);
      expect([level, at.living.every((p) => p === undefined)]).toEqual([level, true]);
      expect([level, at.dead]).toEqual([level, undefined]);
    }
  });

  it('every body that is no regular and no lord, with no word: absent on every level', () => {
    const others: EnemyForm[] = ['elite', 'namedElite', 'giant', 'boss', 'helper', 'event', 'child'];
    for (const level of [FROM - 1, FROM, lastLevel()]) {
      const dev = onLevel(level);
      const state = dev.state;
      const model = new SceneModel();
      // One living body of the demo state for each form, the fight's own body left as it is.
      const fightBody = state.boss !== null ? state.boss.enemyId : -1;
      const free = state.enemies.filter((e) => !e.gone && e.id !== fightBody);
      expect(free.length).toBeGreaterThanOrEqual(others.length);
      const formOf = new Map<number, EnemyForm>();
      others.forEach((form, k) => { free[k]!.form = form; formOf.set(free[k]!.id, form); });
      model.tick(state, dev.events);
      const list = bodiesOf(copy(model.list(state, 0)));
      const seen = list.filter((it) => formOf.has(it.id));
      expect(seen.length).toBeGreaterThan(0);
      for (const it of seen) expect([it.form, it.picture]).toEqual([formOf.get(it.id), undefined]);
      // The fight's body, a boss that is no lord and not said to be stronger: absent.
      const boss = list.find((it) => it.id === fightBody);
      if (boss) expect(boss.picture).toBeUndefined();
    }
  });

  it('a lord: the fight\'s phase from the second on, absent in the first; his body alone', () => {
    const phases = settingNumber('lord_phases');
    expect(phases).toBeGreaterThan(FIRST_PICTURE);
    for (let phase = FIRST_PICTURE; phase <= phases; phase++) {
      const dev = onLevel(FROM - 1);
      const state = dev.state;
      const fight = state.boss!;
      fight.role = LORD_ROLE;
      fight.stage = 'fight';
      fight.phase = phase;
      fight.phases = phases;
      const body = enemyById(state, fight.enemyId)!;
      const model = new SceneModel();
      model.tick(state, dev.events);
      const list = bodiesOf(copy(model.list(state, 0)));
      const lord = list.find((it) => it.id === body.id)!;
      expect(lord).toBeDefined();
      expect(lord.picture).toBe(phase === FIRST_PICTURE ? undefined : phase);
      for (const it of list) if (it.id !== body.id) expect(it.picture).toBeUndefined();
      // A fight with no phase said is in its first.
      delete fight.phase;
      expect(bodiesOf(copy(model.list(state, 0))).find((it) => it.id === body.id)!.picture).toBeUndefined();
    }
  });
});

describe('the picture of a boss in its stronger form (R164)', () => {
  /** The demo state with its fight's boss, no lord, in the form asked. */
  function fightOf(stronger: boolean): { state: State; events: readonly SimEvent[]; id: number } {
    const dev = onLevel(FROM - 1);
    const fight = dev.state.boss!;
    expect(fight.role).not.toBe(LORD_ROLE);
    expect(fight.stronger).toBeUndefined();
    if (stronger) fight.stronger = true;
    return { state: dev.state, events: dev.events, id: fight.enemyId };
  }

  it('says the further picture while he lives; his body alone; the plain form says none', () => {
    for (const stronger of [true, false]) {
      const { state, events, id } = fightOf(stronger);
      const model = new SceneModel();
      model.tick(state, events);
      const list = bodiesOf(copy(model.list(state, 0)));
      const boss = list.find((it) => it.id === id)!;
      expect(boss).toBeDefined();
      expect([stronger, boss.picture]).toEqual([stronger, stronger ? FURTHER_PICTURE : undefined]);
      for (const it of list) if (it.id !== id) expect(it.picture).toBeUndefined();
    }
  });

  it('keeps the picture he lived with when he is dead and his fight is gone from the state', () => {
    // The dead are listed for a painter alone (model.ts, the bodies that died): one stands in here.
    paint('enemy', () => {});
    for (const stronger of [true, false]) {
      const { state, events, id } = fightOf(stronger);
      const model = new SceneModel();
      model.tick(state, events);
      const one = enemyById(state, id)!;
      state.clock.tick++;
      const killed: SimEvent = { type: 'enemyKilled', tick: state.clock.tick, id: one.id, body: one.body, form: one.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...one.pos } };
      state.enemies = state.enemies.filter((e) => e.id !== one.id);
      state.boss = null;
      model.tick(state, [killed]);
      const dead = model.list(state, 0).find((it) => it.kind === 'enemy' && it.id === id && it.deadAt !== undefined)!;
      expect(dead).toBeDefined();
      expect([stronger, dead.picture]).toEqual([stronger, stronger ? FURTHER_PICTURE : undefined]);
    }
  });

  it('a model made anew forgets him: a new run\'s body of the same id says none', () => {
    const { state, events, id } = fightOf(true);
    const model = new SceneModel();
    model.tick(state, events);
    expect(bodiesOf(copy(model.list(state, 0))).find((it) => it.id === id)!.picture).toBe(FURTHER_PICTURE);
    model.reset();
    const plain = fightOf(false);
    expect(plain.id).toBe(id);
    model.tick(plain.state, plain.events);
    expect(bodiesOf(copy(model.list(plain.state, 0))).find((it) => it.id === id)!.picture).toBeUndefined();
  });

  it('the box of his body as it is laid asks his painter with the same picture', () => {
    for (const stronger of [true, false]) {
      const { state, id } = fightOf(stronger);
      const asked: (number | undefined)[] = [];
      paint('enemy', (item) => { if (item.id === id) asked.push(item.picture); });
      laidBodyBoxOf(state, enemyById(state, id)!, { left: 0, right: 0, top: 0, low: 0 });
      expect([stronger, asked]).toEqual([stronger, [stronger ? FURTHER_PICTURE : undefined]]);
      for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
    }
  });
});
