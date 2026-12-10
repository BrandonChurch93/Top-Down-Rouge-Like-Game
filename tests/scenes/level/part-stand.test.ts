// A BOSS'S PART SAYS HOW IT STANDS, AND DIES WITH ITS BOSS (T51; the giants' painter's finding of Dec 5, 2026,
// 11:02 PM MT: the rules held the Warchief's standard toppled and its picture stood upright; the lead's taking
// of 10:55 PM MT, "a boss's part says how it stands and dies with its boss"; its order of Dec 6, 12:48 AM MT
// to the scene: "keep the part listed with deadAt by the record of the frame on the step of the kill, and hand
// the word on to the painter").
//  - THE WORD: the rules' `Enemy.stand` (src/sim/contract/types.ts: how, since, until) stands on the part's
//    item as the state says it, and on no other item.
//  - THE DEATH: the boss's frame takes a part off with its boss and says no kill of it; what it leaves is its
//    record of the leaving (state.departed, written by clearMade of src/sim/boss/index.ts on the step the
//    boss is killed, with no credit). On that step the scene keeps the part as a dead body: its item with
//    `deadAt` that tick, at the place the record says, for the time its boss's dead body is listed (PICK of
//    bodies.ts, partsFell), and in the order of the dead right before its boss where it stood inside his
//    body circle, as it was laid alive (the lead's ruling of Dec 5, 2026, 6:19 PM MT).
// The part is made as the rules make one (src/sim/boss/role.ts, addPart); the records are written by the
// contract's own noteDeparture. Every tick and place expected is read from the state. No number of the game
// is typed.
import { afterEach, describe, expect, it } from 'vitest';
import { PART_STANDS, ZOOM_NONE, addEnemy, noteDeparture } from '../../../src/sim/contract/index';
import type { Enemy, PartStand, State } from '../../../src/sim/contract/index';
import { deadBodyListedTicks } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { register, unregister } from '../../../src/world/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;
/** One L of the ground, the unit itself: how far off its boss the part stands. No number of the game. */
const ONE_LENGTH = 1;
/** The part's radius as a share of its boss's, and how far inside his circle's edge a part is stood: the test's own. */
const PART_OF_RADIUS = 0.5;
const INSIDE = 0.75;
const PART = 'part';

function part(state: State, boss: Enemy, more: Partial<Enemy> = {}): Enemy {
  const pos = { x: boss.pos.x, y: boss.pos.y + ONE_LENGTH };
  const r = boss.radius * PART_OF_RADIUS;
  return addEnemy(state, {
    body: boss.body, role: boss.role, hpClass: '', form: PART, owner: 'boss',
    pos: { ...pos }, prev: { ...pos }, vel: { x: 0, y: 0 }, radius: r, hurtRadius: r, hp: boss.maxHp, maxHp: boss.maxHp,
    spawnTick: state.clock.tick, onScreenTick: state.clock.tick, targetable: false, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: { part: 'a test' },
    ...more,
  });
}

interface Bed { state: State; boss: Enemy; model: SceneModel }
function bed(window: string): Bed {
  // The bed lays its bodies by the view and tests nothing of the view: laid at the window itself, by name.
  const state = demoScene(aspectOf(window), undefined, ZOOM_NONE).state;
  const boss = state.enemies.find((e) => e.id === state.boss!.enemyId)!;
  // The fight's body over the rider, halfway to the window's top, alone with its part.
  boss.pos = { x: state.view.x, y: state.view.y - state.view.h / 4 };
  boss.prev = { ...boss.pos };
  state.enemies = [boss];
  state.field.solids = [];
  state.departed = [];
  return { state, boss, model: new SceneModel() };
}

/** One tick on, and the picture's list at the tick. */
function step(b: Bed): DrawItem[] {
  b.state.clock.tick++;
  b.model.tick(b.state, []);
  return copy(b.model.list(b.state, 0));
}

/** The step a body leaves on, as the rules' clean-up has it: the records written by the test stand, the bodies named are off the list. */
function leave(b: Bed, gone: readonly Enemy[]): DrawItem[] {
  b.state.enemies = b.state.enemies.filter((e) => !gone.includes(e));
  b.model.tick(b.state, []);
  return copy(b.model.list(b.state, 0));
}

