// The boss's rest after a Rise again (the contract's revision 1, line 14; exact-rules J10; lead ruling LR34;
// ENEMIES-bosses.md l.196; the setting revive_boss_rest_s): the boss keeps its health, every tell and strike
// of its own is spent, an opening closes, it rests, and it starts its loop again from the first attack with
// plain tells. The Wrong Foot log is emptied. Helpers stay.
// Every expected number is read from the settings.
import { describe, expect, it, vi } from 'vitest';
import { checkReplay, createSim, enemyById, firstRideStart, stubModules } from '../../../src/sim/index';
import type { InputBody, Modules, Sim, SimEvent } from '../../../src/sim/index';
import { boss, bossOwn } from '../../../src/sim/boss/index';
import { rider } from '../../../src/sim/rider/index';
import { NEAR, bossBody, bossFixture, enter, events, hazard, hit, hookMeasure, own, rideRound, tick, ticks, until, untilPhase, warn } from './helpers';
import { wrongFootOwn } from '../../../src/sim/boss/breaker-la1';
import type { BossFixture } from './helpers';

/**
 * The time a test of this file may take: a test's own clock, no number of the game. It rides the real loop of
 * the rules (createSim), so it has the long limit of the lead's rule of Dec 4, 1:22 AM MT, and none stands on
 * vitest's own.
 */
const REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: REAL_LOOP_MS });

/** The rest the rider asks for at a Rise again. */
function rest(f: BossFixture): number {
  const seconds = f.data.number('revive_boss_rest_s');
  boss.rest!(f.state, f.ctx, seconds);
  return f.ctx.ticks(seconds);
}

function ogre(): BossFixture {
  const f = bossFixture();
  enter(f, 1);
  return f;
}

function giant(): BossFixture {
  const f = bossFixture();
  enter(f, 0);
  rideRound(f, hookMeasure('When', 'L') / 2, Math.PI);
  return f;
}

/** The marks and strikes of the boss that are not spent. */
function standing(f: BossFixture): number {
  return f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent').length;
}

