// One ride of Castellan Vane with THE CLOSE RIDER (close-ride.ts), on the real loop, and the count of what he
// plays (the lead's row of Dec 6, 2026, 5:34 AM MT). The plan: "Rider within 2.6 L, when the slot comes up"
// (game-plan/ENEMIES-lords.md l.63, V1; V5 l.107); "Approach at Walk up to 1.2 s if needed; when that fails use
// the named plain fallback and consume that slot" (l.40); "I: V1, V1, V2. II: V3, V6, V2. III: V5, V2, V4"
// (l.54). With a rider in reach when the slot comes up, the slot's swept fan is played and no fallback.
// The count is printed as lines that begin LORD CLOSE RIDE. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { sweepTurnOf } from '../../../../src/sim/contract/index';
import { closeRide } from './close-ride';
import type { CloseRide } from './close-ride';
import { take } from './plan-lords';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const V1 = 'V1. Gate Sweep, Castellan Vane';
const V5 = 'V5. Banner Reversal, Castellan Vane';
const LAND = 1;
/** How often each phase's loop is ridden through before the test strikes him to his gate: a test's own number. */
const LOOPS = 6;
/** The most ticks a phase may take: a limit of the test, no number of the game. */
const PHASE_CAP = 60_000;

const [v1Within] = take(V1, 'When', '^Rider within NUM L');
const [v5Within] = take(V5, 'When', '^Rider within NUM L');
/** The rider keeps inside the lesser of the two reaches; each slot is asked against its own card's. */
const REACH = Math.min(v1Within!, v5Within!);
const REACH_OF: Record<string, number> = { V1: v1Within!, V5: v5Within! };

/** The ride, ridden once for every test of the file. */
let ridden: CloseRide | null = null;
/** The ticks on which a swept fan of his stood with its mark, by its word. */
const swept = new Map<string, number>();

function theRide(): CloseRide {
  if (ridden) return ridden;
  const c = closeRide(LAND, REACH);
  const { ride } = c;
  const step = (): void => {
    c.step();
    for (const h of ride.state.hazards) if (h.mark && sweepTurnOf(h.mark.kind) !== 0 && h.phase !== 'spent') swept.set(h.mark.kind, (swept.get(h.mark.kind) ?? 0) + 1);
  };
  for (let phase = 1; phase <= ride.phases; phase++) {
    const loop = c.told.length;
    let ticks = 0;
    const slots = (): number => c.told.filter((t, i) => i >= loop && t.phase === phase && t.asked !== null).length;
    // Through the loop LOOPS times, then to the next rest (a loop whose last card goes on with no rest plays
    // its first card once more).
    while (slots() < LOOPS * 3 || ride.own().step !== 'rest') {
      step();
      if (++ticks > PHASE_CAP) throw new Error(`phase ${phase}: ${slots()} slots in ${PHASE_CAP} ticks`);
    }
    if (phase < ride.phases) {
      ride.strike();
      ticks = 0;
      while (ride.own().phase === phase || ride.own().step === 'break') {
        step();
        if (++ticks > PHASE_CAP) throw new Error(`the break after phase ${phase} did not end`);
      }
    }
  }
  ridden = c;
  const by = (rows: string[]): string => {
    const count = new Map<string, number>();
    for (const r of rows) count.set(r, (count.get(r) ?? 0) + 1);
    return [...count.entries()].sort().map(([k, n]) => `${k} ${n}`).join('; ');
  };
  for (let phase = 1; phase <= ride.phases; phase++) {
    const told = c.told.filter((t) => t.phase === phase);
    console.log(`LORD CLOSE RIDE phase ${phase}, tells (asked>played): ${by(told.map((t) => `${t.asked ?? 'entry'}>${t.card}${t.fallback ? ' FALLBACK' : ''}${t.walked ? ' after a walk' : ''}`))}`);
    console.log(`LORD CLOSE RIDE phase ${phase}, recoveries: ${by(c.recoveries.filter((r) => r.phase === phase).map((r) => `${r.card} ${r.open ? 'open' : 'plain'}${r.fallback ? ' FALLBACK' : ''}`))}`);
    console.log(`LORD CLOSE RIDE phase ${phase}, ticks of the tells of the swept fans: ${told.filter((t) => t.card === 'V1' || t.card === 'V5').map((t) => `${t.card} ${t.tick}`).join(', ') || 'none'}`);
  }
  console.log(`LORD CLOSE RIDE the rider: keeps at ${c.want().toFixed(3)} L of the lord's middle, reach ${REACH} L; farthest outside a break ${c.farthest().toFixed(3)} L; farthest at a tell ${Math.max(...c.told.map((t) => t.away)).toFixed(3)} L; hurt on ${c.hurt.length} ticks; ${ride.state.clock.tick} world ticks at the end`);
  console.log(`LORD CLOSE RIDE ticks a swept fan stood with its mark: ${[...swept.entries()].sort().map(([k, n]) => `${k} ${n}`).join('; ') || 'none'}`);
  return c;
}

describe('one ride of Castellan Vane with a rider who stays inside the reach of his swept fans', () => {
  it('the rider is inside the reach on the tick every tell of a slot of V1 or V5 begins', () => {
    const c = theRide();
    const slots = c.told.filter((t) => t.asked === 'V1' || t.asked === 'V5');
    expect(slots.length).toBeGreaterThan(0);
    expect(slots.filter((t) => t.away > REACH_OF[t.asked!]!).map((t) => `${t.asked} at tick ${t.tick}: ${t.away}`)).toEqual([]);
  });

  it('every slot of V1 in Phase I plays V1: no fallback', () => {
    const c = theRide();
    const slots = c.told.filter((t) => t.asked === 'V1');
    expect(slots.length).toBeGreaterThanOrEqual(LOOPS * 2);
    expect(slots.filter((t) => t.card !== 'V1' || t.fallback).map((t) => `tick ${t.tick}: ${t.card}${t.fallback ? ' FALLBACK' : ''}, the rider ${t.away} L away`)).toEqual([]);
  });

  it('every slot of V5 in Phase III plays V5: no fallback', () => {
    const c = theRide();
    const slots = c.told.filter((t) => t.asked === 'V5');
    expect(slots.length).toBeGreaterThanOrEqual(LOOPS);
    expect(slots.filter((t) => t.card !== 'V5' || t.fallback).map((t) => `tick ${t.tick}: ${t.card}${t.fallback ? ' FALLBACK' : ''}, the rider ${t.away} L away`)).toEqual([]);
  });

  it('both swept fans stand with their marks in the ride: something to film', () => {
    theRide();
    expect([...swept.keys()].sort()).toEqual(['sweep', 'sweep.against']);
  });
});
