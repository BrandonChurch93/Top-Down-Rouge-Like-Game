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
import { FLAG, blankItem } from '../../../src/scenes/level/kinds';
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

/** What an item says of what its body does: the two ticks of its state, the code of its card, its aim (src/contracts/world.ts, WorldItem.stateSince, until, card, angle). */
interface Did { stateSince: number | undefined; until: number | undefined; card: string | undefined; angle: number }
const didOf = (it: DrawItem): Did => ({ stateSince: it.stateSince, until: it.until, card: it.card, angle: it.angle });
/** What an item says none of: no tick, no card, the aim of a body with no act (WorldItem.angle: "0 where the body has no act"). */
const DID_NONE: Did = { stateSince: undefined, until: undefined, card: undefined, angle: 0 };
/** The word a dead item says of what its body did as it died (WorldItem.diedIn, at the contract builder's 55453da8, src/contracts/world.ts l.434). */
const diedIn = (it: DrawItem): unknown => Reflect.get(it, 'diedIn');

interface Death {
  /** What the body's living item said at each living tick, the last of them its last: the bit, and its word of state. */
  living: { open: boolean; state: string | undefined }[];
  /** What the living item said of its state at each living tick: the state's first tick and its end, the code of its card, and its aim. */
  did: Did[];
  /** Its dead item at the tick of its death, at each of two pictures, and at a tick after. */
  dead: DrawItem[];
}

/**
 * The body `one` lives through `said` (what its fight says at each tick), the last of them its last living
 * tick, then dies. `atDeath`: whether the fight is open on the tick of the death (null: the fight is gone
 * from the state, as after a boss's end). `before`: called at each living tick, after the fight's word is
 * written and before the scene looks.
 */
