// The Wild Hunt's two beats on a ride (the manager's mail BUILD-30, Dec 3, 2026, 10:34 AM MT, point 1 (d): "a
// test with a red control that on a ride with the Wild Hunt W044 is asked for at a dive's start and at no pair
// of arrows, and W076 the other way round"). HIS RULING, 1 (b): "Each of the Wild Hunt's two attacks tells its
// own start: one at the tick a falcon begins its dive, one at the tick the two arrows leave. W044 sounds at the
// dive's start, W076 at the arrows' start, and W077 stays on `land`". The names: `fire` for the dive, `volley`
// for the arrows (CONTRACT 3B, src/sim/contract/events.ts, WEAPON_BEATS; the lead's mail of 10:41 AM MT).
// What a dive's start and a volley are is read from the weapon's shapes, not from its events (tests/sound/hunt.ts).
import { describe, expect, it, vi } from 'vitest';
import { KEY_JOIN, cuesOf, newMemory, signalsOf } from '../../src/sound/index';
import type { Signal } from '../../src/sound/index';
import type { SimEvent } from '../../src/sim/index';
import { settingNumber } from '../../src/data/index';
import { fusionRow, run, still, weaponFixture } from '../sim/weapons/helper';
import { HUNT, huntRide, start } from './hunt';
import type { HuntRide } from './hunt';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { nothingRiddenAtTheRead, once, rideBegun } from './read';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

// The map's row O1556 (tests/sound/read.ts): no ride of this file is ridden where it is read.
nothingRiddenAtTheRead();

/** The two cues of the ruling, by the plan's ids (game-plan/SOUND.md l.318, l.350). */
const DIVE = 'W044';
const ARROWS = 'W076';

type Ask = (signal: Signal) => string[];
type Beat = Extract<SimEvent, { type: 'weaponFired' }>['beat'];

const FIRE: Beat = 'fire';
const VOLLEY: Beat = 'volley';
const keyOf = (beat: Beat) => `${HUNT}${KEY_JOIN}${beat}`;

/** The pairing as it stood before the ruling: the row of the arrows' cue on the Hunt's `fire`, none on `volley`. */
const before: Ask = (signal) => {
  if (signal.trigger !== 'weaponFired') return cuesOf(signal);
  if (signal.key === keyOf(VOLLEY)) return cuesOf(signal).filter((cue) => cue !== ARROWS);
  if (signal.key === keyOf(FIRE)) return [...cuesOf(signal), ...cuesOf({ ...signal, key: keyOf(VOLLEY) }).filter((cue) => cue === ARROWS)];
  return cuesOf(signal);
};

/** The Hunt's two beats said the other way round: a ride whose dives tell `volley` and whose arrows tell `fire`. */
function swapped(events: readonly SimEvent[]): SimEvent[] {
  return events.map((event) => (event.type === 'weaponFired' && event.weapon === HUNT && (event.beat === FIRE || event.beat === VOLLEY)
    ? { ...event, beat: event.beat === FIRE ? VOLLEY : FIRE } : event));
}

interface Heard {
  /** Why the ride does not hold the ruling: empty when it does. */
  faults: string[];
  /** The ticks a dive began and no arrow left, the ticks arrows left and no dive began, the ticks of both. */
  diveOnly: number; arrowsOnly: number; both: number;
  /** How often each cue was asked for in the whole ride. */
  dive: number; arrows: number;
}

/**
 * The ride heard through the sound's own reader (signalsOf) and an asking: on every tick, the dive's cue is
 * asked for once for each falcon that begins a dive and the arrows' cue once if arrows leave, and neither at
 * any other tick; and it is a `fire` of the Hunt that asks for the dive's cue and never the arrows', a
 * `volley` that asks for the arrows' and never the dive's.
 */
