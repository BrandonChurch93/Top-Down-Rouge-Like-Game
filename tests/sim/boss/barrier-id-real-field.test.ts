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
//   - LA2 Thorn Stakes: the stakes are cleared with the Huntmistress (l.161);
//   - LA4 Sun-Mirror Flank: a shot is bent on a mirror's gold face (LA4-scorched-wastes.md l.70), and the
//     mirrors are cleared with the Sun-Archer.
// The knight is kept alive (his health is written full on every step) and the boss is felled through the
// boss module's own door of a hit (BossModule.damage), by a hit no weapon dealt: the fight's length is not
// what is proven here. No number of the game is typed: the fights are found in the data by role and land.
//
// WHAT WAS NAMED NOT DONE AT THAT CURE (the keeper's row O1986; written Dec 9, 2026), in the same loop and
// on the same field:
//   - a Rise again of the Huntmistress with her stakes standing: they are cleared on the rise (ENEMIES-bosses.md
//     l.196; marksman-la2.ts, `ended`), and of the Colossus with the disk: the disk is left to its time
//     (breaker-la3.ts, `rose`, its PICK on LR34). The knight's fall is the test's own: his health is written
//     to nothing once, with the Revive bought, and the bed's rider answers the prompt with a rise: the
//     rider's own routine of the rise calls the boss's rest (rider/index.ts, `rise`);
//   - the drum's break on the Titan and its stagger (LA8-dawnreach-terrace.md l.57, l.58): the knight rides
//     round so that the drum lies between him and the Titan on its roll line, and pushes it into the Titan;
//   - the stronger forms: the five signatures, each in the fight of its stronger form.
import { describe, expect, it, vi } from 'vitest';
import { sinkholeOwn } from '../../../src/sim/boss/breaker-la3';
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
  /**
   * The knight falls once, so many barriers of the boss's raised and so many steps after the last of them:
   * his health is written to nothing, the Revive bought at the start, and the bed's rider rises.
   */
  fallAfter?: { raised: number; steps: number };
  /** Called at the end of the step he rose in. */
  risen?: (state: State, fight: BossFight) => void;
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
  /** The tick the knight fell by the plan, and the barriers of the boss's that stood at the end of the step before; -1 with no fall. */
  fall: number;
  beforeFall: Barrier[];
  /** The tick he rose, and the barriers of the boss's that stood at the end of that step; -1 while he has not. */
  rose: number;
  atRise: Barrier[];
};

