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
// THE RULES' SIDE, measured here on the real loop and owed by its senders (the lead's yes of Dec 5, 2026,
// 10:05 PM MT: "The word enemyHit kind status: YES"): a Bleed and a Burn are ridden through each of the three
// senders of enemyHit (tests/sound/ticks.ts: a common body, a part of a body, a body under the soil that is no
// target, a middle boss, a lord), the knight carrying no
// weapon, so that every hit of his the events tell is a tick. Each such event either says it is a tick, and
// is silent, or does not, and sounds as a blow (the fault of l.166, till the senders say it). The senders say
// it for every tick or for none: once one tick says so, a sender or a status that does not is named
// (tickFaults). The test tells the counts of the rides. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { cuesOfSignals, isTick, newMemory, signalsOf, signalsOfStart } from '../../src/sound/index';
import type { Signal } from '../../src/sound/index';
import type { HitKind, SimEvent } from '../../src/sim/contract/index';
import { start } from '../sim/integration/bed';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { nothingRiddenAtTheRead } from './read';
import { DOTS, SENDERS, bossRides, commonRides, lordRides, partRides, tickFaults, unseenRides } from './ticks';
import type { Dot, Sender, TickRide } from './ticks';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

// The map's row O1556 (tests/sound/read.ts): no ride of this file is ridden where it is read.
nothingRiddenAtTheRead();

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
// The judge of the rides, on made counts: the test's own, no number of the game.
// THE INSTRUMENT'S OWN CHECK (the lead's ruling cm265 (e) of Dec 13, 2026, 2:34 PM MT; the map's row O3806): every
// expect of the describe below is a control of the judge (tests/sound/ticks.ts, tickFaults) on rides the test itself
// made from the helper's two lists and its own counts. No line of src is read by them. Kept; counted apart from the
// teeth against src.

const FEW = 3;
const made = (sender: Sender, status: Dot, more: Partial<TickRide> = {}): TickRide => ({ sender, status, laid: ONE, heardLaid: ONE, told: FEW, marked: 0, loud: 0, mute: 0, ...more });
const all = (more: (sender: Sender, status: Dot) => Partial<TickRide>): TickRide[] => SENDERS.flatMap((sender) => DOTS.map((status) => made(sender, status, more(sender, status))));

describe('the judge of the ticks\' rides (tests/sound/ticks.ts, tickFaults)', () => {
  it('finds nothing where no tick says it is a tick, and nothing where every tick says so and is silent', () => {
    expect(tickFaults(all(() => ({})))).toEqual([]);
    expect(tickFaults(all(() => ({ marked: FEW })))).toEqual([]);
  });

  it('names each sender that does not say it once another does', () => {
    const [first, ...rest] = SENDERS;
    const faults = tickFaults(all((sender) => (sender === first ? { marked: FEW } : {})));
    expect(faults.length).toBe(rest.length * DOTS.length);
    for (const sender of rest) for (const status of DOTS) expect(faults.some((f) => f.startsWith(`${sender}, ${status}:`)), `${sender}, ${status}`).toBe(true);
    expect(faults.some((f) => f.startsWith(`${first},`))).toBe(false);
  });

  it('names a status one sender forgets, and a ride whose ticks say it in part', () => {
    const [sender] = SENDERS;
    const [, status] = DOTS;
    expect(tickFaults(all((s, d) => (s === sender && d === status ? {} : { marked: FEW }))).map((f) => f.split(':')[0])).toEqual([`${sender}, ${status}`]);
    expect(tickFaults(all((s, d) => (s === sender && d === status ? { marked: ONE } : { marked: FEW }))).map((f) => f.split(':')[0])).toEqual([`${sender}, ${status}`]);
    expect(tickFaults([made(sender!, status!, { marked: ONE })]).length).toBe(ONE);
  });

  it('names a ride that tells no tick, one whose status never took hold, and a taking hold that is not heard', () => {
    const [sender] = SENDERS;
    const [status] = DOTS;
    expect(tickFaults([made(sender!, status!, { told: 0 })])).toEqual([`${sender}, ${status}: no tick was told`]);
    expect(tickFaults([made(sender!, status!, { laid: 0, heardLaid: 0 })])).toEqual([`${sender}, ${status}: the status never took hold`]);
    expect(tickFaults([made(sender!, status!, { laid: FEW })]).length).toBe(ONE);
  });

  it('names a tick that says so and is heard as a hit, and a blow that is heard as none', () => {
    const [sender] = SENDERS;
    const [status] = DOTS;
    expect(tickFaults([made(sender!, status!, { marked: FEW, loud: ONE })]).length).toBe(ONE);
    expect(tickFaults([made(sender!, status!, { mute: ONE })]).length).toBe(ONE);
  });
});

// ---------------------------------------------------------------------------------------------------------
// The real loop.

describe('the ticks of a Bleed and of a Burn on the real loop, through each sender of enemyHit', () => {
  it('each is told, on a part of a body and on a body that is no target too; one that says it is a tick is silent; the three senders say it for all or for none', () => {
    const rides = [...commonRides(), ...partRides(), ...unseenRides(), ...bossRides(), ...lordRides()];
    for (const r of rides) {
      console.log(`SOUND ticks, ${r.sender}, ${r.status}: took hold ${r.laid} times (${r.heardLaid} heard); ${r.told} ticks told as enemyHit, ${r.marked} say they are ticks, ${r.told - r.marked} do not and are heard as blows`);
    }
    // THE INSTRUMENT'S OWN CHECK (the lead's ruling cm265 (e) of Dec 13, 2026, 2:34 PM MT; the map's row O3806): both
    // sides of the next line are the helper's own names (tests/sound/ticks.ts): the senders the ride functions hand
    // on, by DOTS, against SENDERS by DOTS. No line of src is read by it. Kept; counted apart from the teeth against
    // src.
    expect(rides.map((r) => `${r.sender}, ${r.status}`)).toEqual(SENDERS.flatMap((sender) => DOTS.map((status) => `${sender}, ${status}`)));
    expect(tickFaults(rides)).toEqual([]);
  });
});
