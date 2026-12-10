/**
 * The elites withdraw on the warning's first tick (the manager's ruling of Dec 2, 2026, 11:57 PM MT).
 *
 * The plan's lines: ENEMIES-elites.md l.19 "The instant a boss or lord boss_warning_s 3.00 s warning begins ...
 * every living elite halts, cancels any in-progress attack tell, active ground hazard, rally link or pending
 * summon, and withdraws ... Health and attack cooldown remainder are preserved"; ENEMIES-rosters.md l.26;
 * ENEMIES-behaviours.md l.697; the contract's word at DirectorModule.withdrawElites, "a warning starts".
 * The clearing of the ordinary bodies, the shots and the marks stays at 1.0 s (ENEMIES-bosses.md l.60, l.63).
 *
 * The first half holds the boss module alone to the tick of its one call. The second half rides the real
 * modules (the bed's every-tick rider, tests/sim/integration/bed.ts) to an elite on the field and starts a
 * warning over him: what the director and the enemies then do with him is theirs, and is held here only as
 * far as the ruling's words go.
 */
import { describe, expect, it, vi } from 'vitest';
import { TEST_WEAPON, body, bossBody, bossFixture, events, hit, planNumber, tick, ticks, until, warn } from './helpers';
import { buildModules, createSim, enemyById } from '../../../src/sim/index';
import type { Enemy, Sim, SimEvent } from '../../../src/sim/index';
import { BED_SEEDS, CAP_STEPS, EveryTickRider, start } from '../integration/bed';

/**
 * The time a test of this file may take: a test's own clock, no number of the game. It rides the real loop of
 * the rules (createSim), so it has the long limit of the lead's rule of Dec 4, 1:22 AM MT, and none stands on
 * vitest's own.
 */
const REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: REAL_LOOP_MS });

describe("the boss module's one call of the director's withdrawal", () => {
  it('is made on the tick the warning starts, before its checkpoint, for a middle fight and for the last, and never again through the warning, the clearing, the lock and the fight', () => {
    for (const fight of [0, 1]) {
      const f = bossFixture();
      ticks(f, fight + 1);
      const order: string[] = [];
      const withdraw = f.ctx.modules.director.withdrawElites;
      f.ctx.modules.director.withdrawElites = (state, ctx) => {
        order.push(`withdraw with ${f.ctx.asks.length} checkpoints and ${events(f, 'bossWarning').length} warning`);
        withdraw(state, ctx);
      };
      expect(f.calls.withdrawals).toBe(0);
      const first = f.state.clock.tick;
      warn(f, fight);
      expect(f.calls.withdrawnAt).toEqual([first]);
      // The warning's event is out and the checkpoint not yet asked: a run resumed from it holds no elite.
      expect(order).toEqual(['withdraw with 0 checkpoints and 1 warning']);
      expect(f.ctx.asks).toEqual(['bossWarning']);
      until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
      expect(events(f, 'fieldCleared').length).toBe(1);
      ticks(f, f.ctx.ticks(f.data.number('boss_warning_s')));
      expect(f.calls.withdrawnAt).toEqual([first]);
    }
  });

  it('the ordinary bodies stay through the first second and leave at 1.0 s, as before; an elite still on the field then is not the clearing\'s to take', () => {
    const f = bossFixture();
    const v = f.state.view;
    const near = body(f, { x: v.x + v.w / 4, y: v.y - v.h / 4 });
    const far = body(f, { x: v.x, y: v.y + v.h });
    const elite = body(f, { x: v.x, y: v.y + v.h / 4 }, 'elite');
    warn(f, 0);
    const at = f.ctx.ticks(planNumber('warning.clear_at_s'));
    ticks(f, at - 1);
    expect(f.calls.removed).toEqual([]);
    expect(near.gone).toBe(false);
    expect(far.gone).toBe(false);
    tick(f);
    expect(f.calls.removed).toEqual([
      { id: near.id, how: 'clearedOnScreen' },
      { id: far.id, how: 'silent' },
    ]);
    expect(elite.gone).toBe(false);
    expect(f.calls.withdrawals).toBe(1);
  });

  it('the return is as before: director.resume once at a middle boss\'s death, never at the last boss\'s', () => {
    for (const fight of [0, 1]) {
      const f = bossFixture();
      warn(f, fight);
      until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
      expect(f.calls.resumes).toBe(0);
      hit(f, bossBody(f).maxHp);
      expect(f.calls.resumes).toBe(fight === 0 ? 1 : 0);
      expect(f.calls.withdrawals).toBe(1);
    }
  });
});

