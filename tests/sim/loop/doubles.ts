// Stand-ins for the tests of the loop: a field that earns rewards on set ticks, a cards module and a chests
// module that draw through ctx.draw as exact-rules H3 asks, and a rider of the test that plays a run through
// the inputs alone. None of them is a module of the game: they hold no number of the plan but those read
// from the data, and the ticks of the script are computed from settings.
import { Stream } from '../../../src/core/rng';
import {
  MODULE_NAMES, STEER_GRID, buildData, firstRideStart, stubCards, stubChests, stubField, stubModules, stubRider, ticksOf,
} from '../../../src/sim/contract/index';
import type {
  CardsModule, ChestPlace, ChestsModule, Ctx, FieldModule, HandCard, InputBody, Modules, RiderModule, RunStart, State,
} from '../../../src/sim/contract/index';
import { VIEW_UNITS_PER_L } from '../../../src/sim/contract/index';
import { createSim } from '../../../src/sim/loop/index';
import type { Sim, StepReport } from '../../../src/sim/loop/index';

export const data = buildData();
export const level = data.level(firstRideStart(data).level);

/** The world ticks on which the scripted field earns a hand or lets the rider touch a chest. */
export interface Script {
  hands: number[];
  chests: number[];
}

/** How often each `make` of a plan draw ran: a draw that is asked again must not run it again. */
export interface Counter {
  made: number;
}

/** A rider of the test who rides where he steers, so that every steering input leaves its mark on the state. */
export const ridingRider: RiderModule = {
  ...stubRider,
  move(state, ctx) {
    const rider = state.rider;
    const perTick = state.build.derived.mountSpeed / ctx.data.stepHz;
    rider.prev = { ...rider.pos };
    rider.pos.x += (rider.steer.x / STEER_GRID) * perTick;
    rider.pos.y += (rider.steer.y / STEER_GRID) * perTick;
    state.view.x = rider.pos.x;
    state.view.y = rider.pos.y;
  },
};

export function scriptedField(script: Script): FieldModule {
  return {
    ...stubField,
    collect(state, ctx) {
      const tick = state.clock.tick;
      for (const at of script.hands) {
        if (at !== tick) continue;
        state.xp.level += 1;
        state.xp.handQueue.push({ level: state.xp.level, cost: 0 });
        ctx.emit({ type: 'levelEarned', level: state.xp.level });
      }
      for (const at of script.chests) {
        if (at !== tick) continue;
        const chest = ctx.modules.chests.drop(state, ctx, state.rider.pos, 'elite');
        chest.touched = true;
        state.field.touchedChests.push(chest.id);
      }
    },
  };
}

function cardsOf(ctx: Ctx, handNo: number, op: number, counter: Counter): HandCard[] {
  const places = ctx.data.number('hand_size');
  const drawn = ctx.draw('levelUp', handNo, op, (stream) => {
    counter.made += 1;
    return Array.from({ length: places }, () => stream.uint32());
  });
  return drawn.map((n) => ({ kind: 'weapon' as const, item: `test-item-${n}`, rank: 1, isNew: true, held: false, guaranteed: false }));
}

/** A cards module of the test: every hand and every Reroll is one draw of `levelUp`, by the hand's number and its operation index. */
export function drawingCards(counter: Counter): CardsModule {
  return {
    ...stubCards,
    openHand(state, ctx) {
      const earned = state.xp.handQueue.shift();
      if (!earned) return;
      state.xp.handsShown += 1;
      const handNo = state.xp.handsShown;
      const cards = cardsOf(ctx, handNo, 0, counter);
      state.run.overlay = { kind: 'hand', handNo, level: earned.level, cost: earned.cost, cards, inputFrom: state.run.gateTick, banishAsk: null, op: 1 };
      ctx.emit({ type: 'handOpened', handNo, cards });
    },
    overlayInput(state, ctx, input) {
      const hand = state.run.overlay;
      if (hand === null || hand.kind !== 'hand') return;
      if (input.type === 'reroll' && state.charges.reroll > 0) {
        hand.cards = cardsOf(ctx, hand.handNo, hand.op, counter);
        hand.op += 1;
        state.charges.reroll -= 1;
        ctx.emit({ type: 'toolUsed', tool: 'reroll', handNo: hand.handNo, position: null });
        ctx.checkpoint('afterTool');
      }
      if (input.type === 'pick') {
        const card = hand.cards[input.position];
        if (!card) return;
        state.stats.cards += 1;
        state.run.overlay = null;
        ctx.emit({ type: 'handPicked', handNo: hand.handNo, position: input.position, card });
        ctx.checkpoint('afterPick');
      }
    },
  };
}

