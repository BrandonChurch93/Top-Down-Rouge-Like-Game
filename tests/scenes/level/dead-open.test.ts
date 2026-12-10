// THE DEAD ITEM OF A BIG BODY SAYS WHETHER IT DIED IN ITS OPENING (the lead's order of Dec 8, 2026, 3:31 AM MT:
// "the dead item of a giant, a boss and a lord carries the state the body was in at its last step alive (at
// the least whether it was in its opening), in the words the scene already has"; his yes of 3:34 AM MT: "the
// word on the dead item of a big body is the bit open of flags ... the full word of state is NOT laid on a
// dead item"). Why: a giant or a boss killed in its opening (the winded key, on one knee) was drawn standing
// up to die, because its dead item bore no word of it. The word is the scene's memory of the body's last
// living tick (bodies.ts, DeadBody.open), handed on as the bit FLAG.open.
// THE BIT SAID TOO MUCH (the lead's order of Dec 8, 2026, 4:45 AM MT, on the giants' painter's measure of
// 4:44 AM MT: a fight is open in a stand open AND in an open recovery and in a wall stun, and a living body
// shows those by their own keys): "the scene keeps the bit for the death ONLY where the living item's state on
// its last step alive was the word opening ... a death in an open recovery and one in a wall stun lay no bit;
// a death in the stand open lays it." The living item's bit stays the fight's `open`, as it was.
// The scene chooses no pose: the pose is the body's painter's. Nothing here is a number of the game.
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

/**
 * What the fight says at a living tick: `false`, it is not open; a word, it is open and that word is its pose
 * (BossFight.pose, which the living item of the fight's body says as its `state`; '' is no word of the fight).
 */
type Said = string | false;

/** The rules' word of a stand open, the fight's pose and so the living item's `state` (src/sim/boss/index.ts, showFight; src/contracts/world.ts, WorldItem.state). */
const STATE_OPENING = 'opening';

/** The words an open fight says of its body that are not the stand open (src/sim/boss/index.ts, showFight: an open recovery, a wall stun). */
const OPEN_AND_NOT_THE_STAND = ['recovery', 'wallStun'] as const;

interface Death {
  /** What the body's living item said at each living tick, the last of them its last: the bit, and its word of state. */
  living: { open: boolean; state: string | undefined }[];
  /** The two ticks of its state the living item said at each living tick: the state's first tick and its end. */
  ticks: { stateSince: number | undefined; until: number | undefined }[];
  /** Its dead item at the tick of its death, at each of two pictures, and at a tick after. */
  dead: DrawItem[];
}

/**
 * The body `one` lives through `said` (what its fight says at each tick), the last of them its last living
 * tick, then dies. `atDeath`: whether the fight is open on the tick of the death (null: the fight is gone
 * from the state, as after a boss's end). `before`: called at each living tick, before the scene looks.
 */
