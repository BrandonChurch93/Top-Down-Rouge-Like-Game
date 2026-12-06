// "a status sound only when the status takes hold; no sound for a tick of damage" (game-plan/SOUND.md l.166,
// the hit row of the voice budget).
//
// AS BUILT, read: a tick of a Bleed or a Burn is asked for as a hit of the kind 'status' (src/sim/weapons/
// frame.ts, dotTick; HitKind of src/sim/contract/modules.ts), and whoever lands it tells a plain `enemyHit`
// (src/sim/contract/modules.ts, enemies.damage: "Whichever of the two lands the hit emits `enemyHit`, once").
// The event carries no word of the hit's kind, so the sound cannot tell a tick from a blow.
//
// THE SOUND'S SIDE, held here on made events: an `enemyHit` that says it is a tick (isTick of src/sound/
// signals.ts: the hit's own word, `kind: 'status'`) asks for no cue of a hit: not the body's, not the form's,
// not the weapon's, not a crit's, a smite's or a guard's. The weapon is still noted as carried. A hit that does
// not say so sounds as it did.
//
// THE RULES' SIDE, measured here on the real loop and owed by its senders (the ask is the lead's, mail of
// Dec 5, 2026, 9:00 PM MT): a Burn stands on bodies of the first level, the knight carrying no weapon, so
// that every hit of his the events tell is a tick. Each such event either says it is a tick, and is silent,
// or does not, and sounds as a blow (the fault of l.166, till the senders say it). The senders say it for
// every tick or for none: one tick marked and another not fails. The test tells the counts of the ride.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { cuesOfSignals, isTick, newMemory, signalsOf, signalsOfStart } from '../../src/sound/index';
import type { Signal } from '../../src/sound/index';
import { ticksOf } from '../../src/sim/contract/index';
import type { DataId, Enemy, HitKind, SimEvent, Slot } from '../../src/sim/contract/index';
import { buildModules, createSim } from '../../src/sim/index';
import type { Modules, WeaponsModule } from '../../src/sim/index';
import { addBurn } from '../../src/sim/weapons/frame';
import type { Fire } from '../../src/sim/weapons/frame';
import { weapons } from '../../src/sim/weapons/index';
import { BED_SEEDS, EveryTickRider, start } from '../sim/integration/bed';
import { checkRows, rowSetting } from '../sim/weapons/helper';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

/** The word a tick of a status is asked by (HitKind, src/sim/contract/modules.ts). */
const TICK: HitKind = 'status';
/** The other words of a hit's kind: a blow's. */
const BLOWS: readonly HitKind[] = ['direct', 'area'];
/** The triggers of a hit begin with the event's name. */
const HIT = 'enemyHit';
const CARRIED = 'weaponCarried';

// The made event's own: a body's number, a place, a tick, an amount. None is a number of the game.
const ONE = 1;
const AT = { x: 0, y: 0 };

const triggersOf = (signals: readonly Signal[]): string[] => signals.map((s) => s.trigger);
const ofAHit = (signals: readonly Signal[]): string[] => triggersOf(signals).filter((t) => t.startsWith(HIT));

/** A hit on the one body of the made run, by the starter. */
const hit = (more: object): SimEvent => ({ type: 'enemyHit', id: ONE, weapon: start.loadout.starter, amount: ONE, crit: false, pos: AT, tick: ONE, ...more });
const spawn: SimEvent = { type: 'enemySpawned', id: ONE, body: 'any', form: 'regular', pos: AT, tick: ONE };

/** A memory that has seen the one body spawn and, where asked, the starter carried. */
function memoryOf(carried: boolean) {
  const memory = newMemory(start);
  if (carried) signalsOfStart(memory, start);
  signalsOf(spawn, memory);
  return memory;
}

describe('no sound for a tick of damage (game-plan/SOUND.md l.166)', () => {
  it('a hit that says it is a tick of a status asks for no cue of a hit', () => {
    const tick = hit({ kind: TICK });
    expect(isTick(tick)).toBe(true);
    expect(ofAHit(signalsOf(tick, memoryOf(true)))).toEqual([]);
    expect(cuesOfSignals(signalsOf(tick, memoryOf(true)))).toEqual([]);
  });

  it('nor for what else the event says: a crit, a smite, a guard', () => {
    for (const more of [{ crit: true }, { smite: true }, { guarded: true }]) {
      expect(ofAHit(signalsOf(hit({ kind: TICK, ...more }), memoryOf(true))), Object.keys(more)[0]).toEqual([]);
    }
  });

  it('a hit that does not say so sounds as it did, and so does a hit of a blow\'s kind', () => {
    const plain = ofAHit(signalsOf(hit({}), memoryOf(true)));
    expect(isTick(hit({}))).toBe(false);
    expect(plain).toContain('enemyHit.body');
    expect(plain).toContain('enemyHit.weapon');
    for (const kind of BLOWS) {
      expect(isTick(hit({ kind })), kind).toBe(false);
      expect(ofAHit(signalsOf(hit({ kind }), memoryOf(true))), kind).toEqual(plain);
    }
    expect(ofAHit(signalsOf(hit({ crit: true }), memoryOf(true)))).toContain('enemyHit.crit');
  });

  it('a weapon first seen in a tick is noted as carried, as in a blow', () => {
    const memory = memoryOf(false);
    const before = [...memory.carried];
    const signals = signalsOf(hit({ kind: TICK }), memory);
    expect(triggersOf(signals)).toEqual([CARRIED]);
    expect(memory.carried).toEqual([...before, start.loadout.starter]);
  });

  it('only an enemyHit is read as a tick', () => {
    const laid = { type: 'statusLaid', id: ONE, status: 'burn', weapon: start.loadout.starter, tick: ONE, kind: TICK } as SimEvent;
    expect(isTick(laid)).toBe(false);
    expect(triggersOf(signalsOf(laid, memoryOf(true)))).toContain('statusLaid');
  });
});

