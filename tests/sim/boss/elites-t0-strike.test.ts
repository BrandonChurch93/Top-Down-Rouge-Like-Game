/**
 * NO STRIKE OF AN ELITE LANDS ON THE TICK THE BOSS WARNING STARTS (row O3067; a RED, a test alone: no line of
 * src is changed by it).
 *
 * THE PLAN'S LINES. ENEMIES-behaviours.md l.697: "At the exact boss timestamp, boss takes priority (LR4). Pause
 * the wave clock, spawn queue and elite attack clocks; [...] An elite alive when the warning starts withdraws
 * with an edge cue: remove any in-progress marks or effects". ENEMIES-elites.md l.19: "The instant a boss or
 * lord boss_warning_s 3.00 s warning begins [...] every living elite halts, cancels any in-progress attack
 * tell, active ground hazard, rally link or pending summon, and withdraws". ENEMIES-elites.md l.502, of the
 * elite ridden here: "On boss warning (LR4), halts march or halberd cross, clears marks and withdraws". The
 * manager's ruling of Dec 2, 2026, 11:57 PM MT: "The elites withdraw on the warning's first tick" (held by
 * tests/sim/boss/elites-t0.test.ts, which holds that he strikes nothing AFTER that tick, and not the tick).
 *
 * THE GAME AS BUILT. In one step of the loop (src/sim/loop/sim.ts, `tick`) the wave clock comes to the fight's
 * time and the warning falls due (steps 2 and 3); the enemies move, and a mark whose tell ends on that tick
 * goes live (step 6); the knight takes his hits (step 10, `rider.takeHits`); and only then the warning starts
 * and the boss module calls the director's withdrawal, which takes the elite's marks off (step 14,
 * `boss.warning`, src/sim/boss/index.ts `withdrawElites`). So a strike of an elite whose first tick is the
 * warning's first tick hurts a knight who stands in it, and on the same tick the warning shows and the elite
 * is withdrawn. Floor reader 5 read it so (his mail of Dec 11, 2026, 2:56 AM MT) and saw no such step in his
 * one ride.
 *
 * WHAT IS ASKED. With the warning begun on the strike's first tick, the knight who stands in the mark is not
 * hurt by it: the boss has the timestamp. Which step of the loop gives way is the owner's.
 *
 * HOW IT IS SAID HERE. A made state on the real modules, the bed's every-tick rider and the bed's seeds. The
 * levels are read from the data, in the last land: for a boss's warning, the first level on which the land's
 * first named elite stands in the slot that is due last before a fight that is not the level's last; for a
 * lord's warning (l.19: "a boss or lord"), the level a lord fights on, the first slot that brings that elite,
 * and the lord's fight. Three things are written, and nothing else: the wave clock, once, so that the slot
 * falls due on the next step; on the tick before the strike, the knight's place (into the mark, where no body
 * stands near), his health made whole and his two safety clocks let go, so that no older hit turns this one
 * away and the strike does not fell him; and, in the world with the warning, the wave clock once more, so that
 * it comes to the fight's time on the strike's tick by the loop's own schedule (nothing of `due` is written).
 * The world without the warning is ridden first, the same to the tick: there the strike must land, or the made
 * state holds nothing and the file says so with an error and not with a failed expectation.
 * No name and no number of the game is typed.
 */
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { eliteSlotBodies } from '../../../src/sim/director/plan';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { hurts } from '../../../src/sim/rider/words';
import { buildModules, createSim, levelId, newSaveStart } from '../../../src/sim/index';
import type { Hazard, RunStart, SimEvent, Vec } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';

/**
 * The time a test of this file may take: a test's own clock, no number of the game. It rides the real loop of
 * the rules (createSim), so it has the long limit of the lead's rule of Dec 4, 1:22 AM MT, as
 * tests/sim/boss/elites-t0.test.ts has it.
 */
const REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: REAL_LOOP_MS });

/** How finely the view is searched for a place inside the mark: the script's own grid, no number of the game. */
const GRID = 160;

interface Where {
  /** Whose warning it is, for the test's name. */
  whose: 'a boss' | 'a lord';
  start: RunStart;
  /** The slot of the elite and the fight it is due last before. */
  slot: number;
  fight: number;
}