function hear(ride: HuntRide, events: readonly SimEvent[], ask: Ask): Heard {
  const memory = newMemory(start);
  const asked = { [DIVE]: new Map<number, number>(), [ARROWS]: new Map<number, number>() };
  const out: Heard = { faults: [], diveOnly: 0, arrowsOnly: 0, both: 0, dive: 0, arrows: 0 };
  for (const event of events) {
    for (const signal of signalsOf(event, memory)) {
      const cues = ask(signal);
      for (const cue of [DIVE, ARROWS] as const) {
        if (!cues.includes(cue)) continue;
        asked[cue].set(event.tick, (asked[cue].get(event.tick) ?? 0) + 1);
        const by = cue === DIVE ? FIRE : VOLLEY;
        if (event.type !== 'weaponFired' || event.beat !== by) out.faults.push(`tick ${event.tick}: ${cue} is asked for by ${signal.trigger} ${signal.key}, not by a ${by}`);
      }
    }
  }
  const ticks = new Set([...ride.dives.keys(), ...ride.arrows.keys(), ...asked[DIVE].keys(), ...asked[ARROWS].keys()]);
  for (const tick of [...ticks].sort((a, b) => a - b)) {
    const dives = ride.dives.get(tick) ?? 0;
    const volleys = ride.arrows.has(tick) ? 1 : 0;
    const dive = asked[DIVE].get(tick) ?? 0;
    const arrows = asked[ARROWS].get(tick) ?? 0;
    if (dives > 0 && volleys > 0) out.both++;
    else if (dives > 0) out.diveOnly++;
    else if (volleys > 0) out.arrowsOnly++;
    out.dive += dive;
    out.arrows += arrows;
    if (dive !== dives) out.faults.push(`tick ${tick}: ${dives} dives begin, ${ride.arrows.get(tick) ?? 0} arrows leave, ${DIVE} is asked for ${dive} times`);
    if (arrows !== volleys) out.faults.push(`tick ${tick}: ${dives} dives begin, ${ride.arrows.get(tick) ?? 0} arrows leave, ${ARROWS} is asked for ${arrows} times`);
  }
  return out;
}

/** The Hunt's ride, said to the count of the file's rides (tests/sound/read.ts): tests/sound/hunt.ts makes it. */
const riding = (): HuntRide => {
  rideBegun();
  return huntRide();
};

describe('The Wild Hunt on a ride: each of its two attacks tells its own start', () => {
  /** The ride, ridden once, by the first test that asks for it and inside its limit. */
  const theRide = once(riding);
  const sum = (of: Map<number, number>) => [...of.values()].reduce((a, b) => a + b, 0);

  it('asks for W044 at each dive\'s start and at no pair of arrows, for W076 at each pair of arrows and at no dive', () => {
    const ride = theRide();
    const heard = hear(ride, ride.events, cuesOf);
    console.log(`SOUND the Wild Hunt's ride: ${ride.events.length} events; ${sum(ride.dives)} dives begin on ${ride.dives.size} ticks, ${sum(ride.arrows)} arrows leave on `
      + `${ride.arrows.size} ticks; ticks of a dive alone ${heard.diveOnly}, of arrows alone ${heard.arrowsOnly}, of both ${heard.both}; ${DIVE} asked for ${heard.dive} times, `
      + `${ARROWS} ${heard.arrows} times; faults ${heard.faults.length}${heard.faults.length > 0 ? `, the first: ${heard.faults[0]}` : ''}`);
    // The ride is one that can tell the two apart: dives with no arrows, and arrows with no dive.
    expect(heard.diveOnly).toBeGreaterThan(0);
    expect(heard.arrowsOnly).toBeGreaterThan(0);
    // THE ORDER OF THE NEXT THREE (the map's row O3781; the lead's order cm262 (3): a find is "cured as a test alone
    // that makes the clause bite"). PICK C1, mine: the two counts stand BEFORE the faults, so each of the three is
    // turned red at its own line by one line of src with the ones before it green: the dive's cue asked for more
    // often than dives begin; then the arrows' cue more often than arrows leave; then, both counts whole, a cue
    // asked for on another tick than its own. With the faults FIRST, as the three stood, neither count could be
    // turned alone: hear's own loop has held every tick equal by then. To undo: the faults' line moved back over
    // the two counts.
    expect(heard.dive).toBe(sum(ride.dives));
    expect(heard.arrows).toBe(ride.arrows.size);
    expect(heard.faults).toEqual([]);
  });

  it('red control: the same ride is not held by the pairing as it stood, W076 on the Hunt\'s fire', () => {
    const ride = theRide();
    const heard = hear(ride, ride.events, before);
    console.log(`SOUND the Wild Hunt's ride, the pairing of before: faults ${heard.faults.length}; ${ARROWS} asked for ${heard.arrows} times`);
    // Every dive would sound the arrows, and no pair of arrows would.
    expect(heard.faults.length).toBeGreaterThanOrEqual(heard.diveOnly + heard.arrowsOnly);
    expect(heard.diveOnly + heard.arrowsOnly).toBeGreaterThan(0);
    expect(heard.arrows).toBe(sum(ride.dives));
  });

  it('red control: a ride whose Hunt tells its two starts the other way round is not held', () => {
    const ride = theRide();
    const heard = hear(ride, swapped(ride.events), cuesOf);
    console.log(`SOUND the Wild Hunt's ride, the two beats swapped: faults ${heard.faults.length}`);
    expect(heard.faults.length).toBeGreaterThanOrEqual(heard.diveOnly + heard.arrowsOnly);
    expect(heard.diveOnly + heard.arrowsOnly).toBeGreaterThan(0);
  });
});

