// The bed's line of the way out (way.ts; the lead's order of Dec 3, 2026, 9:13 AM MT): the rider's counts
// and the enemies' held starts in one printed sum. No number is typed: each count is what the test told.
import { describe, expect, it } from 'vitest';
import { WAY_OUT_OUTCOMES, makeFixture } from '../../../src/sim/contract/index';
import type { State, WayOutOutcome } from '../../../src/sim/contract/index';
import { tellWayOut } from '../../../src/sim/rider/way-out';
import { BED_SEEDS, bedRun, factLines, realModules } from './bed';
import { HELD, newWayFacts, noteWay, wayAsked, wayLine } from './way';
import { rideLimit } from './limits';

rideLimit();

/** How often `word` stands in a list of what was told. */
function times(told: readonly WayOutOutcome[], word: WayOutOutcome): number {
  return told.filter((w) => w === word).length;
}

/** A state on which the rider was told `told`, in order. */
function toldState(told: readonly WayOutOutcome[]): State {
  const { state } = makeFixture();
  for (const word of told) tellWayOut(state, word);
  return state;
}

describe('the bed: the line of the way out', () => {
  it('a state at rest: every count is nothing, and with a reader of the held starts the sum is nothing', () => {
    const { state } = makeFixture();
    const facts = newWayFacts();
    noteWay(facts, state, () => state.enemies.length);
    expect([facts.begun, facts.delayed, facts.cancelled, facts.begunWithNone, facts.held, facts.mostHeld]).toEqual([0, 0, 0, 0, state.enemies.length, state.enemies.length]);
    expect(wayAsked(facts)).toBe(state.enemies.length);
  });

  it('asked = begun + cancelled + held, from the rider\'s counts and the reader of the held starts', () => {
    const told: WayOutOutcome[] = ['delayed', 'begun', 'delayed', 'cancelled', 'begun', 'delayed'];
    const state = toldState(told);
    // The held starts as a stand-in reader gives them: any whole number serves, the sum is what is held to.
    const held = WAY_OUT_OUTCOMES.length;
    const facts = newWayFacts();
    noteWay(facts, state, () => held);
    const asked = times(told, 'begun') + times(told, 'cancelled') + held;
    expect(wayAsked(facts)).toBe(asked);
    expect(wayLine(facts)).toBe(
      `  the way out: asked ${asked} = begun ${times(told, 'begun')} + cancelled ${times(told, 'cancelled')} + held ${held}; delayed ${times(told, 'delayed')}; begun with no way out ${times(told, 'begunWithNone')}; most held at once ${held}`,
    );
  });

  it('a start that began with no way out asked too: it stands in the sum, named', () => {
    const told: WayOutOutcome[] = [...WAY_OUT_OUTCOMES, 'begunWithNone'];
    const facts = newWayFacts();
    noteWay(facts, toldState(told), () => times(told, 'delayed'));
    const none = times(told, 'begunWithNone');
    expect(wayAsked(facts)).toBe(times(told, 'begun') + times(told, 'cancelled') + none + times(told, 'delayed'));
    expect(wayLine(facts)).toContain(` + begun with no way out ${none};`);
  });

  it('the most held at once is kept while the held starts fall', () => {
    const { state } = makeFixture();
    const facts = newWayFacts();
    const stood = [WAY_OUT_OUTCOMES.length, WAY_OUT_OUTCOMES.length + 1, 0];
    for (const n of stood) noteWay(facts, state, () => n);
    expect([facts.held, facts.mostHeld]).toEqual([stood[stood.length - 1], Math.max(...stood)]);
  });

  it('with no reader of the held starts the line says so and prints no sum', () => {
    const told: WayOutOutcome[] = ['begun', 'cancelled'];
    const facts = newWayFacts();
    noteWay(facts, toldState(told), null);
    expect([facts.held, facts.mostHeld, wayAsked(facts)]).toEqual([null, null, null]);
    expect(wayLine(facts)).toContain('held NOT READ');
    expect(wayLine(facts)).not.toContain(' = begun ');
  });

  it('every ride of the bed prints the line, with the sum wherever this tree\'s enemies can be asked', () => {
    const run = bedRun('the way out', BED_SEEDS[0], { inputs: () => [] }, { capSteps: WAY_OUT_OUTCOMES.length });
    const lines = factLines('the way out', realModules(), run.facts).filter((line) => line.startsWith('  the way out:'));
    expect(lines).toEqual([wayLine(run.facts.way)]);
    expect(run.facts.way.held === null).toBe(HELD === null);
    expect(lines[0]!.includes('held NOT READ')).toBe(HELD === null);
    if (HELD !== null) expect(lines[0]).toContain(`asked ${wayAsked(run.facts.way)} = `);
  });
});