function ride(role: 'Breaker' | 'Marksman', land: number, plan: Plan, strong = false): Seen {
  const where = fightOf(role, strong, land);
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
  // The Revive is bought where the plan has the knight fall, so that the prompt is shown and he may rise.
  const purchases = plan.fallAfter ? { ...start.purchases, revive: true } : start.purchases;
  const sim = createSim({ ...start, level: where.level, firstRun: false, purchases }, SEED, 'computer', modules);
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  const rider = new EveryTickRider(SEED);
  // The guard of the ride: half as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS) / 2;
  const seen: Seen = { where: where.level, steps: 0, raised: [], most: 0, fell: -1, leftAtDeath: 0, left: [], fall: -1, beforeFall: [], rose: -1, atRise: [] };
  let boss = -1;
  let lastRaise = -1;
  let steer: InputBody[] | null = null;
  let falls = false;
  for (let steps = 0; state.run.end === null && seen.steps < cap && steps < 4 * cap; steps++) {
    // His health is written full on every step but from his fall to his rise: the fall is the one step it
    // is written to nothing in, and the rise is the rider's own.
    if (falls && seen.fall < 0) {
      seen.fall = state.clock.tick;
      seen.beforeFall = boss < 0 ? [] : standing(state, boss).map((b) => ({ ...b }));
      state.rider.hp = [].length;
    } else if (seen.fall < 0 || seen.rose >= 0) state.rider.hp = state.rider.maxHp;
    const tick = state.clock.tick;
    // The bed's kiter rides and answers every screen; where the plan steers, its steering stands for his.
    const his = rider.inputs(state);
    const events = sim.step(steer === null ? his : [...his.filter((i) => i.type !== 'steer'), ...steer]).events;
    // The rise is told in the step the prompt is answered in, which may be no step of the clock.
    if (seen.rose < 0 && events.some((e) => e.type === 'revived')) {
      seen.rose = state.clock.tick;
      seen.atRise = boss < 0 ? [] : standing(state, boss).map((b) => ({ ...b }));
      if (state.boss !== null) plan.risen?.(state, state.boss);
    }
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
    if (plan.fallAfter && seen.raised.length >= plan.fallAfter.raised && seen.steps >= lastRaise + plan.fallAfter.steps) falls = true;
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

  it('LA2 Thorn Stakes: the stakes are cleared with the Huntmistress; a player would see no stake stand on in the ring after her death', () => {
    const seen = ride('Marksman', 2, { fellAfter: { raised: 1, steps: 1 } });
    console.log(`BARRIER IDS, LA2 Thorn Stakes, ${seen.where}: raised ${JSON.stringify(seen.raised)}, felled on tick ${seen.fell}, ${seen.leftAtDeath} stood at the end of that step ${JSON.stringify(seen.left)}`);
    expect(seen.raised.length).toBe(data.number('huntmistress.stake_count'));
    expect(seen.raised.length).toBeGreaterThan(0);
    for (const id of seen.raised) expect(id).toBeLessThan(0);
    expect(seen.fell).toBeGreaterThan(0);
    expect(seen.leftAtDeath).toBe(0);
  });

  it('LA4 Sun-Mirror Flank: a shot is bent on a mirror, and the mirrors are cleared with the Sun-Archer; a player would see the reflected shot, and no mirror stand on in the level after his death', () => {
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
    // And the mirrors are cleared with him: felled a while into the fight.
    const seen = ride('Marksman', 4, { fellAfter: { raised: 2, steps: A_WHILE } });
    console.log(`BARRIER IDS, LA4 Sun-Mirror Flank, ${seen.where}: raised ${JSON.stringify(seen.raised)}, felled on tick ${seen.fell}, ${seen.leftAtDeath} stood at the end of that step ${JSON.stringify(seen.left)}`);
    expect(seen.fell).toBeGreaterThan(0);
    expect(seen.leftAtDeath).toBe(0);
  });
});

/** The pose of the fight while the Titan is knocked off balance (index.ts, stuns): a word of the code, no number. */
const STAGGER = 'drumStagger';

/** The drum that lies, of the Titan's barriers: its capsule, where one lies. */
function lyingDrum(state: State, fight: BossFight): Barrier | undefined {
  return standing(state, fight.enemyId).find((b) => b.what === 'drum' && b.shape.kind === 'capsule');
}