const itemsOf = (list: readonly DrawItem[], id: number): DrawItem[] => list.filter((it) => it.kind === 'enemy' && it.id === id);

const painted: [look: string, form: string][] = [];
/** A painter of a test's own for the part's body: a dead body is listed only where a painter answers for it (model.ts, the dead). */
function paintThePart(boss: Enemy, form: Enemy['form'] = PART): void {
  const nothing: WorldPainter = () => undefined;
  const look = bodyLook(boss.body).id;
  register('enemy', look, form, nothing);
  painted.push([look, form]);
}
afterEach(() => { for (const [look, form] of painted.splice(0)) unregister('enemy', look, form); });

describe('the word of how a part stands is handed on to its painter', () => {
  it('each word of the rules stands on the living part\'s item as the state says it, a lying part\'s `until` too; a part whose maker says nothing carries none; no other item carries one', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const how of PART_STANDS) {
        const b = bed(window);
        const tick = b.state.clock.tick;
        const stand: PartStand = how === 'lie' ? { how, since: tick, until: tick + ONE_LENGTH } : { how, since: tick };
        const p = part(b.state, b.boss, { stand });
        const list = step(b);
        const items = itemsOf(list, p.id);
        expect(items.length, `${window}, ${how}`).toBe(1);
        expect(items[0]!.stand, `${window}, ${how}`).toEqual(stand);
        expect(items[0]!.deadAt, `${window}, ${how}`).toBeUndefined();
        for (const it of list) if (it !== items[0]) expect(it.stand, `${window}, ${how}: ${it.kind} ${it.id}`).toBeUndefined();
        // The word changes: the item says the new one at the next picture.
        p.stand = { how: PART_STANDS[0], since: b.state.clock.tick + 1 };
        expect(itemsOf(step(b), p.id)[0]!.stand, `${window}, ${how}, then ${PART_STANDS[0]}`).toEqual(p.stand);
      }
      const b = bed(window);
      const p = part(b.state, b.boss);
      expect(itemsOf(step(b), p.id)[0]!.stand, `${window}: no word`).toBeUndefined();
    }
  }, TEST_MS);

  it('RED CONTROL of the reader: a body that is no part and bears the word all the same hands none on (the contract: "absent on every body that is no part")', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    const stray = part(b.state, b.boss, { form: 'regular', owner: 'enemies', ai: {}, stand: { how: PART_STANDS[0], since: b.state.clock.tick } });
    expect(itemsOf(step(b), stray.id)[0]!.stand).toBeUndefined();
  }, TEST_MS);
});

// THE SIDE A LYING PART FELL TO (the round after T53; src/contracts/world.ts, WorldItem.stand: "`fall`, on a
// lying part alone and only where its maker names one, the side it fell to, 1 to the right and -1 to the
// left ... a sign of its own, not the item's `facing`"; the lead's ruling of Dec 6, 2026, 3:05 PM MT, and
// his order of 3:38 PM MT: "The carrying of the sign from the rules to the item is yours, red first").
// The two signs are the contract's own (PartStand.fall), named here once as the type holds them.
const FALLS: readonly NonNullable<PartStand['fall']>[] = [1, -1];
/** The word of a part that lies (PART_STANDS holds it; read from the list, not typed twice). */
const LIE = PART_STANDS.find((how) => how === 'lie')!;

