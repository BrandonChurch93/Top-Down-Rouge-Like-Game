// S6 of work/PHASE-1-MAP.md, 3.8, inside the loop of the rules (src/sim/loop): the boss module in a registry
// with the stubs of the other modules, run by step() from the Ride's start through the first fight.
// It checks what the unit tests cannot: that the loop's steps 6 and 14 drive the module as the contract says,
// that the wave clock stands for the warning and the fight and runs again after the kill, and that the run,
// boss and all, plays back to the same hashes from its replay file.
// Every expected number is read from the data.
import { describe, expect, it } from 'vitest';
import { checkReplay, createSim, enemyById, firstRideStart, stubModules } from '../../../src/sim/index';
import type { Modules, Sim, SimEvent } from '../../../src/sim/index';
import { boss } from '../../../src/sim/boss/index';
import { TEST_WEAPON } from './helpers';

/** A seed of the test: not a number of the game. */
const SEED = 7;

/**
 * The registry with the boss in it. With `strikes`, a stand-in of the weapons hits the boss of a fight under
 * way once a tick, for a share of its health read from the data, through boss.damage.
 */
function registry(strikes: boolean): Modules {
  // The stubs by name, not the registry of src/sim/index.ts: that one changes as each module lands, and a real
  // cards module opens a hand at the payout, which closes the gate until an input answers it.
  const modules = stubModules();
  modules.boss = boss;
  if (!strikes) return modules;
  modules.weapons = {
    ...modules.weapons,
    fire(state, ctx) {
      const fight = state.boss;
      if (!fight || fight.stage !== 'fight') return;
      const body = enemyById(state, fight.enemyId);
      if (!body || body.gone) return;
      const amount = body.maxHp * ctx.data.number('boss_kill_proc_every_share');
      ctx.modules.boss.damage(state, ctx, body, { enemyId: body.id, amount, weapon: TEST_WEAPON, crit: false });
    },
  };
  return modules;
}

/** Step until an event of the type is sent; the events of every call are kept. A bound keeps a fault from hanging the test. */
function stepUntil(sim: Sim, type: SimEvent['type'], seen: SimEvent[]): void {
  const fights = sim.data.level(sim.state.meta.start.level).fights;
  const bound = sim.ctx.ticks(fights[0]!.atS) + sim.ctx.ticks(fights.at(-1)!.atS);
  for (let i = 0; i < bound; i++) {
    const report = sim.step();
    seen.push(...report.events);
    if (report.events.some((e) => e.type === type)) return;
  }
  throw new Error(`no ${type} by the time of the level's last fight and more`);
}

describe('the boss in the loop of the rules', () => {
  it('the warning starts when the wave clock meets the fight; the clock stands through the warning and the fight', () => {
    const sim = createSim(firstRideStart(), SEED, 'computer', registry(false));
    const row = sim.data.level(sim.state.meta.start.level).fights[0]!;
    const seen: SimEvent[] = [];
    stepUntil(sim, 'bossWarning', seen);
    const wave = sim.state.clock.wave;
    expect(wave).toBe(sim.ctx.ticks(row.atS));
    expect(sim.state.clock.held).toBe('warning');
    expect(sim.state.due.bossWarning).toBeNull();
    const warned = sim.state.clock.tick;

    stepUntil(sim, 'ringLocked', seen);
    expect(sim.state.clock.tick - warned).toBe(sim.ctx.ticks(sim.data.number('boss_warning_s')));
    expect(sim.state.clock.held).toBe('fight');
    expect(sim.state.boss!.stage).toBe('fight');
    const body = enemyById(sim.state, sim.state.boss!.enemyId)!;
    expect(body.owner).toBe('boss');
    expect(body.hp).toBe(body.maxHp);

    // The fight goes on with nobody hitting the boss: the wave clock does not move, the boss stays.
    for (let i = 0; i < sim.ctx.ticks(sim.data.number('run_checkpoint_s')); i++) sim.step();
    expect(sim.state.clock.wave).toBe(wave);
    expect(sim.state.clock.held).toBe('fight');
    expect(seen.filter((e) => e.type === 'bossWarning').length).toBe(1);
  });

  it('the kill releases the clock, the waves go on, and the whole run plays back from its file', () => {
    const sim = createSim(firstRideStart(), SEED, 'computer', registry(true));
    const row = sim.data.level(sim.state.meta.start.level).fights[0]!;
    const seen: SimEvent[] = [];
    stepUntil(sim, 'bossKilled', seen);
    const wave = sim.state.clock.wave;
    expect(wave).toBe(sim.ctx.ticks(row.atS));
    expect(sim.state.clock.held).toBe('none');
    expect(sim.state.boss).toBeNull();
    expect(sim.state.fightsDone).toEqual([0]);
    // One enemyHit for every hit of the stand-in, the last of them before the kill is told.
    const hits = Math.ceil(1 / sim.data.number('boss_kill_proc_every_share'));
    expect(seen.filter((e) => e.type === 'enemyHit').length).toBe(hits);

    const more = sim.ctx.ticks(sim.data.number('run_checkpoint_s'));
    for (let i = 0; i < more; i++) sim.step();
    expect(sim.state.clock.wave).toBe(wave + more);

    const check = checkReplay(sim.replay(), registry(true));
    expect(check.equal).toBe(true);
  });
});
