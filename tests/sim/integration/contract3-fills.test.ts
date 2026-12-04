// The bed's watch of contract 3's fills (fills.ts), held to itself: on a state at rest it finds nothing, on
// every fill written as the contract words it it finds nothing and names the fill, and on each wrong write
// it finds its fault. The whole runs of the bed call the same watch at every tick.
// No expected number is typed: each is read from the data or from the state.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  ATTACK_BEATS, CONTRACT_3_EVENTS, ENEMY_BEATS, LAID_STATUSES, makeFixture, PROP_CLASSES, shapeBox, solidCircle, solidsOf, WEAPON_BEATS,
} from '../../../src/sim/index';
import type { Barrier, BossFight, Fixture, PickupKind, SimEvent, Solid, State, WeaponShape } from '../../../src/sim/index';
import { fillFaults, fillLine, newFillFacts, newFillWatch } from './fills';
import type { FillFacts, FillWatch } from './fills';
import { readLimit } from './limits';

readLimit();

const SMALL = settingNumber('prop_small_radius_L');
const GAP = settingNumber('prop_min_gap_L');
/** A length of time of the plan, for a clock that has run and for an `until`: any setting in seconds serves. */
const A_WHILE_S = settingNumber('victory_settle_s');
/** A stub body's health, as revision 1's tests give one. */
const FULL = settingNumber('revive_health');

interface Bed {
  fixture: Fixture;
  state: State;
  watch: FillWatch;
  facts: FillFacts;
  /** One call of the watch, as the bed makes it after a world tick. `pickupBefore`: the next pickup's id before the tick, when the tick laid one. */
  look: (events?: SimEvent[], pickupBefore?: number) => string[];
  /** The clock one tick on, and the watch's call after it. */
  tick: (events?: SimEvent[], pickupBefore?: number) => string[];
  /** A while of ticks, as the clock counts it. */
  while: number;
}

/** A state whose clock has run a while, watched from there. */
function bed(): Bed {
  const fixture = makeFixture({});
  const { state, ctx } = fixture;
  const aWhile = ctx.ticks(A_WHILE_S);
  state.clock.tick = aWhile;
  const watch = newFillWatch(state);
  const facts = newFillFacts();
  const look = (events: SimEvent[] = [], pickupBefore = state.nextId.pickup): string[] => fillFaults(events, state, true, watch, facts, pickupBefore);
  const tick = (events: SimEvent[] = [], pickupBefore = state.nextId.pickup): string[] => {
    state.clock.tick += 1;
    return look(events, pickupBefore);
  };
  return { fixture, state, watch, facts, look, tick, while: aWhile };
}

function aFight(b: Bed): BossFight {
  const fight: BossFight = {
    fight: 0, last: false, card: 'none', enemyId: -1, stage: 'fight', warningUntil: b.state.clock.tick,
    ring: { x: 0, y: 0, r: GAP, locked: true }, open: false, openUntil: 0, own: {},
  };
  b.state.boss = fight;
  return fight;
}

function aBody(b: Bed, form: 'part' | 'child' | 'helper' | 'wave'): State['enemies'][number] {
  return b.fixture.modules.enemies.spawn(b.state, b.fixture.ctx, { body: 'none', form, pos: { x: GAP, y: 0 }, hpMult: FULL } as Parameters<Fixture['modules']['enemies']['spawn']>[2]);
}

function aProp(b: Bed, cls: Solid['class'], clearedAt?: number): Solid {
  const solid: Solid = { id: b.state.nextId.prop, class: cls, shape: solidCircle(GAP, GAP, SMALL) };
  if (clearedAt !== undefined) solid.clearedAt = clearedAt;
  b.state.field.solids = [...(b.state.field.solids ?? []), solid];
  return solid;
}

function aBarrier(b: Bed, id: number, until: number): Barrier {
  const barrier: Barrier = { id, class: 'barrier', shape: solidCircle(0, GAP, SMALL), until, owner: 'boss' };
  b.state.field.barriers = [...(b.state.field.barriers ?? []), barrier];
  return barrier;
}

