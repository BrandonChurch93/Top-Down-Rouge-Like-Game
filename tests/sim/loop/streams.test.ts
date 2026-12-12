// S1 of work/PHASE-1-MAP.md, 3.8: a draw added to one named stream moves no other; a hand or a chest opened,
// closed and opened again draws nothing new (exact-rules H3).
// O3188 (Dec 11, 2026; the same line H3, "with fresh input guard"): the decision opened again stands as it
// stood BUT FOR ITS GUARD, which the loop writes anew at the taking up (tests/sim/loop/guard-anew.test.ts
// holds that word); the two tests of the opening again ask the state equal but for it.
import { describe, expect, it } from 'vitest';
import { Stream } from '../../../src/core/rng';
import {
  PLAN_DRAWS, RULE_STREAMS, planDrawName, stubDirector, ticksOf,
} from '../../../src/sim/contract/index';
import type { DirectorModule, InputBody, Modules, RuleStream, State } from '../../../src/sim/contract/index';
import { resumeSim } from '../../../src/sim/loop/index';
import type { Sim } from '../../../src/sim/loop/index';
import { TEST_SEED, TestRider, data, idle, level, ride, testModules, testScript, testSim } from './doubles';
import type { Counter } from './doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

type Drawn = Record<RuleStream, number[]>;

function emptyDrawn(): Drawn {
  return Object.fromEntries(RULE_STREAMS.map((name) => [name, [] as number[]])) as Drawn;
}

/** A director of the test: every tick it draws one number from every stream of the rules, and one more from `extra` on one tick. */
function drawingDirector(drawn: Drawn, extra: { name: RuleStream; tick: number } | null): DirectorModule {
  return {
    ...stubDirector,
    spawn(state, ctx) {
      for (const name of RULE_STREAMS) drawn[name].push(ctx.stream(name).uint32());
      if (extra !== null && state.clock.tick === extra.tick) ctx.stream(extra.name).uint32();
    },
  };
}

/** A ride past the first chest and the first hand of the script, with the drawing director. */
function drawnRun(extra: { name: RuleStream; tick: number } | null, seed: number = TEST_SEED): { drawn: Drawn; sim: Sim } {
  const drawn = emptyDrawn();
  const modules: Modules = { ...testModules(), director: drawingDirector(drawn, extra) };
  const sim = testSim(modules, seed);
  const script = testScript();
  const past = Math.max(script.chests[0]!, script.hands[0]!) + ticksOf(1);
  ride(sim, new TestRider(), (state) => state.clock.tick >= past);
  return { drawn, sim };
}

describe('the named streams', () => {
  const base = drawnRun(null);
  const extraTick = ticksOf(1);

  it('each give their own numbers, and the plan draws were made in the run', () => {
    const first = RULE_STREAMS.map((name) => base.drawn[name][0]);
    expect(new Set(first).size).toBe(RULE_STREAMS.length);
    expect(base.sim.state.draws.levelUp.length).toBeGreaterThan(0);
    expect(base.sim.state.draws.chestDrop.length).toBeGreaterThan(0);
    for (const name of RULE_STREAMS) expect(base.sim.state.rng[name]).toBe(base.drawn[name].length);
  });

  it.each(RULE_STREAMS)('a draw added to "%s" moves no other stream and no draw of the plan', (name) => {
    const more = drawnRun({ name, tick: extraTick });
    for (const other of RULE_STREAMS) {
      if (other === name) continue;
      expect(more.drawn[other], other).toEqual(base.drawn[other]);
      expect(more.sim.state.rng[other], other).toBe(base.sim.state.rng[other]);
    }
    // Its own numbers are the same up to the added draw and one on from there.
    expect(more.drawn[name].slice(0, extraTick)).toEqual(base.drawn[name].slice(0, extraTick));
    expect(more.drawn[name].slice(extraTick, -1)).toEqual(base.drawn[name].slice(extraTick + 1));
    expect(more.sim.state.rng[name]).toBe(base.sim.state.rng[name]! + 1);
    expect(more.sim.state.draws).toEqual(base.sim.state.draws);
  });

  it('a draw of the plan moves no stream of the rules', () => {
    const drawn = emptyDrawn();
    const none: Modules = { ...testModules({ made: 0 }, { hands: [], chests: [] }), director: drawingDirector(drawn, null) };
    const sim = testSim(none);
    idle(sim, base.sim.state.clock.tick);
    expect(sim.state.draws).toEqual({ levelUp: [], chestDrop: [], rankAssign: [], redraw: [] });
    for (const name of RULE_STREAMS) expect(drawn[name], name).toEqual(base.drawn[name]);
  });

  it('another seed moves every stream and every draw', () => {
    const other = drawnRun(null, TEST_SEED + 1);
    for (const name of RULE_STREAMS) expect(other.drawn[name][0], name).not.toBe(base.drawn[name][0]);
    expect(other.sim.state.draws.levelUp[0]!.outcome).not.toEqual(base.sim.state.draws.levelUp[0]!.outcome);
  });

  it('the same seed gives the same numbers again', () => {
    const again = drawnRun(null);
    expect(again.drawn).toEqual(base.drawn);
    expect(again.sim.hash()).toBe(base.sim.hash());
  });
});