/**
 * A volley whose foes are gone at its tick (the mapper's row O605, NOT DONE: "a volley whose foes are gone at its
 * tick is asked in no ride"). The owner's own words (src/sim/weapons/the_wild_hunt.ts l.177): "The arrows choose
 * their foes on the tick they are loosed ... a volley with nothing left to aim at looses none and says nothing."
 * On the weapons' own bed (tests/sim/weapons/helper.ts; the Hunt carried as the owner's test carries it, by the
 * plan's row of the fusion): one still foe in the flock's orbit, so the volley's clock starts; then the foe is
 * gone before the wind-up is over (or is left, the control), and the bed runs a volley's whole cooldown.
 * What the volley did is read from the owner's own state (the slot's `attackNo` and `loosed`) and from the
 * contract's shapes (a capsule of the Hunt is an arrow), not from its events.
 */
interface Empty {
  /** The volleys whose clock started, and whether the first came to the tick its arrows leave. */
  volleys: number; cameDue: boolean;
  /** The first tick an arrow's shape stood from; -1: none. And how many arrows' shapes were seen. */
  leftAt: number; arrows: number;
  /** The ticks the Hunt said `volley`, and the ticks the arrows' cue was asked for. */
  said: number[]; asked: number[];
}

function volleyOf(foeGone: boolean): Empty {
  const row = fusionRow(HUNT);
  const fx = weaponFixture(HUNT, row.rank, row.form);
  const foe = still(fx, (fx.state.rider.facing * settingNumber('w_falcons_orbit_L')) / 2, 0);
  const seen = new Set<number>();
  const out: Empty = { volleys: 0, cameDue: false, leftAt: -1, arrows: 0, said: [], asked: [] };
  const cooldown = fx.ctx.ticks(settingNumber('f_wildhunt_arrow_cooldown_s'));
  for (let i = 0; i < cooldown; i++) {
    run(fx, 1);
    // The volley's clock has started on the first tick: the foe goes before its arrows are due.
    if (i === 0 && foeGone) foe.gone = true;
    for (const shape of fx.state.shapes) {
      if (shape.weapon !== HUNT || shape.shape.kind !== 'capsule' || seen.has(shape.id)) continue;
      seen.add(shape.id);
      out.arrows++;
      if (out.leftAt < 0) out.leftAt = shape.from;
    }
  }
  out.volleys = Number(fx.slot.own['attackNo'] ?? 0);
  out.cameDue = fx.slot.own['loosed'] === true;
  const memory = newMemory(start);
  for (const event of fx.ctx.events) {
    if (event.type === 'weaponFired' && event.weapon === HUNT && event.beat === VOLLEY) out.said.push(event.tick);
    for (const signal of signalsOf(event, memory)) if (cuesOf(signal).includes(ARROWS)) out.asked.push(event.tick);
  }
  return out;
}

describe('The Wild Hunt: a volley whose foes are gone at the tick its arrows are due', () => {
  it('looses no arrow, says no volley, and W076 is asked for at no tick', () => {
    const empty = volleyOf(true);
    console.log(`SOUND the Wild Hunt's empty volley: volleys begun ${empty.volleys}, came due ${empty.cameDue}; arrows ${empty.arrows}; `
      + `${VOLLEY} said on ticks [${empty.said.join(', ')}]; ${ARROWS} asked for on ticks [${empty.asked.join(', ')}]`);
    // The owner's own state: the volley's clock started once and came to the tick its arrows were due.
    expect(empty.volleys).toBe(1);
    expect(empty.cameDue).toBe(true);
    expect(empty.arrows).toBe(0);
    expect(empty.said).toEqual([]);
    expect(empty.asked).toEqual([]);
  });

  it('red control: the same volley with the foe left standing looses its arrows, and W076 is asked for once, on the tick they leave', () => {
    const full = volleyOf(false);
    console.log(`SOUND the Wild Hunt's volley, the foe left: volleys begun ${full.volleys}, came due ${full.cameDue}; arrows ${full.arrows}, the first from tick ${full.leftAt}; `
      + `${VOLLEY} said on ticks [${full.said.join(', ')}]; ${ARROWS} asked for on ticks [${full.asked.join(', ')}]`);
    expect(full.volleys).toBe(1);
    expect(full.cameDue).toBe(true);
    expect(full.arrows).toBe(settingNumber('f_wildhunt_arrows'));
    expect(full.leftAt).toBeGreaterThanOrEqual(0);
    expect(full.said).toEqual([full.leftAt]);
    expect(full.asked).toEqual([full.leftAt]);
  });
});
