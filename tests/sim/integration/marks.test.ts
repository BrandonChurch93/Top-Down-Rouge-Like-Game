// The bed's watch of a hazard's printed footprint (marks.ts; R71, the lead's order of Dec 3, 2026, 12:03 PM
// MT): every ride holds each hazard's mark to the words of the contract and to the rule of the neutral ones,
// and prints what it met. The red control stands here as a test: a ride in which a hazard with no effect is
// laid under a neutral word is red by that fault. No number is typed: each count is what the test laid.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { DANGER_MARK_KINDS, HAZARD_EFFECTS, HAZARD_MARK_KINDS, NEUTRAL_MARK_KINDS, addHazard, makeFixture, stubModules } from '../../../src/sim/index';
import type { Hazard, HazardEffect, HazardMarkKind, Modules, State } from '../../../src/sim/index';
import { BED_SEEDS, CAP_STEPS, bedRun, factLines, realModules } from './bed';
import { markFaults, markLine, newMarkFacts, newMarkWatch } from './marks';
import { rideLimit } from './limits';

rideLimit();

/** His body's radius: the size of a mark that is only a mark here. */
const BODY = settingNumber('rider_body_radius_L');

/** A hazard that stays in its tell past any run of the bed, at the rider's place, under the mark and the effect given. */
function lay(state: State, kind: HazardMarkKind, effect?: HazardEffect): Hazard {
  const at = state.rider.pos;
  const shape = { kind: 'circle', x: at.x, y: at.y, r: BODY } as const;
  const far = state.clock.tick + CAP_STEPS + CAP_STEPS;
  const h = addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'r71', class: 'Hit', phase: 'tell', shape, liveAt: far, endAt: far, once: true, own: {} });
  h.mark = { kind, shape, from: state.clock.tick };
  if (effect !== undefined) h.effect = effect;
  return h;
}

/** The contract's stubs, with a director that lays one hazard at its first call. */
function layingModules(kind: HazardMarkKind, effect?: HazardEffect): Modules {
  const stubs = stubModules();
  let laid = false;
  return {
    ...stubs,
    director: {
      ...stubs.director,
      spawn(state, ctx) {
        if (!laid) lay(state, kind, effect);
        laid = true;
        stubs.director.spawn(state, ctx);
      },
    },
  };
}

/** A ride of a few calls on those modules, the rider's hands at rest. */
function ride(kind: HazardMarkKind, effect?: HazardEffect): ReturnType<typeof bedRun> {
  return bedRun('a laid mark', BED_SEEDS[0], { inputs: () => [] }, { capSteps: HAZARD_MARK_KINDS.length, modules: layingModules(kind, effect) });
}

describe('the bed: the marks of the hazards', () => {
  it('a state with no hazard: no fault, nothing counted', () => {
    const { state } = makeFixture();
    const facts = newMarkFacts();
    expect(markFaults(state, newMarkWatch(), facts)).toEqual([]);
    expect(facts).toEqual(newMarkFacts());
    expect(markLine(facts)).toContain(': none; ');
  });

  it('a neutral word on a hazard with no effect is a fault that names the hazard, its attack and the word, at every tick it stands; the hazard is counted once', () => {
    for (const kind of NEUTRAL_MARK_KINDS) {
      const { state } = makeFixture();
      const h = lay(state, kind);
      const watch = newMarkWatch();
      const facts = newMarkFacts();
      const first = markFaults(state, watch, facts);
      expect(first).toEqual([`hazard ${h.id} (${h.attack}) carries the neutral mark ${kind} and has no effect: a neutral kind stands only on a hazard that has an effect`]);
      expect(markFaults(state, watch, facts)).toEqual(first);
      expect(facts).toEqual({ kinds: { [kind]: first.length }, neutral: first.length, strays: first.length });
    }
  });

  it('a neutral word on a hazard with an effect, a danger word and the word none are no fault; each hazard is counted once under its word', () => {
    const { state } = makeFixture();
    const facts = newMarkFacts();
    const watch = newMarkWatch();
    const laid: HazardMarkKind[] = [];
    for (const kind of NEUTRAL_MARK_KINDS) for (const effect of HAZARD_EFFECTS) laid.push(lay(state, kind, effect).mark!.kind);
    for (const kind of ['none', ...DANGER_MARK_KINDS] as const) laid.push(lay(state, kind).mark!.kind);
    expect(markFaults(state, watch, facts)).toEqual([]);
    expect(markFaults(state, watch, facts)).toEqual([]);
    for (const kind of HAZARD_MARK_KINDS) expect([kind, facts.kinds[kind]]).toEqual([kind, laid.filter((word) => word === kind).length]);
    expect(facts.neutral).toBe(NEUTRAL_MARK_KINDS.length * HAZARD_EFFECTS.length);
    expect(facts.strays).toBe(state.hazards.filter((h) => h.effect === undefined && NEUTRAL_MARK_KINDS.some((word) => word === h.mark!.kind)).length);
  });

  it('a word that is none of the contract\'s is a fault', () => {
    const { state } = makeFixture();
    const h = lay(state, 'none');
    const word = [...NEUTRAL_MARK_KINDS].join('');
    h.mark!.kind = word as HazardMarkKind;
    expect(markFaults(state, newMarkWatch(), newMarkFacts())).toEqual([`hazard ${h.id} (${h.attack}) carries the mark ${word}, no word of HAZARD_MARK_KINDS`]);
  });

  it('the red control: a ride in which a hazard with no effect is laid under a neutral word is red by that fault, and says so in its line', () => {
    const kind = NEUTRAL_MARK_KINDS[0];
    const run = ride(kind);
    expect(run.faultCount).toBeGreaterThan(0);
    expect(run.faults.length).toBeGreaterThan(0);
    for (const fault of run.faults) expect(fault).toContain(`carries the neutral mark ${kind} and has no effect`);
    expect(run.facts.marks.strays).toBe(run.faults.length);
    expect(markLine(run.facts.marks)).toContain(`on a hazard with no effect ${run.facts.marks.strays}`);
  });

  it('the same ride with an effect on the hazard is green, and counts the neutral word', () => {
    for (const effect of HAZARD_EFFECTS) {
      const kind = NEUTRAL_MARK_KINDS[0];
      const run = ride(kind, effect);
      expect([effect, run.faults, run.faultCount]).toEqual([effect, [], run.facts.marks.strays]);
      expect(run.facts.marks.neutral).toBe(run.facts.marks.kinds[kind]);
      expect(run.facts.marks.neutral).toBeGreaterThan(run.facts.marks.strays);
    }
  });

  it('every ride of the bed prints the line', () => {
    const run = bedRun('the marks', BED_SEEDS[0], { inputs: () => [] }, { capSteps: HAZARD_MARK_KINDS.length });
    const lines = factLines('the marks', realModules(), run.facts).filter((line) => line.startsWith('  the marks:'));
    expect(lines).toEqual([markLine(run.facts.marks)]);
  });
});
