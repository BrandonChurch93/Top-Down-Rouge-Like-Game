// The first meeting with the land's rule: the contract's event `landRuleMet { land }`, sent by the director
// (src/sim/contract/README.md, the events' table, G1; game-plan/SCREENS-run.md l.1026: "Shown once on the
// player's first meeting with that land's rule"). Said once a run, on the tick after the first hazard that
// carries a rule's name was laid; never for the rest of a site or a claim that waits for its place.
// No number of the game is typed: the lands and the levels are the data's, the rule's words the hazards' own.
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { addHazard, stubModules } from '../../../src/sim/contract/index';
import type { Hazard, LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { ruleActing, ruleActs } from '../../../src/sim/director/rule-met';
import { NEUTRAL_CLASS } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, makeBed } from './driver';

type Met = Extract<SimEvent, { type: 'landRuleMet' }>;
const metOf = (events: readonly SimEvent[]): Met[] => events.filter((e): e is Met => e.type === 'landRuleMet');

/** A unit, no number of the game. */
const S_PER_MIN = 60;

/** A name no rule of the plan carries: the director reads that a name is there, not which. */
const A_RULE = 'a rule of the test';

/** A hazard of no effect that stands for the whole ride, with the own bag given. */
function lay(state: State, own: Hazard['own']): Hazard {
  const never = Number.MAX_SAFE_INTEGER;
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: A_RULE, class: NEUTRAL_CLASS, phase: 'tell',
    shape: { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: 0 }, liveAt: never, endAt: never, once: true, raw: 0,
    effect: 'none', own: { ...own, stays: true, effect: 'none' },
  });
}

/** A bed whose enemies are the contract's stub: no rule of the land acts by itself. */
const quiet = (level: LevelId) => makeBed({ start: { level }, modules: { enemies: stubModules().enemies } });
const idOf = (land: number, level: number): LevelId => `LA${land}.${level}` as LevelId;
const LANDS = levels.map((l) => l.number);
const FIRST = levels[0]!.levels[0]!.level;

describe('landRuleMet: what the director reads as a land rule acting', () => {
  const bed = quiet(idOf(LANDS[0]!, FIRST));

  it('a hazard that carries a rule\'s name acts; a rest of a site, a claim, a spent one and a hazard of no rule do not', () => {
    const acts = lay(bed.state, { rule: A_RULE });
    const rest = lay(bed.state, { rule: A_RULE, rest: true });
    const claim = lay(bed.state, { rule: A_RULE, claim: true });
    const plain = lay(bed.state, { hand: A_RULE });
    expect(ruleActs(acts)).toBe(true);
    expect(ruleActs(rest)).toBe(false);
    expect(ruleActs(claim)).toBe(false);
    expect(ruleActs(plain)).toBe(false);
    expect(ruleActing([rest, claim, plain])).toBe(false);
    expect(ruleActing([rest, claim, plain, acts])).toBe(true);
    expect(ruleActs({ ...acts, phase: 'spent' })).toBe(false);
    expect(ruleActs({ ...acts, phase: 'live' })).toBe(true);
  });
});

describe('landRuleMet: said once a run, in the loop of the rules', () => {
  it.each(LANDS)('land %i: nothing before a rule acts; then once, with the land, on the tick after its first hazard; never again', (land) => {
    const bed = quiet(idOf(land, FIRST));
    const hz = bed.sim.data.stepHz;
    bed.steps(hz);
    expect(metOf(bed.events)).toEqual([]);
    // A rest and a claim alone are no meeting.
    lay(bed.state, { rule: A_RULE, rest: true });
    lay(bed.state, { rule: A_RULE, claim: true });
    lay(bed.state, { hand: A_RULE });
    bed.steps(hz);
    expect(metOf(bed.events)).toEqual([]);
    expect('ruleMet' in bed.state.director.own).toBe(false);
    const laidAt = bed.state.clock.tick;
    lay(bed.state, { rule: A_RULE });
    bed.steps(1);
    const met = metOf(bed.events);
    expect(met.length).toBe(1);
    expect(met[0]).toMatchObject({ type: 'landRuleMet', land });
    // The loop counts a tick as its step begins: the step after the laying is the tick after.
    expect(met[0]!.tick).toBe(laidAt + 1);
    expect(land).toBe(bed.state.meta.level.land);
    // A second rule's hazard, and a second after the first is gone: no second word.
    lay(bed.state, { rule: A_RULE });
    bed.steps(hz);
    bed.state.hazards.length = 0;
    bed.steps(1);
    lay(bed.state, { rule: A_RULE });
    bed.steps(hz);
    expect(metOf(bed.events).length).toBe(1);
  });

  it('is said while the wave clock is held as well', () => {
    const bed = quiet(idOf(LANDS[0]!, FIRST));
    bed.steps(1);
    bed.state.clock.held = 'fight';
    const wave = bed.state.clock.wave;
    lay(bed.state, { rule: A_RULE });
    bed.steps(1);
    expect(bed.state.clock.wave).toBe(wave);
    expect(metOf(bed.events).length).toBe(1);
  });
});

describe('landRuleMet: with the real enemies, the first minute of each land\'s first level', () => {
  const seen: string[] = [];

  it.each(LANDS)('land %i: the word is said on the tick after the first hazard of a rule stood, or not at all', (land) => {
    const bed = makeBed({ start: { level: idOf(land, FIRST) } });
    let first = -1;
    bed.toWave(S_PER_MIN, (state) => {
      if (first < 0 && ruleActing(state.hazards)) first = state.clock.tick;
    });
    const met = metOf(bed.events);
    if (first < 0) expect(met).toEqual([]);
    else {
      expect(met.length).toBe(1);
      expect(met[0]).toMatchObject({ land });
      // The hazard stood at the end of the step of tick `first`; the director's next step says it.
      expect(met[0]!.tick).toBe(first + 1);
    }
    seen.push(`LA${land} ${first < 0 ? 'none' : `tick ${first}`}`);
  }, RIDE_LIMIT_MS);

  it('a rule acted on one land at least, and on the first land (which has no rule) none did', () => {
    console.log(`landRuleMet, the first minute of each land's first level, the real enemies: ${seen.join('; ')}`);
    expect(seen.some((s) => !s.endsWith('none'))).toBe(true);
    expect(seen[0]!.endsWith('none')).toBe(true);
  });
});
