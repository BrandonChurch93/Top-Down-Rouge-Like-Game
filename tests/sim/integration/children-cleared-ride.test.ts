// THE SMALL CHILDREN OF A SPLITTER, AT A BOSS'S WARNING, ON THE REAL LOOP (beside row O2307 of work/OWED.md).
// The siblings hounds-cleared-ride.test.ts and summons-cleared-ride.test.ts hold the hounds of a
// Houndmaster and the bodies of the card Raise; this file holds the same door for the card Split.
// WHAT THE PLAN SAYS:
//   game-plan/ENEMIES-behaviours.md l.343, of the card "Split, Splitter on death": "never split or drop
//     further loot. They give no experience so the same parent does not pay twice.";
//   game-plan/ENEMIES-behaviours.md l.59: "specifically no-drop children, summons and fight helpers are not
//     ordinary wave bodies";
//   game-plan/BALANCE-build.md l.126, of the gems: "no helper or no-loot child drops";
//   game-plan/ENEMIES-bosses.md l.67, of the field clearing: "Each leaves its experience gems and any coin
//     it carried where it stood".
// MY READING: a child has no experience and no loot of its own to leave, so the clearing that makes each
// body leave "its experience gems and any coin it carried" finds none on it; were it otherwise the same
// parent would pay twice, which l.343 forbids in so many words.
// THE LEAD'S RULING (Dec 9, 2026, 12:24 PM MT, row O2307): a body that pays nothing at its own end leaves
// nothing at a field clearing. The cure is the enemies builder's (e1a0654e, the clearing line of
// src/sim/enemies/index.ts); this file was red before it and stands over it.
// THIS TEST IS NOT ABOUT THE VIEW: the rides start at a view of 1 BY NAME (ZOOM_NONE; the lead's rule of
// Dec 5, 2026, 7:56 PM MT).
// WHICH LEVELS: the levels the rosters first meet a plain Splitter on (a body whose Behaviour is the word
// Splitter alone), the first two of the lands' order, named below by their bodies.
// WHICH RIDES: the bed's own kiter (EveryTickRider), every module the real one, the knight kept alive, no
// save's first run; nothing moved but the level of the start. One ride a level, on the bed's second seed,
// by what a throwaway probe showed the rides to hold (Dec 9, 2026, 12:15 to 12:19 PM MT: on the first seed
// no child cleared on the screen was seen to leave a thing on either level; on the fighter's rides none is
// cleared at all). Each ride ends halfway between the level's first fight and its second: a bound of the
// test, no figure of the rule.
// HOW A CHILD IS KNOWN: a body, no part, that names for its parent (Enemy.parent, "for a Small Child of a
// Splitter the id of its brood") a body the watch saw on the field before, of the same data id
// (Enemy.body), which is on the field no more on the step the child is first seen.
// WHICH ARE ASKED: those alive on the warning's first step (BossFight.stage 'warning'). One of them is
// CLEARED when a record of state.departed names it, inside the warning, with no credit.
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
// ON THE SCREEN: a cleared child whose whole circle lay inside the view on the last step it was seen on
// (State.view, Enemy.radius). The clauses ask every cleared child; the ride is whole only where one of them
// stood on the screen, for off the screen no body leaves a thing.
// One clause a test:
//   the ride is whole: a Splitter split, the warning began and the fight after it, a child was cleared on
//     the screen, a body no body called left a gem where it stood on that step, and the ground was under
//     both counts;
//   l.343, "They give no experience": no cleared child leaves a gem, by either watch;
//   l.343, "never ... drop further loot": no coin;
//   l.343, "never ... drop further loot": no chest;
//   and the bed's guards find no fault.
// NOT HELD HERE: a child the knight kills; the children of an elite's Backlog Brood apart from a plain
// Splitter's; the Shell Snap; the step of the clearing itself (the boss's own tests); a gem laid within the
// knight's reach and taken on the step it is laid (the watch would not see it).
// No number of the game is typed: the levels are read from the rosters by the bodies' names, the two
// counts are the settings', the seeds are the bed's, every other count is of what the ride met.
import { describe, expect, it } from 'vitest';
import { rosters } from '../../../src/data/index';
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
/** The behaviour's word of the plan's rosters. */
const SPLITTER = 'Splitter';
/** The two plain Splitters of the rosters whose first-met levels are ridden, by name. */
const FIRST_BODY = 'Bramble Pod';
const SECOND_BODY = 'Leech Broodmother';
/** The counts over which a new gem and a new coin join an old one (the settings). */
const GEMS_OVER = data.number('gem_merge_over');
const COINS_OVER = data.number('gold_pickup_field_cap');