describe('a Rise again on the real field (O1986): what a signature raised it does with at the knight\'s rise what its file says, by the real field\'s ids', () => {
  it('LA2 Thorn Stakes: the stakes stand when the knight falls and are cleared on his rise; a player who rises would see no stake stand on in the ring, and the Huntmistress live', () => {
    const seen = ride('Marksman', 2, { fallAfter: { raised: data.number('huntmistress.stake_count'), steps: 1 }, done: (s) => s.rose >= 0 });
    console.log(`RISE AGAIN, LA2 Thorn Stakes, ${seen.where}: raised ${JSON.stringify(seen.raised)}; he fell on tick ${seen.fall} with ${seen.beforeFall.length} standing, rose on tick ${seen.rose} with ${seen.atRise.length} standing`);
    expect(seen.raised.length).toBe(data.number('huntmistress.stake_count'));
    for (const id of seen.raised) expect(id).toBeLessThan(0);
    // They stood as he fell: the fall cut their time short, not their own end.
    expect(seen.fall).toBeGreaterThan(0);
    expect(seen.beforeFall.map((b) => b.id).sort()).toEqual([...seen.raised].sort());
    for (const b of seen.beforeFall) expect(b.until).toBeGreaterThan(seen.fall);
    // He rose, she lives, and none of them stands at the end of that step.
    expect(seen.rose).toBeGreaterThanOrEqual(seen.fall);
    expect(seen.fell).toBe(-1);
    expect(seen.atRise).toEqual([]);
  });

  it('LA3 Bellside Sinkhole: the disk stands through the knight\'s rise, its lip unmarked, and leaves at its own time; a player who rises would see the disk lie on for what is left of colossus.sinkhole.life_s, and no longer', () => {
    let lip: { shown: boolean; reached: boolean } | null = null;
    let goneAt = -1;
    let disk = 0;
    const seen = ride('Breaker', 3, {
      fallAfter: { raised: 1, steps: 1 },
      risen(_state, fight) {
        const own = sinkholeOwn(fight);
        lip = { shown: own.shown, reached: own.reached };
      },
      each(state, fight) {
        if (disk < 0 && goneAt < 0 && !standing(state, fight.enemyId).some((b) => b.id === disk)) goneAt = state.clock.tick;
        return null;
      },
      done(s) {
        if (s.raised.length > 0) disk = s.raised[0]!;
        return s.rose >= 0 && goneAt >= 0;
      },
    });
    const before = seen.beforeFall[0];
    console.log(`RISE AGAIN, LA3 Bellside Sinkhole, ${seen.where}: raised ${JSON.stringify(seen.raised)}; he fell on tick ${seen.fall}, rose on tick ${seen.rose} with ${JSON.stringify(seen.atRise.map((b) => b.id))} standing, the lip ${JSON.stringify(lip)}; the disk's time ends on tick ${before?.until}, and it was first seen gone at the end of tick ${goneAt}`);
    expect(seen.raised[0]!).toBeLessThan(0);
    expect(seen.beforeFall.map((b) => b.id)).toEqual([seen.raised[0]]);
    // Its time is the card's, from its raise: the fall is inside it.
    expect(before!.until - before!.from!).toBe(ticksOf(data.number('colossus.sinkhole.life_s')));
    expect(before!.until).toBeGreaterThan(seen.fall);
    // At his rise the disk stands as it stood, its time not moved, and the lip is not marked.
    expect(seen.rose).toBeGreaterThanOrEqual(seen.fall);
    expect(seen.atRise.map((b) => ({ id: b.id, until: b.until }))).toEqual([{ id: before!.id, until: before!.until }]);
    expect(lip).toEqual({ shown: false, reached: false });
    // It leaves in the first tick at or past its time (the field's step 15), the Colossus alive.
    expect(seen.fell).toBe(-1);
    expect(goneAt).toBe(before!.until);
  });
});