describe('the four draws of the plan (exact-rules H3)', () => {
  it('are made from the run seed, the stable object id and the operation index, and stored with both', () => {
    const sim = testSim();
    ride(sim);
    const draws = sim.state.draws;
    for (const kind of PLAN_DRAWS) {
      expect(draws[kind].length, kind).toBeGreaterThan(0);
      const seen = new Set<string>();
      for (const record of draws[kind]) {
        const key = `${record.object}/${record.op}`;
        expect(seen.has(key), `${kind} ${key} stored twice`).toBe(false);
        seen.add(key);
        // The first number of the outcome is the first number of the stream of that kind, object and index.
        const first = new Stream(TEST_SEED, planDrawName(kind, record.object, record.op));
        if (kind === 'chestDrop') expect(record.outcome).toBe(1 + first.int(data.number('hand_size')));
        else expect((record.outcome as number[])[0]).toBe(first.uint32());
      }
    }
    // A hand rerolled once holds the indices 0 and 1; a chest redrawn once holds a redraw of index 1.
    expect(draws.levelUp.filter((r) => r.object === 1).map((r) => r.op)).toEqual([0, 1]);
    expect(draws.redraw.every((r) => r.op === 1)).toBe(true);
  });
});

/** Ride to the first open overlay of a kind. */
function rideTo(kind: 'hand' | 'chest', counter: Counter): Sim {
  const sim = testSim(testModules(counter));
  ride(sim, new TestRider(), (state) => state.run.overlay?.kind === kind);
  expect(sim.state.run.overlay?.kind).toBe(kind);
  return sim;
}

/** The page is closed and opened again: the state is all that is kept. */
function reopened(state: State, counter: Counter): Sim {
  return resumeSim(structuredClone(state), testModules(counter));
}

/** The guard, in steps of the rules: the data's card_input_delay_s. */
const GUARD = ticksOf(data.number('card_input_delay_s'));
/** A copy of a state as a taking up leaves it: the open decision's guard anew from the last tick of the gate the state has taken (O3188), and no other word moved. */
function guardedAnew(state: State): State {
  const copy = structuredClone(state);
  if (copy.run.overlay !== null) copy.run.overlay.inputFrom = copy.run.gateTick - 1 + GUARD;
  return copy;
}

/** A copy of a state without the hashes its log keeps of its checkpoints. */
function sansHashes(state: State): State {
  const copy = structuredClone(state);
  for (const c of copy.log.checkpoints) c.hash = '';
  return copy;
}

function play(sim: Sim, inputs: InputBody[][]): void {
  for (const tick of inputs) sim.step(tick);
}