function placesOf(ctx: Ctx, chestId: number, redraw: number, counter: Counter): ChestPlace[] {
  const count = ctx.draw('chestDrop', chestId, 0, (stream) => {
    counter.made += 1;
    return 1 + stream.int(ctx.data.number('hand_size'));
  });
  const kind = redraw === 0 ? 'rankAssign' : 'redraw';
  const drawn = ctx.draw(kind, chestId, redraw, (stream) => {
    counter.made += 1;
    return Array.from({ length: count }, () => stream.uint32());
  });
  return drawn.map((n) => ({ kind: 'gold' as const, item: null, rank: 0, gold: n }));
}

/** A chests module of the test: the count is a draw of `chestDrop`, the places a draw of `rankAssign`, a redraw a draw of `redraw`. */
export function drawingChests(counter: Counter): ChestsModule {
  return {
    ...stubChests,
    open(state, ctx, chestId) {
      state.field.touchedChests = state.field.touchedChests.filter((id) => id !== chestId);
      const places = placesOf(ctx, chestId, 0, counter);
      state.run.overlay = { kind: 'chest', chestId, stage: 'summary', count: places.length, choices: [], places, redraws: 0, inputFrom: state.run.gateTick };
      ctx.emit({ type: 'chestOpened', id: chestId, count: places.length });
    },
    overlayInput(state, ctx, input) {
      const chest = state.run.overlay;
      if (chest === null || chest.kind !== 'chest' || input.type !== 'prompt') return;
      if (input.prompt === 'chestRedraw' && state.charges.redraw > 0) {
        chest.redraws += 1;
        chest.places = placesOf(ctx, chest.chestId, chest.redraws, counter);
        state.charges.redraw -= 1;
        ctx.emit({ type: 'chestRedrawn', id: chest.chestId, redraw: chest.redraws });
        ctx.checkpoint('afterTool');
      }
      if (input.prompt === 'chestCollect') {
        const ground = state.field.chests.find((c) => c.id === chest.chestId);
        if (ground) {
          ground.opened = true;
          ground.touched = false;
        }
        state.stats.chests += 1;
        state.run.overlay = null;
        ctx.emit({ type: 'chestCollected', id: chest.chestId, places: chest.places, gold: 0 });
        ctx.checkpoint('afterCollect');
      }
    },
  };
}

/** The script of the test rides: rewards spread over the first minutes, computed from the level's own times. */
export function testScript(): Script {
  const elite = level.eliteTimesS.map((s) => ticksOf(s));
  const quarter = level.quarterMarksS.map((s) => ticksOf(s));
  const fight = level.fights.map((f) => ticksOf(f.atS));
  return {
    // A hand alone; two hands on one tick; a hand on the tick of a boss warning (exact-rules F1: the warning waits).
    hands: [quarter[0]!, elite[1]!, elite[1]!, fight[0]!],
    // A chest alone; a chest on the tick of a hand, which it goes before (exact-rules F1).
    chests: [elite[0]!, elite[1]!],
  };
}

/** A registry of the test: stubs, with the riding rider, the scripted field and the drawing cards and chests. */
export function testModules(counter: Counter = { made: 0 }, script: Script = testScript()): Modules {
  return { ...stubModules(), rider: ridingRider, field: scriptedField(script), cards: drawingCards(counter), chests: drawingChests(counter) };
}

/** The start of the test rides: a first Ride, with the chest redraw bought so that a redraw can be played. */
export function testStart(): RunStart {
  const start = firstRideStart(data);
  return { ...start, purchases: { ...start.purchases, chestRedraw: true } };
}

/** A whole number that is only the seed of a test. */
export const TEST_SEED = 20261202;

export function testSim(modules: Modules = testModules(), seed: number = TEST_SEED): Sim {
  return createSim(testStart(), seed, 'computer', modules);
}