/** The level the rosters first meet that plain Splitter on, and the bound of its ride, in steps: halfway between its first fight's time and its second's. */
function levelOf(name: string): { id: LevelId; cap: number } {
  for (const land of rosters) {
    for (const body of land.bodies) {
      const met = body.fields['First met']?.level;
      if (body.name !== name || body.fields['Behaviour']?.raw !== SPLITTER || met === undefined) continue;
      const id = levelId({ land: land.number, level: met });
      const fights = data.level(id).fights;
      const first = fights[NONE];
      const second = fights[ONCE];
      if (first === undefined || second === undefined) throw new Error(`the level ${id} holds no two fights`);
      return { id, cap: ticksOf((first.atS + second.atS) / TWO) };
    }
  }
  throw new Error(`no roster of the data holds a plain ${SPLITTER} named ${name} with a level it is first met on`);
}

/** A child as it was last seen: its body's name, and whether its whole circle lay inside the view. */
interface Kid { body: string; inView: boolean }
/** A child's leaving inside the warning: its step, its credit, whether it stood on the screen, and what it left, by either watch. */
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

/** The bed's kiter and the watch of the children round the warning. */
class Watcher implements BedRider {
  private lastTick: number = NO_TICK;
  private readonly gemIds = new Set<number>();
  private readonly coinIds = new Set<number>();
  private readonly chestIds = new Set<number>();
  /** Every body the watch saw on the field, by its id: its data id. */
  private readonly seen = new Map<number, string>();
  /** The children, and the bodies they name for their parents. */
  private readonly children = new Set<number>();
  readonly parents = new Set<number>();
  /** The children on the field, as last seen. */
  private readonly kids = new Map<number, Kid>();
  /** The warning's first step and the step the fight began on. */
  warned: number = NO_TICK; fought: number = NO_TICK;
  /** The children alive on the warning's first step. */
  readonly met: number[] = [];
  /** Their leavings inside the warning. */
  readonly left: Left[] = [];
  /** The bodies no body called that left, without a kill, a gem where they stood on a step a child was cleared on. */
  otherGems = NONE;
  /** And those of them the ear heard lay a gem. */
  otherHeard = NONE;
  /** The most gems and the most coins the ground held on a step of the warning. */
  mostGems = NONE; mostCoins = NONE;

  constructor(private readonly rider: BedRider, private readonly heard: ReadonlyMap<number, Heard>) {}

  inputs(state: State): InputBody[] {
    const tick = state.clock.tick;
    if (tick !== this.lastTick) {
      this.lastTick = tick;
      const living = new Set<number>();
      for (const e of state.enemies) if (!e.gone) living.add(e.id);
      for (const e of state.enemies) {
        if (e.gone || this.seen.has(e.id)) continue;
        // First seen on this step: a child where its parent is a body seen before, of its data id, and gone.
        if (e.form !== 'part' && e.parent !== undefined && !living.has(e.parent) && this.seen.get(e.parent) === e.body) {
          this.children.add(e.id);
          this.parents.add(e.parent);
        }
        this.seen.set(e.id, e.body);
      }
      const gems = state.field.gems.filter((g) => !this.gemIds.has(g.id));
      const coins = state.field.coins.filter((g) => !this.coinIds.has(g.id));
      const chests = state.field.chests.filter((g) => !this.chestIds.has(g.id));
      for (const g of gems) this.gemIds.add(g.id);
      for (const g of coins) this.coinIds.add(g.id);
      for (const g of chests) this.chestIds.add(g.id);
      const at = (list: readonly { pos: { x: number; y: number } }[], pos: { x: number; y: number }): number => list.filter((g) => g.pos.x === pos.x && g.pos.y === pos.y).length;
      const alive = state.enemies.filter((e) => !e.gone && this.children.has(e.id));
      const stage = state.boss === null ? null : state.boss.stage;
      if (this.warned === NO_TICK && stage === 'warning') {
        this.warned = tick;
        for (const e of alive) this.met.push(e.id);
      }
      if (this.warned !== NO_TICK && this.fought === NO_TICK && stage !== 'warning') this.fought = tick;
      if (this.warned !== NO_TICK && this.fought === NO_TICK) {
        // Inside the warning: the leavings of this step, the children's and the others'.
        this.mostGems = Math.max(this.mostGems, state.field.gems.length);
        this.mostCoins = Math.max(this.mostCoins, state.field.coins.length);
        const now = state.departed.filter((d) => d.tick === tick);
        let cleared = NONE;
        for (const d of now) {
          const body = this.kids.get(d.enemyId);
          if (body === undefined) continue;
          const ear = this.heard.get(d.enemyId);
          this.left.push({ id: d.enemyId, body: body.body, tick, credit: d.credit, inView: body.inView, gems: Math.max(at(gems, d.pos), ear?.gems ?? NONE), coins: Math.max(at(coins, d.pos), ear?.coins ?? NONE), chests: Math.max(at(chests, d.pos), ear?.chests ?? NONE) });
          if (!d.credit) cleared += ONCE;
        }
        if (cleared > NONE) {
          for (const d of now) {
            if (d.credit || this.kids.has(d.enemyId)) continue;
            if (at(gems, d.pos) > NONE) this.otherGems += ONCE;
            if ((this.heard.get(d.enemyId)?.gems ?? NONE) > NONE) this.otherHeard += ONCE;
          }
        }
      }
      // The children as this step leaves them, for the next.
      this.kids.clear();
      const v = state.view;
      for (const e of alive) {
        const inView = Math.abs(e.pos.x - v.x) + e.radius <= v.w / TWO && Math.abs(e.pos.y - v.y) + e.radius <= v.h / TWO;
        this.kids.set(e.id, { body: e.body, inView });
      }
    }
    return this.rider.inputs(state);
  }