/**
 * In the last land: the first level on which the land's first named elite is due last before a middle fight,
 * and the level a lord fights on with the first slot that brings that elite.
 */
function where(): Where[] {
  const land = levels[levels.length - 1]!;
  const code = land.code;
  if (code === undefined) throw new Error(`the last land of the data, ${land.name}, has no code`);
  const named = eliteSlotBodies(code, land.levels[0]!.level).find((b) => b.named);
  if (named === undefined) throw new Error(`the first level of ${code} names no elite`);
  let boss: Where | undefined;
  let lord: Where | undefined;
  for (const l of land.levels) {
    const id = levelId({ land: land.number, level: l.level });
    const level = data.level(id);
    const bodies = eliteSlotBodies(code, l.level);
    for (let fight = 0; fight < level.fights.length; fight++) {
      if (level.fights[fight]!.row.lord === true) {
        const slot = bodies.findIndex((b) => b.name === named.name);
        if (lord === undefined && slot >= 0) lord = { whose: 'a lord', start: newSaveStart(id, start.loadout, start.view), slot, fight };
        continue;
      }
      if (level.fights[fight]!.last || boss !== undefined) continue;
      const before = level.eliteTimesS.map((s, slot) => ({ s, slot })).filter((e) => e.s < level.fights[fight]!.atS);
      const last = before[before.length - 1];
      if (last !== undefined && bodies[last.slot]?.name === named.name) boss = { whose: 'a boss', start: newSaveStart(id, start.loadout, start.view), slot: last.slot, fight };
    }
  }
  if (boss === undefined) throw new Error(`no level of ${code} has ${named.name} due last before a middle fight`);
  if (lord === undefined) throw new Error(`no level of ${code} that a lord fights on brings ${named.name}`);
  return [boss, lord];
}

interface World {
  level: string;
  /** The tick of the strike: the first tick the mark is live. */
  tick: number;
  attack: string;
  elite: number;
  hpBefore: number;
  hpAfter: number;
  /** The hits the knight took on that tick. */
  hits: SimEvent[];
  /** The warnings and the withdrawals said on that tick. */
  warnings: SimEvent[];
  withdrawn: SimEvent[];
}