describe('the side a lying part fell to is handed on with its word (WorldItem.stand.fall)', () => {
  it('a living lying part\'s item carries the sign as the state says it, whichever way the item faces; a lying part whose maker names no side carries none; the sign is gone when the part stands again', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const fall of FALLS) {
        const b = bed(window);
        const tick = b.state.clock.tick;
        const stand: PartStand = { how: LIE, since: tick, until: tick + ONE_LENGTH, fall };
        const p = part(b.state, b.boss, { stand });
        const item = itemsOf(step(b), p.id)[0]!;
        const where = `${window}, fall ${fall}`;
        expect(item.stand, where).toEqual(stand);
        expect(item.stand!.fall, where).toBe(fall);
        // Planted again: the state's word has no sign and the item none.
        p.stand = { how: PART_STANDS[0], since: b.state.clock.tick + 1 };
        const again = itemsOf(step(b), p.id)[0]!.stand!;
        expect(again, `${where}, planted again`).toEqual(p.stand);
        expect('fall' in again && again.fall !== undefined, `${where}, planted again`).toBe(false);
      }
      const b = bed(window);
      const p = part(b.state, b.boss, { stand: { how: LIE, since: b.state.clock.tick } });
      const none = itemsOf(step(b), p.id)[0]!.stand!;
      expect(none.fall, `${window}: no side named`).toBeUndefined();
    }
  }, TEST_MS);

  it('RED FIRST: a part that lay fallen when it died with its boss keeps the sign with the rest of its last word ("`how`, `since`, `until` and `fall` as they stood")', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const fall of FALLS) {
        const b = bed(window);
        const tick = b.state.clock.tick;
        const stand: PartStand = { how: LIE, since: tick, until: tick + deadBodyListedTicks(b.boss.form), fall };
        const p = part(b.state, b.boss, { stand });
        paintThePart(b.boss);
        const alive = itemsOf(step(b), p.id)[0]!;
        expect(alive.stand, `${window}, fall ${fall}: alive`).toEqual(stand);
        b.state.clock.tick++;
        const at = b.state.clock.tick;
        noteDeparture(b.state, b.boss, true, null);
        noteDeparture(b.state, p, false, null);
        const items = itemsOf(leave(b, [b.boss, p]), p.id);
        const where = `${window}, fall ${fall}`;
        expect(items.length, where).toBe(1);
        expect(items[0]!.deadAt, where).toBe(at);
        expect(items[0]!.stand, where).toEqual(stand);
        // And on a later picture of the dead part, the same.
        b.state.departed = [];
        expect(itemsOf(step(b), p.id)[0]!.stand, `${where}: a tick later`).toEqual(stand);
        for (const [look, form] of painted.splice(0)) unregister('enemy', look, form);
      }
      // A part that lay with no side named dies with none.
      const b = bed(window);
      const stand: PartStand = { how: LIE, since: b.state.clock.tick };
      const p = part(b.state, b.boss, { stand });
      paintThePart(b.boss);
      step(b);
      b.state.clock.tick++;
      noteDeparture(b.state, b.boss, true, null);
      noteDeparture(b.state, p, false, null);
      const dead = itemsOf(leave(b, [b.boss, p]), p.id)[0]!.stand!;
      expect(dead, `${window}: no side named`).toEqual(stand);
      expect('fall' in dead, `${window}: no side named`).toBe(false);
      for (const [look, form] of painted.splice(0)) unregister('enemy', look, form);
    }
  }, TEST_MS);
});