function deathAfter(who: Big, said: Said[], atDeath: boolean | null, before: (one: Enemy) => void = () => {}): Death {
  const { state, model, one } = fightOf(who);
  const living: Death['living'] = [];
  const ticks: Death['ticks'] = [];
  for (const word of said) {
    state.clock.tick++;
    state.boss!.open = word !== false;
    if (word !== false) state.boss!.pose = word;
    before(one);
    model.tick(state, []);
    const it = copy(model.list(state, 0)).find((d) => d.kind === 'enemy' && d.id === one.id);
    expect(it, 'the living body is listed').toBeDefined();
    expect(it!.deadAt).toBeUndefined();
    living.push({ open: (it!.flags & FLAG.open) !== 0, state: it!.state });
    ticks.push({ stateSince: it!.stateSince, until: it!.until });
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
  return { living, ticks, dead };
}

/** How long before a living tick the act of the test's body began, and how long after it the act is to end, in ticks. The test's own, no number of the game. */
const BEGAN_TICKS = 7;
const ENDS_TICKS = 40;
/**
 * The act the rules write on the fight's body in a phase (src/sim/boss/index.ts, showFight: the phase's state,
 * its first tick and its end): one that began BEGAN_TICKS before `tick` and ends ENDS_TICKS after it. The
 * tests hand it the count of the living tick, so each living tick says two ticks of its own.
 */
const actAt = (tick: number): NonNullable<Enemy['act']> => ({ state: 'recover', since: tick - BEGAN_TICKS, until: tick + ENDS_TICKS, card: 'a test', dir: { x: 0, y: 0 } });

const isOpen = (it: DrawItem): boolean => (it.flags & FLAG.open) !== 0;

describe('the dead item of a giant, a boss and a lord: the bit of its opening', () => {
  it.each(BIG)('a %s killed in its stand open: its dead item says the bit `open`, where its living item said the bit and the word of the opening at its last living tick, at every picture it is listed, whether the fight still stands or is gone', (who) => {
    for (const atDeath of [true, false, null]) {
      const { living, dead } = deathAfter(who, [false, STATE_OPENING], atDeath);
      expect(living[0]!.open).toBe(false);
      expect(living[1]).toEqual({ open: true, state: STATE_OPENING });
      for (const it of dead) expect(isOpen(it), `the fight on the tick of the death: ${String(atDeath)}`).toBe(true);
    }
  }, TEST_MS);

  it.each(BIG)('a %s killed in an open recovery or in a wall stun says no such bit: its living item said the bit and a word that is not the opening\'s (the lead\'s order of Dec 8, 2026, 4:45 AM MT)', (who) => {
    for (const word of OPEN_AND_NOT_THE_STAND) {
      expect(word).not.toBe(STATE_OPENING);
      for (const atDeath of [true, false, null]) {
        const { living, dead } = deathAfter(who, [STATE_OPENING, word], atDeath);
        expect(living[0]).toEqual({ open: true, state: STATE_OPENING });
        expect(living[1]).toEqual({ open: true, state: word });
        for (const it of dead) expect(isOpen(it), `${word}, the fight on the tick of the death: ${String(atDeath)}`).toBe(false);
      }
    }
  }, TEST_MS);

  it.each(BIG)('a %s killed while its fight is open and says no pose says no such bit: the word of its living item is its own act\'s or none', (who) => {
    const { living, dead } = deathAfter(who, [STATE_OPENING, ''], true);
    expect(living[1]!.open).toBe(true);
    expect(living[1]!.state).not.toBe(STATE_OPENING);
    for (const it of dead) expect(isOpen(it)).toBe(false);
  }, TEST_MS);

  it.each(BIG)('a %s killed outside its opening says no such bit: never open, or its opening over before its last living tick, whatever the fight says on the tick of the death', (who) => {
    for (const said of [[false, false], [STATE_OPENING, false]] as Said[][]) {
      for (const atDeath of [true, false, null]) {
        const { living, dead } = deathAfter(who, said, atDeath);
        expect(living.map((l) => l.open)).toEqual(said.map((w) => w !== false));
        for (const it of dead) expect(isOpen(it), `said ${String(said)}, the fight on the tick of the death: ${String(atDeath)}`).toBe(false);
      }
    }
  }, TEST_MS);

  it('the bit is the fight\'s own body\'s alone: a body that is not the fight\'s dies with no such bit while the fight is open and says the opening', () => {
    paint('enemy', () => {});
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const model = new SceneModel();
    const other = state.enemies.find((e) => e.id !== state.boss!.enemyId && e.form === 'regular' && !e.gone && e.hp > 0)!;
    state.clock.tick++;
    state.boss!.open = true;
    state.boss!.pose = STATE_OPENING;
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
    for (const it of deathAfter(who, [false, STATE_OPENING], false).dead) {
      expect(it.state).toBeUndefined();
      expect(it.stateSince).toBeUndefined();
      expect(it.until).toBeUndefined();
      expect(it.card).toBeUndefined();
    }
    const aloft = deathAfter(who, [false, STATE_OPENING], false, (one) => { one.pose = POSE_ALOFT; }).dead;
    for (const it of aloft) {
      expect(it.state).toBe(DEAD_ALOFT);
      expect(isOpen(it)).toBe(true);
      expect(it.stateSince).toBeUndefined();
      expect(it.until).toBeUndefined();
      expect(it.card).toBeUndefined();
    }
  }, TEST_MS);
});

describe('the dead item of a giant, a boss and a lord that says the bit of its opening says the two ticks of that state (the lead\'s ct46 of Dec 10, 2026, 2:02 AM MT; src/contracts/world.ts at the contract builder\'s 30474365, l.415 to l.423)', () => {
  it.each(BIG)('a %s killed in its stand open: its dead item says `stateSince` and `until` as its living item said them at its last living tick, at every picture it is listed, whether the fight is open, shut or gone on the tick of the death; no card comes with them', (who) => {
    for (const atDeath of [true, false, null]) {
      let now = 0;
      const { living, ticks, dead } = deathAfter(who, [STATE_OPENING, STATE_OPENING], atDeath, (one) => { now++; one.act = actAt(now); });
      expect(living[1]).toEqual({ open: true, state: STATE_OPENING });
      // The living item said its act's two ticks, other ones at each tick (or this proves nothing).
      const last = ticks[1]!;
      expect(last.stateSince).toBeDefined();
      expect(last.until).toBeDefined();
      expect(last.until! - last.stateSince!).toBe(BEGAN_TICKS + ENDS_TICKS);
      expect(ticks[0]).not.toEqual(last);
      for (const it of dead) {
        expect(isOpen(it)).toBe(true);
        expect({ stateSince: it.stateSince, until: it.until }, `the fight on the tick of the death: ${String(atDeath)}`).toEqual(last);
        expect(it.state).toBeUndefined();
        expect(it.card).toBeUndefined();
      }
    }
  }, TEST_MS);

  it.each(BIG)('a %s killed aloft in its stand open says the word `aloft` and the same two ticks', (who) => {
    let now = 0;
    const { ticks, dead } = deathAfter(who, [false, STATE_OPENING], false, (one) => { now++; one.pose = POSE_ALOFT; one.act = actAt(now); });
    for (const it of dead) {
      expect(it.state).toBe(DEAD_ALOFT);
      expect(isOpen(it)).toBe(true);
      expect({ stateSince: it.stateSince, until: it.until }).toEqual(ticks[1]);
      expect(it.card).toBeUndefined();
    }
  }, TEST_MS);

  it.each(BIG)('CONTROL: a %s whose living item said no tick at its last living tick says none dead, with the bit; and one that says no bit says none, though its living item said them', (who) => {
    // No act on its last living tick: the bit, and no tick.
    let now = 0;
    const none = deathAfter(who, [STATE_OPENING, STATE_OPENING], true, (one) => { now++; one.act = now === 1 ? actAt(now) : undefined; });
    expect(none.ticks[0]!.stateSince).toBeDefined();
    expect(none.ticks[1]).toEqual({ stateSince: undefined, until: undefined });
    for (const it of none.dead) {
      expect(isOpen(it)).toBe(true);
      expect(it.stateSince).toBeUndefined();
      expect(it.until).toBeUndefined();
    }
    // An open recovery, a wall stun, a fight not open: no bit, and no tick.
    for (const word of [...OPEN_AND_NOT_THE_STAND, false] as Said[]) {
      now = 0;
      const other = deathAfter(who, [STATE_OPENING, word], true, (one) => { now++; one.act = actAt(now); });
      expect(other.ticks[1]!.stateSince).toBeDefined();
      for (const it of other.dead) {
        expect(isOpen(it)).toBe(false);
        expect(it.stateSince, String(word)).toBeUndefined();
        expect(it.until, String(word)).toBeUndefined();
      }
    }
  }, TEST_MS);
});