describe('boss.rest, the rest after a Rise again', () => {
  it('a tell is cleared: its mark is spent, the boss rests for the seconds given, then tells the first attack of its loop', () => {
    const f = ogre();
    untilPhase(f, 'tell', 'smash');
    expect(standing(f)).toBe(1);
    const n = rest(f);
    expect(standing(f)).toBe(0);
    expect(own(f).hazard).toBe(-1);
    expect(own(f).phase).toBe('rest');
    ticks(f, n - 1);
    expect(own(f).phase).toBe('rest');
    expect(standing(f)).toBe(0);
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('charge');
  });

  it('the loop it starts again tells plain: no first-loop extra, in the first loop too, for every attack of it', () => {
    const f = ogre();
    untilPhase(f, 'tell', 'smash');
    expect(own(f).loop).toBe(0);
    ticks(f, rest(f));
    const T = (s: number) => f.ctx.ticks(s);
    expect(own(f).loop).toBe(0);
    expect(own(f).attack).toBe('charge');
    expect(own(f).until - f.state.clock.tick).toBe(T(f.data.number('breaker.charge.tell_s')));
    // The rider keeps within the Smash's range, so that the second place of the loop is the Smash.
    // He keeps on the side of the Ogre toward the ring's middle, so that the ring wall shuts no gap of the Quake.
    until(f, () => {
      const ring = f.state.boss!.ring!;
      const b = bossBody(f).pos;
      rideRound(f, f.data.number('breaker.smash.range_L') / 2, Math.atan2(ring.y - b.y, ring.x - b.x));
      return own(f).phase === 'tell' && own(f).attack === 'smash';
    }, 'the tell of the Smash');
    expect(own(f).until - f.state.clock.tick).toBe(T(f.data.number('breaker.smash.tell_s')));
    untilPhase(f, 'tell', 'quake');
    expect(own(f).loop).toBe(0);
    expect(own(f).until - f.state.clock.tick).toBe(T(f.data.number('breaker.quake.tell_s')));
  });

  it('a boss that was not rested tells its first loop longer by boss_first_loop_extra_tell_s (the check of the test above)', () => {
    const f = ogre();
    untilPhase(f, 'tell', 'smash');
    const n = f.data.number;
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(n('breaker.smash.tell_s') + n('boss_first_loop_extra_tell_s')));
  });

  it('a strike under way is spent: a travelling band and a Charge stop where they are', () => {
    const band = ogre();
    untilPhase(band, 'strike', 'quake');
    tick(band);
    expect(hazard(band).phase).toBe('live');
    rest(band);
    expect(standing(band)).toBe(0);
    expect(own(band).phase).toBe('rest');

    const run = ogre();
    untilPhase(run, 'strike', 'charge');
    tick(run);
    const at = { ...bossBody(run).pos };
    const n = rest(run);
    expect(standing(run)).toBe(0);
    // The Charge does not go on: through the rest the Ogre moves no faster than its walk.
    ticks(run, n - 1);
    expect(own(run).phase).toBe('rest');
    const walked = Math.hypot(bossBody(run).pos.x - at.x, bossBody(run).pos.y - at.y);
    const walk = run.data.number('speed_walk') * run.data.number('knight_ride_speed_L_s');
    expect(walked).toBeLessThanOrEqual((walk * (n - 1)) / run.data.stepHz + NEAR);
    expect(walk).toBeLessThan(run.data.number('breaker.charge.pace_L_per_s'));
  });

  it('an opening closes, and bossOpen says so once', () => {
    const f = ogre();
    untilPhase(f, 'opening');
    expect(f.state.boss!.open).toBe(true);
    const before = events(f, 'bossOpen').length;
    rest(f);
    expect(f.state.boss!.open).toBe(false);
    expect(f.state.boss!.openUntil).toBe(f.state.clock.tick);
    const told = events(f, 'bossOpen').slice(before);
    expect(told.map((e) => (e.type === 'bossOpen' ? e.open : null))).toEqual([false]);
    // A hit in the rest takes no opening bonus.
    const b = bossBody(f);
    const part = b.hp / 4;
    expect(hit(f, part).dealt).toBe(part);
  });

  it('the boss keeps the health it had', () => {
    const f = ogre();
    const b = bossBody(f);
    hit(f, b.maxHp / 3);
    const hp = b.hp;
    untilPhase(f, 'tell', 'smash');
    ticks(f, rest(f));
    expect(b.hp).toBe(hp);
    expect(b.gone).toBe(false);
    expect(f.state.boss!.stage).toBe('fight');
  });

  it('the Wrong Foot log is emptied', () => {
    const f = ogre();
    untilPhase(f, 'rest');
    // The rider rides round the Ogre, so that the log holds turns.
    for (let i = 0; i < 3; i++) {
      rideRound(f, f.data.number('breaker.smash.range_L'), (i + 1) / 4);
      tick(f);
    }
    expect(own(f).phase).toBe('rest');
    expect(wrongFootOwn(f.state.boss!).turns.length).toBeGreaterThan(0);
    rest(f);
    expect(wrongFootOwn(f.state.boss!).turns).toEqual([]);
    expect(wrongFootOwn(f.state.boss!).faceSet).toBe(false);
  });

  it("helpers stay; the giant starts again from its inherited move's place of the loop", () => {
    const f = giant();
    untilPhase(f, 'strike', 'warcry');
    const helpers = f.state.enemies.filter((e) => e.form === 'helper').length;
    expect(helpers).toBeGreaterThan(0);
    const removed = f.calls.removed.length;
    const n = rest(f);
    expect(f.state.enemies.filter((e) => e.form === 'helper' && !e.gone).length).toBe(helpers);
    expect(f.calls.removed.length).toBe(removed);
    expect(f.state.departed).toEqual([]);
    rideRound(f, hookMeasure('When', 'L') / 2, Math.PI);
    ticks(f, n);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('hook');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(hookMeasure('Tell', 's')));
  });

  it('nothing happens outside a fight: with no boss, in a warning, and after the last boss fell', () => {
    const none = bossFixture();
    rest(none);
    expect(none.state.boss).toBeNull();
    expect(none.ctx.events).toEqual([]);

    const warned = bossFixture();
    warn(warned, 1);
    const bag = JSON.stringify(warned.state.boss);
    rest(warned);
    expect(JSON.stringify(warned.state.boss)).toBe(bag);

    const dead = ogre();
    hit(dead, bossBody(dead).maxHp);
    const after = JSON.stringify(dead.state.boss);
    rest(dead);
    expect(JSON.stringify(dead.state.boss)).toBe(after);
  });
});

// ---------------------------------------------------------------------------------------------------
// In the loop of the rules, with the real rider

/** A seed of the test: not a number of the game. */
const SEED = 11;

/**
 * The real rider and the boss with the stubs of the other modules: no wave comes, so the rider who never
 * steers meets the first boss of the level alone. A stand-in of the enemies' damage fells him, once, while the
 * boss tells its first attack: a blow large enough to empty his health through any armour.
 */