function deathAfter(who: Big, said: Said[], atDeath: boolean | null, before: (one: Enemy, state: State) => void = () => {}): Death {
  const { state, model, one } = fightOf(who);
  const living: Death['living'] = [];
  const did: Death['did'] = [];
  for (const word of said) {
    state.clock.tick++;
    state.boss!.open = word !== false;
    if (word !== false) state.boss!.pose = word;
    before(one, state);
    model.tick(state, []);
    const it = copy(model.list(state, 0)).find((d) => d.kind === 'enemy' && d.id === one.id);
    expect(it, 'the living body is listed').toBeDefined();
    expect(it!.deadAt).toBeUndefined();
    living.push({ open: (it!.flags & FLAG.open) !== 0, state: it!.state });
    did.push(didOf(it!));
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
  return { living, did, dead };
}

/** How long before a living tick the act of the test's body began, and how long after it the act is to end, in ticks. The test's own, no number of the game. */
const BEGAN_TICKS = 7;
const ENDS_TICKS = 40;
/**
 * The act the rules write on the fight's body in a phase (src/sim/boss/index.ts, showFight: the phase's state,
 * its first tick and its end): one that began BEGAN_TICKS before `tick` and ends ENDS_TICKS after it, with a
 * card and an aim of that tick. The tests hand it the count of the living tick, so each living tick says two
 * ticks, a card and an aim of its own; the aim is never to the right, which an item with no aim says too.
 */
const ACT_STATE = 'recover';
const actAt = (tick: number): NonNullable<Enemy['act']> => ({ state: ACT_STATE, since: tick - BEGAN_TICKS, until: tick + ENDS_TICKS, card: `a test ${tick}`, dir: { x: -tick, y: 1 } });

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

describe('what a fight\'s body did as it died: `diedIn`, and with it the two ticks, the card and the aim of its living item (the lead\'s ct46 and ct47 of Dec 10, 2026, 2:02 and 2:38 AM MT; src/contracts/world.ts at the contract builder\'s 55453da8, l.416 to l.428)', () => {
  it.each(BIG)('a %s killed in its stand open: its dead item says `diedIn` the word of the opening, and `stateSince`, `until`, `card` and `angle` as its living item said them at its last living tick, at every picture it is listed, whether the fight is open, shut or gone on the tick of the death; `state` says nothing', (who) => {
    for (const atDeath of [true, false, null]) {
      let now = 0;
      const { living, did, dead } = deathAfter(who, [STATE_OPENING, STATE_OPENING], atDeath, (one) => { now++; one.act = actAt(now); });
      expect(living[1]).toEqual({ open: true, state: STATE_OPENING });
      // The living item said its act's two ticks, its card and its aim, other ones at each tick (or this proves nothing).
      const last = did[1]!;
      expect(last.until! - last.stateSince!).toBe(BEGAN_TICKS + ENDS_TICKS);
      expect(last.card).toBeDefined();
      expect(last.angle).not.toBe(DID_NONE.angle);
      for (const key of ['stateSince', 'until', 'card', 'angle'] as const) expect(did[0]![key], key).not.toBe(last[key]);
      for (const it of dead) {
        const where = `the fight on the tick of the death: ${String(atDeath)}`;
        expect(isOpen(it), where).toBe(true);
        expect(diedIn(it), where).toBe(STATE_OPENING);
        expect(didOf(it), where).toEqual(last);
        expect(it.state, where).toBeUndefined();
      }
    }
  }, TEST_MS);

  it.each(BIG)('a %s killed aloft in its stand open says the word `aloft` in `state`, and `diedIn` and the rest as on the ground', (who) => {
    let now = 0;
    const { did, dead } = deathAfter(who, [false, STATE_OPENING], false, (one) => { now++; one.pose = POSE_ALOFT; one.act = actAt(now); });
    for (const it of dead) {
      expect(it.state).toBe(DEAD_ALOFT);
      expect(isOpen(it)).toBe(true);
      expect(diedIn(it)).toBe(STATE_OPENING);
      expect(didOf(it)).toEqual(did[1]);
    }
  }, TEST_MS);

  it.each(BIG)('a %s killed in an open recovery, in a wall stun or in a pose of a fight not open says that word in `diedIn` with the rest, and no bit; `state` says nothing', (who) => {
    for (const [word, open] of [...OPEN_AND_NOT_THE_STAND.map((w) => [w, true] as const), ['a pose of the test', false] as const]) {
      let now = 0;
      const { living, did, dead } = deathAfter(who, [STATE_OPENING, open ? word : false], true, (one, state) => {
        now++;
        one.act = actAt(now);
        // A fight that is not open says a pose too (src/sim/boss/index.ts, showFight: every phase's word).
        if (!open && now > 1) state.boss!.pose = word;
      });
      expect(living[1]).toEqual({ open, state: word });
      for (const it of dead) {
        expect(isOpen(it), word).toBe(false);
        expect(diedIn(it), word).toBe(word);
        expect(didOf(it), word).toEqual(did[1]);
        expect(it.state, word).toBeUndefined();
      }
    }
  }, TEST_MS);

  it.each(BIG)('a %s whose fight says no pose says its act\'s own state in `diedIn`; with no pose and no act it says no `diedIn`, no tick, no card and no aim', (who) => {
    let now = 0;
    const own = deathAfter(who, [STATE_OPENING, ''], true, (one) => { now++; one.act = actAt(now); });
    expect(own.living[1]!.state).toBe(ACT_STATE);
    for (const it of own.dead) {
      expect(diedIn(it)).toBe(ACT_STATE);
      expect(didOf(it)).toEqual(own.did[1]);
    }
    now = 0;
    const none = deathAfter(who, [STATE_OPENING, ''], true, (one) => { now++; one.act = now === 1 ? actAt(now) : undefined; });
    expect(none.living[1]!.state).toBeUndefined();
    expect(none.did[0]).not.toEqual(DID_NONE);
    expect(none.did[1]).toEqual(DID_NONE);
    for (const it of none.dead) {
      expect(diedIn(it)).toBeUndefined();
      expect(didOf(it)).toEqual(DID_NONE);
    }
  }, TEST_MS);

  it.each(BIG)('a %s that stood open with no act on its last living tick says the bit and `diedIn`, and no tick, no card and no aim: each is absent where its living item said none', (who) => {
    let now = 0;
    const { did, dead } = deathAfter(who, [STATE_OPENING, STATE_OPENING], true, (one) => { now++; one.act = now === 1 ? actAt(now) : undefined; });
    expect(did[0]).not.toEqual(DID_NONE);
    expect(did[1]).toEqual(DID_NONE);
    for (const it of dead) {
      expect(isOpen(it)).toBe(true);
      expect(diedIn(it)).toBe(STATE_OPENING);
      expect(didOf(it)).toEqual(DID_NONE);
    }
  }, TEST_MS);

  /** A regular of the demo scene killed after one living tick with an act of the test and the fight's pose `word`; `shares`: whether it is one of the fight's `enemyIds`. */
  function regularDies(word: string, shares: boolean): { living: DrawItem; dead: DrawItem } {
    paint('enemy', () => {});
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const model = new SceneModel();
    const other = state.enemies.find((e) => e.id !== state.boss!.enemyId && e.form === 'regular' && !e.gone && e.hp > 0)!;
    expect(other).toBeDefined();
    if (shares) state.boss!.enemyIds = [state.boss!.enemyId, other.id].sort((a, b) => a - b);
    state.clock.tick++;
    state.boss!.open = true;
    state.boss!.pose = word;
    other.act = actAt(1);
    model.tick(state, []);
    const living = copy(model.list(state, 0)).find((d) => d.kind === 'enemy' && d.id === other.id);
    expect(living, 'the living body is listed').toBeDefined();
    state.clock.tick++;
    const killed: SimEvent = { type: 'enemyKilled', tick: state.clock.tick, id: other.id, body: other.body, form: other.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...other.pos } };
    state.enemies = state.enemies.filter((e) => e.id !== other.id);
    model.tick(state, [killed]);
    const dead = copy(model.list(state, 0)).find((d) => d.kind === 'enemy' && d.id === other.id && d.deadAt !== undefined);
    expect(dead, 'the dead body is listed').toBeDefined();
    return { living: living!, dead: dead! };
  }

  it('a body that shares the fight\'s bar (one of its `enemyIds`) says them too, and no bit: the bit is the fight\'s own body\'s', () => {
    const { living, dead } = regularDies(STATE_OPENING, true);
    expect(living.state).toBe(STATE_OPENING);
    expect(didOf(living)).not.toEqual(DID_NONE);
    expect(isOpen(dead)).toBe(false);
    expect(diedIn(dead)).toBe(STATE_OPENING);
    expect(didOf(dead)).toEqual(didOf(living));
    expect(dead.state).toBeUndefined();
  }, TEST_MS);

  it('CONTROL: a body that is not of the fight says no `diedIn`, no tick and no card dead, though its living item said a state, two ticks, a card and an aim; its aim it keeps, as every dead body does (the lead\'s ct48 of Dec 10, 2026, 2:57 AM MT; dead-angle.test.ts)', () => {
    const { living, dead } = regularDies(STATE_OPENING, false);
    expect(living.state).toBe(ACT_STATE);
    expect(didOf(living)).not.toEqual(DID_NONE);
    expect(living.angle).not.toBe(DID_NONE.angle);
    expect(diedIn(dead)).toBeUndefined();
    expect(didOf(dead)).toEqual({ ...DID_NONE, angle: living.angle });
    expect(dead.state).toBeUndefined();
  }, TEST_MS);

  it.each(BIG)('a dead %s says no `spin`: a count that runs is not kept', (who) => {
    let now = 0;
    for (const it of deathAfter(who, [STATE_OPENING, STATE_OPENING], true, (one) => { now++; one.act = actAt(now); }).dead) expect(it.spin).toBe(blankItem().spin);
  }, TEST_MS);
});