describe('the drum that breaks on the Titan, on the real field (O1986; LA8-dawnreach-terrace.md l.57, l.58)', () => {
  it('LA8 Loose Drum: the knight rides round so that the drum lies between him and the Titan on its roll line and pushes it into the Titan: it breaks on him and he stands open for titan.drum_stagger_open_s; a player would see the drum burst on the statue and the statue stand open', () => {
    let pushed = -1;
    let broke = -1;
    let shut = false;
    const open: number[] = [];
    const want = ticksOf(data.number('titan.drum_stagger_open_s'));
    const body = data.number('rider_body_radius_L');
    const seen = ride('Breaker', 8, {
      each(state, fight) {
        const own = looseDrumOwn(fight);
        const tick = state.clock.tick;
        if (broke < 0 && own.brokeOn === 'titan') broke = own.brokeAt;
        if (broke >= 0) {
          // Staggered: open, in the stagger's own pose (what the scene reads of the fight). An opening of the
          // kit's own, as a Smash's recovery is, is not counted: its pose is another.
          if (fight.open && fight.pose === STAGGER) open.push(tick);
          else if (open.length > 0) shut = true;
          return null;
        }
        if (pushed < 0 && own.drums.some((d) => d.way !== 0)) pushed = tick;
        const titan = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
        const lying = lyingDrum(state, fight);
        const p = state.rider.pos;
        // With no drum on the floor he keeps to the ring's middle, so that the next Smash's Landing ring,
        // and the drum at its far edge, lie well inside the ring of light: the bed's kiter rides the wall,
        // and a drum laid there has no far side to push it from.
        const ring = fight.ring;
        const home = (): InputBody[] => (ring === null || Math.sqrt((ring.x - p.x) * (ring.x - p.x) + (ring.y - p.y) * (ring.y - p.y)) <= body ? [] : steerTo(ring.x - p.x, ring.y - p.y));
        if (titan === undefined || lying === undefined || lying.shape.kind !== 'capsule') return home();
        if (lying.passing?.includes(RIDER_PASSING)) return null;
        const shape = lying.shape;
        const half = Math.sqrt(shape.hx * shape.hx + shape.hy * shape.hy);
        const long = { x: shape.hx / half, y: shape.hy / half };
        const roll = { x: -long.y, y: long.x };
        const along = (p.x - shape.x) * roll.x + (p.y - shape.y) * roll.y;
        const across = (p.x - shape.x) * long.x + (p.y - shape.y) * long.y;
        const his = { along: (titan.pos.x - shape.x) * roll.x + (titan.pos.y - shape.y) * roll.y, across: (titan.pos.x - shape.x) * long.x + (titan.pos.y - shape.y) * long.y };
        // The side of the drum away from the Titan: "so the drum lies between you and the Titan" (l.58).
        const side = his.along >= 0 ? -1 : 1;
        // A body's width off the drum's side, on its roll line.
        const off = shape.r + body + body + body;
        const mine = along * side;
        if (mine >= shape.r + body && Math.abs(across) <= body) {
          // In place. He pushes when the Titan stands on the drum's way: its middle within its own body of
          // the roll line; until then he stands.
          return Math.abs(his.across) <= titan.radius ? steerTo(-roll.x * side, -roll.y * side) : [];
        }
        // Round its end, never into its side from the Titan's: out past the end first, then along, then in.
        const clear = half + shape.r + body + body;
        if (mine < shape.r + body && Math.abs(across) < clear) {
          const out = across >= 0 ? 1 : -1;
          return steerTo(long.x * out, long.y * out);
        }
        if (mine < off) return steerTo(roll.x * side, roll.y * side);
        return steerTo(shape.x + roll.x * side * off - p.x, shape.y + roll.y * side * off - p.y);
      },
      // The ride ends once he has stood staggered as long as the card says, or is staggered no more.
      done: () => open.length >= want || shut,
    });
    console.log(`THE DRUM ON THE TITAN, LA8 Loose Drum, ${seen.where}: raised ${JSON.stringify(seen.raised)} in ${seen.steps} steps; pushed on tick ${pushed}, broke on the Titan on tick ${broke}; he stood staggered and open on ${open.length} ticks from ${open[0]} to ${open[open.length - 1]} (the card's ${want})`);
    expect(seen.raised.length).toBeGreaterThan(0);
    for (const id of seen.raised) expect(id).toBeLessThan(0);
    expect(pushed).toBeGreaterThan(0);
    // It broke on the Titan, after the push.
    expect(broke).toBeGreaterThanOrEqual(pushed);
    // The stagger: open in its pose for the card's time, tick on tick, from the tick it begins (the tick
    // it broke, or the tick after a strike's last: BUILD-31, item 6 c).
    expect(open.length).toBe(want);
    expect(open[0]!).toBeGreaterThanOrEqual(broke);
    for (let i = 1; i < want; i++) expect(open[i]! - open[i - 1]!).toBe(1);
    expect(seen.fell).toBe(-1);
  });
});

/** How many stones the stronger Boggart's ride waits for: a count of the test's own, no number of the game. */
const STONES_STRONG = 2;

