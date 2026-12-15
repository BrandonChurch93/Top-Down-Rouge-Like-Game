// THE HOUNDS A HOUNDMASTER HAS CALLED, AT A BOSS'S WARNING, ON THE REAL LOOP (row O2307 of work/OWED.md; the
// lead's order of Dec 9, 2026, 10:08 AM MT: "that the hounds a Houndmaster has called are cleared with no
// drops when he withdraws (ENEMIES-elites.md l.69), held on the real loop, tests alone"). The sibling
// houndmaster-withdrawal-ride.test.ts holds what becomes of him; this file holds what becomes of them.
// WHAT THE PLAN SAYS:
//   game-plan/ENEMIES-elites.md l.69, of the Houndmaster: "summoned hounds are cleared by the arena boundary
//     with no drops (LR1, LR33)";
//   game-plan/ENEMIES-bosses.md l.67, of the field clearing: "every ordinary enemy on the screen dies at
//     once"; "Each leaves its experience gems and any coin it carried where it stood" (the rule of every
//     ordinary body, from which l.69 takes his hounds out).
// THE LEAD'S RULING (Dec 9, 2026, 12:24 PM MT, row O2307): a body that pays nothing at its own end leaves
// nothing at a field clearing. The cure is the enemies builder's (e1a0654e, the clearing line of
// src/sim/enemies/index.ts); this file was red before it and stands over it.
// THIS TEST IS NOT ABOUT THE VIEW: the rides start at a view of 1 BY NAME (ZOOM_NONE; the lead's rule of
// Dec 5, 2026, 7:56 PM MT).
// WHICH LEVEL: the first of his land, in the order of the plan's own table of the elite slots
// (ENEMIES-behaviours.md l.676, "Body per clock slot", read from the data's copy of the plan's tables), on
// which a slot is his: the level a player first meets him on.
// WHICH RIDES: the bed's own kiter (EveryTickRider), the bed's own seeds, every module the real one, the
// knight kept alive, no save's first run; nothing moved but the level of the start. Why the kiter: on the
// rides of the bed's stander and of its fighter no called hound is alive when a warning begins (a throwaway
// probe of 28 rides of seven levels, Dec 9, 2026, 10:53 to 11:12 AM MT); the kiter outruns them, and they
// live. Each ride ends halfway between the level's first fight and its second: a bound of the test, no
// figure of the rule.
// HOW A HOUND IS KNOWN: a body that names for its parent (Enemy.parent, "the id of the body that summoned
// it") a body whose own act names one of his two cards (Enemy.act.card), and is no part.
// WHICH HOUNDS ARE ASKED: those alive on the warning's first step (BossFight.stage 'warning'). One of them
// is CLEARED when a record of state.departed names it, inside the warning, with no credit; one the knight
// kills inside the warning is no matter of this file and is counted apart.
// WHAT A LEAVING LEAVES: a gem, a coin or a chest of it is one first seen on the step of its record at the
// very place the record names (state.field.gems, coins, chests; Departure.pos). The watch is shown to see
// one: on each ride a body no body called leaves a gem so on the same step, and the ground holds fewer gems
// and fewer coins than the counts over which a new one joins an old (gem_merge_over,
// gold_pickup_field_cap), so that a thing laid is a thing seen.
// THE DOOR, LISTENED TO: the field's drop (Modules.field.drop, "For the enemies and the boss: what a body
// leaves") is the real one with an ear laid on it: what the ground gained across each call, by the body
// the call names (gems, coins and chests by their count; a gem or a coin that joined an old one by the
// experience or the gold the ground gained). The ear calls the real door and changes nothing of the ride.
// So a gem laid within the knight's reach and taken on the step it is laid, which the watch of the places
// cannot see, is heard. A leaving has left a thing where either watch says so.
// ON THE SCREEN: a cleared hound whose whole circle lay inside the view on the last step it was seen on
// (State.view, Enemy.radius). The clauses ask every cleared hound; the ride is whole only where one of them
// stood on the screen, for off the screen no body leaves a thing.
// One clause a test:
//   the ride is whole: he called, the warning began and the fight after it, a called hound was cleared on
//     the screen, a body no body called left a gem where it stood on that step, and the ground was under
//     both counts;
//   l.69, "summoned hounds are cleared": every called hound alive on the warning's first step has left by
//     the fight's first step, and none is on the field on any step of the fight (State.boss not null; he
//     comes back after a middle boss and calls again, which is no matter of this file);
//   l.69, "with no drops": no cleared hound leaves a gem, by either watch;
//   l.69, "with no drops": no coin;
//   l.69, "with no drops": no chest;
//   and the bed's guards find no fault.
// NOT HELD HERE: "by the arena boundary" (the hounds leave with the field, a second into the warning, not
// at the ring's lock: which of the two the plan means is not asked); a hound the knight kills, at the
// warning or before it; the hounds of a Houndmaster who died before the warning apart from those of one who
// lives; the step of the clearing itself (the boss's own tests); the Echo of his call.
// No number of the game is typed: the level is read from the plan's tables and the data's levels, the two
// counts are the settings', the seeds are the bed's, every other count is of what the ride met.
import { describe, expect, it } from 'vitest';
import { planTable, rosters } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, buildModules, levelId, ticksOf } from '../../../src/sim/index';
import type { InputBody, LevelId, Modules, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, bedRun, data, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** His two cards, by their headings in the plan and the data. */
const KENNEL = 'Kennel Call, Houndmaster';
const LASH = 'Chain-Collar Lash, Houndmaster';
/** The body the headings name, after their comma. */
const MASTER = KENNEL.slice(KENNEL.indexOf(',') + TWO);
/** The counts over which a new gem and a new coin join an old one (the settings). */
const GEMS_OVER = data.number('gem_merge_over');
const COINS_OVER = data.number('gold_pickup_field_cap');

/** The levels a label of the plan's table holds ("2", "6 to 9"). */
function levelsOf(label: string): number[] {
  const m = /^(\d+)(?: to (\d+))?$/.exec(label.trim());
  if (!m) return [];
  const from = Number(m[ONCE]);
  const to = m[TWO] === undefined ? from : Number(m[TWO]);
  const out: number[] = [];
  for (let level = from; level <= to; level += ONCE) out.push(level);
  return out;
}

/**
 * The first level of his land, in the order of the plan's table of the slots, on which a slot is his and
 * the data's level holds a time for it: the letters of the slots by level and the bodies of the letters by
 * land (the plan's two tables). Null where there is none.
 */
function firstLevel(): LevelId | null {
  const tables = planTable('ENEMIES-behaviours').tables;
  const letters = tables.find((t) => t.header[NONE] === 'Level' && t.header.some((h) => h.startsWith('Slot ')));
  const bodies = tables.find((t) => t.header[NONE] === 'Land' && t.rows.some((r) => r.includes(MASTER)));
  const row = bodies?.rows.find((r) => r.includes(MASTER));
  const land = rosters.find((l) => l.code === row?.[NONE]);
  if (!letters || !bodies || !row || !land) throw new Error(`the plan's tables of the elite slots hold no ${MASTER}`);
  const letter = bodies.header[row.indexOf(MASTER)]!.split(',')[NONE]!.trim();
  for (const slots of letters.rows) {
    const slot = slots.indexOf(letter) - ONCE;
    if (slot < NONE) continue;
    for (const level of levelsOf(slots[NONE]!)) {
      const id = levelId({ land: land.number, level });
      if (data.level(id).eliteTimesS[slot] !== undefined) return id;
    }
  }
  return null;
}

const AT = firstLevel();
if (AT === null) throw new Error(`on no level of the plan is a slot ${MASTER}'s`);
const LEVEL = data.level(AT);
const FIRST = LEVEL.fights[NONE];
const SECOND = LEVEL.fights[ONCE];
if (FIRST === undefined || SECOND === undefined) throw new Error(`the level ${AT} holds no two fights`);
/** The bound of a ride, in steps: halfway between the first fight's time and the second's. */
const CAP = ticksOf((FIRST.atS + SECOND.atS) / TWO);

/** A called hound as it was last seen: its body's name, its place, and whether its whole circle lay inside the view. */
interface Hound { body: string; inView: boolean }
/** A called hound's leaving inside the warning: its step, its credit, whether it stood on the screen, and what it left, by either watch. */
interface Left { id: number; body: string; tick: number; credit: boolean; inView: boolean; gems: number; coins: number; chests: number }

/** What the ground gained across one call of the field's drop: gems, coins and chests. */
interface Heard { gems: number; coins: number; chests: number }

/** The ground as it lies: its counts, and the experience and the gold on it. */
function ground(state: State): { gems: number; xp: number; coins: number; gold: number; chests: number } {
  let xp = NONE;
  let gold = NONE;
  for (const g of state.field.gems) xp += g.xp;
  for (const c of state.field.coins) gold += c.gold;
  return { gems: state.field.gems.length, xp, coins: state.field.coins.length, gold, chests: state.field.chests.length };
}

/** The real modules with an ear on the field's drop: the real door is called, and what the ground gained across the call is kept by the body's id. */
function listening(): { modules: Modules; heard: Map<number, Heard> } {
  const real = buildModules();
  const heard = new Map<number, Heard>();
  const modules: Modules = {
    ...real,
    field: {
      ...real.field,
      drop(state, ctx, from, credit) {
        const before = ground(state);
        real.field.drop(state, ctx, from, credit);
        const after = ground(state);
        heard.set(from.id, {
          // A gem or a coin that joined an old one is no new thing of the list: it is heard by what it added.
          gems: Math.max(after.gems - before.gems, after.xp > before.xp ? ONCE : NONE),
          coins: Math.max(after.coins - before.coins, after.gold > before.gold ? ONCE : NONE),
          chests: after.chests - before.chests,
        });
      },
    },
  };
  return { modules, heard };
}

/** The bed's kiter and the watch of his hounds round the warning. */
class Watcher implements BedRider {
  private lastTick: number = NO_TICK;
  private readonly gemIds = new Set<number>();
  private readonly coinIds = new Set<number>();
  private readonly chestIds = new Set<number>();
  /** The bodies whose own act named one of his cards. */
  readonly masters = new Set<number>();
  /** The called hounds on the field, as last seen. */
  private readonly hounds = new Map<number, Hound>();
  /** The warning's first step, the step the fight began on and the step it was over on. */
  warned: number = NO_TICK; fought: number = NO_TICK; over: number = NO_TICK;
  /** The called hounds alive on the warning's first step. */
  readonly met: number[] = [];
  /** Their leavings inside the warning. */
  readonly left: Left[] = [];
  /** The bodies no body called that left, without a kill, a gem where they stood on a step a hound was cleared on. */
  otherGems = NONE;
  /** And those of them the ear heard lay a gem. */
  otherHeard = NONE;
  /** The most gems and the most coins the ground held on a step of the warning. */
  mostGems = NONE; mostCoins = NONE;
  /** The steps of the fight on which a called hound is on the field: the first in words, and their count. */
  firstOnField: string | null = null; stepsOnField = NONE;

  constructor(private readonly rider: BedRider, private readonly heard: ReadonlyMap<number, Heard>) {}

  inputs(state: State): InputBody[] {
    const tick = state.clock.tick;
    if (tick !== this.lastTick) {
      this.lastTick = tick;
      for (const e of state.enemies) if (e.act !== undefined && (e.act.card === KENNEL || e.act.card === LASH)) this.masters.add(e.id);
      const gems = state.field.gems.filter((g) => !this.gemIds.has(g.id));
      const coins = state.field.coins.filter((g) => !this.coinIds.has(g.id));
      const chests = state.field.chests.filter((g) => !this.chestIds.has(g.id));
      for (const g of gems) this.gemIds.add(g.id);
      for (const g of coins) this.coinIds.add(g.id);
      for (const g of chests) this.chestIds.add(g.id);
      const at = (list: readonly { pos: { x: number; y: number } }[], pos: { x: number; y: number }): number => list.filter((g) => g.pos.x === pos.x && g.pos.y === pos.y).length;
      const alive = state.enemies.filter((e) => !e.gone && e.form !== 'part' && e.parent !== undefined && this.masters.has(e.parent));
      const stage = state.boss === null ? null : state.boss.stage;
      if (this.warned === NO_TICK && stage === 'warning') {
        this.warned = tick;
        for (const e of alive) this.met.push(e.id);
      }
      if (this.warned !== NO_TICK && this.fought === NO_TICK && stage !== 'warning') this.fought = tick;
      if (this.warned !== NO_TICK && this.fought === NO_TICK) {
        // Inside the warning: the leavings of this step, the hounds' and the others'.
        this.mostGems = Math.max(this.mostGems, state.field.gems.length);
        this.mostCoins = Math.max(this.mostCoins, state.field.coins.length);
        const now = state.departed.filter((d) => d.tick === tick);
        let cleared = NONE;
        for (const d of now) {
          const hound = this.hounds.get(d.enemyId);
          if (hound === undefined) continue;
          const ear = this.heard.get(d.enemyId);
          this.left.push({ id: d.enemyId, body: hound.body, tick, credit: d.credit, inView: hound.inView, gems: Math.max(at(gems, d.pos), ear?.gems ?? NONE), coins: Math.max(at(coins, d.pos), ear?.coins ?? NONE), chests: Math.max(at(chests, d.pos), ear?.chests ?? NONE) });
          if (!d.credit) cleared += ONCE;
        }
        if (cleared > NONE) {
          for (const d of now) {
            if (d.credit || this.hounds.has(d.enemyId)) continue;
            if (at(gems, d.pos) > NONE) this.otherGems += ONCE;
            if ((this.heard.get(d.enemyId)?.gems ?? NONE) > NONE) this.otherHeard += ONCE;
          }
        }
      }
      if (this.fought !== NO_TICK && this.over === NO_TICK && state.boss === null) this.over = tick;
      if (this.fought !== NO_TICK && this.over === NO_TICK && alive.length > NONE) {
        this.stepsOnField += ONCE;
        this.firstOnField ??= `on the step ${tick}, ${tick - this.fought} steps after the fight began, ${alive.length} called hounds are on the field; the first: the body ${alive[NONE]!.id} (${alive[NONE]!.body})`;
      }
      // The hounds as this step leaves them, for the next.
      this.hounds.clear();
      const v = state.view;
      for (const e of alive) {
        const inView = Math.abs(e.pos.x - v.x) + e.radius <= v.w / TWO && Math.abs(e.pos.y - v.y) + e.radius <= v.h / TWO;
        this.hounds.set(e.id, { body: e.body, inView });
      }
    }
    return this.rider.inputs(state);
  }

  /** The hounds that left inside the warning with no kill. */
  cleared(): Left[] {
    return this.left.filter((l) => !l.credit);
  }
}

/** The bed's start on that level at a view of 1 by name, the knight kept alive, no save's first run. */
const START: RunStart = { ...start, level: AT, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/** The rides: one of each seed of the bed. */
const RIDES = BED_SEEDS.map((seed) => {
  const ear = listening();
  const watcher = new Watcher(new EveryTickRider(seed), ear.heard);
  const run = bedRun(`the called hounds of ${AT} at the warning, seed ${seed}`, seed, watcher, { start: START, capSteps: CAP, modules: ear.modules });
  return { seed, watcher, run };
});

/** What the cleared hounds left of one kind, in words; empty where they left none. */
function said(watcher: Watcher, kind: 'gems' | 'coins' | 'chests'): string {
  const cleared = watcher.cleared();
  const with_ = cleared.filter((l) => l[kind] > NONE);
  if (with_.length === NONE) return '';
  const first = with_[NONE]!;
  return `${with_.length} of the ${cleared.length} called hounds cleared at the warning left ${kind}; the first: the body ${first.id} (${first.body}) on the step ${first.tick}, ${first.tick - watcher.warned} steps into the warning, ${first.inView ? 'on' : 'not wholly on'} the screen`;
}

describe.each(RIDES)(`the called hounds of ${AT} at the first warning, the bed's kiter, seed $seed`, ({ watcher, run }) => {
  it('the ride is whole: he called, the warning and the fight began; where a called hound was cleared, the watch sees a gem laid on that step', () => {
    // (Whether a called hound stands as the warning comes is the ride's luck: it is counted here and asked
    // of the rides together, below. Turned Dec 11, 2026: over the enemies' builder's b00cf515 one ride met none.)
    console.log(`  the called hounds that stood as the warning came: ${watcher.met.length}; cleared on the screen: ${watcher.cleared().filter((l) => l.inView).length}`);
    expect(run.steps).toBeGreaterThan(NONE);
    expect(watcher.masters.size).toBeGreaterThan(NONE);
    expect(watcher.warned).not.toBe(NO_TICK);
    expect(watcher.fought).not.toBe(NO_TICK);
    // The watch's control is counted on the steps a called hound is cleared on: with none cleared it is nought.
    if (watcher.cleared().length > NONE) {
      expect(watcher.otherGems).toBeGreaterThan(NONE);
      expect(watcher.otherHeard).toBeGreaterThan(NONE);
    }
    expect(watcher.mostGems).toBeLessThan(GEMS_OVER);
    expect(watcher.mostCoins).toBeLessThan(COINS_OVER);
  });

  it('l.69, "summoned hounds are cleared": every called hound alive as the warning begins has left by the fight, and none is on the field while it lasts', () => {
    const gone = new Set(watcher.left.map((l) => l.id));
    const stayed = watcher.met.filter((id) => !gone.has(id));
    expect(stayed).toEqual([]);
    expect(watcher.firstOnField ?? '').toBe('');
    expect(watcher.stepsOnField).toBe(NONE);
  });

  it('l.69, "with no drops": no cleared hound leaves a gem, by either watch', () => {
    expect(said(watcher, 'gems')).toBe('');
  });

  it('l.69, "with no drops": no cleared hound leaves a coin, by either watch', () => {
    expect(said(watcher, 'coins')).toBe('');
  });

  it('l.69, "with no drops": no cleared hound leaves a chest, by either watch', () => {
    expect(said(watcher, 'chests')).toBe('');
  });

  it('the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
    expect(run.faultCount).toBe(NONE);
  });
});

describe('the rides together', () => {
  it('met a called hound that stood as the warning came and a called hound cleared on the screen', () => {
    expect(RIDES.reduce((n, r) => n + r.watcher.met.length, NONE)).toBeGreaterThan(NONE);
    expect(RIDES.reduce((n, r) => n + r.watcher.cleared().filter((l) => l.inView).length, NONE)).toBeGreaterThan(NONE);
    expect(RIDES.reduce((n, r) => n + r.watcher.otherGems, NONE)).toBeGreaterThan(NONE);
    expect(RIDES.reduce((n, r) => n + r.watcher.otherHeard, NONE)).toBeGreaterThan(NONE);
  });
});