describe('a hand or a chest opened, closed and opened again (exact-rules H3)', () => {
  it('a hand: draws nothing new, stands at its exact decision, and goes on as it would have', () => {
    const counter = { made: 0 };
    const sim = rideTo('hand', counter);
    const made = counter.made;
    const draws = structuredClone(sim.state.draws);
    const hand = structuredClone(sim.state.run.overlay);

    const again = { made: 0 };
    const back = reopened(sim.state, again);
    expect(again.made).toBe(0);
    expect(hand).not.toBeNull();
    expect(back.state.run.overlay).toEqual(guardedAnew(sim.state).run.overlay);
    expect(back.state.draws).toEqual(draws);
    expect(back.state).toEqual(guardedAnew(sim.state));

    // Shown again from another route: the same draw asked again gives the stored outcome and runs nothing.
    if (hand === null || hand.kind !== 'hand') throw new Error('no hand');
    for (const one of [sim, back]) {
      const stored = one.ctx.draw('levelUp', hand.handNo, 0, () => {
        throw new Error('a stored draw was drawn again');
      });
      expect(stored).toEqual(draws.levelUp.find((r) => r.object === hand.handNo && r.op === 0)!.outcome);
      expect(one.state.draws).toEqual(draws);
    }
    expect(counter.made).toBe(made);

    // Both go on the same: a Reroll is one new draw in each, with the same outcome; then a pick and live play.
    const inputs: InputBody[][] = [[{ type: 'reroll' }], [{ type: 'pick', position: 0 }], ...Array.from({ length: ticksOf(1) }, () => [])];
    play(sim, inputs);
    play(back, inputs);
    expect(counter.made).toBe(made + 1);
    expect(again.made).toBe(1);
    expect(back.state.draws).toEqual(sim.state.draws);
    expect(back.state.draws.levelUp.length).toBe(draws.levelUp.length + 1);
    expect(back.hash()).toBe(sim.hash());
    // O3188: once the hand is closed the two states differ in one word alone: the hash the log keeps of the
    // checkpoint written at the Reroll, while the hand stood open with its guard anew in the ride taken up.
    const moved = back.state.log.checkpoints.filter((c, i) => c.hash !== sim.state.log.checkpoints[i]?.hash);
    expect(moved.map((c) => c.why)).toEqual(['afterTool']);
    expect(sansHashes(back.state)).toEqual(sansHashes(sim.state));
  });

  it('a chest: draws nothing new, stands at its exact summary, and goes on as it would have', () => {
    const counter = { made: 0 };
    const sim = rideTo('chest', counter);
    const made = counter.made;
    const draws = structuredClone(sim.state.draws);
    const chest = structuredClone(sim.state.run.overlay);

    const again = { made: 0 };
    const back = reopened(sim.state, again);
    expect(again.made).toBe(0);
    expect(chest).not.toBeNull();
    const anew = guardedAnew(sim.state).run.overlay;
    expect(back.state.run.overlay).toEqual(anew);
    expect(back.state.draws).toEqual(draws);
    expect(back.state).toEqual(guardedAnew(sim.state));

    if (chest === null || chest.kind !== 'chest') throw new Error('no chest');
    for (const one of [sim, back]) {
      for (const kind of ['chestDrop', 'rankAssign'] as const) {
        one.ctx.draw(kind, chest.chestId, 0, () => {
          throw new Error('a stored draw was drawn again');
        });
      }
      expect(one.state.draws).toEqual(draws);
    }

    // It never collects by itself: left alone it stays open and nothing is given.
    idle(back, ticksOf(1));
    idle(sim, ticksOf(1));
    expect(back.state.run.overlay).toEqual(anew);
    expect(back.state.stats.chests).toBe(0);

    const inputs: InputBody[][] = [[{ type: 'prompt', prompt: 'chestRedraw' }], [{ type: 'prompt', prompt: 'chestCollect' }], ...Array.from({ length: ticksOf(1) }, () => [])];
    play(sim, inputs);
    play(back, inputs);
    expect(counter.made).toBe(made + 1);
    expect(again.made).toBe(1);
    expect(back.state.draws.redraw.length).toBe(draws.redraw.length + 1);
    expect(back.state.draws).toEqual(sim.state.draws);
    expect(back.hash()).toBe(sim.hash());
  });

  it('a hand queued and never shown draws on opening as it would have', () => {
    // The second chest of the script is touched on the tick two hands are earned: the chest opens, the hands wait.
    const counter = { made: 0 };
    const sim = testSim(testModules(counter));
    ride(sim, new TestRider(), (state) => state.run.overlay?.kind === 'chest' && state.xp.handQueue.length > 1);
    expect(sim.state.xp.handQueue.length).toBe(2);
    const shown = sim.state.xp.handsShown;
    const back = reopened(sim.state, { made: 0 });
    const inputs: InputBody[][] = [[{ type: 'prompt', prompt: 'chestCollect' }]];
    play(sim, inputs);
    play(back, inputs);
    // The first of the two opened at once, with no live tick between; in both it is the same hand.
    expect(sim.state.run.overlay?.kind).toBe('hand');
    expect(back.state.run.overlay).toEqual(sim.state.run.overlay);
    expect(sim.state.xp.handsShown).toBe(shown + 1);
    expect(sim.state.xp.handQueue.length).toBe(1);
    expect(back.state.draws).toEqual(sim.state.draws);
    expect(back.hash()).toBe(sim.hash());
  });

  it('a run taken up gives no replay file, and a state of another data set is not taken up', () => {
    const sim = rideTo('hand', { made: 0 });
    const back = reopened(sim.state, { made: 0 });
    expect(() => back.replay()).toThrow(/no record of the inputs/);
    const other = structuredClone(sim.state);
    other.meta.dataHash = `${other.meta.dataHash}-changed`;
    expect(() => resumeSim(other, testModules())).toThrow(/data set/);
    expect(level.fights.length).toBeGreaterThan(0);
  });
});
