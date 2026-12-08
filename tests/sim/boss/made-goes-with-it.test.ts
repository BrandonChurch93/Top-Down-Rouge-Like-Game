// WHAT A BOSS MADE GOES WITH IT, ON THE REAL FIELD (the lead's ruling of Dec 7, 2026, 5:01 PM MT; the contract
// builder's finding on LA5.4). game-plan/ENEMIES-bosses.md l.161 "When a boss dies, everything it made is
// cleared at once" governs at a boss's death; the time a thing of its making stands (l.444, the Skylord's
// fallen block "for 6.0 s") is its life while its maker lives. Each test below is one role in the real loop,
// on the real field (buildModules, no stub), and names what a player would see:
//   - the Skylord's fallen block leaves the field on the step the Skylord dies, solid and all;
//   - the wall a Runner's spill left (the Hart's brambles, LA2-blackwood-weald.md l.168) leaves the field
//     on the step the Runner dies;
//   - and on the step the Runner is through its gate and the ring breaks (the lead's ruling of Dec 7, 2026,
//     5:18 PM MT, his own and of no line of the plan: l.543 names the helpers, the ring and the coins at an
//     escape and no wall; "the wall goes at the step the ring breaks, as the helpers fade there by line
//     111; the spilled coins stay").
// The knight is kept alive (his health is written full on every step) and the boss is felled through the
// boss module's own door of a hit (BossModule.damage), by a hit no weapon dealt: the fight's length is not
// what is proven here. No number of the game is typed: the fights are found in the data by role and land.
import { describe, expect, it, vi } from 'vitest';
import { TAU } from '../../../src/core/math';
import { RUNNER_KEY, runnerKit, runnerOwn } from '../../../src/sim/boss/runner';
import { STEER_GRID, ticksOf } from '../../../src/sim/contract/index';
import type { Barrier, BossFight, Ctx, InputBody, Modules, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { at, fightOf } from './role-helpers';

// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1: at least 240,000 for a test that rides the real loop). Each test rides one fight, a few seconds
// alone; a whole run on two cores has made a file many times slower. No number of the game.
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const SEED = BED_SEEDS[0];

/** The barriers of the fight's boss that stand. */
function standing(state: State, boss: number): Barrier[] {
  return (state.field.barriers ?? []).filter((b) => b.owner === 'boss' && b.ownerId === boss);
}

/** The steering of a way (x, y), on the grid the bed's riders steer on; none for no way. */
function steerTo(x: number, y: number): InputBody[] {
  const len = Math.sqrt(x * x + y * y);
  if (!(len > 0)) return [];
  // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
  return [{ type: 'steer', x: Math.round((x / len) * STEER_GRID) + 0, y: Math.round((y / len) * STEER_GRID) + 0 }];
}

/**
 * The land whose Runner leaves a wall: the Hart's, whose brambles are "solid to both riders while live"
 * (LA2-blackwood-weald.md l.168; src/sim/boss/runner-la2.ts). A land's number, as its file's name says it.
 */
const LAND_OF_THE_WALL = 2;
const HART = runnerKit(data, LAND_OF_THE_WALL);

/**
 * The knight rides inside the Hart's bend, as the rider of tests/sim/boss/runner-wall-what.test.ts (clause 4)
 * does: for the place behind it within its spill's range, off its line to the side of the ring's middle,
 * where a link of the brambles is legal (LA2-blackwood-weald.md l.168). The bed's kiter follows nobody, and
 * a Runner spills behind it for a knight who follows.
 */
function insideTheBend(state: State, fight: BossFight): InputBody[] | null {
  const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
  const ring = fight.ring;
  if (body === undefined || ring === null || fight.own[RUNNER_KEY] === undefined) return null;
  const head = runnerOwn(fight).head;
  const behind = at(body.pos, head, -HART.caltrop.withinL / 2);
  const off = HART.caltrop.radiusL + HART.caltrop.radiusL + data.number('rider_body_radius_L');
  const far = (p: { x: number; y: number }): number => Math.sqrt((p.x - ring.x) * (p.x - ring.x) + (p.y - ring.y) * (p.y - ring.y));
  const sides = [TAU / 4, -TAU / 4].map((turn) => at(behind, head + turn, off));
  const to = far(sides[0]!) <= far(sides[1]!) ? sides[0]! : sides[1]!;
  return steerTo(to.x - state.rider.pos.x, to.y - state.rider.pos.y);
}

type Plan = {
  /** Fell the boss once so many barriers of its own were raised, and so many steps after the last of them. */
  fellAfter?: { raised: number; steps: number };
  /** True: the boss's health is written full on every step, so that it lives to leave by its gate. */
  spared?: boolean;
  /**
   * The Runner's escape time is run out on the step so many barriers of its own were raised: the test
   * writes the role's own clock of it (the bag's `lived`, src/sim/boss/runner.ts) to the time's length, so
   * that it rides for its gate while its wall stands. In a ride left to itself a wall stands at the gate
   * only where the last spill falls late in the escape time.
   */
  outOfTime?: { raised: number };
  /** Called on every step of the fight after it; its answer, where one, is the knight's steering. */
  each?: (state: State, fight: BossFight) => InputBody[] | null;
  /** True ends the ride. */
  done?: (seen: Seen) => boolean;
};

type Seen = {
  where: string;
  /** The steps of the clock ridden. */
  steps: number;
  /** Every barrier of the boss's that was raised, in order. */
  raised: number[];
  /** The most that stood at once. */
  most: number;
  /** The tick the boss was felled; -1 while it lives. */
  fell: number;
  /** How many of its barriers stood at the end of the step it was felled in. */
  leftAtDeath: number;
  /** Their ids. */
  left: number[];
  /** The tick the boss got away (the event `bossEscaped`); -1 where it did not. */
  away: number;
  /** How many of its barriers stood at the end of the step before the fight's last. */
  stoodBefore: number;
  /** How many of its barriers stood at the end of the step it got away in, and their ids. */
  leftAway: number;
  leftAwayIds: number[];
};

/** One fight of a role in the real loop: the first the data holds, or the first of the land named. */
function ride(role: 'Skylord' | 'Runner', land: number | undefined, plan: Plan): Seen {
  const where = fightOf(role, false, land);
  const row = data.level(where.level);
  const who = where.fight;
  const real = buildModules();
  let fell = false;
  // The real modules, nothing answered for them: the boss's step passes through, and after it, where the
  // plan asks, one hit on the boss's body through the boss module's own door.
  const modules: Modules = {
    ...real,
    boss: {
      ...real.boss,
      move(state: State, ctx: Ctx) {
        real.boss.move(state, ctx);
        if (!fell) return;
        const fight = state.boss;
        const body = fight === null ? undefined : state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
        if (body) real.boss.damage(state, ctx, body, { enemyId: body.id, amount: body.maxHp + body.maxHp, weapon: null, source: 'enemy', crit: false });
      },
    },
  };
  const sim = createSim({ ...start, level: where.level, firstRun: false }, SEED, 'computer', modules);
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  const rider = new EveryTickRider(SEED);
  // The guard of the ride: half as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS) / 2;
  const seen: Seen = { where: where.level, steps: 0, raised: [], most: 0, fell: -1, leftAtDeath: 0, left: [], away: -1, stoodBefore: 0, leftAway: 0, leftAwayIds: [] };
  let boss = -1;
  let lastRaise = -1;
  let steer: InputBody[] | null = null;
  for (let steps = 0; state.run.end === null && seen.steps < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    if (plan.spared) for (const e of state.enemies) if (e.id === boss && !e.gone) e.hp = e.maxHp;
    const tick = state.clock.tick;
    // The bed's kiter rides and answers every screen; where the plan steers, its steering stands for his.
    const his = rider.inputs(state);
    const events = sim.step(steer === null ? his : [...his.filter((i) => i.type !== 'steer'), ...steer]).events;
    if (state.clock.tick === tick) continue;
    seen.steps += 1;
    const fight = state.boss;
    if (fight !== null && fight.fight === who) boss = fight.enemyId;
    const mine = boss < 0 ? [] : standing(state, boss);
    for (const b of mine) {
      if (seen.raised.includes(b.id)) continue;
      seen.raised.push(b.id);
      lastRaise = seen.steps;
    }
    seen.most = Math.max(seen.most, mine.length);
    if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) {
      seen.fell = state.clock.tick;
      seen.leftAtDeath = mine.length;
      seen.left = mine.map((b) => b.id);
      break;
    }
    if (events.some((e) => e.type === 'bossEscaped' && e.fight === who)) {
      seen.away = state.clock.tick;
      seen.leftAway = mine.length;
      seen.leftAwayIds = mine.map((b) => b.id);
      break;
    }
    seen.stoodBefore = mine.length;
    steer = fight !== null && fight.fight === who && fight.stage === 'fight' && plan.each ? plan.each(state, fight) : null;
    if (plan.outOfTime && fight !== null && fight.fight === who && seen.raised.length >= plan.outOfTime.raised) {
      const bag = runnerOwn(fight);
      bag.lived = Math.max(bag.lived, ticksOf(HART.escapeS));
    }
    if (plan.fellAfter && seen.raised.length >= plan.fellAfter.raised && seen.steps >= lastRaise + plan.fellAfter.steps) fell = true;
    if (plan.done?.(seen)) break;
  }
  return seen;
}