/** One ride to the first strike of the elite, the knight set in its mark on the tick before; with the warning due on the strike's tick, or without. */
function world(at: Where, seed: number, warning: boolean): World {
  const sim = createSim(at.start, seed, 'computer', buildModules());
  const rider = new EveryTickRider(seed);
  const state = sim.state;
  const level = sim.data.level(state.meta.start.level);
  const slotAt = sim.ctx.ticks(level.eliteTimesS[at.slot]!);
  const fightAt = sim.ctx.ticks(level.fights[at.fight]!.atS);
  const step = (): SimEvent[] => sim.step(rider.inputs(state)).events;
  // A second of riding, then the slot falls due on the next step.
  const second = sim.ctx.ticks(1);
  for (let i = 0; i < second; i++) step();
  state.clock.wave = slotAt - 1;
  // To the elite, and on to the first mark of his own that hurts, in its tell; the cap is the time to the next
  // mark of the level's clock after his slot (an elite's or a fight's), a test's patience.
  let id = -1;
  let mark: Hazard | undefined;
  const marks = [...level.eliteTimesS, ...level.fights.map((f) => f.atS)].map((s) => sim.ctx.ticks(s)).filter((t) => t > slotAt);
  const patience = Math.min(...marks) - slotAt - 1;
  for (let i = 0; i < patience && mark === undefined && state.run.end === null; i++) {
    for (const e of step()) if (e.type === 'eliteArrived' && id < 0) id = e.id;
    mark = state.hazards.find((h) => h.ownerId === id && h.phase === 'tell' && hurts(h));
  }
  if (mark === undefined) throw new Error(`seed ${seed}: the elite laid no mark that hurts before the next mark of the level's clock (tick ${state.clock.tick}, end ${JSON.stringify(state.run.end)})`);
  while (state.clock.tick < mark.liveAt - 1 && state.run.end === null && state.run.overlay === null) step();
  if (state.clock.tick !== mark.liveAt - 1 || state.run.end !== null || state.run.overlay !== null || !state.hazards.includes(mark) || mark.phase !== 'tell') {
    throw new Error(`seed ${seed}: the ride did not come to the tick before the strike of ${mark.attack} with the mark in its tell and no screen open (tick ${state.clock.tick}, strike ${mark.liveAt})`);
  }
  // The knight's place: inside the mark, as far from every body as the grid has it; no older hit turns this one away.
  const v = state.view;
  let place: Vec | null = null;
  let room = -Infinity;
  for (let a = 0; a <= GRID; a++) {
    for (let b = 0; b <= GRID; b++) {
      const q = { x: v.x - v.w / 2 + (v.w * a) / GRID, y: v.y - v.h / 2 + (v.h * b) / GRID };
      if (!shapeTouchesRider(mark.shape, q, q, 0)) continue;
      let near = Infinity;
      for (const e of state.enemies) if (!e.gone) near = Math.min(near, Math.hypot(e.pos.x - q.x, e.pos.y - q.y) - e.radius);
      if (near > room) {
        room = near;
        place = q;
      }
    }
  }
  if (place === null) throw new Error(`seed ${seed}: no place of the view's grid lies in the mark of ${mark.attack}`);
  state.rider.pos.x = place.x;
  state.rider.pos.y = place.y;
  state.rider.prev.x = place.x;
  state.rider.prev.y = place.y;
  state.rider.hp = state.rider.maxHp;
  state.rider.safetyUntil = state.clock.tick;
  state.rider.contactUntil = state.clock.tick;
  // The warning: the wave clock comes to the fight's time on the strike's tick.
  if (warning) state.clock.wave = fightAt - 1;
  const hpBefore = state.rider.hp;
  const events = sim.step([{ type: 'steer', x: 0, y: 0 }]).events;
  return {
    level: state.meta.start.level,
    tick: state.clock.tick,
    attack: mark.attack,
    elite: id,
    hpBefore,
    hpAfter: state.rider.hp,
    hits: events.filter((e) => e.type === 'riderHit'),
    warnings: events.filter((e) => e.type === 'bossWarning'),
    withdrawn: events.filter((e) => e.type === 'eliteWithdrawn'),
  };
}

describe('an elite\'s strike whose first tick is the first tick of a warning', () => {
  for (const at of where()) for (const seed of BED_SEEDS) {
    it(`${at.whose}'s warning, seed ${seed}: the knight who stands in the mark is hurt by it with no warning, and is not hurt by it on the tick the warning starts and the elite withdraws`, () => {
      // Without the warning: the strike lands. The made state holds.
      const plain = world(at, seed, false);
      const landed = plain.hits.filter((e) => e.type === 'riderHit' && e.from === plain.elite && e.attack === plain.attack);
      if (landed.length === 0 || plain.hpAfter >= plain.hpBefore || plain.warnings.length > 0) {
        throw new Error(`seed ${seed}, ${plain.level}, tick ${plain.tick}: with no warning the strike of ${plain.attack} did not land on the knight set in its mark, so the made state holds nothing: ${JSON.stringify(plain)}`);
      }
      // With the warning: the same ride to the same tick, the same mark, the same place.
      const warned = world(at, seed, true);
      expect({ level: warned.level, tick: warned.tick, attack: warned.attack, elite: warned.elite, hp: warned.hpBefore }).toEqual({ level: plain.level, tick: plain.tick, attack: plain.attack, elite: plain.elite, hp: plain.hpBefore });
      // The warning starts on that tick and the elite is withdrawn on it (the ruling of Dec 2).
      expect(warned.warnings.length).toBeGreaterThan(0);
      expect(warned.withdrawn.filter((e) => e.type === 'eliteWithdrawn' && e.id === warned.elite).length).toBeGreaterThan(0);
      // The boss has the timestamp: the elite's strike does not land. (A hit of another body on that tick is not
      // this file's: the ordinary bodies stay through the warning's first second, and the knight's health is
      // not held here for that reason.)
      expect({ level: warned.level, tick: warned.tick, attack: warned.attack, hits: warned.hits.filter((e) => e.type === 'riderHit' && e.from === warned.elite) }).toEqual({ level: warned.level, tick: warned.tick, attack: warned.attack, hits: [] });
    }, REAL_LOOP_MS);
  }
});
