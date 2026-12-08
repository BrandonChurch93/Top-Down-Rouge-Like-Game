// THE SIGN OF A BARRIER'S ID, ON THE REAL FIELD (the lead's order of Dec 7, 2026, 1:43 PM MT; the contract
// builder's finding). The real field's barrier ids fall from minus one (src/sim/field/barriers.ts, nextId);
// the stub the boss tests ride counted up from one. Five signatures held minus one for "none" and read the
// sign, so on the real field each of those reads said "none": what they made was never taken off again, and
// what they do with it never happened. Each test below is one signature in the real loop, on the real field
// (buildModules, no stub), and names what a player would see:
//   - LA3 Bellside Sinkhole: the disk leaves the field with the Colossus (ENEMIES-bosses.md l.111, l.161
//     "When a boss dies, everything it made is cleared at once");
//   - LA7 Standing Stone: the Boggart hauls its stone out at the loop's end, so never two stand
//     (LA7-gloaming-glade.md l.53), and none stands after its death;
//   - LA8 Loose Drum: the knight who rides into the drum's side pushes it and it rolls
//     (LA8-gilded-barrows.md l.57), and a drum that lies leaves the field with the Titan;
//   - LA2 Thorn Stakes: the stakes sink with the Huntmistress (l.161);
//   - LA4 Sun-Mirror Flank: a shot is bent on a mirror's gold face (LA4-scorched-wastes.md l.70), and the
//     mirrors sink with the Sun-Archer.
// The knight is kept alive (his health is written full on every step) and the boss is felled through the
// boss module's own door of a hit (BossModule.damage), by a hit no weapon dealt: the fight's length is not
// what is proven here. No number of the game is typed: the fights are found in the data by role and land.
import { describe, expect, it, vi } from 'vitest';
import { looseDrumOwn } from '../../../src/sim/boss/breaker-la8';
import { mirrorOwn } from '../../../src/sim/boss/marksman-la4';
import { RIDER_PASSING, STEER_GRID, ticksOf } from '../../../src/sim/contract/index';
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