function aShape(b: Bed, id: number): WeaponShape {
  const tick = b.state.clock.tick;
  return { id, slot: 0, weapon: b.state.meta.start.loadout.starter, form: 'base', from: tick, until: tick + b.while, phase: 'live', shape: shapeBox(0, 0, GAP, 0, SMALL) };
}

function event<T extends SimEvent['type']>(b: Bed, body: Omit<Extract<SimEvent, { type: T }>, 'tick'>): SimEvent {
  return { ...body, tick: b.state.clock.tick } as unknown as SimEvent;
}

describe('the bed\'s watch of contract 3\'s fills', () => {
  it('a state at rest gives no fault and shows no fill', () => {
    const b = bed();
    expect(b.look()).toEqual([]);
    expect(b.tick()).toEqual([]);
    expect(b.facts).toEqual(newFillFacts());
    expect(fillLine(b.facts)).toContain('none');
  });

  it('every fill written as the contract words it gives no fault and is named', () => {
    const b = bed();
    const { state } = b;
    const now = state.clock.tick;
    // The rider: a rise by the extra try, the first steering, the revive's safety.
    state.run.extraTryUsed = true;
    state.stats.rises += 1;
    state.stats.firstSteerTick = now;
    state.rider.reviveSafetyUntil = now + b.while;
    // The weapons' shapes.
    state.shapes = [aShape(b, 0), aShape(b, 1)];
    // The field: a prop a ring cleared, and a barrier that stands.
    const prop = aProp(b, PROP_CLASSES[0], now);
    aBarrier(b, prop.id + 1, now + b.while);
    // The boss: a part, a child of an enemy, and the fight's own fields.
    const part = aBody(b, 'part');
    part.owner = 'boss';
    const child = aBody(b, 'child');
    // An elite's part (contract 3A3): the enemies' own, held by a body that is no part.
    aBody(b, 'part').parent = child.id;
    const fight = aFight(b);
    fight.enemyId = part.id;
    fight.enemyIds = [part.id];
    fight.phases = settingNumber('lord_phases');
    fight.phase = fight.phases;
    fight.escapeLeft = b.while;
    fight.figures = [0, 1].map((id) => ({ id, kind: 'none', body: 'none', x: 0, y: 0, facing: 1 as const, since: now, until: now + b.while }));
    const events: SimEvent[] = [
      event<'revived'>(b, { type: 'revived', source: 'extraTry' }),
      event<'attackBeat'>(b, { type: 'attackBeat', id: part.id, hazard: 0, body: 'none', attack: 'none', class: 'none', beat: ATTACK_BEATS[0], pos: { x: 0, y: 0 } }),
      event<'enemyBeat'>(b, { type: 'enemyBeat', id: part.id, body: 'none', beat: ENEMY_BEATS[0] }),
      event<'weaponFired'>(b, { type: 'weaponFired', slot: 0, weapon: state.meta.start.loadout.starter, form: 'base', beat: WEAPON_BEATS[0], pos: { x: 0, y: 0 } }),
      event<'statusLaid'>(b, { type: 'statusLaid', id: part.id, status: LAID_STATUSES[0], weapon: state.meta.start.loadout.starter }),
      event<'lordPhase'>(b, { type: 'lordPhase', fight: fight.fight, card: fight.card, phase: fight.phase }),
      event<'enemyKilled'>(b, { type: 'enemyKilled', id: part.id, body: 'none', form: 'child', weapon: null, credit: true, pos: { x: GAP, y: 0 } }),
    ];
    expect(b.look(events)).toEqual([]);
    // A tick on: the escape clock a tick lower, everything else as it stood.
    fight.escapeLeft -= 1;
    expect(b.tick()).toEqual([]);
    for (const name of ['run.extraTryUsed', 'stats.rises', 'stats.firstSteerTick', 'rider.reviveSafetyUntil', 'state.shapes', 'Solid.clearedAt', 'field.barriers', "form 'part'", "form 'child'", 'fight.phase', 'fight.escapeLeft', 'fight.enemyIds', 'fight.figures']) {
      expect(b.facts.written[name], name).toBe(state.clock.tick - now + 1);
    }
    // The events contract 3 named are counted, each once; the older ones are the bed's own count.
    const named: readonly string[] = CONTRACT_3_EVENTS;
    for (const sent of events) if (named.includes(sent.type)) expect(b.facts.events[sent.type], sent.type).toBe(events.filter((e) => e.type === sent.type).length);
    expect(Object.keys(b.facts.events).length).toBe(events.filter((e) => named.includes(e.type)).length);
    // The cleared prop stands in the list for its picture and blocks nobody.
    expect(state.field.solids).toContain(prop);
    expect(solidsOf(state)).not.toContain(prop);
  });

  /** Each wrong write with a word of the fault it must give. The write is made on a state the watch found clean. */
  const WRONG: [string, (b: Bed) => SimEvent[] | void, string][] = [
    ['the extra try goes back to unused', (b) => { b.state.run.extraTryUsed = true; b.look(); b.state.run.extraTryUsed = false; }, 'extraTryUsed'],
    ['the rises fall', (b) => { b.state.stats.rises += 1; b.look([event<'revived'>(b, { type: 'revived' })]); b.state.stats.rises -= 1; }, 'stats.rises'],
    ['a rise is counted with no event revived', (b) => { b.state.stats.rises += 1; }, 'stats.rises'],
    ['a knight revived and no rise counted, once the count is written', (b) => { b.state.stats.rises += 1; b.look([event<'revived'>(b, { type: 'revived' })]); return [event<'revived'>(b, { type: 'revived' })]; }, 'stats.rises'],
    ['the first steering lies ahead of the clock', (b) => { b.state.stats.firstSteerTick = b.state.clock.tick + b.while; }, 'firstSteerTick'],
    ['the first steering is written twice', (b) => { b.state.stats.firstSteerTick = b.state.clock.tick; b.look(); b.state.stats.firstSteerTick -= 1; }, 'firstSteerTick'],
    ['the revive\'s safety is no tick', (b) => { b.state.rider.reviveSafetyUntil = SMALL / (SMALL + GAP); }, 'reviveSafetyUntil'],
    ['two weapon shapes share an id', (b) => { b.state.shapes = [aShape(b, 0), aShape(b, 0)]; }, 'share an id'],
    ['a prop is cleared at a tick that has not run', (b) => { aProp(b, PROP_CLASSES[0], b.state.clock.tick + b.while); }, 'cleared at the tick'],
    ['a cleared prop stands uncleared again', (b) => { const prop = aProp(b, PROP_CLASSES[0], b.state.clock.tick); b.look(); delete prop.clearedAt; }, 'uncleared'],
    ['a cleared prop changes its tick', (b) => { const prop = aProp(b, PROP_CLASSES[0], b.state.clock.tick); b.look(); prop.clearedAt = b.state.clock.tick - 1; }, 'now says'],
    ['a solid that is no prop is cleared', (b) => { aProp(b, 'barrier', b.state.clock.tick); }, 'props only'],
    ['a barrier stands past its until', (b) => { aBarrier(b, b.state.nextId.prop, b.state.clock.tick); }, 'until'],
    ['a barrier shares a solid\'s id', (b) => { const prop = aProp(b, PROP_CLASSES[0]); aBarrier(b, prop.id, b.state.clock.tick + b.while); }, 'shares its id'],
    ['a part of the enemies names no holder', (b) => { aBody(b, 'part'); }, 'names no holder'],
    ['a part of the enemies is held by a part', (b) => { const holder = aBody(b, 'part'); holder.owner = 'boss'; aBody(b, 'part').parent = holder.id; }, 'is held by the part'],
    ['a part has contact', (b) => { const part = aBody(b, 'part'); part.owner = 'boss'; part.contact = true; }, 'has contact'],
    ['a killed child leaves a pickup', (b) => {
      const pos = { x: GAP, y: 0 };
      // A pickup of no kind of the plan, written past the type on purpose: the watch names the pickup, whatever its kind.
      b.state.field.pickups.push({ id: b.state.nextId.pickup, pos: { ...pos }, kind: 'none' as PickupKind, amount: 0 });
      b.state.nextId.pickup += 1;
      return [event<'enemyKilled'>(b, { type: 'enemyKilled', id: 0, body: 'none', form: 'child', weapon: null, credit: true, pos })];
    }, 'left the pickup'],
    ['a killed part drops a chest', (b) => {
      const pos = { x: GAP, y: 0 };
      const chest = event<'chestDropped'>(b, { type: 'chestDropped', id: b.state.nextId.chest, source: 'elite', pos });
      return [event<'enemyKilled'>(b, { type: 'enemyKilled', id: 0, body: 'none', form: 'part', weapon: null, credit: true, pos }), chest];
    }, 'dropped the chest'],
    ['the fight\'s phase is past its count', (b) => { const fight = aFight(b); fight.phases = settingNumber('lord_phases'); fight.phase = fight.phases + 1; }, 'phase'],
    ['the fight\'s phase goes back', (b) => { const fight = aFight(b); fight.phases = settingNumber('lord_phases'); fight.phase = fight.phases; b.look(); fight.phase -= 1; }, 'went back'],
    ['the escape clock rises', (b) => { const fight = aFight(b); fight.escapeLeft = b.while; b.look(); fight.escapeLeft += 1; }, 'rose'],
    ['the escape clock is below nothing', (b) => { const fight = aFight(b); fight.escapeLeft = -b.while; }, 'escape clock'],
    ['the fight\'s bodies leave its own out', (b) => { const fight = aFight(b); const part = aBody(b, 'part'); part.owner = 'boss'; fight.enemyId = part.id; fight.enemyIds = [part.id + 1]; }, 'does not hold'],
    ['the fight\'s bodies are out of id order', (b) => { const fight = aFight(b); const part = aBody(b, 'part'); part.owner = 'boss'; fight.enemyId = part.id; fight.enemyIds = [part.id + 1, part.id]; }, 'id order'],
    ['a helper stands among the fight\'s bodies', (b) => { const fight = aFight(b); const helper = aBody(b, 'helper'); fight.enemyId = helper.id; fight.enemyIds = [helper.id]; }, 'holds the helper'],
    ['the figures are out of id order', (b) => { const fight = aFight(b); const now = b.state.clock.tick; fight.figures = [1, 0].map((id) => ({ id, kind: 'none', body: 'none', x: 0, y: 0, facing: 1 as const, since: now, until: now + b.while })); }, 'id order'],
    ['lordPhase names a phase the fight is not in', (b) => { const fight = aFight(b); fight.phases = settingNumber('lord_phases'); fight.phase = fight.phases; return [event<'lordPhase'>(b, { type: 'lordPhase', fight: fight.fight, card: fight.card, phase: fight.phase - 1 })]; }, 'lordPhase'],
    ['attackBeat carries a beat of no list', (b) => [event<'attackBeat'>(b, { type: 'attackBeat', id: 0, hazard: 0, body: 'none', attack: 'none', class: 'none', beat: 'none' as (typeof ATTACK_BEATS)[number], pos: { x: 0, y: 0 } })], 'ATTACK_BEATS'],
    ['enemyBeat carries a beat of no list', (b) => [event<'enemyBeat'>(b, { type: 'enemyBeat', id: 0, body: 'none', beat: 'none' as (typeof ENEMY_BEATS)[number] })], 'ENEMY_BEATS'],
    ['weaponFired carries a beat of no list', (b) => [event<'weaponFired'>(b, { type: 'weaponFired', slot: 0, weapon: b.state.meta.start.loadout.starter, form: 'base', beat: 'none' as (typeof WEAPON_BEATS)[number], pos: { x: 0, y: 0 } })], 'WEAPON_BEATS'],
    ['statusLaid carries a status of no list', (b) => [event<'statusLaid'>(b, { type: 'statusLaid', id: 0, status: 'none' as (typeof LAID_STATUSES)[number], weapon: b.state.meta.start.loadout.starter })], 'LAID_STATUSES'],
  ];

  it.each(WRONG)('%s: the watch names it', (_name, write, word) => {
    const b = bed();
    expect(b.look()).toEqual([]);
    const pickupBefore = b.state.nextId.pickup;
    const events = write(b) ?? [];
    const faults = b.tick(events.map((e) => ({ ...e, tick: b.state.clock.tick + 1 })), pickupBefore);
    expect(faults.length).toBeGreaterThan(0);
    expect(faults.some((f) => f.includes(word)), faults.join(' | ')).toBe(true);
  });
});