/**
 * The rider of the test: he reads the state as a player reads the screen and answers through inputs alone.
 * He steers anew every second, rerolls each hand once while a charge is left, redraws each chest once, pauses
 * and resumes, lets the page go to the background once, and lets the window freeze and change once.
 */
export class TestRider {
  private readonly steering: Stream;
  private readonly rerolled = new Set<number>();
  private readonly second = ticksOf(1);
  private readonly pauseAt = ticksOf(level.eliteTimesS[0]! / 2);
  private readonly backgroundAt = ticksOf(level.quarterMarksS[0]! / 2);
  private readonly freezeAt = ticksOf(level.eliteTimesS[0]! / 4);
  private wait = 0;

  constructor(seed: number = TEST_SEED) {
    this.steering = new Stream(seed, 'test.rider');
  }

  inputs(state: State): InputBody[] {
    const out: InputBody[] = [];
    const run = state.run;
    const gate = run.gateTick;
    if (run.frozen) {
      if (++this.wait >= this.second) out.push({ type: 'thaw' }, { type: 'view', w: Math.round(state.view.h * VIEW_UNITS_PER_L), h: Math.round(state.view.w * VIEW_UNITS_PER_L) });
      return out;
    }
    if (run.pause !== null) {
      if (++this.wait >= this.second) out.push({ type: 'resume' });
      return out;
    }
    this.wait = 0;
    if (gate === this.freezeAt) return [{ type: 'freeze' }];
    if (gate === this.pauseAt) return [{ type: 'pause' }];
    if (gate === this.backgroundAt) return [{ type: 'background' }];
    const overlay = run.overlay;
    if (overlay !== null && overlay.kind === 'hand') {
      if (!this.rerolled.has(overlay.handNo) && state.charges.reroll > 0) {
        this.rerolled.add(overlay.handNo);
        out.push({ type: 'reroll' });
      } else out.push({ type: 'pick', position: this.steering.int(overlay.cards.length) });
      return out;
    }
    if (overlay !== null && overlay.kind === 'chest') {
      if (overlay.redraws === 0 && state.charges.redraw > 0) out.push({ type: 'prompt', prompt: 'chestRedraw' });
      else out.push({ type: 'prompt', prompt: 'chestCollect' });
      return out;
    }
    if (state.clock.tick % this.second === 0) {
      out.push({ type: 'steer', x: this.steering.int(2 * STEER_GRID + 1) - STEER_GRID, y: this.steering.int(2 * STEER_GRID + 1) - STEER_GRID });
    }
    return out;
  }
}

/**
 * Ride until the run is over, or until `until` holds of the state. Gives the count of calls made.
 * `seen` is told of every call: the inputs given, what step() gave back and the state after it.
 */
export function ride(
  sim: Sim,
  rider: TestRider = new TestRider(),
  until: (state: State) => boolean = () => false,
  seen: (inputs: InputBody[], report: StepReport, state: State) => void = () => {},
): number {
  // No run of the test level is longer than twice its length in gate ticks: a guard against a ride that never ends.
  const guard = 2 * ticksOf(level.lengthS);
  let made = 0;
  while (sim.state.run.end === null && !until(sim.state)) {
    if (made >= guard) throw new Error(`The test ride did not end within ${guard} steps`);
    const inputs = rider.inputs(sim.state);
    seen(inputs, sim.step(inputs), sim.state);
    made += 1;
  }
  return made;
}

/** Call step() with no input `n` times. */
export function idle(sim: Sim, n: number): void {
  for (let i = 0; i < n; i++) sim.step();
}

/** Every call of a module function, as "<module>.<function>", in the order made. */
export function spied(modules: Modules, log: string[]): Modules {
  const out: Record<string, Record<string, unknown>> = {};
  for (const name of MODULE_NAMES) {
    const module = modules[name] as unknown as Record<string, unknown>;
    const wrapped: Record<string, unknown> = {};
    for (const key of Object.keys(module)) {
      const fn = module[key];
      wrapped[key] = typeof fn !== 'function' ? fn : (...args: unknown[]) => {
        log.push(`${name}.${key}`);
        return (fn as (...a: unknown[]) => unknown).apply(module, args);
      };
    }
    out[name] = wrapped;
  }
  return out as unknown as Modules;
}