// ---------------------------------------------------------------------------------------------------------
// The real loop.

const SEED = BED_SEEDS[0];
/** The Burn that is laid: the Fireball's, at its first row of the check (as tests/sim/weapons/unseen_ticks.test.ts lays it). */
const BURNER: DataId = 'fireball';
const BASIS = rowSetting('w_fireball_damage', checkRows(BURNER)[0]!);
const LIFE = ticksOf(settingNumber('status_burn_s'));
/** How long the ride is, at the most: one checkpoint of the run. The test's own patience. */
const RIDE = ticksOf(settingNumber('run_checkpoint_s'));

/** The real weapons with nothing carried: the statuses tick, no weapon fires (tests/sim/weapons/unseen_ticks.test.ts, `bare`). */
function bare(): WeaponsModule {
  return {
    ...weapons,
    init(state, ctx) {
      weapons.init(state, ctx);
      state.build.weapons = [];
      weapons.rebuild(state, ctx);
    },
  };
}

interface Ridden {
  /** The hits of the knight's the events told, each with what the sound heard in it. */
  ticks: { event: SimEvent; signals: Signal[] }[];
  /** How often a Burn took hold, by the events, and how often the sound heard it. */
  laid: number;
  heardLaid: number;
  /** The bodies a Burn was laid on. */
  bodies: number;
}

/**
 * The first level on the real modules, the knight carrying nothing. A Burn is laid on every body that is a
 * target and has none standing. The ride ends at the first hand (a card may arm him), at the run's end, or
 * when its length is out.
 */
function ride(): Ridden {
  const modules: Modules = { ...buildModules(), weapons: bare() };
  const sim = createSim(start, SEED, 'computer', modules);
  const state = sim.state;
  const rider = new EveryTickRider(SEED);
  const memory = newMemory(start);
  signalsOfStart(memory, start);
  const slot: Slot = { item: BURNER, rank: checkRows(BURNER)[0]!.rank, form: 'base', since: state.clock.tick, own: {} };
  const fire = (): Fire => ({ state, ctx: sim.ctx, slot, own: {}, id: BURNER, key: BURNER, prefix: 'w', now: state.clock.tick, d: state.build.derived, evolved: false });
  const until = new Map<number, number>();
  const out: Ridden = { ticks: [], laid: 0, heardLaid: 0, bodies: 0 };
  while (state.clock.tick < RIDE && state.run.end === null && state.run.overlay === null) {
    expect(state.build.weapons, 'the knight carries nothing').toEqual([]);
    state.rider.hp = state.rider.maxHp;
    const now = state.clock.tick;
    for (const e of state.enemies as Enemy[]) {
      if (e.gone || !e.targetable || e.owner === 'boss' || (until.get(e.id) ?? -1) > now) continue;
      addBurn(fire(), e, BASIS);
      until.set(e.id, now + LIFE);
    }
    out.bodies = until.size;
    for (const event of sim.step(rider.inputs(state)).events) {
      const signals = signalsOf(event, memory);
      if (event.type === 'statusLaid') {
        out.laid++;
        if (triggersOf(signals).includes('statusLaid')) out.heardLaid++;
      }
      // A hit an enemy dealt (the contract's `source: 'enemy'`) is no hit of the knight's.
      if (event.type === 'enemyHit' && event.source !== 'enemy') out.ticks.push({ event, signals });
    }
  }
  return out;
}

describe('the ticks of a Burn on the real loop', () => {
  it('each is told as an enemyHit; one that says it is a tick is silent, the senders say it for all or for none', () => {
    const r = ride();
    const marked = r.ticks.filter((t) => isTick(t.event));
    const plain = r.ticks.filter((t) => !isTick(t.event));
    console.log(`SOUND ticks: ${r.bodies} bodies burned, ${r.laid} Burns laid (${r.heardLaid} heard), ${r.ticks.length} ticks told as enemyHit: ${marked.length} say they are ticks, ${plain.length} do not and sound as blows`);
    // The status sounds when it takes hold.
    expect(r.laid).toBeGreaterThan(0);
    expect(r.heardLaid).toBe(r.laid);
    // The ticks are told, each as the Burn's own.
    expect(r.ticks.length).toBeGreaterThan(0);
    for (const t of r.ticks) {
      expect(t.event.type === 'enemyHit' && t.event.weapon === BURNER && !t.event.crit, 'a tick of the Burn laid').toBe(true);
    }
    for (const t of marked) expect(ofAHit(t.signals)).toEqual([]);
    // What the senders owe: a tick that does not say so sounds as a blow.
    for (const t of plain) expect(ofAHit(t.signals).length).toBeGreaterThan(0);
    expect(marked.length === 0 || plain.length === 0, `${marked.length} ticks say they are ticks and ${plain.length} do not: the senders say it for all or for none`).toBe(true);
  });
});