describe('the stronger forms on the real field (O1986): each of the five signatures in the fight of its stronger form, by the real field\'s ids', () => {
  it('LA3 Bellside Sinkhole, stronger form: the disk leaves the field with the Colossus', () => {
    const seen = ride('Breaker', 3, { fellAfter: { raised: 1, steps: 1 } }, true);
    console.log(`STRONGER FORM, LA3 Bellside Sinkhole, ${seen.where}: raised ${JSON.stringify(seen.raised)}, felled on tick ${seen.fell}, ${seen.leftAtDeath} stood at the end of that step ${JSON.stringify(seen.left)}`);
    expect(seen.raised.length).toBe(1);
    expect(seen.raised[0]!).toBeLessThan(0);
    expect(seen.fell).toBeGreaterThan(0);
    expect(seen.leftAtDeath).toBe(0);
  });

  it('LA7 Standing Stone, stronger form: the Boggart hauls its stone out before it plants the next, and none stands after its death', () => {
    // Two stones, where the plain form's test waits for three: against the bed's kiter the stronger Boggart
    // planted two inside the ride's guard and no third (MEASURED Dec 9, 2026: ticks 7091 and 11483 of the
    // guard's 18000; the kiter keeps off and the Smash comes seldom). Two hold what is asked: the first was
    // hauled out before the second was driven in.
    const seen = ride('Breaker', 7, { fellAfter: { raised: STONES_STRONG, steps: 1 } }, true);
    console.log(`STRONGER FORM, LA7 Standing Stone, ${seen.where}: raised ${JSON.stringify(seen.raised)}, the most at once ${seen.most}, felled on tick ${seen.fell}, ${seen.leftAtDeath} stood at the end of that step ${JSON.stringify(seen.left)}`);
    expect(seen.raised.length).toBe(STONES_STRONG);
    for (const id of seen.raised) expect(id).toBeLessThan(0);
    expect(seen.most).toBe(1);
    expect(seen.fell).toBeGreaterThan(0);
    expect(seen.leftAtDeath).toBe(0);
  });

  it('LA8 Loose Drum, stronger form: a drum that lies leaves the field with the Titan', () => {
    const seen = ride('Breaker', 8, { fellAfter: { raised: 1, steps: 1 } }, true);
    console.log(`STRONGER FORM, LA8 Loose Drum, ${seen.where}: raised ${JSON.stringify(seen.raised)}, felled on tick ${seen.fell}, ${seen.leftAtDeath} stood at the end of that step ${JSON.stringify(seen.left)}`);
    expect(seen.raised.length).toBe(1);
    expect(seen.raised[0]!).toBeLessThan(0);
    expect(seen.fell).toBeGreaterThan(0);
    expect(seen.leftAtDeath).toBe(0);
  });

  it('LA2 Thorn Stakes, stronger form: the stakes are cleared with the Huntmistress', () => {
    const seen = ride('Marksman', 2, { fellAfter: { raised: 1, steps: 1 } }, true);
    console.log(`STRONGER FORM, LA2 Thorn Stakes, ${seen.where}: raised ${JSON.stringify(seen.raised)}, felled on tick ${seen.fell}, ${seen.leftAtDeath} stood at the end of that step ${JSON.stringify(seen.left)}`);
    expect(seen.raised.length).toBe(data.number('huntmistress.stake_count'));
    expect(seen.raised.length).toBeGreaterThan(0);
    for (const id of seen.raised) expect(id).toBeLessThan(0);
    expect(seen.fell).toBeGreaterThan(0);
    expect(seen.leftAtDeath).toBe(0);
  });

  it('LA4 Sun-Mirror Flank, stronger form: the mirrors are cleared with the Sun-Archer', () => {
    const seen = ride('Marksman', 4, { fellAfter: { raised: 2, steps: A_WHILE } }, true);
    console.log(`STRONGER FORM, LA4 Sun-Mirror Flank, ${seen.where}: raised ${JSON.stringify(seen.raised)}, felled on tick ${seen.fell}, ${seen.leftAtDeath} stood at the end of that step ${JSON.stringify(seen.left)}`);
    expect(seen.raised.length).toBe(2);
    for (const id of seen.raised) expect(id).toBeLessThan(0);
    expect(seen.fell).toBeGreaterThan(0);
    expect(seen.leftAtDeath).toBe(0);
  });
});
