// S6 of work/PHASE-1-MAP.md, 3.8, inside the loop of the rules (src/sim/loop): the boss module in a registry
// with the stubs of the other modules, run by step() from the Ride's start through the first fight.
// It checks what the unit tests cannot: that the loop's steps 6 and 14 drive the module as the contract says,
// that the wave clock stands for the warning and the fight and runs again after the kill, and that the run,
// boss and all, plays back to the same hashes from its replay file.
// Every expected number is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { checkReplay, createSim, enemyById, firstRideStart, stubModules } from '../../../src/sim/index';
import type { InputBody, Modules, Sim, SimEvent } from '../../../src/sim/index';
import { boss, bossOwn } from '../../../src/sim/boss/index';
import { cards } from '../../../src/sim/cards/index';
import { chests } from '../../../src/sim/chests/index';
import { field } from '../../../src/sim/field/index';
import { rider } from '../../../src/sim/rider/index';
import { TEST_WEAPON } from './helpers';

/**
 * The time a test of this file may take: a test's own clock, no number of the game. It rides the real loop of
 * the rules (createSim), so it has the long limit of the lead's rule of Dec 4, 1:22 AM MT, and none stands on
 * vitest's own.
 */
const REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: REAL_LOOP_MS });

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

// ---------------------------------------------------------------------------------------------------
// With the real rider, field, cards and chests

/**
 * The real rider, field, cards and chests (named here, not taken from the registry of src/sim/index.ts, which
 * changes as each module lands) with the boss, and the stubs of the weapons, the enemies and the director: no
 * wave comes, so the rider who never steers meets the boss alone. The stand-in of the weapons waits until the
 * boss has played one whole loop, so that the real rider meets its strikes, and then hits it as above.
 */
function realRegistry(): Modules {
  const modules = stubModules();
  modules.rider = rider;
  modules.field = field;
  modules.cards = cards;
  modules.chests = chests;
  modules.boss = boss;
  modules.weapons = {
    ...modules.weapons,
    fire(state, ctx) {
      const fight = state.boss;
      if (!fight || fight.stage !== 'fight' || bossOwn(fight).loop === 0) return;
      const body = enemyById(state, fight.enemyId);
      if (!body || body.gone) return;
      const amount = body.maxHp * ctx.data.number('boss_kill_proc_every_share');
      ctx.modules.enemies.damage(state, ctx, { enemyId: body.id, amount, weapon: TEST_WEAPON, crit: false });
    },
  };
  // The stub of the enemies takes no hit: as the real one does, it passes a body of the boss's on to boss.damage.
  modules.enemies = {
    ...modules.enemies,
    damage(state, ctx, hit) {
      const body = enemyById(state, hit.enemyId);
      if (!body || body.gone || !body.targetable || body.owner !== 'boss') return { dealt: 0, killed: false };
      return ctx.modules.boss.damage(state, ctx, body, hit);
    },
  };
  return modules;
}

/** What a player who never steers answers: the first card of a hand, a chest collected, Rise again. */
function answers(sim: Sim): InputBody[] {
  const overlay = sim.state.run.overlay;
  if (overlay === null) return [];
  if (overlay.kind === 'hand') return [{ type: 'pick', position: 0 }];
  if (overlay.kind === 'chest') return [{ type: 'prompt', prompt: 'chestCollect' }];
  return [{ type: 'prompt', prompt: 'revive', rise: true }];
}

describe('the boss in the loop, with the real rider, field, cards and chests', () => {
  it('a whole run: both fights, the payouts, Clear, and the same run again from its file', () => {
    const sim = createSim(firstRideStart(), SEED, 'computer', realRegistry());
    const fights = sim.data.level(sim.state.meta.start.level).fights;
    const seen: SimEvent[] = [];
    // What the rider needs for his next level on the step the middle boss dies: its payment is fixed there.
    let needAtKill: number | null = null;
    // The wave clock's length, the two warnings, and room for the fights and the overlays: twice the level.
    const bound = sim.ctx.ticks(fights.at(-1)!.atS) * fights.length;
    let calls = 0;
    while (sim.state.run.end === null && calls < bound) {
      const told = sim.step(answers(sim)).events;
      seen.push(...told);
      if (told.some((e) => e.type === 'bossKilled' && !e.last)) needAtKill = sim.ctx.modules.cards.xpForNextLevel(sim.state, sim.ctx);
      calls += 1;
    }
    const of = <T extends SimEvent['type']>(type: T) => seen.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);

    // The run ends by Clear, after both fights.
    expect(sim.state.run.end?.route).toBe('clear');
    expect(of('bossWarning').map((e) => e.fight)).toEqual(fights.map((_, i) => i));
    expect(of('ringLocked').length).toBe(fights.length);
    expect(of('bossKilled').map((e) => e.last)).toEqual(fights.map((f) => f.last));
    expect(sim.state.fightsDone).toEqual(fights.map((_, i) => i));
    // The real rider met the strikes of both loops: every hit names an attack of the boss that stood then.
    const hits = of('riderHit');
    expect(hits.length).toBeGreaterThan(0);
    expect(new Set(hits.map((e) => e.from)).size).toBe(fights.length);
    // Each fight paid once, through the real cards. The last boss is credited by the fight on its kill's step.
    // The middle boss pays as a shower of gems that fly (row O2979; BALANCE.md l.369): nothing of it is
    // credited on the step of its kill, and after it the real field credits every gem of the shower as a gem,
    // their sum the payment as it stood at the death (no other gem lies in this run: the enemies are the stub's).
    const middleKill = of('bossKilled').find((e) => !e.last)!.tick;
    const byFight = of('xpGained').filter((e) => e.source === 'boss');
    expect(byFight.length).toBe(fights.filter((f) => f.last).length);
    expect(byFight.map((e) => e.tick)).toEqual(of('bossKilled').filter((e) => e.last).map((e) => e.tick));
    const gems = of('pickupCollected').filter((e) => e.kind === 'gem');
    expect(gems.length).toBe(sim.data.number('runner.escape_gem_count'));
    for (const gem of gems) expect(gem.tick).toBeGreaterThan(middleKill);
    expect(needAtKill).not.toBeNull();
    expect(gems.reduce((sum, e) => sum + e.amount, 0)).toBeCloseTo(sim.data.number('boss_payout_levels') * needAtKill!);
    expect(of('xpGained').filter((e) => e.source === 'gem').length).toBe(gems.length);
    // The middle boss alone left a chest; both piles were banked.
    expect(of('chestDropped').map((e) => e.source)).toEqual(['boss']);
    expect(of('pickupCollected').filter((e) => e.kind === 'boss_gold_pile').length).toBe(fights.length);
    // No hand opens at or after the last kill (exact-rules F1, J7): the hand of the middle payout came before.
    const lastKill = of('bossKilled').at(-1)!.tick;
    expect(of('handOpened').length).toBeGreaterThan(0);
    for (const hand of of('handOpened')) expect(hand.tick).toBeLessThan(lastKill);
    // The kill of each boss is told with the rider's credit.
    for (const kill of of('enemyKilled')) expect(kill.credit).toBe(true);

    // The same inputs give the same run: every checkpoint's hash again.
    const check = checkReplay(sim.replay(), realRegistry());
    expect(check.equal).toBe(true);
  });
});