function registry(): Modules {
  const modules = stubModules();
  modules.rider = rider;
  modules.boss = boss;
  modules.weapons = {
    ...modules.weapons,
    fire(state, ctx) {
      const fight = state.boss;
      if (!fight || fight.stage !== 'fight' || state.rider.reviveLeft <= 0 || state.rider.hp <= 0) return;
      if (bossOwn(fight).phase !== 'tell') return;
      const raw = state.rider.maxHp / ctx.data.number('armour_floor_share');
      ctx.modules.rider.hurt(state, ctx, { class: 'Crushing', raw, attack: 'test', from: fight.enemyId, contact: false });
    },
  };
  return modules;
}

function answers(sim: Sim): InputBody[] {
  const overlay = sim.state.run.overlay;
  return overlay !== null && overlay.kind === 'revive' ? [{ type: 'prompt', prompt: 'revive', rise: true }] : [];
}

describe('the rest in the loop of the rules', () => {
  it("the all-upgrades rider's revive in a boss fight: the tell is cleared, the boss keeps its health, rests revive_boss_rest_s and starts its loop again with plain tells", () => {
    // The all-upgrades rider owns the three single purchases; the Revive is the one of them this rule reads.
    const start = { ...firstRideStart(), purchases: { extraReroll: true, chestRedraw: true, revive: true } };
    const sim = createSim(start, SEED, 'computer', registry());
    const n = sim.data.number;
    const fights = sim.data.level(start.level).fights;
    const bound = sim.ctx.ticks(fights.at(-1)!.atS) * fights.length;
    const seen: SimEvent[] = [];
    /** The boss's phase and attack at each world tick after the rise. */
    const after: { tick: number; phase: string; attack: string; left: number }[] = [];
    let rose = -1;
    let hpAtFall = -1;
    let marksAtRise = -1;
    for (let i = 0; i < bound && sim.state.run.end === null; i++) {
      const fight = sim.state.boss;
      const prompted = sim.state.run.overlay !== null && sim.state.run.overlay.kind === 'revive';
      if (prompted && fight) hpAtFall = enemyById(sim.state, fight.enemyId)!.hp;
      // The prompt is answered at the world tick the rider fell on: the rest is counted from it.
      const answeredAt = sim.state.clock.tick;
      const report = sim.step(answers(sim));
      seen.push(...report.events);
      if (rose < 0 && report.events.some((e) => e.type === 'revived')) {
        rose = answeredAt;
        marksAtRise = sim.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent').length;
      }
      if (rose >= 0 && sim.state.boss) {
        const o = bossOwn(sim.state.boss);
        if (after.at(-1)?.tick !== sim.state.clock.tick) after.push({ tick: sim.state.clock.tick, phase: o.phase, attack: o.attack, left: o.until - sim.state.clock.tick });
        if (o.phase === 'strike') break;
      }
    }
    // He fell once, in the first fight of the level (the Giant's), and rose.
    expect(rose).toBeGreaterThan(0);
    expect(seen.filter((e) => e.type === 'revived').length).toBe(1);
    expect(sim.state.rider.reviveLeft).toBe(n('revive_charges') - 1);
    expect(sim.state.run.end).toBeNull();
    // The tell he fell under was cleared with his rise, and the boss kept its health.
    expect(marksAtRise).toBe(0);
    const body = enemyById(sim.state, sim.state.boss!.enemyId)!;
    expect(body.hp).toBe(hpAtFall);
    expect(body.hp).toBe(body.maxHp);
    // The boss rested for revive_boss_rest_s from the rise, then told the first attack of its loop, plain.
    const restTicks = sim.ctx.ticks(n('revive_boss_rest_s'));
    const resting = after.filter((a) => a.phase === 'rest');
    const tell = after.find((a) => a.phase === 'tell')!;
    expect(resting.every((a) => a.tick < rose + restTicks)).toBe(true);
    expect(tell.tick).toBe(rose + restTicks);
    expect(sim.state.boss!.fight).toBe(0);
    expect(tell.attack).toBe('hook');
    expect(tell.left).toBe(sim.ctx.ticks(hookMeasure('Tell', 's')));
    expect(n('boss_first_loop_extra_tell_s')).toBeGreaterThan(0);
    expect(bossOwn(sim.state.boss!).loop).toBe(0);

    // The same inputs give the same run.
    expect(checkReplay(sim.replay(), registry()).equal).toBe(true);
  });
});