describe('what a boss made goes with it, at its death (ENEMIES-bosses.md l.161) and through its gate (the lead\'s ruling), on the real field', () => {
  it('the Skylord: a fallen block that stands when he dies leaves the field on that step; a player would see no block lie on in the ring with no Skylord over it', () => {
    const seen = ride('Skylord', undefined, { fellAfter: { raised: 1, steps: 1 } });
    console.log(`MADE GOES WITH IT, the Skylord, ${seen.where}: raised ${JSON.stringify(seen.raised)}, felled on tick ${seen.fell}, ${seen.leftAtDeath} of his barriers stood at the end of that step ${JSON.stringify(seen.left)}`);
    // A block fell and lay as a barrier of his, and he was felled while it lay (the step after it rose).
    expect(seen.raised.length).toBeGreaterThan(0);
    expect(seen.fell).toBeGreaterThan(0);
    // Nothing of his stands at that step's end.
    expect(seen.leftAtDeath).toBe(0);
  });

  it('the Runner: the wall its spill left that stands when it dies leaves the field on that step; a player would see no bramble bar his way in a ring with no Hart in it', () => {
    const seen = ride('Runner', LAND_OF_THE_WALL, { fellAfter: { raised: 1, steps: 1 }, each: insideTheBend });
    console.log(`MADE GOES WITH IT, the Runner felled, ${seen.where}: raised ${JSON.stringify(seen.raised)}, felled on tick ${seen.fell}, ${seen.leftAtDeath} of its barriers stood at the end of that step ${JSON.stringify(seen.left)}`);
    // A wall rose as barriers of its own, and it was felled while they stood (the step after the last rose).
    expect(seen.raised.length).toBeGreaterThan(0);
    expect(seen.fell).toBeGreaterThan(0);
    expect(seen.stoodBefore).toBeGreaterThan(0);
    // Nothing of its stands at that step's end.
    expect(seen.leftAtDeath).toBe(0);
  });

  it('the Runner: the wall its spill left that stands when it is through its gate leaves the field on the step the ring breaks; a player would see no bramble stand on where the ring fell', () => {
    const seen = ride('Runner', LAND_OF_THE_WALL, { spared: true, each: insideTheBend, outOfTime: { raised: 1 } });
    console.log(`MADE GOES WITH IT, the Runner away, ${seen.where}: raised ${JSON.stringify(seen.raised)}, away on tick ${seen.away}, ${seen.stoodBefore} of its barriers stood the step before, ${seen.leftAway} at the end of that step ${JSON.stringify(seen.leftAwayIds)}`);
    // It got away (its escape time run out on the step its wall rose), and a wall of its own stood on the
    // step before.
    expect(seen.away).toBeGreaterThan(0);
    expect(seen.stoodBefore).toBeGreaterThan(0);
    // Nothing of its stands at the end of the step the ring broke in.
    expect(seen.leftAway).toBe(0);
  });
});
