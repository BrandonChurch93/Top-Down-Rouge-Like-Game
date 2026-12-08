// WHAT A BOSS MADE GOES WITH IT, ON THE REAL FIELD (the lead's ruling of Dec 7, 2026, 5:01 PM MT; the contract
// builder's finding on LA5.4). game-plan/ENEMIES-bosses.md l.161 "When a boss dies, everything it made is
// cleared at once" governs at a boss's death; the time a thing of its making stands (l.444, the Skylord's
// fallen block "for 6.0 s") is its life while its maker lives. Each test below is one role in the real loop,
// on the real field (buildModules, no stub), and names what a player would see:
//   - the Skylord's fallen block leaves the field on the step the Skylord dies, solid and all.
// The knight is kept alive (his health is written full on every step) and the boss is felled through the
// boss module's own door of a hit (BossModule.damage), by a hit no weapon dealt: the fight's length is not
// what is proven here. No number of the game is typed: the fights are found in the data by role and land.
import { describe, expect, it, vi } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Barrier, BossFight, Ctx, InputBody, Modules, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { fightOf } from './role-helpers';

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

type Plan = {
  /** Fell the boss once so many barriers of its own were raised, and so many steps after the last of them. */
  fellAfter?: { raised: number; steps: number };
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
  const seen: Seen = { where: where.level, steps: 0, raised: [], most: 0, fell: -1, leftAtDeath: 0, left: [] };
  let boss = -1;
  let lastRaise = -1;
  let steer: InputBody[] | null = null;
  for (let steps = 0; state.run.end === null && seen.steps < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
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
    steer = fight !== null && fight.fight === who && fight.stage === 'fight' && plan.each ? plan.each(state, fight) : null;
    if (plan.fellAfter && seen.raised.length >= plan.fellAfter.raised && seen.steps >= lastRaise + plan.fellAfter.steps) fell = true;
    if (plan.done?.(seen)) break;
  }
  return seen;
}

describe('what a boss made goes with it at its death, on the real field (ENEMIES-bosses.md l.161)', () => {
  it('the Skylord: a fallen block that stands when he dies leaves the field on that step; a player would see no block lie on in the ring with no Skylord over it', () => {
    const seen = ride('Skylord', undefined, { fellAfter: { raised: 1, steps: 1 } });
    console.log(`MADE GOES WITH IT, the Skylord, ${seen.where}: raised ${JSON.stringify(seen.raised)}, felled on tick ${seen.fell}, ${seen.leftAtDeath} of his barriers stood at the end of that step ${JSON.stringify(seen.left)}`);
    // A block fell and lay as a barrier of his, and he was felled while it lay (the step after it rose).
    expect(seen.raised.length).toBeGreaterThan(0);
    expect(seen.fell).toBeGreaterThan(0);
    // Nothing of his stands at that step's end.
    expect(seen.leftAtDeath).toBe(0);
  });
});
