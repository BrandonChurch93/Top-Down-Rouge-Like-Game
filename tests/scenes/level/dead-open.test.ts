// THE DEAD ITEM OF A BIG BODY SAYS WHETHER IT DIED IN ITS OPENING (the lead's order of Dec 8, 2026, 3:31 AM MT:
// "the dead item of a giant, a boss and a lord carries the state the body was in at its last step alive (at
// the least whether it was in its opening), in the words the scene already has"; his yes of 3:34 AM MT: "the
// word on the dead item of a big body is the bit open of flags ... the full word of state is NOT laid on a
// dead item"). Why: a giant or a boss killed in its opening (the winded key, on one knee) was drawn standing
// up to die, because its dead item bore no word of it. The word is the scene's memory of the body's last
// living tick (bodies.ts, DeadBody.open): what its living item said by the bit FLAG.open, handed on as that
// same bit. The scene chooses no pose: the pose is the body's painter's. Nothing here is a number of the game.
import { afterEach, describe, expect, it } from 'vitest';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { DEAD_ALOFT, POSE_ALOFT } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of its own). */
const TEST_MS = 60_000;

/** The health class of a lord, the rules' own word (src/sim/contract/types.ts: "a lord is form 'boss' with hpClass 'Lord'"). */
const LORD_CLASS = 'Lord';

const BIG = ['giant', 'boss', 'lord'] as const;
type Big = (typeof BIG)[number];

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  register(kind, ANY, ANY, painter);
  lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
});

/** The demo scene with `who` as the body of its fight: the scene's giant, its boss, or its boss with a lord's health class. */
function fightOf(who: Big): { state: State; model: SceneModel; one: Enemy } {
  // The dead are listed for a painter alone (model.ts, the bodies that died): one stands in here.
  paint('enemy', () => {});
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const one = state.enemies.find((e) => e.form === (who === 'giant' ? 'giant' : 'boss') && !e.gone && e.hp > 0)!;
  expect(one, `the demo scene holds a ${who}'s body`).toBeDefined();
  if (who === 'lord') one.hpClass = LORD_CLASS;
  state.boss!.enemyId = one.id;
  return { state, model: new SceneModel(), one };
}

interface Death {
  /** The bit as the body's living item said it at each living tick, the last of them its last. */
  living: boolean[];
  /** Its dead item at the tick of its death, at each of two pictures, and at a tick after. */
  dead: DrawItem[];
}

/**
 * The body `one` lives through `opens` (whether its fight is open at each tick), the last of them its last
 * living tick, then dies. `atDeath`: what the fight says on the tick of the death (null: the fight is gone
 * from the state, as after a boss's end). `before`: called at each living tick, before the scene looks.
 */
function deathAfter(who: Big, opens: boolean[], atDeath: boolean | null, before: (one: Enemy) => void = () => {}): Death {
  const { state, model, one } = fightOf(who);
  const living: boolean[] = [];
  for (const open of opens) {
    state.clock.tick++;
    state.boss!.open = open;
    before(one);
    model.tick(state, []);
    const it = copy(model.list(state, 0)).find((d) => d.kind === 'enemy' && d.id === one.id);
    expect(it, 'the living body is listed').toBeDefined();
    expect(it!.deadAt).toBeUndefined();
    living.push((it!.flags & FLAG.open) !== 0);
  }
  state.clock.tick++;
  const killed: SimEvent = { type: 'enemyKilled', tick: state.clock.tick, id: one.id, body: one.body, form: one.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...one.pos } };
  state.enemies = state.enemies.filter((e) => e.id !== one.id);
  if (atDeath === null) state.boss = null;
  else state.boss!.open = atDeath;
  model.tick(state, [killed]);
  const dead: DrawItem[] = [];
  const find = (alpha: number): void => {
    const it = copy(model.list(state, alpha)).find((d) => d.kind === 'enemy' && d.id === one.id && d.deadAt !== undefined);
    expect(it, 'the dead body is listed').toBeDefined();
    dead.push(it!);
  };
  find(0);
  find(0.5);
  state.clock.tick++;
  model.tick(state, []);
  find(0);
  return { living, dead };
}

const isOpen = (it: DrawItem): boolean => (it.flags & FLAG.open) !== 0;

describe('the dead item of a giant, a boss and a lord: the bit of its opening', () => {
  it.each(BIG)('a %s killed in its opening: its dead item says the bit `open`, as its living item said it at its last living tick, at every picture it is listed, whether the fight still stands or is gone', (who) => {
    for (const atDeath of [true, false, null]) {
      const { living, dead } = deathAfter(who, [false, true], atDeath);
      expect(living).toEqual([false, true]);
      for (const it of dead) expect(isOpen(it), `the fight on the tick of the death: ${String(atDeath)}`).toBe(true);
    }
  }, TEST_MS);

  it.each(BIG)('a %s killed outside its opening says no such bit: never open, or its opening over before its last living tick, whatever the fight says on the tick of the death', (who) => {
    for (const opens of [[false, false], [true, false]]) {
      for (const atDeath of [true, false, null]) {
        const { living, dead } = deathAfter(who, opens, atDeath);
        expect(living).toEqual(opens);
        for (const it of dead) expect(isOpen(it), `opens ${String(opens)}, the fight on the tick of the death: ${String(atDeath)}`).toBe(false);
      }
    }
  }, TEST_MS);

  it('the bit is the fight\'s own body\'s alone: a body that is not the fight\'s dies with no such bit while the fight is open', () => {
    paint('enemy', () => {});
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const model = new SceneModel();
    const other = state.enemies.find((e) => e.id !== state.boss!.enemyId && e.form === 'regular' && !e.gone && e.hp > 0)!;
    state.clock.tick++;
    state.boss!.open = true;
    model.tick(state, []);
    state.clock.tick++;
    const killed: SimEvent = { type: 'enemyKilled', tick: state.clock.tick, id: other.id, body: other.body, form: other.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...other.pos } };
    state.enemies = state.enemies.filter((e) => e.id !== other.id);
    model.tick(state, [killed]);
    const it = copy(model.list(state, 0)).find((d) => d.kind === 'enemy' && d.id === other.id && d.deadAt !== undefined);
    expect(it, 'the dead body is listed').toBeDefined();
    expect(isOpen(it!)).toBe(false);
  }, TEST_MS);

  it.each(BIG)('the word of state stays as it was on the dead item of a %s killed in its opening: none on the ground, `aloft` alone where it died aloft, and no tick of a state and no card', (who) => {
    for (const it of deathAfter(who, [false, true], false).dead) {
      expect(it.state).toBeUndefined();
      expect(it.stateSince).toBeUndefined();
      expect(it.until).toBeUndefined();
      expect(it.card).toBeUndefined();
    }
    const aloft = deathAfter(who, [false, true], false, (one) => { one.pose = POSE_ALOFT; }).dead;
    for (const it of aloft) {
      expect(it.state).toBe(DEAD_ALOFT);
      expect(isOpen(it)).toBe(true);
      expect(it.stateSince).toBeUndefined();
      expect(it.until).toBeUndefined();
      expect(it.card).toBeUndefined();
    }
  }, TEST_MS);
});
