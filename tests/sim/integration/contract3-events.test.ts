// The bed and contract 3's new events (the lead's order of Dec 3, 2026, 5:07 AM MT, on C's finding of
// 5:01 AM MT): the bed's check took an event for "an event of no kind of the contract" unless its name stood
// in EVENT_TYPES, and contract 3's new names stood in CONTRACT_3_EVENTS alone until CONTRACT 3B laid them
// in EVENT_TYPES too. Here one event of every name of CONTRACT_3_EVENTS goes through the bed's check, alone
// and through a short run of the bed on the real modules.
// No expected number is typed: each is read from the data, from the state or from the lists.
import { describe, expect, it } from 'vitest';
import {
  ATTACK_BEATS, CONTRACT_3_EVENTS, ENEMY_BEATS, EVENT_TYPES, LAID_STATUSES, PICKUP_KINDS, WEAPON_BEATS, buildModules, makeFixture, ticksOf,
} from '../../../src/sim/index';
import type { EnemiesModule, Modules, SimEvent, SimEventBody, State } from '../../../src/sim/index';
import { BED_SEEDS, BODY_L, bedRun, data, eventFaults, level, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

type NewName = (typeof CONTRACT_3_EVENTS)[number];
type BodyOf<K extends NewName> = Extract<SimEventBody, { type: K }>;

/** A place and a length that are no numbers of the game's rules: the knight's body radius, from the data. */
const AT = { x: BODY_L, y: 0 };
const STARTER = start.loadout.starter;
/** The first place of a list (a fight of the level, a slot of the build): an index, no number of the game. */
const FIRST = 0;
const FIGHT = FIRST;
const CARD = level.fights[FIGHT]!.card;

/**
 * One event of every name of CONTRACT_3_EVENTS, whole as the contract types it. tsc holds this table to the
 * list: a name without a row, or a row of another shape, does not compile.
 */
const ONE_OF_EACH: { [K in NewName]: (state: State) => BodyOf<K> } = {
  attackBeat: (s) => ({ type: 'attackBeat', id: s.nextId.enemy, hazard: s.nextId.hazard, body: 'none', attack: 'none', class: 'none', beat: ATTACK_BEATS[0], pos: { ...AT } }),
  enemyBeat: (s) => ({ type: 'enemyBeat', id: s.nextId.enemy, body: 'none', beat: ENEMY_BEATS[0] }),
  hazardEnded: () => ({ type: 'hazardEnded', attack: 'none', hit: false }),
  bossBeat: (s) => ({ type: 'bossBeat', id: s.nextId.enemy, body: 'none', moment: 'none' }),
  lordPhase: () => ({ type: 'lordPhase', fight: FIGHT, card: CARD, phase: data.number('lord_phases') }),
  lordKilled: () => ({ type: 'lordKilled', fight: FIGHT, card: CARD, land: level.land, mount: start.loadout.mount, opensLand: null }),
  bossEscaped: () => ({ type: 'bossEscaped', fight: FIGHT, card: CARD, pos: { ...AT } }),
  ringChanged: () => ({ type: 'ringChanged', fight: FIGHT, r: BODY_L }),
  ringFell: () => ({ type: 'ringFell', fight: FIGHT }),
  weaponFired: () => ({ type: 'weaponFired', slot: FIRST, weapon: STARTER, form: 'base', beat: WEAPON_BEATS[0], pos: { ...AT } }),
  statusLaid: (s) => ({ type: 'statusLaid', id: s.nextId.enemy, status: LAID_STATUSES[0], weapon: STARTER }),
  riderMoved: () => ({ type: 'riderMoved', moving: true }),
  riderTurned: (s) => ({ type: 'riderTurned', facing: s.rider.facing }),
  riderBumped: () => ({ type: 'riderBumped', into: 'small' }),
  propBroken: () => ({ type: 'propBroken', pos: { ...AT } }),
  itemDropped: () => ({ type: 'itemDropped', kind: PICKUP_KINDS[0], pos: { ...AT } }),
  freezeEnded: () => ({ type: 'freezeEnded' }),
  auraEnded: () => ({ type: 'auraEnded' }),
  landRuleMet: () => ({ type: 'landRuleMet', land: level.land }),
};

const NO_KIND = 'an event of no kind of the contract';

function at(state: State, body: SimEventBody): SimEvent {
  return { ...body, tick: state.clock.tick } as SimEvent;
}

describe('the bed takes contract 3\'s new events for events of the contract', () => {
  it('the table holds one event of every name of CONTRACT_3_EVENTS, and each stands in EVENT_TYPES once (contract 3B)', () => {
    expect(Object.keys(ONE_OF_EACH).sort()).toEqual([...CONTRACT_3_EVENTS].sort());
    const old: readonly string[] = EVENT_TYPES;
    expect(CONTRACT_3_EVENTS.map((name) => old.filter((n) => n === name).length)).toEqual(CONTRACT_3_EVENTS.map((name) => CONTRACT_3_EVENTS.filter((n) => n === name).length));
    const { state } = makeFixture({});
    for (const name of CONTRACT_3_EVENTS) expect(ONE_OF_EACH[name](state).type).toBe(name);
  });

  it.each(CONTRACT_3_EVENTS)('%s goes through the bed\'s check with no fault', (name) => {
    const { state } = makeFixture({});
    expect(eventFaults([at(state, ONE_OF_EACH[name](state))], state)).toEqual([]);
  });

  it('every name of EVENT_TYPES is still a kind of the contract, and a name of neither list is not', () => {
    const { state } = makeFixture({});
    for (const name of EVENT_TYPES) {
      const faults = eventFaults([{ type: name, tick: state.clock.tick } as SimEvent], state);
      expect(faults.filter((f) => f.startsWith(NO_KIND)), name).toEqual([]);
    }
    const stray = eventFaults([{ type: 'none', tick: state.clock.tick } as unknown as SimEvent], state);
    expect(stray.length).toBe(['none'].length);
    expect(stray[0]).toContain(NO_KIND);
  });

  it('a short run of the bed on the real modules, in which the enemies send one of each on their first move, has no fault', () => {
    const cap = ticksOf(data.number('run_checkpoint_s'));
    const still = { inputs: () => [] };
    // The same short run without the table: what the real modules send of the new names by themselves (an
    // owner who has filled his events sends them here too; C's finding of Dec 3, 2026, 5:22 AM MT).
    const bare = bedRun('none of the table', BED_SEEDS[0], still, { modules: buildModules(), capSteps: cap });
    const real = buildModules();
    let sent = false;
    // The real enemies, with one move that first sends the table: the loop stamps and reports the events as any.
    const enemies: EnemiesModule = {
      ...real.enemies,
      move(state, ctx) {
        if (!sent) {
          sent = true;
          for (const name of CONTRACT_3_EVENTS) ctx.emit(ONE_OF_EACH[name](state));
        }
        real.enemies.move(state, ctx);
      },
    };
    const modules: Modules = { ...real, enemies };
    const run = bedRun('one of each', BED_SEEDS[0], still, { modules, capSteps: cap });
    expect(sent).toBe(true);
    expect(bare.faults).toEqual([]);
    expect(run.faults).toEqual([]);
    expect(run.faultCount).toBe(run.faults.length);
    // The table's events change nothing of the run: the two end on the same state.
    expect(run.hash).toBe(bare.hash);
    expect(run.steps).toBe(bare.steps);
    // Each new name is counted once more than the run without the table counted it, and no other count moved.
    const more: Record<string, number> = {};
    for (const [name, count] of Object.entries(run.facts.events)) {
      const by = count - (bare.facts.events[name] ?? 0);
      if (by !== 0) more[name] = by;
    }
    expect(more).toEqual(Object.fromEntries(CONTRACT_3_EVENTS.map((name) => [name, CONTRACT_3_EVENTS.filter((n) => n === name).length])));
  });
});
