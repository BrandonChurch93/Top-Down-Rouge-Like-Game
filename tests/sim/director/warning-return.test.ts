// A withdrawn elite stays away through the whole warning and the fight (game-plan/ENEMIES-bosses.md l.71:
// "Every living elite withdraws off the screen ... After a middle boss dies they come back in the order they
// first arrived, one every 0.5 s"). The lead's line of Dec 3, 2026, 3:30 PM MT, STATED by the screens' agent:
// the director's own bar on the return is the tick `returnAt`, which stands at 0 before the first fight, so
// the one thing that keeps a withdrawn elite off the field through a warning is the early return of the
// director's step while the clock is held or a warning is due. Measured here on the real modules: the boss
// holds the clock ('warning', then 'fight') from the warning's first tick to the boss's death, so the step
// returns early on every tick between and not one elite comes back. The control hands the clock back inside
// the warning and sees the elite return, so the watch does see a return when there is one.
import { describe, expect, it } from 'vitest';
import { buildModules, createSim, enemyById } from '../../../src/sim/index';
import type { Sim, SimEvent } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, start } from '../integration/bed';
import { RIDE_LIMIT_MS } from './driver';

interface Ride {
  sim: Sim;
  elite: number;
  step(): SimEvent[];
}

/** The every-tick rider on the real modules, to the first elite on the field. */
function toElite(): Ride {
  const seed = BED_SEEDS[0];
  const sim = createSim(start, seed, 'computer', buildModules());
  const rider = new EveryTickRider(seed);
  const step = (): SimEvent[] => sim.step(rider.inputs(sim.state)).events;
  const level = sim.data.level(sim.state.meta.start.level);
  const cap = sim.ctx.ticks(level.eliteTimesS[1]!);
  let elite = -1;
  for (let i = 0; i < cap && elite < 0; i++) {
    for (const e of step()) if (e.type === 'eliteArrived') elite = e.id;
  }
  if (elite < 0) throw new Error('no elite arrived before the second is due');
  return { sim, elite, step };
}

/** The elites' comings and goings among a step's events. */
const ofElites = (events: SimEvent[]): SimEvent[] => events.filter((e) => e.type === 'eliteArrived' || e.type === 'eliteReturned' || e.type === 'eliteWithdrawn');

const fights = createSim(start, BED_SEEDS[0], 'computer', buildModules()).data.level(start.level).fights.map((f, fight) => ({ fight, card: f.card, last: f.last }));

describe('a withdrawn elite and the warning, on the real modules', () => {
  it.each(fights)('the warning of fight $fight ($card): the elite withdraws on its first tick and none comes back before the ring locks, nor in the fight\'s first second', ({ fight }) => {
    const { sim, elite, step } = toElite();
    const state = sim.state;
    const body = enemyById(state, elite)!;
    expect(body.gone).toBe(false);
    // The warning falls due as the loop marks it (src/sim/loop/sim.ts, step 3): the boss takes it on this step.
    state.due.bossWarning = fight;
    const first = step();
    const tick0 = state.clock.tick;
    expect(first.some((e) => e.type === 'bossWarning')).toBe(true);
    expect(ofElites(first).map((e) => e.type)).toEqual(['eliteWithdrawn']);
    expect(state.director.heldElites.length).toBe(1);
    // The director's own bar is no later than the warning: the hold is the clock's alone.
    expect((state.director.own as { returnAt: number }).returnAt).toBeLessThanOrEqual(tick0);
    const lockAt = sim.ctx.ticks(sim.data.number('boss_warning_s'));
    const second = sim.ctx.ticks(1);
    const seen: SimEvent[] = [];
    const held = new Set<string>([state.clock.held]);
    let locked = -1;
    for (let i = 1; i <= lockAt + second && state.run.end === null; i++) {
      const events = step();
      seen.push(...ofElites(events));
      if (events.some((e) => e.type === 'ringLocked')) locked = state.clock.tick - tick0;
      held.add(state.clock.held);
      expect(state.director.heldElites.length, `tick ${i} of the warning`).toBe(1);
    }
    expect(state.run.end).toBeNull();
    expect(locked).toBe(lockAt);
    expect(seen).toEqual([]);
    expect([...held].sort()).toEqual(['fight', 'warning']);
    console.log(`the warning of fight ${fight}: ${lockAt + second} ticks from the warning's first, the clock held ${[...held].join(' then ')}, elites returned ${seen.length}, held ${state.director.heldElites.length}`);
  }, RIDE_LIMIT_MS);

  it('the control: with the clock handed back inside the warning the director brings the elite back, and the watch sees it', () => {
    const { sim, elite, step } = toElite();
    const state = sim.state;
    const body = enemyById(state, elite)!.body;
    state.due.bossWarning = fights[0]!.fight;
    expect(ofElites(step()).map((e) => e.type)).toEqual(['eliteWithdrawn']);
    expect(state.clock.held).toBe('warning');
    // Not the game's way: the hold the boss laid is taken off by hand.
    state.clock.held = 'none';
    const back = ofElites(step());
    expect(back).toMatchObject([{ type: 'eliteReturned', body }]);
    expect(state.director.heldElites).toEqual([]);
  }, RIDE_LIMIT_MS);
});