/** The steering of a way (x, y), on the grid the bed's riders steer on; none for no way. */
function steerTo(x: number, y: number): InputBody[] {
  const len = Math.sqrt(x * x + y * y);
  if (!(len > 0)) return [];
  return [{ type: 'steer', x: Math.round((x / len) * STEER_GRID), y: Math.round((y / len) * STEER_GRID) }];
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

function ride(role: 'Breaker' | 'Marksman', land: number, plan: Plan): Seen {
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

/** A while after the mirrors' raise: as long as the Archer's Blinded Recoil lasts, in steps; a length of the data. */
const A_WHILE = ticksOf(data.number('sunarcher.mirror_open_s'));

describe('the sign of a barrier\'s id on the real field: what a signature raised it takes off again, and does with it what its card says', () => {
  it('LA3 Bellside Sinkhole: the disk leaves the field with the Colossus; a player would see no stone disk lie on in the ring after his death', () => {
    const seen = ride('Breaker', 3, { fellAfter: { raised: 1, steps: 1 } });
    console.log(`BARRIER IDS, LA3 Bellside Sinkhole, ${seen.where}: raised ${JSON.stringify(seen.raised)}, felled on tick ${seen.fell}, ${seen.leftAtDeath} of its barriers stood at the end of that step ${JSON.stringify(seen.left)}`);
    // The disk was raised, and its id is the real field's: under zero.
    expect(seen.raised.length).toBe(1);
    expect(seen.raised[0]!).toBeLessThan(0);
    expect(seen.fell).toBeGreaterThan(0);
    // He is felled while it stands (the step after its raise): nothing of his stands at that step's end.
    expect(seen.leftAtDeath).toBe(0);
  });

  it('LA7 Standing Stone: the Boggart hauls its stone out before it plants the next, and none stands after its death; a player would see one stone, never one more each loop', () => {
    const seen = ride('Breaker', 7, { fellAfter: { raised: 3, steps: 1 } });
    console.log(`BARRIER IDS, LA7 Standing Stone, ${seen.where}: raised ${JSON.stringify(seen.raised)}, the most at once ${seen.most}, felled on tick ${seen.fell}, ${seen.leftAtDeath} stood at the end of that step ${JSON.stringify(seen.left)}`);
    // Three stones were planted in the ride, each with an id under zero.
    expect(seen.raised.length).toBe(3);
    for (const id of seen.raised) expect(id).toBeLessThan(0);
    // Never two at once: each was hauled out before the next was driven in.
    expect(seen.most).toBe(1);
    expect(seen.fell).toBeGreaterThan(0);
    expect(seen.leftAtDeath).toBe(0);
  });

  it('LA8 Loose Drum: the knight who rides into the drum\'s side pushes it and it rolls; a drum that lies leaves the field with the Titan; a player would see the drum roll, and no drum lie on after his death', () => {
    // The knight rides to a place beside the drum, on its roll line, and then straight into its side.
    let rolled = -1;
    let pushedFrom: { x: number; y: number } | null = null;
    const pushing = ride('Breaker', 8, {
      each(state, fight) {
        const own = looseDrumOwn(fight);
        if (rolled < 0 && own.drums.some((d) => d.way !== 0)) rolled = state.clock.tick;
        const lying = standing(state, fight.enemyId).find((b) => b.what === 'drum');
        if (lying === undefined || lying.shape.kind !== 'capsule') return null;
        // While he passes a drum that came to lie on him he rides on as he rode, until he is clear of it.
        if (lying.passing?.includes(RIDER_PASSING)) return null;
        const shape = lying.shape;
        // Its long axis runs along its spine; it rolls square to it.
        const half = Math.sqrt(shape.hx * shape.hx + shape.hy * shape.hy);
        const long = { x: shape.hx / half, y: shape.hy / half };
        const roll = { x: -long.y, y: long.x };
        const p = state.rider.pos;
        const along = (p.x - shape.x) * roll.x + (p.y - shape.y) * roll.y;
        const across = (p.x - shape.x) * long.x + (p.y - shape.y) * long.y;
        const body = data.number('rider_body_radius_L');
        // The side of it he is on; beside its middle, on its roll line: straight into its side.
        const side = along >= 0 ? 1 : -1;
        if (Math.abs(across) <= body) {
          pushedFrom = { x: p.x, y: p.y };
          return steerTo(-roll.x * side, -roll.y * side);
        }
        // Else to the place on its roll line a body's width off its side.
        const off = shape.r + body + body + body;
        return steerTo(shape.x + roll.x * side * off - p.x, shape.y + roll.y * side * off - p.y);
      },
      done: () => rolled >= 0,
    });
    console.log(`BARRIER IDS, LA8 Loose Drum, ${pushing.where}: raised ${JSON.stringify(pushing.raised)} in ${pushing.steps} steps; a drum rolled from tick ${rolled}, the knight pushing from ${JSON.stringify(pushedFrom)}`);
    expect(pushing.raised.length).toBeGreaterThan(0);
    for (const id of pushing.raised) expect(id).toBeLessThan(0);
    // A drum rolled: the knight's push took it.
    expect(rolled).toBeGreaterThan(0);
    // And a drum that lies leaves with the Titan.
    const seen = ride('Breaker', 8, { fellAfter: { raised: 1, steps: 1 } });
    console.log(`BARRIER IDS, LA8 Loose Drum, ${seen.where}: raised ${JSON.stringify(seen.raised)}, felled on tick ${seen.fell}, ${seen.leftAtDeath} stood at the end of that step ${JSON.stringify(seen.left)}`);
    expect(seen.raised.length).toBe(1);
    expect(seen.fell).toBeGreaterThan(0);
    expect(seen.leftAtDeath).toBe(0);
  });

  it('LA2 Thorn Stakes: the stakes sink with the Huntmistress; a player would see no stake stand on in the ring after her death', () => {
    const seen = ride('Marksman', 2, { fellAfter: { raised: 1, steps: 1 } });
    console.log(`BARRIER IDS, LA2 Thorn Stakes, ${seen.where}: raised ${JSON.stringify(seen.raised)}, felled on tick ${seen.fell}, ${seen.leftAtDeath} stood at the end of that step ${JSON.stringify(seen.left)}`);
    expect(seen.raised.length).toBe(data.number('huntmistress.stake_count'));
    expect(seen.raised.length).toBeGreaterThan(0);
    for (const id of seen.raised) expect(id).toBeLessThan(0);
    expect(seen.fell).toBeGreaterThan(0);
    expect(seen.leftAtDeath).toBe(0);
  });

  it('LA4 Sun-Mirror Flank: a shot is bent on a mirror, and the mirrors sink with the Sun-Archer; a player would see the reflected shot, and no mirror stand on in the level after his death', () => {
    // A ride of the fight: the sighting on a mirror (the third shot locked on one) is seen in it.
    let sights = 0;
    let was = false;
    const riding = ride('Marksman', 4, {
      each(_state, fight) {
        const now = mirrorOwn(fight).sight !== null;
        if (now && !was) sights += 1;
        was = now;
        return null;
      },
      done: () => sights > 0,
    });
    console.log(`BARRIER IDS, LA4 Sun-Mirror Flank, ${riding.where}: raised ${JSON.stringify(riding.raised)} in ${riding.steps} steps; ${sights} shots bent on a mirror`);
    expect(riding.raised.length).toBe(2);
    for (const id of riding.raised) expect(id).toBeLessThan(0);
    expect(sights).toBeGreaterThan(0);
    // And the mirrors sink with him: felled a while into the fight.
    const seen = ride('Marksman', 4, { fellAfter: { raised: 2, steps: A_WHILE } });
    console.log(`BARRIER IDS, LA4 Sun-Mirror Flank, ${seen.where}: raised ${JSON.stringify(seen.raised)}, felled on tick ${seen.fell}, ${seen.leftAtDeath} stood at the end of that step ${JSON.stringify(seen.left)}`);
    expect(seen.fell).toBeGreaterThan(0);
    expect(seen.leftAtDeath).toBe(0);
  });
});
