// The context every module function is given: the data, the named streams, emit, the tick helper, the
// checkpoint ask and the registry. The loop makes one for a run; a test of a module makes one with makeFixture.
import { Random, Stream } from '../../core/rng';
import type { SimData } from './data';
import type { SimEvent, SimEventBody } from './events';
import type { Ctx, Modules } from './modules';
import { PLAN_DRAWS, RULE_STREAMS, planDrawName } from './streams';
import type { PlanDraw, RuleStream } from './streams';
import { ticksAtRate } from './ticks';
import type { CheckpointWhy, Json, State } from './types';

/** The context of one run. Holds the state it serves, so that emit can stamp the tick and draw can store. */
export class SimCtx implements Ctx {
  /** The events sent since the loop last took them. */
  events: SimEvent[] = [];
  /** The checkpoints asked for since the loop last made them. */
  asks: CheckpointWhy[] = [];
  private readonly random: Random;

  constructor(readonly state: State, readonly data: SimData, readonly modules: Modules) {
    this.random = new Random(state.meta.seed);
    // A context made on a state that is already under way goes on where its streams stood.
    for (const name of RULE_STREAMS) {
      const given = state.rng[name] ?? 0;
      const stream = this.random.stream(name);
      while (stream.draws < given) stream.uint32();
    }
  }

  stream(name: RuleStream): Stream {
    if (!RULE_STREAMS.includes(name)) throw new Error(`"${name}" is no stream of the rules. The rules' streams are: ${RULE_STREAMS.join(', ')}`);
    return this.random.stream(name);
  }

  draw<T extends Json>(kind: PlanDraw, object: number, op: number, make: (stream: Stream) => T): T {
    if (!PLAN_DRAWS.includes(kind)) throw new Error(`"${kind}" is no draw of the plan. The plan's draws are: ${PLAN_DRAWS.join(', ')}`);
    const stored = this.state.draws[kind];
    const found = stored.find((d) => d.object === object && d.op === op);
    if (found) return structuredClone(found.outcome) as T;
    const outcome = make(new Stream(this.state.meta.seed, planDrawName(kind, object, op)));
    stored.push({ object, op, outcome: structuredClone(outcome) });
    return outcome;
  }

  emit(event: SimEventBody): void {
    this.events.push({ ...event, tick: this.state.clock.tick } as SimEvent);
  }

  ticks(seconds: number): number {
    return ticksAtRate(seconds, this.data.stepHz);
  }

  checkpoint(why: CheckpointWhy): void {
    this.asks.push(why);
  }

  /** Write the draw counts of the kept streams into state.rng, so that the hash holds them. */
  syncStreams(): void {
    for (const name of RULE_STREAMS) this.state.rng[name] = this.random.stream(name).draws;
  }

  /** Take the events sent so far and empty the list. */
  takeEvents(): SimEvent[] {
    const out = this.events;
    this.events = [];
    return out;
  }
}