describe('a boss\'s part dies with its boss: kept listed with deadAt by the frame\'s record on the step of the kill', () => {
  it('on the step the boss is killed and the frame takes the part off: the part\'s item stays, with `deadAt` that tick, at the place of the record, its form, its look and its last word; it leaves the list when its boss\'s dead body does', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const how of PART_STANDS) {
        const b = bed(window);
        const p = part(b.state, b.boss, { stand: { how, since: b.state.clock.tick } });
        paintThePart(b.boss);
        const alive = itemsOf(step(b), p.id)[0]!;
        // The kill: the boss's record with the credit, the part's with none, both of this tick; both bodies off the list.
        b.state.clock.tick++;
        const at = b.state.clock.tick;
        noteDeparture(b.state, b.boss, true, null);
        const record = noteDeparture(b.state, p, false, null);
        const items = itemsOf(leave(b, [b.boss, p]), p.id);
        const where = `${window}, ${how}`;
        expect(items.length, where).toBe(1);
        const dead = items[0]!;
        expect(dead.deadAt, where).toBe(at);
        expect({ x: dead.x, y: dead.y }, where).toEqual(record.pos);
        expect([dead.form, dead.look, dead.facing, dead.size], where).toEqual([PART, alive.look, alive.facing, alive.size]);
        expect(dead.stand, where).toEqual({ how, since: alive.stand!.since });
        // The record stays in the state for a tick more: read again, it keeps nothing more.
        expect(itemsOf(step(b), p.id).length, `${where}: a tick later`).toBe(1);
        b.state.departed = [];
        // Listed to the last tick of its boss's dead body, and no longer.
        const last = at + deadBodyListedTicks(b.boss.form) - 1;
        b.state.clock.tick = last - 1;
        expect(itemsOf(step(b), p.id).map((it) => it.deadAt), `${where}: its last tick`).toEqual([at]);
        expect(itemsOf(step(b), p.id), `${where}: the tick after`).toEqual([]);
      }
    }
  }, TEST_MS);

  it('in the order of the dead: a part that stood inside its boss\'s body circle lies right before him, as it did alive; one outside it after him', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const inside of [true, false]) {
        const b = bed(window);
        const p = part(b.state, b.boss);
        if (inside) {
          p.pos = { x: b.boss.pos.x, y: b.boss.pos.y + b.boss.radius * INSIDE };
          p.prev = { ...p.pos };
        } else expect(ONE_LENGTH).toBeGreaterThan(b.boss.radius);
        paintThePart(b.boss);
        paintThePart(b.boss, b.boss.form);
        step(b);
        b.state.clock.tick++;
        // As the frame writes them: the part's record first (clearMade), the boss's after; the kill is told of the boss alone.
        noteDeparture(b.state, p, false, null);
        noteDeparture(b.state, b.boss, true, null);
        b.state.enemies = [];
        b.model.tick(b.state, [{ type: 'enemyKilled', tick: b.state.clock.tick, id: b.boss.id, body: b.boss.body, form: b.boss.form, weapon: null, credit: true, pos: { ...b.boss.pos } }]);
        const dead = copy(b.model.list(b.state, 0)).filter((it: DrawItem) => it.kind === 'enemy' && it.deadAt !== undefined).map((it) => it.id);
        expect(dead, `${window}, ${inside ? 'inside' : 'outside'}`).toEqual(inside ? [p.id, b.boss.id] : [b.boss.id, p.id]);
        for (const [look, form] of painted.splice(0)) unregister('enemy', look, form);
      }
    }
  }, TEST_MS);

  it('RED CONTROLS: a part taken off with no kill of its boss (he got away: the part\'s record alone) is not kept; nor one whose boss\'s record carries no credit; nor a helper taken off with a killed boss; nor a part no painter answers for', () => {
    for (const window of PHASE_1_WINDOWS) {
      // The boss got away: no record of his.
      let b = bed(window);
      let p = part(b.state, b.boss);
      paintThePart(b.boss);
      step(b);
      b.state.clock.tick++;
      noteDeparture(b.state, p, false, null);
      expect(itemsOf(leave(b, [p]), p.id), `${window}: no kill`).toEqual([]);
      // The boss left with no credit (a removal).
      b = bed(window);
      p = part(b.state, b.boss);
      step(b);
      b.state.clock.tick++;
      noteDeparture(b.state, b.boss, false, null);
      noteDeparture(b.state, p, false, null);
      expect(itemsOf(leave(b, [b.boss, p]), p.id), `${window}: no credit`).toEqual([]);
      // A helper removed with its killed boss fades as before.
      b = bed(window);
      const helper = part(b.state, b.boss, { form: 'helper' });
      register('enemy', bodyLook(b.boss.body).id, 'helper', () => undefined);
      painted.push([bodyLook(b.boss.body).id, 'helper']);
      step(b);
      b.state.clock.tick++;
      noteDeparture(b.state, b.boss, true, null);
      noteDeparture(b.state, helper, false, null);
      expect(itemsOf(leave(b, [b.boss, helper]), helper.id), `${window}: a helper`).toEqual([]);
      // No painter for the part: the stand-in's body is gone, as every dead body's is.
      for (const [look, form] of painted.splice(0)) unregister('enemy', look, form);
      b = bed(window);
      p = part(b.state, b.boss);
      step(b);
      b.state.clock.tick++;
      noteDeparture(b.state, b.boss, true, null);
      noteDeparture(b.state, p, false, null);
      expect(itemsOf(leave(b, [b.boss, p]), p.id), `${window}: no painter`).toEqual([]);
    }
  }, TEST_MS);
});