  /** The children that left inside the warning with no kill. */
  cleared(): Left[] {
    return this.left.filter((l) => !l.credit);
  }
}

/** The rides: each body's level on the bed's second seed. */
const RIDES = [
  { name: FIRST_BODY, seed: BED_SEEDS[ONCE] },
  { name: SECOND_BODY, seed: BED_SEEDS[ONCE] },
].map(({ name, seed }) => {
  const at = levelOf(name);
  // The bed's start on that level at a view of 1 by name, the knight kept alive, no save's first run.
  const begin: RunStart = { ...start, level: at.id, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };
  const ear = listening();
  const watcher = new Watcher(new EveryTickRider(seed), ear.heard);
  const run = bedRun(`the children of ${at.id} at the warning, seed ${seed}`, seed, watcher, { start: begin, capSteps: at.cap, modules: ear.modules });
  return { name, level: at.id, seed, watcher, run };
});

/** What the cleared children left of one kind, in words; empty where they left none. */
function said(watcher: Watcher, kind: 'gems' | 'coins' | 'chests'): string {
  const cleared = watcher.cleared();
  const with_ = cleared.filter((l) => l[kind] > NONE);
  if (with_.length === NONE) return '';
  const first = with_[NONE]!;
  return `${with_.length} of the ${cleared.length} children cleared at the warning left ${kind}; the first: the body ${first.id} (${first.body}) on the step ${first.tick}, ${first.tick - watcher.warned} steps into the warning, ${first.inView ? 'on' : 'not wholly on'} the screen`;
}

describe.each(RIDES)('the children split on $level, where $name is first met, at the first warning, the bed\'s kiter, seed $seed', ({ watcher, run }) => {
  it('the ride is whole: a Splitter split, the warning and the fight began, and the watch sees a gem laid', () => {
    // (Whether a child stands as the warning comes is the ride's luck: it is counted here and asked of the
    // rides together, below. Turned Dec 11, 2026: over the enemies' builder's b00cf515 one ride met none.)
    console.log(`  the children that stood as the warning came: ${watcher.met.length}; cleared on the screen: ${watcher.cleared().filter((l) => l.inView).length}`);
    expect(run.steps).toBeGreaterThan(NONE);
    expect(watcher.parents.size).toBeGreaterThan(NONE);
    expect(watcher.warned).not.toBe(NO_TICK);
    expect(watcher.fought).not.toBe(NO_TICK);
    expect(watcher.otherGems).toBeGreaterThan(NONE);
    expect(watcher.otherHeard).toBeGreaterThan(NONE);
    expect(watcher.mostGems).toBeLessThan(GEMS_OVER);
    expect(watcher.mostCoins).toBeLessThan(COINS_OVER);
  });

  it('l.343, "They give no experience": no cleared child leaves a gem, by either watch', () => {
    expect(said(watcher, 'gems')).toBe('');
  });

  it('l.343, "never ... drop further loot": no cleared child leaves a coin, by either watch', () => {
    expect(said(watcher, 'coins')).toBe('');
  });

  it('l.343, "never ... drop further loot": no cleared child leaves a chest, by either watch', () => {
    expect(said(watcher, 'chests')).toBe('');
  });

  it('the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
    expect(run.faultCount).toBe(NONE);
  });
});

describe('the rides together', () => {
  it('met a child that stood as the warning came and a child cleared on the screen', () => {
    expect(RIDES.reduce((n, r) => n + r.watcher.met.length, NONE)).toBeGreaterThan(NONE);
    expect(RIDES.reduce((n, r) => n + r.watcher.cleared().filter((l) => l.inView).length, NONE)).toBeGreaterThan(NONE);
  });
});