describe('an elite alive at a warning, on the real modules', () => {
  interface Ride {
    sim: Sim;
    rider: EveryTickRider;
    log: SimEvent[];
    step(): SimEvent[];
  }

  /**
   * The ride on to a tick of the world's clock, each step's events shown to `see` (which says true to stop
   * there); it stops at the run's end too. BY THE WORLD'S CLOCK AND NOT BY A COUNT OF STEPS: a step that
   * answers an overlay (a hand, a chest) moves no tick, and the plan's times of a warning are the world's
   * (ENEMIES-bosses.md l.60, "At 1.0 s: the field clears"; `boss_warning_s`). The weapons' builder's finding
   * of Dec 5, 2026, 10:03 PM MT on his aim proof c6b6d5ce: with the forward weapons on the direction last
   * ridden this ride opens a hand inside the warning, and a count of steps ended short of the lock. The cap
   * of the steps is the bed's own (CAP_STEPS), a test's clock.
   */
  function rideTo(ride: Ride, tick: number, see: (events: SimEvent[]) => boolean | void = () => {}): void {
    const state = ride.sim.state;
    for (let steps = 0; state.clock.tick < tick && state.run.end === null; steps++) {
      if (steps >= CAP_STEPS) throw new Error(`the ride did not come to the tick ${tick} in ${CAP_STEPS} steps: it stands at ${state.clock.tick}`);
      if (see(ride.step()) === true) return;
    }
  }

  /** The bed's ride to the first elite on the field, and on until he has a mark of his own laid or a second has passed. */
  function toElite(): { ride: Ride; elite: Enemy } {
    const seed = BED_SEEDS[0];
    const sim = createSim(start, seed, 'computer', buildModules());
    const rider = new EveryTickRider(seed);
    const log: SimEvent[] = [];
    const ride: Ride = {
      sim,
      rider,
      log,
      step() {
        const events = sim.step(rider.inputs(sim.state)).events;
        log.push(...events);
        return events;
      },
    };
    const level = sim.data.level(sim.state.meta.start.level);
    const cap = sim.ctx.ticks(level.eliteTimesS[1]!);
    let id = -1;
    for (let i = 0; i < cap && id < 0; i++) {
      for (const e of ride.step()) if (e.type === 'eliteArrived') id = e.id;
    }
    if (id < 0) throw new Error('no elite arrived before the second is due');
    const second = sim.ctx.ticks(1);
    for (let i = 0; i < second * sim.data.number('boss_warning_s'); i++) {
      if (sim.state.hazards.some((h) => h.ownerId === id && h.phase !== 'spent')) break;
      ride.step();
    }
    const elite = enemyById(sim.state, id);
    if (!elite || elite.gone) throw new Error('the elite did not live to the warning');
    return { ride, elite };
  }

  it('he is off the field on the warning\'s first tick with his health kept and strikes nothing after it; the ordinary bodies clear at 1.0 s; after the middle boss dies he returns with that health', () => {
    const { ride, elite } = toElite();
    const { sim } = ride;
    const state = sim.state;
    const hp = elite.hp;
    const id = elite.id;
    const ordinary = (): number => state.enemies.filter((e) => !e.gone && e.owner === 'enemies' && e.form === 'regular').length;
    expect(state.boss).toBeNull();
    expect(ordinary()).toBeGreaterThan(0);
    // The warning is due: the boss module takes it on this step.
    state.due.bossWarning = 0;
    const first = ride.step();
    const tick0 = state.clock.tick;
    // Where he stood when he was taken off: the place the event names (contract 3, E13, eliteWithdrawn.pos:
    // "where it stood, as enemyKilled has it"). Read off his row AFTER the warning's step, not before it: the
    // enemies move before the withdrawal in a step, so an elite who walks on that tick is taken off a stride
    // on (the enemies' builder's finding of Dec 5, 2026, 2:15 AM MT, on its pack mend, where this ride's
    // Captain walks there; on main he stands in a tell and the two places are one). The row taken off is not
    // moved again, which the copy's check below and the hold of his health lean on.
    const stood = { x: elite.pos.x, y: elite.pos.y };
    expect(first.some((e) => e.type === 'bossWarning')).toBe(true);
    const gone = first.filter((e) => e.type === 'eliteWithdrawn');
    expect(gone).toEqual([{ type: 'eliteWithdrawn', id, body: elite.body, hp, pos: stood, tick: tick0 }]);
    // A copy, not the body's own place: what moves the row later moves no event.
    expect((gone[0] as Extract<SimEvent, { type: 'eliteWithdrawn' }>).pos).not.toBe(elite.pos);
    const off = enemyById(state, id);
    expect(off === undefined || off.gone).toBe(true);
    expect(state.director.heldElites.map((h) => h.hp)).toEqual([hp]);
    // Not one mark or shot of his is live from that tick on.
    expect(state.hazards.filter((h) => h.ownerId === id && h.phase !== 'spent')).toEqual([]);
    // The ordinary bodies are still on the field: their clearing is at 1.0 s.
    expect(ordinary()).toBeGreaterThan(0);
    expect(first.some((e) => e.type === 'fieldCleared')).toBe(false);
    const clearAt = sim.ctx.ticks(planNumber('warning.clear_at_s'));
    const lockAt = sim.ctx.ticks(sim.data.number('boss_warning_s'));
    let cleared = -1;
    let locked = -1;
    const struck: SimEvent[] = [];
    rideTo(ride, tick0 + lockAt, (events) => {
      for (const e of events) {
        if (e.type === 'fieldCleared') cleared = state.clock.tick - tick0;
        if (e.type === 'ringLocked') locked = state.clock.tick - tick0;
        if (e.type === 'riderHit' && e.from === id) struck.push(e);
        if (e.type === 'eliteWithdrawn' || e.type === 'eliteArrived' || e.type === 'eliteReturned') struck.push(e);
      }
      expect(state.hazards.filter((h) => h.ownerId === id && h.phase !== 'spent')).toEqual([]);
      if (cleared < 0) expect(state.director.heldElites.map((h) => h.hp)).toEqual([hp]);
    });
    expect(state.clock.tick - tick0).toBe(lockAt);
    expect(cleared).toBe(clearAt);
    expect(locked).toBe(lockAt);
    expect(struck).toEqual([]);
    expect(state.run.end).toBeNull();
    // The return, as before: the middle boss dies, and the elite held comes back with the health he left with.
    const boss = state.enemies.find((e) => e.id === state.boss!.enemyId)!;
    sim.modules.boss.damage(state, sim.ctx, boss, { enemyId: boss.id, amount: boss.maxHp, weapon: TEST_WEAPON, crit: false });
    expect(state.boss).toBeNull();
    const wait = sim.ctx.ticks(sim.data.number('elite_resume_delay_s')) + sim.ctx.ticks(sim.data.number('elite_return_gap_s')) + sim.ctx.ticks(1);
    let back: SimEvent | undefined;
    rideTo(ride, state.clock.tick + wait, (events) => {
      back = events.find((e) => e.type === 'eliteReturned');
      return back !== undefined;
    });
    expect(back).toMatchObject({ type: 'eliteReturned', body: elite.body, hp });
    expect(state.director.heldElites).toEqual([]);
  });

  it('at the last boss\'s warning he withdraws the same, and no elite returns after its death', () => {
    const { ride, elite } = toElite();
    const { sim } = ride;
    const state = sim.state;
    const hp = elite.hp;
    const last = sim.data.level(state.meta.start.level).fights.findIndex((f) => f.last);
    state.due.bossWarning = last;
    const first = ride.step();
    const tick0 = state.clock.tick;
    // Where he stood when he was taken off, read after the step (as in the test above).
    const stood = { x: elite.pos.x, y: elite.pos.y };
    expect(first.filter((e) => e.type === 'eliteWithdrawn')).toEqual([{ type: 'eliteWithdrawn', id: elite.id, body: elite.body, hp, pos: stood, tick: tick0 }]);
    const off = enemyById(state, elite.id);
    expect(off === undefined || off.gone).toBe(true);
    const lockAt = sim.ctx.ticks(sim.data.number('boss_warning_s'));
    rideTo(ride, tick0 + lockAt);
    expect(state.clock.tick - tick0).toBe(lockAt);
    expect(state.boss!.stage).toBe('fight');
    const boss = state.enemies.find((e) => e.id === state.boss!.enemyId)!;
    sim.modules.boss.damage(state, sim.ctx, boss, { enemyId: boss.id, amount: boss.maxHp, weapon: TEST_WEAPON, crit: false });
    const wait = sim.ctx.ticks(sim.data.number('elite_resume_delay_s')) + sim.ctx.ticks(sim.data.number('elite_return_gap_s')) + sim.ctx.ticks(1);
    const returned: SimEvent[] = [];
    rideTo(ride, state.clock.tick + wait, (events) => { returned.push(...events.filter((e) => e.type === 'eliteReturned')); });
    expect(returned).toEqual([]);
  });
});
